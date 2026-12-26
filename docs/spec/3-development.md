# 3. Development practices

Status: **draft, waiting for approval of the architecture**

## The spec comes first

1. Change the spec before the code when behaviour changes, in the same pull request or an earlier one.
2. Name the requirement IDs in each pull request and in the tests that prove them.
3. Build only what a requirement asks for.

## Tech stack

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript in strict mode, no `any` | Mistakes show up before anyone cooks from them |
| Runtime | The current long-term support version of Node.js | Same on Vercel and in Docker |
| App | Next.js and React | Pages and server code in one project |
| Checking data | Zod | One definition gives both the check and the type |
| SQL databases | Kysely | One set of typed queries for Postgres and SQLite, with migrations |
| Styling | Plain CSS with shared variables | Little to learn, nothing to keep up with |
| AI models | The official Anthropic and OpenAI libraries, inside their adapters | They handle retries and errors |
| Tests | Vitest, Playwright, axe | Rules, browser and accessibility |
| Code checks | ESLint, Prettier, Knip | Rules, layout and unused code |
| Packages | npm, with a lock file | Comes with Node.js |

A new dependency needs a reason in its pull request: what it saves, who maintains it, and its license.

## Workflow

- `main` holds finished work that may not be released yet. Families run releases, not `main`.
- Work happens on short branches, each with a pull request.
- The owner reviews and squash-merges on GitHub. Nobody else merges.
- The repository is public, so it never holds family recipes, real scans, passwords or keys. Test files are made up for the purpose, and secret scanning is on.

## Testing

| Kind | Covers | Tool |
|---|---|---|
| Unit | Rules: parsing, handling of replies from AI models | Vitest |
| Measures | Every list entry has a source; known phrases match, vague ones do not; unsafe suggestions are blocked | Vitest |
| Access | Every role against every action, including guests, former members and links that are off | Vitest |
| Contract | Every adapter behaves the same: one shared suite per port, run against each | Vitest |
| Browser | Join, sign in, import, check, save, copy, share, open as a guest, search, print, delete | Playwright |
| Reading quality | Real family scans, compared by a person | A manual checklist |

Automated tests use real Postgres and SQLite, a local S3-compatible server, and stand-ins for the AI services, so they are free and repeatable. Vercel Blob has no local version, so its adapter is also checked by hand on a real deployment before each release.

The browser tests run on two setups: Postgres with S3-compatible storage, and SQLite with a local folder.

Stand-ins cannot show how well handwriting is read. Before 0.4.0, and whenever the reader changes, import at least five of the hardest real cards with one paid and one free model, and check every quantity. The README lists the models tried and how they did.

## Every pull request must pass

- Prettier, ESLint, Knip and strict type checking
- Unit, access, contract and browser tests, with at least 80% of `core/` and `adapters/` covered
- Automated accessibility checks on every page
- A production build and a Docker image build
- CodeQL for security mistakes, and a scan for secrets

GitHub Actions runs them all, and Dependabot reports vulnerable packages.

## Code

### Structure

| Folder | Holds | May use |
|---|---|---|
| `core/` | Rules and ports, such as who may see a recipe | Nothing but itself and Zod |
| `adapters/` | Databases, storage and AI models | `core/` |
| `app/` | Pages, actions and routes | `core/`, and adapters only where they are chosen at start |

Dependencies point inward, and ESLint enforces it. Pages and routes stay thin: check the input, call a rule in `core/`, show the result.

### Clean code

- Prefer the simplest code that meets the requirement. Do not build for a need nobody has yet.
- Name things with the words in the spec: *cookbook*, *recipe*, *scan*, *member*, *guest*. One word per idea, everywhere.
- One job per function and one idea per file. Rules are plain functions that do not read or write anything themselves.
- Repeat something twice before sharing it. The wrong shared code costs more than a copy.
- Comments say why, not what.
- Leave code you touch a little better, but keep unrelated clean-up in its own pull request.

### Safety

- Validate everything that arrives from a browser or an AI model.
- Show people messages they can act on, and keep technical details in the logs. Never hide an error silently.
- Never log recipes, scans, email addresses, passwords or link secrets.
- Send nothing home: no usage tracking.
- Database changes live with their adapter and are safe to run twice. Previews must not use the family's real database.

## Documentation

