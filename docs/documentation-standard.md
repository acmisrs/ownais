# Ownais documentation standard

Version 1. Applies to every Ownais application. A new agent must be able to start work from the repository alone, without chat history.

## 1. Principles

- One canonical place per fact. Structured facts (IDs, statuses, dependencies, ownership, acceptance criteria) live in JSON or prompt front matter; explanations live in Markdown. Generated files are never edited by hand.
- Specifications, prompts, identifiers and data keys are English. Text the owner reads in the panel (titles, descriptions, summaries, handoffs) is Spanish.
- Every document starts with one `# ` title, uses `## ` numbered or named sections, and links other documents with relative Markdown links. The builder fails on broken links and anchors.
- Diagrams are fenced `text` blocks (ASCII), so they render everywhere and diff cleanly.
- Hardware facts and authored values are always labelled as such (see [ADR-0005 of Picnais](../apps/picnais/docs/adr/ADR-0005-authored-coefficients-and-calibration.md)).

## 2. Repository structure per application

```text
apps/<app-id>/
  app.json                  application record
  plan/phases.json          phases
  plan/tasks.json           tasks and acceptance criteria
  prompts/<PREFIX>-Pnn-*.md construction prompts
  docs/
    product-vision.md
    requirements.md
    construction-plan.md
    repository-layout.md
    contract-gaps.md
    adr/ADR-nnnn-<slug>.md
    specs/                  architecture and module specifications
    reports/YYYY-MM-DD-<slug>.md  plans for upcoming updates (panel section "Informes")
```

Shared Ownais conventions live once in `docs/` and are referenced, never copied, by applications.

## 3. Document types

Each row: purpose, format, owner and required sections. "Integrator" is the agent with the integrator role in `agents/agents.json`; "owner" is the human owner.

