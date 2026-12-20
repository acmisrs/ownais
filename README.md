# Ownais

Ownais is a suite of personal tools. This repository holds everything that is not application source code: product and technical documentation, the versioned construction plan of every application, agent coordination rules, agent logs, the deterministic planning builder and the private construction panel published at `https://masific.com/admin#ownais/simcas`.

Applications:

| ID | Name | Current scope | Code repository |
| --- | --- | --- | --- |
| `simcas` | Simcas | Unified session and look program, macOS 26 Apple Silicon | Continues in the Picnais working copy |
| `picnais` | Picnais | Offtopic archive: look engine inherited by Simcas; remaining photo-only host work superseded after P10 | See `apps/picnais/app.json` (`codeRepository`) |
| `simuca` | Simuca | Offtopic archive: historical session plan; current work continues in Simcas | See `apps/simuca/app.json` (`codeRepository`) |

## Layout

| Path | Content | Owner |
| --- | --- | --- |
| `AGENTS.md` | Standing orders every agent reads first | integrator |
| `ownais.json` | Project record | integrator |
| `agents/agents.json` | Agent and role registry | integrator |
| `logs/<agent>.json` | One append-only session log per agent | that agent |
| `apps/<id>/app.json` | Application record: platforms, modules, documents | integrator |
| `apps/<id>/plan/phases.json`, `tasks.json` | Phases and tasks with acceptance criteria | integrator |
| `apps/<id>/prompts/*.md` | Construction prompts with front matter | integrator |
| `apps/<id>/docs/` | Vision, requirements, plan narrative, ADRs, specifications | integrator, reviewed by owner |
| `docs/` | Shared Ownais standards | integrator |
| `schema/planning-v1.schema.json` | Machine-readable planning schema | integrator |
| `panel/` | Source of the private panel (HTML, CSS, JavaScript) | integrator |
| `tools/` | Builder, source check, publish script | integrator |
| `tests/` | Builder, progress and policy tests | integrator |
| `build/panel/` | Generated panel; never edit by hand | builder |

## Commands

Node 22.13 or newer, no dependencies.

| Command | Effect |
| --- | --- |
| `npm run build` | Validate sources and regenerate `build/panel` |
| `npm run verify` | Fail if `build/panel` is stale, any comment exists in source, or a test fails |
| `npm test` | Unit tests only |
| `npm run publish:masific` | Open a Masific pull request with the panel (never pushes `main`) |

Read [the documentation standard](docs/documentation-standard.md), [the planning model](docs/planning-model.md), [the builder guide](docs/builder.md), [coordination](docs/coordination.md) and [publication](docs/publication.md).
