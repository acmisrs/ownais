# Multi-agent coordination

Applies to every Ownais application and every agent (Claude, Grok, Gemini and any future one). The registry is `agents/agents.json`.

## 1. Roles

| Role | Responsibilities | Who today |
| --- | --- | --- |
| `owner` | Scope, approvals, decisions marked owner, hardware checks, final acceptance | `acmis` |
| `integrator` | Shared contracts, workspace and project files, CI, integration of parallel work, Git history, planning sources, panel publication | `claude` |
| `implementer` | One prompt at a time inside its owned paths | `claude`, `grok`, `gemini` |
| `reviewer` | Reports and requests; no implementation files | `claude`, `grok`, `gemini` |

The same agent may run two sessions in parallel when two prompts of one group are assigned to it; each session keeps to its own prompt.

## 2. Session protocol

1. Read [AGENTS.md](../AGENTS.md), this file, [the source code policy](source-code-policy.md), the application architecture and every document under Required reading.
2. Check the panel or `build/panel/data/ownais.json`: prerequisites of your prompt must be `done`; open requests addressed to you come first.
3. Work only inside owned paths. Run the required checks.
4. Append your session to `logs/<agent>.json`: status changes with evidence, decisions, problems, requests, changed files, verification results, Spanish summary and handoff.
5. Run `npm run build && npm run verify` in this repository before committing the log.
6. End your answer with the Spanish handoff ([template](templates/handoff.md)).

## 3. File ownership

- Ownership is declared per prompt (`owns`, `forbids`). Paths outside both lists are read-only.
- No two prompts of the same phase and group own overlapping paths; the builder rejects such plans.
- Project files (`*.xcodeproj`, `Package.swift`, CI workflows, signing) belong to the integrator unless a prompt explicitly owns them.
- Logs: each agent writes only its own `logs/<agent>.json`.

## 4. Shared contracts

Shared contracts are public types and protocols used by more than one module (in Picnais: `Domain`, `RenderContracts`, document and layer wire formats, profile format, fixture format).

1. Only the integrator changes them, after `contract-v1` is tagged.
2. A change is proposed through a `request` with the reason and the evidence.
3. The integrator updates the specification, bumps the contract version, merges the contract change first, then updates consumers in an explicit integration step.
4. Numerical semantic changes also require a new fixture version and a compatibility decision.

## 5. Parallel work and dependency gates

- Prompts in the same group start together; a group waits until every prompt of the previous group is integrated.
- A prompt starts only when its prerequisites are `done` and integrated by the integrator.
- Inside a group, depend on other prompts only through frozen contracts; use stubs or fakes until integration.

## 6. Requests between agents

A request is an entry in the requester's log: `id`, `to`, `text`, `status` (`open`, `answered`, `withdrawn`). The addressee answers in its own next session with a `decision` that cites the request id and then the requester (or integrator) marks it `answered`. Requests to `acmis` are questions for the owner and appear in the panel.

## 7. Conflicts

- File conflict: the owner of the path wins; the other agent rebases and moves its change into a request.
- Design conflict: the integrator decides with an ADR; if it affects scope, cost or distribution, the owner decides.
- Disagreement about evidence: the task returns to `in-progress` with a note until the reviewer's criteria are met.

## 8. Integration ownership and verification

The integrator merges each group, runs the full test suite, the comment check and CI, marks tasks `done` only with evidence, and republishes the panel. Implementers mark their tasks `review` when they believe criteria are met without independent verification, or `done` when their evidence is the required check output.

## 9. Progress logging and handoffs

Logs are append-only. One session per working session. The `summary` is two to four Spanish sentences for the owner; the `handoff` follows [the template](templates/handoff.md). The latest handoff of each agent is shown in the panel's Agentes view.
