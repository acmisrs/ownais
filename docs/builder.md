# Planning builder

`tools/build.mjs` reads every canonical source, validates it, computes statuses and progress, composes prompts, indexes documents and writes `build/panel/`. It has no dependencies and produces byte-identical output for identical inputs (no timestamps; arrays sorted by ID; a SHA-256 `sourceDigest` of all inputs).

## 1. Commands

| Command | Effect |
| --- | --- |
| `npm run build` | Validate and regenerate `build/panel/` (deletes stale files there) |
| `node tools/build.mjs --out <dir>` | Same, into another directory (used by the publish script) |
| `node tools/build.mjs --check` | Fail if `build/panel/` differs from a fresh build (missing, outdated or unexpected files) |
| `npm run check:source` | Comment check of `tools/`, `tests/`, `panel/` and `build/panel/` |
| `npm test` | Unit tests (`tests/*.test.mjs`) |
| `npm run verify` | `--check`, the comment check and the tests; run before every commit |

Errors are printed as `error: <file> <entity>: <message>` and the exit code is 1. Warnings (for example a task started before its dependencies finished) do not fail the build and appear in the panel.

## 2. What is validated

Required fields and enums; ID patterns and global uniqueness (applications, phases, tasks, prompts, agents, sessions); references (modules, phases, tasks, prompts, agents, roles, documents); dependency cycles in tasks, phases and prompt prerequisites; phase ordering; prompt prerequisite ordering; parallel ownership conflicts; agent role assignments; required prompt sections; status transitions and evidence; Markdown links and anchors.

## 3. Generated files

| File | Content |
| --- | --- |
| `build/panel/index.html`, `app.js`, `styles.css`, `icon.svg` | Copies of `panel/` |
| `build/panel/data/ownais.json` | Project, agents with progress, applications with phases, tasks (derived status and history), composed prompts, recommended Gemini models, panel listing (`panel` or `offtopic`), progress, activity, requests, decisions, problems, blockers, warnings |
| `build/panel/data/docs.json` | Every document with title, application, section, headings and Markdown content |

Never edit generated files; change the sources and rebuild. `--check` in CI catches hand edits.

## 4. How to add things

- **Application:** follow [new application](new-application.md).
- **Phase:** add an object to `plan/phases.json` with a new `id` and unique `order`; set `dependsOn` and `completion`.
- **Task:** add an object to `plan/tasks.json` with the next free number of its module; give measurable `acceptance`; either list it in exactly one prompt's `tasks` or set `owner`.
- **Prompt:** copy [the prompt template](templates/prompt.md) to `apps/<id>/prompts/<PREFIX>-Pnn-<slug>.md`; choose the group so that owned paths do not overlap other prompts in the same group.
- **Agent:** add it to `agents/agents.json` with roles and `log`, then create `logs/<agent>.json` from [the agent log template](templates/agent-log.md).
- **Agent log session:** append a session to your own log; never edit earlier sessions.
- **Document:** add the Markdown file, link it from a related document and, if it is part of the application's reference set, list it in `docs` of `app.json`.

After any change: `npm run build && npm run verify`.
