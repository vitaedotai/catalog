# Workflows

One folder per workflow template, holding one `workflow.json`. The folder name is the key. It is lowercase letters, digits and dashes, and it never changes: the app derives the template id (`tpl-<key>`) from it.

`workflow.schema.json` is the JSON Schema. `scripts/validate.mjs` checks the schema rules and the ones a schema cannot express (key equals folder name, unique keys, no unknown fields, a repeated step id may not carry two different settings).

## Fields

| Field | Required | Meaning |
| --- | --- | --- |
| `key` | yes | The folder name. |
| `label` | yes | Name on the template card. |
| `description` | yes | One or two sentences on the card. |
| `category` | yes | `Recruiting`, `New business` or `Admin`. |
| `order` | no | Integer, 1 or more. Position in the template gallery and in prompt matching; lower comes first, ties sort by key. |
| `version` | no | Integer, 1 or more. Bump when the workflow changes. |
| `aliases` | no | Lowercase words that match the template to a typed prompt. |
| `nodes` | yes | Steps in run order. The first is the trigger. Each is `{ "itemId": "<node id>", "settings": { ... } }`; `settings` is optional and layered over the node's defaults. |

Vitae runs the steps as an ordered list, so there are no positions or edges.

## Rules

- Values are final: a label, a description or a setting is written out here, not looked up in code.
- The Vitae app pins this folder at a commit and loads the pinned copy. If a pinned workflow names a step id the running app does not know, the app refuses that workflow and keeps loading the rest.
- Workflows the platform runs for itself (system workflows) stay in the app and are not catalog items.
