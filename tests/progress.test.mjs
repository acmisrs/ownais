import { test } from "node:test";
import assert from "node:assert/strict";
import { computeProgress, contributionOf, measure, phaseStatus, weightOf } from "../tools/lib/progress.mjs";

const item = (complexity, status, extra = {}) => ({ id: `${complexity}-${status}`, application: "app", phase: "APP-F0", module: "MOD", group: "Grupo", owner: "claude", scope: "current", complexity, status, ...extra });

test("complexity weights follow S1 M2 L3 XL5", () => {
  assert.deepEqual(["S", "M", "L", "XL"].map(weightOf), [1, 2, 3, 5]);
  assert.throws(() => weightOf("XXL"));
});

test("status contributions and cancelled exclusion", () => {
  assert.equal(contributionOf("done"), 1);
  assert.equal(contributionOf("review"), 0.75);
  assert.equal(contributionOf("in-progress"), 0.5);
  assert.equal(contributionOf("blocked"), 0);
  assert.equal(contributionOf("pending"), 0);
  assert.equal(contributionOf("cancelled"), null);
  assert.throws(() => contributionOf("unknown"));
});

test("documented example gives 58.3 percent", () => {
  const result = measure([item("M", "done"), item("L", "in-progress"), item("S", "pending")]);
  assert.equal(result.weight, 6);
  assert.equal(result.earned, 3.5);
  assert.equal(result.percent, 58.3);
});

test("review counts three quarters and blocked counts nothing", () => {
  assert.equal(measure([item("S", "review"), item("S", "blocked")]).percent, 37.5);
});

test("cancelled tasks leave numerator and denominator", () => {
  const result = measure([item("XL", "cancelled"), item("S", "done")]);
  assert.equal(result.percent, 100);
  assert.equal(result.counted, 1);
  assert.equal(result.counts.cancelled, 1);
});

test("an empty or fully cancelled set has no percentage", () => {
  assert.equal(measure([]).percent, null);
  assert.equal(measure([item("M", "cancelled")]).percent, null);
});

test("percentages round half up to one decimal without float drift", () => {
  assert.equal(measure([item("S", "done"), item("S", "pending"), item("S", "pending")]).percent, 33.3);
  assert.equal(measure([item("S", "done"), item("S", "done"), item("S", "pending")]).percent, 66.7);
  assert.equal(measure([item("XL", "review"), item("L", "in-progress"), item("M", "done")]).percent, 72.5);
  assert.equal(measure([item("S", "review"), item("S", "pending"), item("S", "pending")]).percent, 25);
  assert.equal(measure([item("S", "in-progress"), item("S", "pending"), item("S", "pending")]).percent, 16.7);
});

test("aggregations by application, phase, module, group and agent; future excluded from current", () => {
  const items = [
    item("M", "done", { owner: "claude" }),
    item("L", "in-progress", { owner: "grok", module: "OTR", group: "Otro" }),
    item("XL", "pending", { owner: "gemini", phase: "APP-F9", scope: "future", module: "FUT" }),
    item("S", "done", { application: "second", phase: "SEC-F0", owner: "grok" }),
  ];
  const progress = computeProgress(items);
  assert.equal(progress.overall.weight, 6);
  assert.equal(progress.overall.percent, 75);
  assert.equal(progress.future.percent, 0);
  assert.equal(progress.future.weight, 5);
  assert.equal(progress.applications.app.current.percent, 70);
  assert.equal(progress.applications.app.future.weight, 5);
  assert.equal(progress.applications.app.phases["APP-F0"].percent, 70);
  assert.equal(progress.applications.app.phases["APP-F9"].percent, 0);
  assert.equal(progress.applications.app.modules.MOD.percent, 100);
  assert.equal(progress.applications.app.modules.FUT, undefined);
  assert.equal(progress.applications.app.groups["OTR/Otro"].percent, 50);
  assert.equal(progress.agents.grok.percent, 62.5);
  assert.equal(progress.agents.gemini, undefined);
  assert.equal(progress.applications.second.current.percent, 100);
});

test("phase status is derived from its tasks", () => {
  assert.equal(phaseStatus([]), "pending");
  assert.equal(phaseStatus([{ status: "pending" }]), "pending");
  assert.equal(phaseStatus([{ status: "done" }, { status: "cancelled" }]), "done");
  assert.equal(phaseStatus([{ status: "done" }, { status: "blocked" }]), "blocked");
  assert.equal(phaseStatus([{ status: "review" }, { status: "pending" }]), "active");
});
