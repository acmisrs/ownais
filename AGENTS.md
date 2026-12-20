# Ownais standing orders

Every agent, in every session, reads this file, [coordination](docs/coordination.md), [the source code policy](docs/source-code-policy.md) and the architecture document of its application before doing anything. Never rely on memory of an earlier session or on chat history: the repository is the only source of truth.

1. Work only on the prompt you were given. Its front matter lists the tasks, owned paths, forbidden paths and required checks. Write only inside owned paths.
2. Shared contracts change only through the integrator ([coordination §4](docs/coordination.md#4-shared-contracts)). To change anything you do not own, add a `request` to your log and continue with a local stub.
3. Source code contains no comments of any kind ([policy](docs/source-code-policy.md)). Explanations go to Markdown in this repository.
4. A task is `done` only when every acceptance criterion has a recorded evidence item ([planning model](docs/planning-model.md#6-evidence)). Otherwise use `review`.
5. Record the session in `logs/<your-agent-id>.json` ([template](docs/templates/agent-log.md)) and end your answer with the Spanish handoff ([template](docs/templates/handoff.md)).
6. Never deploy, never push to production branches, never change Cloudflare, Masific or the Masific admin, and never create external resources. Publication belongs to the integrator after the owner's approval ([publication](docs/publication.md)).
7. Never use real credentials in files. Never commit secrets.
8. When implementation shows that the architecture is wrong or incomplete, stop that part, record a `decision` proposal or a `problem`, and follow [documentation standard §7](docs/documentation-standard.md#7-when-implementation-contradicts-the-architecture).
9. Text shown to the owner (titles, summaries, handoffs) is Spanish. Specifications, prompts, identifiers and keys are English.
