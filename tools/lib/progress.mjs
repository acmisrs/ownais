export const WEIGHTS = { S: 1, M: 2, L: 3, XL: 5 };
export const CONTRIBUTIONS = { pending: 0, blocked: 0, "in-progress": 0.5, review: 0.75, done: 1 };

export function weightOf(complexity) {
  const weight = WEIGHTS[complexity];
  if (!weight) throw new Error(`unknown complexity ${complexity}`);
  return weight;
}

export function contributionOf(status) {
  if (status === "cancelled") return null;
  const contribution = CONTRIBUTIONS[status];
  if (contribution === undefined) throw new Error(`unknown status ${status}`);
  return contribution;
}

export function measure(items) {
  const counts = { pending: 0, "in-progress": 0, review: 0, blocked: 0, done: 0, cancelled: 0 };
  let weight = 0;
  let earnedUnits = 0;
  for (const item of items) {
    counts[item.status] = (counts[item.status] ?? 0) + 1;
    const contribution = contributionOf(item.status);
    if (contribution === null) continue;
    const itemWeight = weightOf(item.complexity);
    weight += itemWeight;
    earnedUnits += itemWeight * Math.round(contribution * 100);
  }
  const earned = earnedUnits / 100;
  return {
    tasks: items.length,
    counted: items.length - counts.cancelled,
    weight,
    earned,
    percent: weight === 0 ? null : roundPercent(earnedUnits, weight),
    counts,
  };
}

export function roundPercent(earnedUnits, weight) {
  return Math.round((earnedUnits * 10) / weight) / 10;
}

function groupBy(items, key) {
  const groups = new Map();
  for (const item of items) {
    const value = key(item);
    if (value === null || value === undefined) continue;
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(item);
  }
  return Object.fromEntries([...groups].sort(([a], [b]) => String(a).localeCompare(String(b))).map(([value, list]) => [value, measure(list)]));
}

export function computeProgress(items) {
  const current = items.filter((item) => item.scope === "current");
  const future = items.filter((item) => item.scope === "future");
  const applications = {};
  for (const application of [...new Set(items.map((item) => item.application))].sort()) {
    const own = items.filter((item) => item.application === application);
    const ownCurrent = own.filter((item) => item.scope === "current");
    applications[application] = {
      current: measure(ownCurrent),
      future: measure(own.filter((item) => item.scope === "future")),
      phases: groupBy(own, (item) => item.phase),
      modules: groupBy(ownCurrent, (item) => item.module),
      groups: groupBy(ownCurrent, (item) => `${item.module}/${item.group}`),
      agents: groupBy(ownCurrent, (item) => item.owner),
    };
  }
  return {
    overall: measure(current),
    future: measure(future),
    applications,
    agents: groupBy(current, (item) => item.owner),
  };
}

export function phaseStatus(items) {
  const counted = items.filter((item) => item.status !== "cancelled");
  if (counted.length === 0) return "pending";
  if (counted.every((item) => item.status === "done")) return "done";
  if (counted.some((item) => item.status === "blocked")) return "blocked";
  if (counted.some((item) => item.status !== "pending")) return "active";
  return "pending";
}
