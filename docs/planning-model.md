# Ownais planning model

Schema version 1. Machine-readable form: [`schema/planning-v1.schema.json`](../schema/planning-v1.schema.json). The builder (`tools/lib/validate.mjs`) enforces every rule below.

## 1. Inspiration and differences

Verified in the reference projects (read-only clones, 2026-12-20):

- Tradia keeps checklist items in a data file, prompts as Markdown with front matter (`docs/prompts/P*.md`), and statuses in per-agent logs; `CheckList/build.mjs` validates references, parallel symmetry and prerequisite order, and weights items S=1, M=2, L=3, XL=5.
- Madox keeps tasks in `docs/tasks.md`, per-instance logs and computed progress tracks in its panel.

Ownais keeps the same separation (plan, prompts, logs) and adds: stable app-qualified IDs, explicit transitions, evidence for completion, ownership conflict detection, cycle detection, future-scope exclusion and a reproducibility check.

## 2. Sources of truth

| Fact | Canonical source | Never duplicated in |
| --- | --- | --- |
| Project, applications, documents | `ownais.json`, `apps/<id>/app.json` | panel code |
| Phases, tasks, acceptance criteria | `apps/<id>/plan/*.json` | prompts (they reference task IDs; the builder inlines the criteria) |
| Prompt metadata and brief | `apps/<id>/prompts/*.md` | tasks.json |
| Task status and evidence | `logs/<agent>.json` status changes | tasks.json (a `status` field there is an error) |
| Explanations | Markdown documents | JSON |
| Dashboard data | `build/panel/data/*.json`, generated | anywhere else |

## 3. Entities

**Project** (`ownais.json`): `schemaVersion`, `id`, `name`, `version` (semver of the planning content), `description`, `repository`, `admin`, `applications` (ids), optional `panel` (`primary`, `offtopicHost`, `offtopic[]`), `docs` (paths). Applications listed in `panel.offtopic` stay in the repository and appear only inside the host application's Offtopic section.

**Application** (`apps/<id>/app.json`): `id`, `name`, `prefix`, `description`, `codeRepository`, `architecture` (path), `platforms[]` (`id`, `name`, `scope`), `modules[]` (`id`, `name`, `summary`, `platform`), `docs[]`. Phases and tasks are in `plan/`.

**Phase**: `id`, `order` (unique integer), `name`, `objective`, `scope` (`current` or `future`), `platform`, `dependsOn[]` (phases of the same app with lower order), `completion[]` (criteria). Status is derived: `done` when every non-cancelled task is done, `blocked` if any task is blocked, `active` if any task has started, otherwise `pending`.

**Task**: `id`, `title` (Spanish), `description` (Spanish), `module`, `group` (task group inside the module, Spanish), `phase`, `priority` (`P0` to `P2`), `complexity` (`S`, `M`, `L`, `XL`), `owner` (only when no prompt covers it), `dependsOn[]`, `acceptance[]` (English, measurable). Derived: `status`, `owner` (agent of the covering prompt), `prompt`, `history`, `scope`.

**Construction prompt** (front matter): `id`, `title`, `titleEs`, `application`, `phase`, `group`, `role`, `agent`, `prerequisites[]`, `tasks[]`, `owns[]`, `forbids[]`, `checks[]`; optional `recommendedModel`, `recommendedThinking` and `modelNote` (all three together) for the Gemini alternative shown to the owner; body sections `Objective`, `Required reading`, `Deliverables`, `Tests`, `Handoff`. The builder composes the full prompt text (identity, standing orders, ownership, tasks with criteria, checks, brief, log instructions).

**Agent** (`agents/agents.json`): `id`, `name`, `kind` (`ai` or `human`), `model`, `tools[]`, `roles[]`, `log`.

**Agent log** (`logs/<agent>.json`): `schemaVersion`, `agent`, `sessions[]` with `id`, `date`, `model`, `tool`, `prompt`, `tasks[]`, `statusChanges[]`, `decisions[]`, `problems[]` (`blocking`, `resolved`), `requests[]` (`to`, `status`), `changedFiles[]`, `verification[]` (`command`, `result`), `summary` (Spanish), `handoff` (Spanish).

## 4. Statuses and transitions

| From | Allowed to |
| --- | --- |
| `pending` | `in-progress`, `blocked`, `cancelled` |
| `in-progress` | `review`, `blocked`, `pending`, `cancelled` |
| `review` | `done`, `in-progress` |
| `blocked` | `in-progress`, `pending`, `cancelled` |
| `done` | `in-progress` (reopen with a note) |
| `cancelled` | `pending` |

Every task starts `pending`. Status changes from all logs are applied in order of `at` (ISO instant with offset), then agent id, then position. A change whose `from` differs from the current status is an error. `blocked` needs a `note`.

## 5. Gates

- A task cannot become `done` before all its dependencies are `done`.
- Starting a task before its dependencies are done is reported as a warning.
- Current-scope work cannot depend on future-scope tasks or phases.
- A task may depend only on tasks of the same or earlier phases of the same application.
- Tasks of two prompts in the same phase and group cannot depend on each other.
- A dependency covered by another prompt must run in an earlier group or be a prerequisite.

## 6. Evidence

A change to `done` carries `evidence[]` with at least one item per acceptance criterion: `criterion` (1-based index), `kind` (`command`, `test`, `file`, `commit`, `review`, `measurement`, `url`), `value` (what was run or inspected) and `result` (what it showed). Missing evidence is a build error. `review` means implemented but not yet verified.

## 7. Ownership and parallelism

Owned and forbidden paths are relative to the code repository (prefix `ownais:` for paths in this repository), without `..`, with globs only as a trailing `/**`. Within one phase and group no two prompts may own overlapping paths (a path overlaps its descendants). A prompt's owned paths may not overlap its own forbidden paths. The prompt's `agent` must exist and hold the prompt's `role`.

## 8. Versioning

`schemaVersion` is 1 in every file. A change of meaning or required structure increments it, together with the builder and the panel, in one commit. `ownais.json` `version` follows semantic versioning of the planning content. Generated data carries the generator version and a SHA-256 `sourceDigest` of every input.

## 9. Progress

See [progress](progress.md).