| Type | Purpose | Format and location | Owner | Required sections |
| --- | --- | --- | --- | --- |
| Product vision | Why the app exists, for whom, what it will never do | `docs/product-vision.md` | owner, written by integrator | Purpose, Users, Principles, Scope now, Future scope, Non-goals |
| Requirements | Testable functional and non-functional requirements with IDs `REQ-<AREA>-nn` | `docs/requirements.md` | integrator, approved by owner | Functional, Non-functional (performance, memory, accessibility, security, privacy), Constraints, Traceability to tasks |
| Architecture | Module graph, contracts, data flow, concurrency | `docs/specs/00_*.md` | integrator | Scope and decisions, Dependency graph, Values and boundaries, Data flow, Persistence and concurrency, Delivery gates |
| ADR | One binding decision | `docs/adr/ADR-nnnn-<slug>.md` | integrator, accepted by owner when it affects scope, cost or distribution | Status, Context, Decision, Consequences, Alternatives |
| Module specification | Contract of one module | `docs/specs/...` or `docs/modules/<module>.md` | integrator | Responsibility, Public API, Errors, Resources, Tests, How to change ([template](templates/module-spec.md)) |
| API contract | Public interfaces between modules or processes | inside the module specification or architecture, as code blocks | integrator | Types, Errors, Versioning |
| Data contract | Persistent or wire formats | specification with JSON Schema and example | integrator | Schema, Example, Validation, Compatibility, Migration |
| Security | Threats, sandbox, credentials | `docs/security.md` when the app handles external input or credentials | integrator | Assets, Threats, Controls, Secrets handling |
| Performance | Budgets and how they are measured | requirements plus platform specification | integrator | Budgets, Reference device, Method, Reports |
| Lifecycle | States and transitions of the running app | platform specification | integrator | State machine, Resource policy, Transition table |
| Error handling | Typed failures and recovery | each specification, "Errors" section | integrator | Categories, Recoverability, Diagnostics without user data |
| Testing | What proves correctness | each specification, "Tests" or "Verification" section, plus fixture specification | integrator | Unit, Integration, Fixtures, Tolerances |
| Deployment and release | How a build reaches the owner | `docs/release.md` or the packaging prompt | integrator | Signing, Distribution, Rollback, Checklist |
| Construction prompt | Self-contained instructions for one agent session | `prompts/<PREFIX>-Pnn-<slug>.md` ([template](templates/prompt.md)) | integrator | Front matter + Objective, Required reading, Deliverables, Tests, Handoff |
| Task | Unit of progress | `plan/tasks.json` | integrator | See [planning model](planning-model.md#3-entities) |
| Phase | Gate between groups of tasks | `plan/phases.json` | integrator | Objective, Dependencies, Completion criteria |
| Agent coordination | Roles, ownership, protocol | `docs/coordination.md` (shared) | integrator | Shared for all apps |
| Progress log | What happened in each session | `logs/<agent>.json` ([template](templates/agent-log.md)) | each agent | Session fields of the planning model |
| Update plan (report) | Planning of an upcoming update or version, written for the owner in Spanish; never a status report | `docs/reports/YYYY-MM-DD-<slug>.md`, shown in the panel section «Informes» | integrator, approved by owner | Objetivo, Alcance, Fases y tareas propuestas, Decisiones que necesita el propietario, Riesgos |
| Handoff | What the next session needs | last field of each session and end of each answer ([template](templates/handoff.md)) | each agent | Hecho, Pendiente, Bloqueos, Decisiones, Siguiente paso |

## 4. Naming and stable identifiers

| Entity | Pattern | Example |
| --- | --- | --- |
| Application | lowercase slug | `picnais` |
| Application prefix | 2 to 4 capitals, unique in Ownais | `PCN` |
| Module | 2 to 4 capitals, unique in the app | `PRF` |
| Phase | `<PREFIX>-F<n>` | `PCN-F2` |
| Task | `<PREFIX>-<MODULE>-<nn>` | `PCN-PRF-03` |
| Prompt | `<PREFIX>-P<nn>` | `PCN-P07` |
| Parallel group | `G<n>` inside a phase | `G1` |
| ADR | `ADR-<nnnn>` per app | `ADR-0004` |
| Agent | lowercase slug | `grok` |
| Session | `<agent>-YYYY-MM-DD-<n>` | `claude-2026-12-20-1` |
| Requirement | `REQ-<AREA>-<nn>` | `REQ-PRF-02` |

IDs never change and are never reused. Renaming a task, phase or prompt changes only its `title`/`name`. A removed task becomes `cancelled` through a log entry; it is not deleted. Prompt file names may change; the `id` in front matter is authoritative.

## 5. Cross-references

- Markdown links are relative paths, optionally with an anchor generated from the heading text (lowercase, accents removed, spaces to hyphens).
- JSON references use IDs (`dependsOn`, `tasks`, `prerequisites`) or repository paths (`architecture`, `docs`).
- The builder validates every reference and fails on unknown IDs, broken links and missing anchors.

## 6. How ADRs become binding

1. The integrator writes `docs/adr/ADR-nnnn-<slug>.md` with `Status: Proposed` ([template](templates/adr.md)).
2. If it affects scope, cost, distribution, external resources or a public contract, the owner accepts it; the integrator records the acceptance as a `decision` in its log and sets `Status: Accepted (YYYY-MM-DD)`.
3. Accepted ADRs are binding for every prompt that lists them in Required reading. A later ADR may supersede one; the old one becomes `Superseded by ADR-nnnn`, never deleted.

Example: [ADR-0002 of Picnais](../apps/picnais/docs/adr/ADR-0002-apple-silicon-only.md) restricts builds to arm64 and waits for the owner's acceptance of the bundle identifier and minimum macOS version (task `PCN-FND-01`).

## 7. When implementation contradicts the architecture

1. The implementer stops the affected part, keeps the rest of the prompt going and records a `problem` (blocking if necessary) and a `request` to the integrator with the evidence (failing test, measurement, API limitation).
2. The integrator updates the specification or writes an ADR, bumps the contract version if a public contract changes, adds or changes tasks in `plan/tasks.json`, and records a `decision`.
3. Affected prompts are updated; tasks already `done` that the change invalidates are moved back to `in-progress` with a note.
4. The panel is regenerated and republished.

Example: the Picnais inventory showed the Xcode project uses a multiplatform SwiftUI template while the architecture requires AppKit; this became [ADR-0001](../apps/picnais/docs/adr/ADR-0001-appkit-application-host.md) and task `PCN-FND-02`.

## 8. Starting a new application

See [new application](new-application.md).

## 9. Worked examples in Picnais

- Vision and requirements: [product vision](../apps/picnais/docs/product-vision.md), [requirements](../apps/picnais/docs/requirements.md).
- Architecture and module specifications: [master architecture](../apps/picnais/docs/specs/00_MASTER_ARCHITECTURE.md), [Metal render engine](../apps/picnais/docs/specs/macos/03_METAL_RENDER_ENGINE.md).
- Data contract: [camera profile format](../apps/picnais/docs/specs/01_CAMERA_PROFILE_SCHEMA.md).
- Open contracts: [contract gaps](../apps/picnais/docs/contract-gaps.md).
- Plan: [construction plan](../apps/picnais/docs/construction-plan.md) and `apps/picnais/plan/`.
- Prompt: `apps/picnais/prompts/PCN-P07-profile-schema.md`.
