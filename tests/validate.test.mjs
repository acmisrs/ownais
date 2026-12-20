import { test } from "node:test";
import assert from "node:assert/strict";
import { validate } from "../tools/lib/validate.mjs";
import { addSession, at, errorsOf, evidenceFor, freshSources, freshSourcesWithoutLogs, hasError, picnais, prompt, task } from "./helpers.mjs";

test("the canonical sources validate without errors", () => {
  const result = validate(freshSources());
  assert.deepEqual(result.errors, []);
});

test("every current-scope task is covered by exactly one prompt or has an owner", () => {
  const { resolved } = validate(freshSources());
  for (const record of resolved.tasks.values()) {
    if (record.phase.scope !== "current") continue;
    assert.ok(record.owner, `${record.task.id} has no owner`);
    assert.ok(record.task.acceptance.length > 0, `${record.task.id} has no acceptance criteria`);
  }
});

test("duplicate task ids are rejected", () => {
  const sources = freshSources();
  const tasks = picnais(sources).tasks.tasks;
  tasks.push({ ...structuredClone(tasks[0]) });
  assert.ok(hasError(errorsOf(sources), /duplicate id PCN-PLN-01/));
});

test("unknown task dependencies are rejected", () => {
  const sources = freshSources();
  task(sources, "PCN-FND-05").dependsOn = ["PCN-FND-99"];
  assert.ok(hasError(errorsOf(sources), /unknown dependency PCN-FND-99/));
});

test("task dependency cycles are rejected", () => {
  const sources = freshSources();
  task(sources, "PCN-PLN-01").dependsOn = ["PCN-PLN-03"];
  assert.ok(hasError(errorsOf(sources), /dependency cycle .*PCN-PLN-01/));
});

test("phase dependencies must point to lower orders and cannot cycle", () => {
  const sources = freshSources();
  picnais(sources).phases.phases.find((phase) => phase.id === "PCN-F0").dependsOn = ["PCN-F1"];
  const errors = errorsOf(sources);
  assert.ok(hasError(errors, /dependency PCN-F1 must have a lower order/));
  assert.ok(hasError(errors, /phases: dependency cycle/));
});

test("tasks cannot depend on later phases", () => {
  const sources = freshSources();
  task(sources, "PCN-CTR-01").dependsOn = ["PCN-PRF-01"];
  assert.ok(hasError(errorsOf(sources), /dependency PCN-PRF-01 is in a later phase/));
});

test("current work cannot depend on future scope", () => {
  const sources = freshSources();
  task(sources, "PCN-QLT-07").dependsOn = ["PCN-CAL-03"];
  assert.ok(hasError(errorsOf(sources), /future task PCN-CAL-03|later phase/));
});

test("prompt prerequisite cycles are rejected", () => {
  const sources = freshSources();
  prompt(sources, "PCN-P01").meta.prerequisites = ["PCN-P04"];
  assert.ok(hasError(errorsOf(sources), /prerequisite cycle|must be in an earlier phase or group/));
});

test("parallel prompts cannot own overlapping paths", () => {
  const sources = freshSources();
  const left = prompt(sources, "PCN-P02");
  const right = prompt(sources, "PCN-P03");
  assert.equal(left.meta.group, right.meta.group);
  right.meta.owns = [...right.meta.owns, `${left.meta.owns[0]}/Nested`];
  assert.ok(hasError(errorsOf(sources), /parallel ownership conflict/));
});

test("prompt agents must hold the prompt role", () => {
  const sources = freshSources();
  prompt(sources, "PCN-P03").meta.role = "integrator";
  assert.ok(hasError(errorsOf(sources), /agent grok does not have role integrator/));
});

test("prompts need every required section", () => {
  const sources = freshSources();
  const target = prompt(sources, "PCN-P07");
  target.body = target.body.replace("## Handoff", "## Notes");
  assert.ok(hasError(errorsOf(sources), /missing section "## Handoff"/));
});

test("a task can be covered by only one prompt", () => {
  const sources = freshSources();
  prompt(sources, "PCN-P03").meta.tasks = [...prompt(sources, "PCN-P03").meta.tasks, ...prompt(sources, "PCN-P02").meta.tasks.slice(0, 1)];
  assert.ok(hasError(errorsOf(sources), /is already covered by/));
});