| What | Where | For |
|---|---|---|
| **TSDoc comments** | On every port, and everything `core/` exports | Contributors |
| **Decision records** | `docs/decisions/`, one short page each: the situation, the choice, the consequences | Anyone asking "why?" |
| **Host guide** | `docs/hosting/`: Vercel, Docker, settings, backup, upgrades | Hosts |
| **`CONTRIBUTING.md`, `SECURITY.md`, code of conduct** | Top of the repository | Contributors, and people reporting a security problem privately |
| **`AGENTS.md`** | Top of the repository | AI coding tools, which follow the same rules and reviews as people |

TSDoc is the TypeScript form of JSDoc. TypeScript already states the types, so a comment says what the types cannot: what the thing is for, units, what an empty result means, and which errors to expect. A comment that only repeats the name is left out. ESLint checks that they are present and well formed.

## API and OpenAPI

The web pages call the server directly, so the app needs no public API yet, and its internal routes may change at any time.

A public API comes in a later 0.x release, for uses such as a phone app or home automation. It will have an **OpenAPI** description, generated from the same Zod definitions that check each request, so the two cannot disagree. CI will fail if a change breaks the API without a note under **Breaking changes**. Keeping the rules in `core/` means the API can be added without rewriting them.

## Suggesting features

Anyone can suggest a feature by opening an issue. It is accepted when it fits the vision in the requirements and someone will build and maintain it. An accepted feature gets requirement IDs before it gets code.

## Adding a service

1. Open an issue that says who needs it.
2. Write one adapter for the port, and add it to the settings list.
3. Run the shared contract suite against it in CI.
4. Document its settings and limits.

An adapter needs someone to maintain it. If it cannot be tested automatically, as with Vercel Blob, that person also checks it by hand before each release.

## Releases

Versions follow [semantic versioning](https://semver.org). The first release is 0.1.0, and everything before 1.0.0 is beta.

| Change | Example | May break things? |
|---|---|---|
| Patch | 0.1.0 to 0.1.1 | No. Fixes only |
| Minor, during beta | 0.1.1 to 0.2.0 | Yes, listed under **Breaking changes** |
| Major, from 1.0.0 | 1.4.0 to 2.0.0 | Yes. Minor releases no longer can |

Beta means settings, ports, web addresses and screens may change. **It never means losing recipes:**

- A database upgrade runs by itself and keeps every recipe, or stops and changes nothing.
- Each release is tested by upgrading a filled cookbook from the previous minor release, on every supported database.
- A download from any earlier release can always be restored in a newer one.
- Every breaking change comes with steps to follow, and the notes remind hosts to download their cookbooks first.
- Share links keep working. If that is ever impossible, the notes say so first.

Hosts upgrade one minor release at a time. Only the latest release gets fixes during beta.

A release is a Git tag, a GitHub release with notes from `CHANGELOG.md`, marked as a pre-release, and a Docker image with the same version. The `release` branch moves to the new tag, and Vercel deploys from that branch, so merging to `main` changes nothing for a family. The app shows its version and the word "beta" to the host.

## Build order

| Release | Delivers | Requirements |
|---|---|---|
| 0.1.0 | Accounts, personal and family cookbooks, copying, handwritten recipes, download and restore, on Postgres and SQLite, running on Vercel and Docker | ACC-1 to 6, FAM-1 to 5, SHR-1 to 4, BOOK-1 to 3, 8 to 10, LANG-1, HOST-1, 2, 5, 6, QUA-1, 2 |
| 0.2.0 | Share links, the guest page and printing | SHR-5 to 7, 9, BOOK-7 |
| 0.3.0 | Attaching scans, on all three storage choices | SHR-8, BOOK-6, HOST-3, IMP-9 |
| 0.4.0 | Import and checking, with Anthropic and OpenAI-compatible models, tested with real cards | IMP-1 to 8, 10, HOST-4, 7, 8, QUA-3 to 5 |
| 0.5.0 | Search and tags | BOOK-4, 5, LANG-4 |
| 0.6.0 | Estimates and conversions | EST-1 to 3, 5, 6, 9 to 11 |
| 0.7.0 | Package sizes, suggestions and translations | EST-4, 7, 8, LANG-2, 3 |

Phone layout, accessibility and access tests are part of every release, not only the one that lists them. The download gains scans in 0.3.0.

A release is ready when its requirements have passing tests and it works on a real phone.
