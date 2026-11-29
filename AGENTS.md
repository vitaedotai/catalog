# Maintaining the Vitae catalog

This repository is the source of the Vitae workflow templates. The Vitae app pins a commit of it (see README.md). Keep product code, customer data and secrets out of it.

- Change the catalog by pull request only. Never push to `main`. Run `node scripts/validate.mjs` first; CI runs the same check.
- A workflow lives in `workflows/<key>/workflow.json`. The folder name is the key and never changes once the app has used it, because the app derives the template id (`tpl-<key>`) and its database row from it.
- Values are final. Write the label, description and settings out; nothing is looked up in code.
- `nodes[].itemId` must be a node id from the Vitae node catalog (`packages/interfaces/src/workflow-node-catalog.data.ts` in the app repository). This repository cannot check that, so the app refuses a workflow with an unknown id. Check the id in the app before adding a step.
- Allowed top-level entries are `.github`, `scripts`, `workflows`, `AGENTS.md`, `LICENSE` and `README.md`. `scripts/validate.mjs` enforces this. Add a folder only by changing that list in the same pull request.
- Bump a workflow's `version` when its steps or settings change.
- Keep this file the only instruction file. Do not add a CLAUDE.md.
