export const SCHEMA_VERSION = 1;
export const GENERATOR = { name: "ownais-builder", version: "1.0.0", schemaVersion: SCHEMA_VERSION };

export const STATUSES = ["pending", "in-progress", "review", "blocked", "done", "cancelled"];

export const TRANSITIONS = {
  pending: ["in-progress", "blocked", "cancelled"],
  "in-progress": ["review", "blocked", "pending", "cancelled"],
  review: ["done", "in-progress"],
  blocked: ["in-progress", "pending", "cancelled"],
  done: ["in-progress"],
  cancelled: ["pending"],
};

export const PRIORITIES = ["P0", "P1", "P2"];
export const COMPLEXITIES = ["S", "M", "L", "XL"];
export const SCOPES = ["current", "future"];
export const EVIDENCE_KINDS = ["command", "test", "file", "commit", "review", "measurement", "url"];
export const PROMPT_SECTIONS = ["Objective", "Required reading", "Deliverables", "Tests", "Handoff"];

export const PATTERNS = {
  application: /^[a-z][a-z0-9-]{1,31}$/,
  prefix: /^[A-Z]{2,4}$/,
  agent: /^[a-z][a-z0-9-]{1,31}$/,
  module: /^[A-Z]{2,4}$/,
  phase: /^[A-Z]{2,4}-F\d{1,2}$/,
  task: /^[A-Z]{2,4}-[A-Z]{2,4}-\d{2}$/,
  prompt: /^[A-Z]{2,4}-P\d{2}$/,
  group: /^G\d{1,2}$/,
  session: /^[a-z][a-z0-9-]*-\d{4}-\d{2}-\d{2}-\d+$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  instant: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/,
};
