# 2. Architecture

Status: **draft, waiting for approval of the requirements**

## Overview

```mermaid
flowchart LR
  B[Phone or computer] -->|pages, forms| N[Next.js on Vercel]
  B -->|scans, direct upload| S[(Vercel Blob, private)]
  N -->|recipes| P[(Neon Postgres)]
  N -->|read scans| S
  N -->|scans to read| C[Claude API]
```

## Choices

| Part | Choice | Why |
|---|---|---|
| App | Next.js and TypeScript, one project | Native to Vercel; pages and server code in one place |
| Recipes | Postgres on Neon | Search and safe edits; has a free plan |
| Scans | Vercel Blob, private store | Vercel functions have no permanent disk |
| Reading | Claude Opus 5.6 through the official SDK | Reads photos and PDFs directly and returns a fixed structure |
| Sign-in | Shared password and a signed cookie | ACC-2, with no account system to run |

## How an import works

1. The browser turns each photo into a JPEG of at most 2576 px on its long edge. This handles HEIC and keeps uploads small (IMP-1).
2. It uploads straight to private Blob storage through a short-lived link, because Vercel functions accept only about 4.5 MB per request.
3. The server reads the files and sends them to Claude in one request (IMP-2 to IMP-6).
4. The reply is checked against a schema. Each recipe is saved as a draft with its scans attached.
5. A person compares the draft with the original and saves it (IMP-7).

## Data

**recipes:** id, status (draft or saved), title, from_person, description, servings, prep_time, cook_time, ingredients (list), steps (list), notes, tags (list), unsure (list), files (list of scans), added_by, created_at, updated_at.

**login_failures:** address and time, kept for 15 minutes (ACC-3).

Ingredients are kept as the lines the family wrote, not split into quantity and unit. That keeps the transcription faithful (IMP-5); the cost is that scaling would need extra work later.

The kept "original" photo is the resized JPEG from step 1. PDFs are kept unchanged.

## Security

- Every page, action and API route checks the session itself, not only the shared gate in front.
- Scans are served through the app after that check. Their storage is never public.
- Text inside a scan is treated as material to transcribe, never as instructions.
- Keys and passwords live in Vercel's environment settings, never in the repository.

## Hosting on Vercel Hobby

Hobby is enough for version 1; Pro is not needed.

| Limit | What it means here |
|---|---|
| Functions stop after 300 seconds | Sets QUA-5; large PDFs are split into several imports |
| No deploys from a private repository owned by a GitHub organization | The repository belongs to a **personal** GitHub account |
| For a private repository, the commit author must be the Vercel account owner | The owner merges pull requests; see Development practices |
| Personal, non-commercial use | Fits a family cookbook |

Move to Pro if the cookbook starts earning money, someone else must deploy, or imports regularly need more than five minutes.

Neon's free plan can restore only the last 6 hours, so BOOK-8 is also the backup.

## Risks

| Risk | Answer |
|---|---|
| A quantity is misread | Doubtful readings are listed, and a person checks against the original |
| The shared password leaks | Change it; everyone is signed out |
| AI costs surprise you | Set a monthly spending limit in the Anthropic console |
| Anthropic keeps requests | Opus 5.6 requires 30-day retention; see D3 |
| Recipes are lost | Regular use of the BOOK-8 download |
