import { loadSources } from "../tools/lib/load.mjs";
import { validate } from "../tools/lib/validate.mjs";
import { ROOT } from "../tools/build.mjs";

const pristine = loadSources(ROOT);

export function freshSources() {
  return structuredClone(pristine);
}

export function freshSourcesWithoutLogs() {
  const sources = structuredClone(pristine);
  for (const entry of sources.logs) entry.data.sessions = [];
  return sources;
}

export function picnais(sources) {
  return sources.applications.find((entry) => entry.app.id === "picnais");
}

export function task(sources, id) {
  return picnais(sources).tasks.tasks.find((item) => item.id === id);
}

export function prompt(sources, id) {
  return picnais(sources).prompts.find((item) => item.meta.id === id);
}

export function addSession(sources, agent, statusChanges, extra = {}) {
  const log = sources.logs.find((entry) => entry.data.agent === agent);
  const number = log.data.sessions.length + 1;
  log.data.sessions.push({
    id: `${agent}-2027-01-05-${number}`,
    date: "2027-01-05",
    model: "Test model",
    tool: "Test tool",
    tasks: [...new Set(statusChanges.map((change) => change.task))],
    statusChanges,
    summary: "Sesión de prueba.",
    handoff: "Hecho: prueba. Pendiente: nada. Bloqueos: ninguno. Decisiones: ninguna. Siguiente paso: ninguno.",
    ...extra,
  });
  return log;
}

export function at(minute) {
  return `2027-01-05T10:${String(minute).padStart(2, "0")}:00+01:00`;
}

export function evidenceFor(sources, id) {
  return task(sources, id).acceptance.map((_, index) => ({ criterion: index + 1, kind: "command", value: "npm test", result: "passed" }));
}

export function errorsOf(sources) {
  return validate(sources).errors;
}

export function hasError(errors, pattern) {
  return errors.some((error) => pattern.test(error));
}
