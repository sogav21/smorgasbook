# 1. One package, not a monorepo

Date: 2026-12-26

## Situation

The app has a core of rules and several adapters for databases, scan storage and AI models. They could be folders in one package, or separate packages in a monorepo.

## Decision

One package. `core/` and each adapter are folders with clear edges, and ESLint stops code from crossing them.

Only the web app uses this code today, and hosts switch adapters by changing a setting, so every supported adapter is installed either way. A monorepo would add configuration for us and more to learn for contributors, with little in return yet.

## Consequences

- Boundaries depend on a lint rule rather than on the package manager.
- All dependencies share one list.
- Moving later should mostly mean turning folders into packages.

We look at this again when:

1. a second app, such as a phone app or command-line tool, needs `core/`;
2. people want to publish adapters outside this repository; or
3. checks are slow enough that running only what changed would help.

We would start with npm workspaces, and add a tool such as Nx only if they fall short.
