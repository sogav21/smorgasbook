# 3. Development practices

Status: **draft, waiting for approval of the architecture**

## The spec comes first

1. Change the spec before the code when behaviour changes, in the same pull request or an earlier one.
2. Name the requirement IDs in each pull request and in the tests that prove them.
3. Build only what a requirement asks for.

## Workflow

- `main` is what the family uses. Vercel deploys it on every merge.
- Work happens on short branches, each with a pull request.
- The owner reviews and squash-merges on GitHub. Nobody else merges.
- The repository is public, so it never holds family recipes, real scans, passwords or keys. Test files are made up for the purpose, and secret scanning is on.

## Testing

| Kind | Covers | Tool |
|---|---|---|
| Unit | Rules: parsing, sessions, handling of replies from AI models | Vitest |
| Contract | Every adapter behaves the same: one shared suite per port, run against each | Vitest |
| Browser | Sign in, import, check, save, search, print, delete | Playwright |
| Reading quality | Real family scans, compared by a person | A manual checklist |

Automated tests use real Postgres and SQLite, a local S3-compatible server, and stand-ins for the AI services, so they are free and repeatable. Vercel Blob has no local version, so its adapter is also checked by hand on a real deployment before each release.

The browser tests run on two setups: Postgres with S3-compatible storage, and SQLite with a local folder.

Stand-ins cannot show how well handwriting is read. Before release, import at least five of the hardest real cards with one paid and one free model, and check every quantity. The README lists the models tried and how they did.

## Every pull request must pass

Type checking in strict mode, unit, contract and browser tests, a production build and a Docker image build, all run by GitHub Actions. Dependabot reports vulnerable packages.

## Code

- Prefer the simplest code that meets the requirement, and few dependencies.
- Validate everything that arrives from a browser or an AI model.
- Pages and rules use the ports only. Only an adapter may import a database, storage or AI library.
- Show the family messages they can act on; keep technical details in the logs.
- Database changes live with their adapter and are safe to run twice. Previews must not use the family's real database.

## Adding a service

1. Open an issue that says who needs it.
2. Write one adapter for the port, and add it to the settings list.
3. Run the shared contract suite against it in CI.
4. Document its settings and limits.

An adapter needs someone to maintain it. If it cannot be tested automatically, as with Vercel Blob, that person also checks it by hand before each release.

## Build order

| Step | Delivers | Requirements |
|---|---|---|
| 1 | Sign-in and handwritten entry on Postgres and SQLite, running on Vercel and Docker | ACC-1 to 4, BOOK-1 to 3, HOST-1, 2, 5, 6 |
| 2 | Attaching scans, on all three storage choices | BOOK-6, HOST-3, IMP-9 |
| 3 | Import and checking, with Anthropic and OpenAI-compatible models | IMP-1 to 8, HOST-4, 7 |
| 4 | Search, tags and printing | BOOK-4, 5, 7 |
| 5 | Download and restore, accessibility check, test with real cards | BOOK-8, 9, QUA-1 to 5 |

A step is done when its requirements have passing tests and it works on a real phone.
