import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { findComments, languageOf } from "./lib/comments.mjs";
import { listFiles } from "./lib/load.mjs";
import { ROOT } from "./build.mjs";

export function checkSource(root, policy, extraFiles = []) {
  const exempt = new Set(policy.exempt ?? []);
  const paths = [...new Set([...[...policy.authored, ...policy.generated].flatMap((directory) => listFiles(root, directory)), ...extraFiles])].filter((path) => !exempt.has(path)).sort();
  const violations = [];
  let checked = 0;
  for (const path of paths) {
    const language = languageOf(path);
    if (!language) continue;
    checked += 1;
    for (const comment of findComments(readFileSync(join(root, path), "utf8"), language)) violations.push(`${path}:${comment.line}: ${comment.kind} comment`);
  }
  return { checked, violations };
}

function main(argv) {
  const rootIndex = argv.indexOf("--root");
  const root = rootIndex >= 0 ? resolve(argv[rootIndex + 1]) : ROOT;
  const policyIndex = argv.indexOf("--policy");
  const policy = JSON.parse(readFileSync(policyIndex >= 0 ? resolve(argv[policyIndex + 1]) : join(ROOT, "source-policy.json"), "utf8"));
  const files = argv.filter((argument, index) => !argument.startsWith("--") && !["--root", "--policy"].includes(argv[index - 1]));
  const { checked, violations } = checkSource(root, policy, files);
  for (const violation of violations) console.error(`error: ${violation}`);
  if (violations.length) {
    console.error(`source policy failed: ${violations.length} comment(s) in ${checked} file(s); explanations belong in Markdown`);
    return 1;
  }
  console.log(`source policy ok: ${checked} file(s) without comments`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