test("status may not be written in tasks.json", () => {
  const sources = freshSources();
  task(sources, "PCN-FND-02").status = "done";
  assert.ok(hasError(errorsOf(sources), /status is derived from agent logs/));
});

test("statuses are derived from ordered log transitions", () => {
  const sources = freshSourcesWithoutLogs();
  addSession(sources, "acmis", [
    { task: "PCN-FND-01", from: "pending", to: "in-progress", at: at(1) },
    { task: "PCN-FND-01", from: "in-progress", to: "review", at: at(2) },
    { task: "PCN-FND-01", from: "review", to: "done", at: at(3), evidence: evidenceFor(sources, "PCN-FND-01") },
  ]);
  const { errors, resolved } = validate(sources);
  assert.deepEqual(errors, []);
  const record = resolved.tasks.get("PCN-FND-01");
  assert.equal(record.status, "done");
  assert.deepEqual(record.history.map((change) => change.to), ["in-progress", "review", "done"]);
});

test("transitions outside the allowed table are rejected", () => {
  const sources = freshSourcesWithoutLogs();
  addSession(sources, "acmis", [{ task: "PCN-FND-01", from: "pending", to: "done", at: at(1), evidence: evidenceFor(sources, "PCN-FND-01") }]);
  assert.ok(hasError(errorsOf(sources), /transition pending -> done is not allowed/));
});

test("a change must start from the current status", () => {
  const sources = freshSourcesWithoutLogs();
  addSession(sources, "acmis", [{ task: "PCN-FND-01", from: "review", to: "done", at: at(1), evidence: evidenceFor(sources, "PCN-FND-01") }]);
  assert.ok(hasError(errorsOf(sources), /from review does not match current status pending/));
});

test("done requires evidence for every acceptance criterion", () => {
  const sources = freshSourcesWithoutLogs();
  addSession(sources, "acmis", [
    { task: "PCN-FND-01", from: "pending", to: "in-progress", at: at(1) },
    { task: "PCN-FND-01", from: "in-progress", to: "review", at: at(2) },
    { task: "PCN-FND-01", from: "review", to: "done", at: at(3), evidence: evidenceFor(sources, "PCN-FND-01").slice(1) },
  ]);
  assert.ok(hasError(errorsOf(sources), /PCN-FND-01 cannot be done: no evidence for acceptance criteria 1/));
});

test("done requires finished dependencies", () => {
  const sources = freshSourcesWithoutLogs();
  const { resolved } = validate(sources);
  const target = [...resolved.tasks.values()].find((record) => record.status === "pending" && (record.task.dependsOn ?? []).some((id) => resolved.tasks.get(id).status === "pending"));
  const id = target.task.id;
  addSession(sources, "claude", [
    { task: id, from: "pending", to: "in-progress", at: at(1) },
    { task: id, from: "in-progress", to: "review", at: at(2) },
    { task: id, from: "review", to: "done", at: at(3), evidence: evidenceFor(sources, id) },
  ]);
  assert.ok(hasError(errorsOf(sources), new RegExp(`${id} cannot be done before its dependencies`)));
});

test("blocking a task needs a note", () => {
  const sources = freshSourcesWithoutLogs();
  addSession(sources, "acmis", [{ task: "PCN-FND-01", from: "pending", to: "blocked", at: at(1) }]);
  assert.ok(hasError(errorsOf(sources), /blocked transition needs a note/));
});

test("starting before dependencies are done is a warning, not an error", () => {
  const sources = freshSourcesWithoutLogs();
  addSession(sources, "claude", [{ task: "PCN-FND-05", from: "pending", to: "in-progress", at: at(1) }]);
  const result = validate(sources);
  assert.ok(!hasError(result.errors, /PCN-FND-05/));
  assert.ok(result.warnings.some((warning) => /PCN-FND-05 started before dependencies/.test(warning)));
});

test("log entries reference known tasks and agents", () => {
  const sources = freshSources();
  addSession(sources, "grok", [{ task: "PCN-XXX-01", from: "pending", to: "in-progress", at: at(1) }], { requests: [{ id: "R-1", to: "nobody", text: "?", status: "open" }] });
  const errors = errorsOf(sources);
  assert.ok(hasError(errors, /unknown task PCN-XXX-01/));
  assert.ok(hasError(errors, /request R-1 to unknown agent nobody/));
});
