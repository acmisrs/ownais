import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, buildFromSources, compareOutput, ROOT, serialize, writeOutput } from "../tools/build.mjs";
import { composePrompt } from "../tools/lib/compose.mjs";
import { validate } from "../tools/lib/validate.mjs";
import { freshSources, hasError, prompt } from "./helpers.mjs";

test("two builds of the same sources are byte-identical", () => {
  const first = build(ROOT);
  const second = build(ROOT);
  assert.deepEqual(first.errors, []);
  assert.deepEqual([...first.files.keys()], [...second.files.keys()]);
  for (const [path, text] of first.files) assert.equal(second.files.get(path), text, path);
});

test("the generated data has no timestamps of the build and a stable digest", () => {
  const result = build(ROOT);
  const data = result.files.get("data/ownais.json");
  assert.match(JSON.parse(data).sourceDigest, /^[0-9a-f]{64}$/);
  assert.equal(data, serialize(result.plan));
  assert.ok(!/generatedAt|buildTime|builtAt/.test(data));
});

test("a change in any source changes the digest", () => {
  const sources = freshSources();
  const before = buildFromSources(sources).plan.sourceDigest;
  sources.inputs[0].text += " ";
  assert.notEqual(buildFromSources(sources).plan.sourceDigest, before);
});

test("check mode detects missing, outdated and unexpected files", () => {
  const result = build(ROOT);
  const output = mkdtempSync(join(tmpdir(), "ownais-check-"));
  try {
    writeOutput(ROOT, output, result.files);
    assert.deepEqual(compareOutput(ROOT, output, result.files), []);
    writeFileSync(join(output, "data/ownais.json"), "{}\n");
    writeFileSync(join(output, "extra.txt"), "x");
    rmSync(join(output, "styles.css"));
    const differences = compareOutput(ROOT, output, result.files);
    assert.ok(differences.includes("outdated data/ownais.json"));
    assert.ok(differences.includes("unexpected extra.txt"));
    assert.ok(differences.includes("missing styles.css"));
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});

test("the committed build/panel matches the sources", () => {
  const result = build(ROOT);
  assert.deepEqual(compareOutput(ROOT, "build/panel", result.files), []);
});

test("broken document links and anchors fail the build", () => {
  const sources = freshSources();
  sources.docs.push({ path: "docs/broken.md", text: "# Broken\n\n[a](missing.md) [b](progress.md#no-such-anchor) [c](progress.md#3-formula) `[d](ignored.md)`\n" });
  const result = buildFromSources(sources);
  assert.ok(hasError(result.errors, /broken link missing\.md/));
  assert.ok(hasError(result.errors, /broken anchor progress\.md#no-such-anchor/));
  assert.ok(!hasError(result.errors, /3-formula|ignored/));
});

test("documents need a title", () => {
  const sources = freshSources();
  sources.docs.push({ path: "docs/untitled.md", text: "No title\n" });
  assert.ok(hasError(buildFromSources(sources).errors, /missing "# " title/));
});

test("composed prompts are self-contained", () => {
  const sources = freshSources();
  const { resolved } = validate(sources);
  const record = resolved.prompts.get("PCN-P07");
  const text = composePrompt(record, { tasks: resolved.tasks, prompts: resolved.prompts, agents: resolved.agents });
  const source = prompt(sources, "PCN-P07");
  for (const taskId of source.meta.tasks) {
    assert.ok(text.includes(taskId));
    for (const criterion of resolved.tasks.get(taskId).task.acceptance) assert.ok(text.includes(criterion));
  }
  for (const path of source.meta.owns) assert.ok(text.includes(path));
  for (const section of ["Objective", "Required reading", "Deliverables", "Tests", "Handoff"]) assert.ok(text.includes(section));
  assert.ok(text.includes("logs/grok.json"));
});

test("future phases are excluded from the current figure", () => {
  const result = build(ROOT);
  const app = result.plan.applications.find((item) => item.id === "picnais");
  const futureTasks = app.tasks.filter((task) => task.scope === "future").length;
  const liveApps = result.plan.applications.filter((item) => item.listing !== "offtopic");
  const allFutureTasks = liveApps.reduce((sum, item) => sum + item.tasks.filter((task) => task.scope === "future").length, 0);
  assert.ok(futureTasks > 0);
  assert.equal(app.progress.current.tasks + app.progress.future.tasks, app.tasks.length);
  assert.equal(result.plan.progress.future.tasks, allFutureTasks);
});

test("the panel lists Simcas as the live application and keeps Picnais and Simuca offtopic", () => {
  const result = build(ROOT);
  assert.equal(result.plan.project.panel.primary, "simcas");
  assert.deepEqual(result.plan.project.panel.offtopic, ["picnais", "simuca"]);
  assert.equal(result.plan.applications.find((item) => item.id === "simcas").listing, "panel");
  assert.equal(result.plan.applications.find((item) => item.id === "picnais").listing, "offtopic");
  assert.equal(result.plan.applications.find((item) => item.id === "simuca").listing, "offtopic");
});

test("remaining Simcas prompts recommend a Gemini alternative model", () => {
  const result = build(ROOT);
  const simcas = result.plan.applications.find((item) => item.id === "simcas");
  for (const prompt of simcas.prompts) {
    if (prompt.status === "done") {
      assert.equal(prompt.recommendedModel, undefined, prompt.id);
      continue;
    }
    assert.ok(["Gemini Helium", "Gemini Carbon"].includes(prompt.recommendedModel), prompt.id);
    assert.ok(["High", "Extra"].includes(prompt.recommendedThinking), prompt.id);
    assert.ok(prompt.modelNote, prompt.id);
    assert.ok(prompt.text.includes(prompt.recommendedModel), prompt.id);
  }
});
