import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compose } from "./lib/compose.mjs";
import { listFiles, loadSources } from "./lib/load.mjs";
import { validate } from "./lib/validate.mjs";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_OUTPUT = "build/panel";

export function serialize(value) {
  return `${JSON.stringify(value, null, 1)}\n`;
}

export function buildFromSources(sources) {
  const validation = validate(sources);
  if (validation.errors.length) return { errors: validation.errors, warnings: validation.warnings, files: null };
  const { plan, docs, errors } = compose(sources, validation);
  if (errors.length) return { errors, warnings: validation.warnings, files: null };
  const files = new Map();
  for (const file of sources.panel) files.set(file.path.replace(/^panel\//, ""), file.text);
  files.set("data/ownais.json", serialize(plan));
  files.set("data/docs.json", serialize(docs));
  return { errors: [], warnings: validation.warnings, files, plan, docs };
}

export function build(root = ROOT) {
  let sources;
  try {
    sources = loadSources(root);
  } catch (error) {
    return { errors: [error.message], warnings: [], files: null };
  }
  return buildFromSources(sources);
}

export function compareOutput(root, output, files) {
  const differences = [];
  const base = isAbsolute(output) ? output : join(root, output);
  for (const [path, text] of files) {
    const target = join(base, path);
    if (!existsSync(target)) differences.push(`missing ${path}`);
    else if (readFileSync(target, "utf8") !== text) differences.push(`outdated ${path}`);
  }
  for (const path of listFiles(base, ".")) if (!files.has(path)) differences.push(`unexpected ${path}`);
  return differences;
}

export function writeOutput(root, output, files) {
  const base = isAbsolute(output) ? output : join(root, output);
  rmSync(base, { recursive: true, force: true });
  for (const [path, text] of files) {
    mkdirSync(dirname(join(base, path)), { recursive: true });
    writeFileSync(join(base, path), text);
  }
}

function main(argv) {
  const check = argv.includes("--check");
  const outputIndex = argv.indexOf("--out");
  const output = outputIndex >= 0 ? argv[outputIndex + 1] : DEFAULT_OUTPUT;
  const result = build(ROOT);
  for (const warning of result.warnings) console.warn(`warning: ${warning}`);
  if (result.errors.length) {
    for (const error of result.errors) console.error(`error: ${error}`);
    console.error(`ownais build failed with ${result.errors.length} error(s)`);
    return 1;
  }
  const summary = `${result.plan.applications.length} application(s), ${result.plan.applications.reduce((sum, app) => sum + app.tasks.length, 0)} tasks, ${result.plan.applications.reduce((sum, app) => sum + app.prompts.length, 0)} prompts, ${result.docs.docs.length} docs, overall ${result.plan.progress.overall.percent}%`;
  if (check) {
    const differences = compareOutput(ROOT, output, result.files);
    if (differences.length) {
      for (const difference of differences) console.error(`error: ${difference}`);
      console.error(`ownais verify failed: ${output} is not the output of the current sources; run npm run build`);
      return 1;
    }
    console.log(`ownais verify ok: ${summary}`);
    return 0;
  }
  writeOutput(ROOT, output, result.files);
  console.log(`ownais build ok -> ${output}: ${summary}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
