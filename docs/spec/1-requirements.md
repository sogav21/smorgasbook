# 1. Requirements

Status: **draft, waiting for approval**

## Purpose

Family recipes live on cards, in scans and in PDFs. This app turns them into a cookbook the whole family can search and cook from, without losing the originals.

**Who uses it:** one family, of mixed ages and comfort with technology, mostly on phones and often in a kitchen.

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
| BOOK-8 | Take everything out | One download holds every recipe and scan, readable without this app |

### Access

| ID | Requirement | Done when |
|---|---|---|
| ACC-1 | Private to the family | Without signing in, no recipe, scan or API answers |
| ACC-2 | One shared family password, plus your name | Recipes show who added them |
| ACC-3 | Guessing is slowed down | Ten wrong tries block that address for 15 minutes |
| ACC-4 | Access can be reset | Changing the password signs everyone out |

## Qualities

| ID | Requirement |
|---|---|
| QUA-1 | Works from a 360 px wide phone up to a desktop, in light and dark mode |
| QUA-2 | Meets WCAG 2.1 AA: keyboard use, contrast, labels, 44 px touch targets |
| QUA-3 | Runs on free Vercel and database plans; the only expected bill is AI reading, a few cents per import |
| QUA-4 | One import holds up to 10 files and 22 MB |
| QUA-5 | An import finishes within 5 minutes |

## Not in version 1

Importing from web links, meal planning, shopping lists, nutrition, scaling quantities, comments and ratings, offline use, separate accounts and permissions, and public sharing.

## Decisions for the family

The spec assumes the recommended answer to each.

| # | Question | Recommended | Alternative |
|---|---|---|---|
| D1 | How do people sign in? | One shared password (simple for grandparents) | Separate accounts, which allow removing one person |
| D2 | Who can edit and delete? | Everyone signed in | Only the person who added it, or an admin |
| D3 | Is the AI service acceptable? | Yes: scans go to Anthropic to be read | Typing recipes in by hand only |
| D4 | Is anything on the "not in version 1" list essential? | No | Name it and it moves into the tables above |
