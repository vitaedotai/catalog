# Vitae catalog

Open workflow templates for [Vitae.ai](https://vitae.ai). Read them, copy them, change them and send a pull request. The Vitae app loads this catalog at a pinned commit.

## What is here

| Folder | What it holds |
| --- | --- |
| `workflows/` | One folder per workflow template: `workflows/<key>/workflow.json`. 18 templates today, across Recruiting, New business and Admin. |
| `scripts/` | `validate.mjs`, the check CI runs on every pull request. |

Recruiter skills (instructions for an AI assistant) are not here. They live in [vitaedotai/skills](https://github.com/vitaedotai/skills).

## Experiment

1. Copy a folder under `workflows/`, for example `workflows/exec-search/`, to a new folder named after your workflow (lowercase letters, digits and dashes).
2. Edit `workflow.json`. Set `key` to the folder name. List the steps in run order under `nodes`; the first step is the trigger.
3. Run `node scripts/validate.mjs`. It prints `workflows: N valid` or the exact problem.
4. Open a pull request against `main`. Do not push to `main`.

The format is in [`workflows/README.md`](workflows/README.md) and [`workflows/workflow.schema.json`](workflows/workflow.schema.json).

## How the app uses it

The Vitae app does not fetch this repository while it runs. It pins one commit, copies `workflows/` into its own repository with a hash per file, and compiles the result in. After a catalog change merges, the app repository pins the new commit and deploys. A step id the running app does not know makes the app refuse that one workflow and load the rest.

## License

MIT. See [LICENSE](LICENSE).
