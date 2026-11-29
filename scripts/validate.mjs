#!/usr/bin/env node
// Validates the whole catalog. Dependency-free, run by CI on every pull request:
//   node scripts/validate.mjs
// Prints "<folder>: N valid" per folder and exits 1 on the first run that finds a problem.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const KEY_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const CATEGORIES = ['Recruiting', 'New business', 'Admin'];
const WORKFLOW_FIELDS = [
  'key',
  'label',
  'category',
  'description',
  'order',
  'version',
  'aliases',
  'nodes',
];
const NODE_FIELDS = ['itemId', 'settings'];
const ALLOWED_TOP_LEVEL = new Set([
  '.git',
  '.github',
  '.gitignore',
  'AGENTS.md',
  'LICENSE',
  'README.md',
  'scripts',
  'workflows',
]);

const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim() === value && value !== '';

function readJson(path, where) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(where, `not valid JSON (${error.message})`);
    return null;
  }
}

function checkTopLevel() {
  for (const name of readdirSync(root)) {
    if (!ALLOWED_TOP_LEVEL.has(name)) fail(name, 'top-level entry is not allowed (see AGENTS.md)');
  }
}

function checkWorkflow(workflow, key, where) {
  if (!isRecord(workflow)) return fail(where, 'must be a JSON object');
  for (const field of Object.keys(workflow)) {
    if (!WORKFLOW_FIELDS.includes(field)) fail(where, `unknown field "${field}"`);
  }
  if (workflow.key !== key) fail(where, `"key" must equal the folder name "${key}"`);
  for (const field of ['label', 'description']) {
    if (!isText(workflow[field])) fail(where, `"${field}" must be a non-empty trimmed string`);
  }
  if (!CATEGORIES.includes(workflow.category)) {
    fail(where, `"category" must be one of ${CATEGORIES.join(', ')}`);
  }
  for (const field of ['order', 'version']) {
    const value = workflow[field];
    if (value !== undefined && !(Number.isInteger(value) && value >= 1)) {
      fail(where, `"${field}" must be an integer of 1 or more`);
    }
  }
  if (workflow.aliases !== undefined) {
    const aliases = workflow.aliases;
    if (!Array.isArray(aliases) || aliases.some((alias) => !isText(alias) || alias !== alias.toLowerCase())) {
      fail(where, '"aliases" must be an array of lowercase non-empty strings');
    }
  }
  if (!Array.isArray(workflow.nodes) || workflow.nodes.length === 0) {
    return fail(where, '"nodes" must be a non-empty array');
  }
  const settingsByItem = new Map();
  workflow.nodes.forEach((node, index) => {
    const at = `${where} nodes[${index}]`;
    if (!isRecord(node)) return fail(at, 'must be a JSON object');
    for (const field of Object.keys(node)) {
      if (!NODE_FIELDS.includes(field)) fail(at, `unknown field "${field}"`);
    }
    if (typeof node.itemId !== 'string' || !KEY_PATTERN.test(node.itemId)) {
      return fail(at, '"itemId" must match ^[a-z0-9][a-z0-9-]*$');
    }
    if (node.settings !== undefined && !isRecord(node.settings)) {
      fail(at, '"settings" must be an object');
    }
    // The app keeps one settings object per node id, so a repeated id may not disagree with itself.
    const settings = JSON.stringify(node.settings ?? null);
    if (settingsByItem.has(node.itemId) && settingsByItem.get(node.itemId) !== settings) {
      fail(at, `"${node.itemId}" appears twice with different settings`);
    }
    settingsByItem.set(node.itemId, settings);
  });
}

function checkWorkflows() {
  const dir = join(root, 'workflows');
  if (!existsSync(dir)) return fail('workflows', 'folder is missing');
  const keys = new Set();
  let valid = 0;
  for (const entry of readdirSync(dir).sort()) {
    const path = join(dir, entry);
    if (!statSync(path).isDirectory()) {
      if (entry !== 'README.md' && entry !== 'workflow.schema.json') {
        fail(`workflows/${entry}`, 'only README.md and workflow.schema.json may sit next to workflow folders');
      }
      continue;
    }
    const where = `workflows/${entry}`;
    if (!KEY_PATTERN.test(entry)) fail(where, 'folder name must match ^[a-z0-9][a-z0-9-]*$');
    if (keys.has(entry)) fail(where, 'duplicate key');
    keys.add(entry);
    const files = readdirSync(path);
    for (const file of files) {
      if (file !== 'workflow.json') fail(`${where}/${file}`, 'only workflow.json is allowed in a workflow folder');
    }
    if (!files.includes('workflow.json')) {
      fail(where, 'workflow.json is missing');
      continue;
    }
    const before = problems.length;
    const workflow = readJson(join(path, 'workflow.json'), `${where}/workflow.json`);
    if (workflow) checkWorkflow(workflow, entry, `${where}/workflow.json`);
    if (problems.length === before) valid += 1;
  }
  console.log(`workflows: ${valid} valid`);
}

checkTopLevel();
checkWorkflows();

if (problems.length > 0) {
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(`${problems.length} problem(s) found`);
  process.exit(1);
}
