# 2. Architecture

Status: **draft, waiting for approval of the requirements**

## Overview

One Next.js and TypeScript app. Its pages and rules talk to three **ports** (small interfaces), and an **adapter** behind each port talks to a real service. Settings choose the adapter when the app starts.

```mermaid
flowchart LR
  B[Phone or computer] --> A[Pages and rules]
  A --> R{{Recipe store}}
  A --> F{{Scan store}}
  A --> M{{Recipe reader}}
  R --> R1[Postgres]
  R --> R2[SQLite]
  R -.-> R3[DynamoDB, later]
  F --> F1[Vercel Blob]
  F --> F2[S3-compatible]
  F --> F3[Local folder]
  M --> M1[Anthropic]
  M --> M2[OpenAI-compatible]
```

## The three ports

| Port | What the app asks of it |
|---|---|
| **Recipe store** | Add, get, save, delete and list recipes; list tags; check whether a scan is still used; count failed sign-ins |
| **Scan store** | Prepare an upload, read a scan, delete scans |
| **Recipe reader** | Turn page images into recipes in our fixed structure |

Rules that keep them open to new services:

- **No SQL ideas in the recipe store.** It deals in whole recipes: no joins, no query language, no transaction handed to the caller. Otherwise DynamoDB could never fit.
- **Search is a request, not a method.** The app asks for "recipes matching these words"; each adapter decides how. Postgres and SQLite query for it. DynamoDB, which has no text search, would read all recipes and filter, which is fine for a family's few thousand.
- **One shared contract suite per port** defines correct behaviour, and every adapter must pass it.
- **An in-memory recipe store** is used in tests. As it is not SQL, it keeps the port honest until DynamoDB arrives.
- **Adapters live in this repository.** There is no plugin system to install others while running.

## Settings

| Setting | Values |
|---|---|
| `DATABASE_URL` | `postgres://…` or `file:/data/cookbook.db` |
| `SCAN_STORE` | `vercel-blob`, `s3` or `folder`, plus that store's own settings |
| `READER` | `anthropic`, `openai-compatible` or `none` |
| `READER_MODEL`, `READER_API_KEY`, `READER_BASE_URL` | Which model, and where it is. A local model may need no key |
| `FAMILY_PASSWORD`, `AUTH_SECRET` | Sign-in |

Settings are checked at start, including combinations that cannot work (HOST-6).

## Typical setups

| | Vercel | Docker at home | Docker on AWS |
|---|---|---|---|
| **Recipes** | Postgres (Neon) | SQLite file | Postgres (RDS) |
| **Scans** | Vercel Blob or S3 | Local folder | S3 |
| **Reader** | Any hosted model | Ollama, or any hosted model | Any hosted model |

**Vercel cannot use SQLite files or a local folder**, because it has no permanent disk. It also cannot reach a model running on a home computer unless that is exposed to the internet, which we advise against.

## How an import works

1. The browser turns every page into a JPEG of at most 2576 px on its long edge: photos, HEIC files and **each PDF page**. Many models accept images but not PDFs, so this lets one path serve all of them (IMP-1, IMP-2). It also means scans stay small.
2. It uploads the pages. Vercel Blob and S3 receive them directly through a short-lived link, because Vercel functions accept only about 4.5 MB per request. The local folder receives them through the app. A PDF is also kept unchanged as the original.
3. The reader sends the pages to the chosen model and asks for our structure (IMP-3 to IMP-6).
4. The reply is checked against a schema. If it does not fit, the model gets one chance to correct it, then the family sees a clear error. This matters most for smaller models.
5. Each recipe is saved as a draft with its scans, and a person checks it (IMP-7).

## Models

The app has no preferred model. The host chooses one that can read images.

- **Quality varies.** Expect free and small local models to misread more handwriting. Checking against the original is therefore required for every model.
- **Free hosted models** often have tight rate limits, and some may use what you send for training. The README tells hosts to check the terms before sending family scans.
- **Local models** keep scans at home, but need a capable computer and can be slow.
- **PDF pages as images** lose the PDF's own text. If typed PDFs turn out to suffer, the text can be sent alongside the images.

## Data

**Recipe:** id, status (draft or saved), title, from_person, description, servings, prep_time, cook_time, ingredients (list), steps (list), notes, tags (list), unsure (list), files (list of scans), added_by, created_at, updated_at.

**Failed sign-in:** address and time, kept for 15 minutes (ACC-3).

Each recipe is stored as one self-contained record, which suits both SQL and key-value databases. Ingredients are kept as the lines the family wrote, which is faithful (IMP-5); the cost is that scaling would need extra work later.

The kept "original" photo is the JPEG from step 1. PDFs are kept unchanged.

**Moving between services** uses the download and restore in BOOK-8 and BOOK-9: download from one setup, restore into another. It is also the backup.

## Security

- Every page, action and API route checks the session itself, not only the shared gate in front.
- Scans are served through the app after that check. Their storage is never public.
- Text inside a scan is material to transcribe, never instructions.
- Keys and passwords live in the host's settings, never in the repository.
- Failed sign-ins are counted by network address, so a Docker host must say whether a trusted proxy is in front. Otherwise a visitor could fake the address.

## Hosting on Vercel Hobby

Hobby is enough for a family. Functions stop after 300 seconds, so large PDFs are split into several imports, and use must be personal and non-commercial.

## Risks

| Risk | Answer |
|---|---|
| A quantity is misread | Doubtful readings are listed, and a person checks against the original |
| Supporting many services spreads effort thin | A small MVP set, and the rules in Development practices for adding more |
| Adapters drift apart | The shared contract suites |
| The shared password leaks | Change it; everyone is signed out |
| AI costs surprise the host | Set a spending limit with the provider, or use a free or local model |
| Recipes are lost | Regular use of the BOOK-8 download |
