# 1. Requirements

Status: **draft, waiting for approval**

## Purpose

Family recipes live on cards, in scans and in PDFs. This app turns them into a cookbook the whole family can search and cook from, without losing the originals.

It is a public, MIT-licensed project. Each family runs its own copy, on the services it prefers.

**Who uses it:**

- **The family**, of mixed ages and comfort with technology, mostly on phones and often in a kitchen.
- **The host**, who sets it up on Vercel, a home server or elsewhere, and chooses the database, storage and AI model.
- **Contributors**, who add support for more services.

## What it must do

Each requirement has an ID that tests and pull requests refer to.

### Importing

| ID | Requirement | Done when |
|---|---|---|
| IMP-1 | Import from photos, including iPhone HEIC | A JPEG, PNG or HEIC becomes a draft recipe |
| IMP-2 | Import from PDFs, typed or scanned | Both kinds become draft recipes |
| IMP-3 | One recipe can span several files | The front and back of a card become one recipe |
| IMP-4 | One upload can hold several recipes | A PDF with three recipes makes three drafts |
| IMP-5 | Transcribe, don't rewrite | Wording, quantities and units match the source; missing details stay missing |
| IMP-6 | Point out doubtful readings | A smudged "1/2" or "1 1/2" is listed for checking |
| IMP-7 | A person checks every import | An import stays a draft until someone saves it, with the original beside the form |
| IMP-8 | Failures are clear and lose nothing | The message says what to do, and the chosen files are still selected |
| IMP-9 | Works with no AI model | Without one, scans can still be attached and the recipe typed in beside them |

### Cookbook

| ID | Requirement | Done when |
|---|---|---|
| BOOK-1 | Write a recipe by hand | A recipe can be saved without any file |
| BOOK-2 | Edit and delete | Deleting asks first, and removes scans nothing else uses |
| BOOK-3 | Record whose recipe it is, and its story | Both show on the recipe |
| BOOK-4 | Search | Finds by title, ingredient, person or tag |
| BOOK-5 | Browse by tag | Choosing a tag shows only its recipes |
| BOOK-6 | Keep the original | The scan is shown on the recipe page |
| BOOK-7 | Print | A recipe prints cleanly without buttons or menus |
| BOOK-8 | Take everything out | One download holds every recipe (schema.org Recipe format) and scan, readable without this app |
| BOOK-9 | Put everything back | That download restores into an empty cookbook, on any supported database and storage |

### Access

| ID | Requirement | Done when |
|---|---|---|
| ACC-1 | Private to the family | Without signing in, no recipe, scan or API answers |
| ACC-2 | One shared family password, plus your name | Recipes show who added them |
| ACC-3 | Guessing is slowed down | Ten wrong tries block that address for 15 minutes |
| ACC-4 | Access can be reset | Changing the password signs everyone out |

### Hosting

| ID | Requirement | Done when |
|---|---|---|
| HOST-1 | One app, the same features everywhere | The same tests pass on Vercel-style and Docker setups |
| HOST-2 | Choose the database | Changing settings, not code, switches it |
| HOST-3 | Choose where scans are kept | Changing settings, not code, switches it |
| HOST-4 | Choose the AI model, including free and local ones | Changing settings, not code, switches it |
| HOST-5 | Support for another service can be added | It takes one new adapter that passes the shared tests, with no change to pages or rules |
| HOST-6 | Wrong settings are caught early | The app names the setting to fix instead of failing later |
| HOST-7 | Can run with no outside service | Docker with SQLite, a local folder and a local model needs no account anywhere |

#### What the MVP supports

| | In the MVP | Planned, not built |
|---|---|---|
| **Database** | Postgres, SQLite | DynamoDB, MySQL |
| **Scans** | Vercel Blob, S3-compatible (AWS S3, Cloudflare R2, MinIO), local folder | Google Cloud Storage, Azure Blob |
| **AI model** | Anthropic; any OpenAI-compatible service (OpenAI, OpenRouter, Ollama and others); none | Services with their own format |

Two or more real choices in each row show that the design is extendible. A planned service is built when someone needs it.

## Qualities

| ID | Requirement |
|---|---|
| QUA-1 | Works from a 360 px wide phone up to a desktop, in light and dark mode |
| QUA-2 | Meets WCAG 2.1 AA: keyboard use, contrast, labels, 44 px touch targets |
| QUA-3 | Can run at no cost: on free hosting plans, or on a home server, with a free or local model |
| QUA-4 | One import holds up to 10 files and 22 MB |
| QUA-5 | An import finishes within 5 minutes on a hosted model; a local model may take longer on a home server |

## Not in version 1

Importing from web links, meal planning, shopping lists, nutrition, scaling quantities, comments and ratings, offline use, separate accounts and permissions, public sharing, and plugins installed while the app is running.

## Decisions

Settled:

- The project is public and MIT-licensed.
- The database, scan storage and AI model are each the host's choice.

Still open. The spec assumes the recommended answer to each.

| # | Question | Recommended | Alternative |
|---|---|---|---|
| D1 | How do people sign in? | One shared password (simple for grandparents) | Separate accounts, which allow removing one person |
| D2 | Who can edit and delete? | Everyone signed in | Only the person who added it, or an admin |
| D3 | Is SQLite the right second database for the MVP? | Yes: Docker then needs only one container | DynamoDB instead, which suits AWS but adds setup and cost to test |
| D4 | Is anything on the "not in version 1" list essential? | No | Name it and it moves into the tables above |
