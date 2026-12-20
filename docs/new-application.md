# Starting a new Ownais application

From an empty code repository to a published construction plan. Picnais followed these steps; its files are the reference examples.

## 1. Choose identifiers

Pick an application id (lowercase slug) and a unique prefix of 2 to 4 capitals. Check `ownais.json` and every `apps/*/app.json` for collisions. They never change afterwards.

## 2. Create the application record

1. Add the id to `applications` in `ownais.json`.
2. Create `apps/<id>/app.json` with `schemaVersion`, `id`, `name`, `prefix`, Spanish `description`, `codeRepository`, `architecture`, `platforms` (each `current` or `future`), `modules` and `docs`. Copy the shape of `apps/picnais/app.json`.

## 3. Write the documents

In this order, using the [documentation standard](documentation-standard.md): product vision, requirements, architecture specification, platform specifications, ADRs for every decision that is not obvious, repository layout of the code repository (module folders that prompts will own), contract gaps.

## 4. Plan

1. `plan/phases.json`: phase `<PREFIX>-F0` is always foundations (repository, build, tests, source check, CI). Freeze shared contracts in the next phase before parallel implementation. Mark future platforms with `scope: "future"`.
2. `plan/tasks.json`: every task with module, group, phase, priority, complexity and at least one measurable acceptance criterion. Owner decisions are tasks owned by the human owner.
3. `prompts/`: group tasks into prompts; prompts in the same phase and group run in parallel and must own disjoint paths. Prerequisites must be in an earlier group or phase.

## 5. Code repository

Create the code repository (private) only with the owner's approval. Its foundations prompt installs the comment check of the [source code policy](source-code-policy.md) before any feature code.

## 6. Build and publish

Run `npm run build` and `npm run verify`, fix every error, commit, then follow [publication](publication.md). The Ownais panel lists the new application automatically and the Masific Worker needs no change, but the admin sidebar does: add `['<id>', '<Name>']` to `SITES.ownais.tabs` in `acmisrs/plasmia` (`public/admin/admin.js`), raise the `admin.js?v=` number in `public/admin/index.html`, update `test/ownais.test.js`, merge and deploy Plasmia with `npx wrangler deploy`. The application then opens at `https://masific.com/admin#ownais/<id>`. Historical applications can stay listed in `ownais.json` and move to `panel.offtopic` so they appear only inside the host application's Offtopic section.
