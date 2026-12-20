import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parseFrontMatter } from "./frontmatter.mjs";

export function readText(root, path) {
  return readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
}

export function readJSON(root, path) {
  try {
    return JSON.parse(readText(root, path));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
}

export function listFiles(root, directory, extensions) {
  const base = join(root, directory);
  if (!existsSync(base)) return [];
  const found = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      if (name.startsWith(".")) continue;
      const path = join(folder, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (!extensions || extensions.some((extension) => name.endsWith(extension))) found.push(relative(root, path).split(sep).join("/"));
    }
  };
  walk(base);
  return found.sort();
}

export function loadSources(root) {
  const project = readJSON(root, "ownais.json");
  const agents = readJSON(root, "agents/agents.json");
  const applications = (project.applications ?? []).map((id) => {
    const base = `apps/${id}`;
    const prompts = listFiles(root, `${base}/prompts`, [".md"]).map((source) => ({ source, ...parseFrontMatter(readText(root, source), source) }));
    return {
      app: readJSON(root, `${base}/app.json`),
      phases: readJSON(root, `${base}/plan/phases.json`),
      tasks: readJSON(root, `${base}/plan/tasks.json`),
      prompts,
    };
  });
  const logs = listFiles(root, "logs", [".json"]).map((source) => ({ source, data: readJSON(root, source) }));
  const docs = ["README.md", "AGENTS.md", ...listFiles(root, "docs", [".md"]), ...(project.applications ?? []).flatMap((id) => listFiles(root, `apps/${id}/docs`, [".md"]))]
    .filter((path) => existsSync(join(root, path)))
    .map((path) => ({ path, text: readText(root, path) }));
  const panel = listFiles(root, "panel").map((path) => ({ path, text: readText(root, path) }));
  const inputs = [...new Set(["ownais.json", "agents/agents.json", ...(project.applications ?? []).flatMap((id) => [`apps/${id}/app.json`, `apps/${id}/plan/phases.json`, `apps/${id}/plan/tasks.json`]), ...applications.flatMap((entry) => entry.prompts.map((prompt) => prompt.source)), ...logs.map((log) => log.source), ...docs.map((doc) => doc.path), ...panel.map((file) => file.path)])].sort();
  return { project, agents, applications, logs, docs, panel, inputs: inputs.map((path) => ({ path, text: readText(root, path) })) };
}
