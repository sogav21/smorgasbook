# 3. Development practices

Status: **draft, waiting for approval of the architecture**

## The spec comes first

1. Change the spec before the code when behaviour changes, in the same pull request or an earlier one.
2. Name the requirement IDs in each pull request and in the tests that prove them.
3. Build only what a requirement asks for.

## Workflow

- `main` is what the family uses. Vercel deploys it on every merge.
- Work happens on short branches, each with a pull request.
- **The owner squash-merges on GitHub**, so the commit on `main` carries the owner's name. Hobby may refuse to deploy commits by anyone else, including Claude, from a private repository. This also means previews of Claude's branches may not deploy, so check those locally.

## Testing

| Kind | Covers | Tool |
|---|---|---|
| Unit | Rules: parsing, sessions, handling of replies from Claude | Vitest |
| Browser | Sign in, import, check, save, search, print, delete | Playwright |
| Reading quality | Real family scans, compared by a person | A manual checklist |

Automated tests use a real Postgres and a stand-in for Claude, so they are free and repeatable. The stand-in cannot show how well handwriting is read. Before release, import at least five of the hardest real cards and check every quantity.

## Every pull request must pass

Type checking in strict mode, unit tests, browser tests and a production build, all run by GitHub Actions. Dependabot reports vulnerable packages.

## Code

- Prefer the simplest code that meets the requirement, and few dependencies.
- Validate everything that arrives from a browser or from Claude.
- Show the family messages they can act on; keep technical details in the logs.
- Database changes live in the repository and are safe to run twice. Previews must not use the family's real database.

## Build order

| Step | Delivers | Requirements |
|---|---|---|
| 1 | Sign-in and handwritten entry, deployed | ACC-1 to 4, BOOK-1 to 3 |
| 2 | Import and checking | IMP-1 to 8, BOOK-6 |
| 3 | Search, tags and printing | BOOK-4, 5, 7 |
| 4 | Download everything, accessibility check, test with real cards | BOOK-8, QUA-1 to 5 |

A step is done when its requirements have passing tests and it works on a real phone.
