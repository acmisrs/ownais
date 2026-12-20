import { findCycles, pathsOverlap, validOwnedPath } from "./graph.mjs";
import { sections } from "./frontmatter.mjs";
import { COMPLEXITIES, EVIDENCE_KINDS, PATTERNS, PRIORITIES, PROMPT_SECTIONS, SCHEMA_VERSION, SCOPES, STATUSES, TRANSITIONS } from "./model.mjs";

export function validate(sources) {
  const errors = [];
  const warnings = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);
  const ids = new Map();
  const claim = (id, where) => {
    if (ids.has(id)) fail(where, `duplicate id ${id} (already used by ${ids.get(id)})`);
    else ids.set(id, where);
  };
  const required = (object, fields, where, mayBeEmpty = []) => {
    for (const field of fields) {
      const value = object?.[field];
      const empty = value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0 && !mayBeEmpty.includes(field));
      if (empty) fail(where, `missing required field ${field}`);
    }
  };
  const schema = (object, where) => {
    if (object?.schemaVersion !== SCHEMA_VERSION) fail(where, `schemaVersion must be ${SCHEMA_VERSION}`);
  };

  const { project, agents: registry } = sources;
  schema(project, "ownais.json");
  required(project, ["id", "name", "version", "description", "repository", "applications"], "ownais.json");
  if (!/^\d+\.\d+\.\d+$/.test(project.version ?? "")) fail("ownais.json", "version must be semantic (x.y.z)");
  const listed = new Set(project.applications ?? []);
  const panel = project.panel ?? {};
  const offtopic = panel.offtopic ?? [];
  if (panel.primary && (!listed.has(panel.primary) || offtopic.includes(panel.primary))) fail("ownais.json", "panel.primary must be a listed application that is not offtopic");
  if (panel.offtopicHost && (!listed.has(panel.offtopicHost) || offtopic.includes(panel.offtopicHost))) fail("ownais.json", "panel.offtopicHost must be a listed application that is not offtopic");
  if (new Set(offtopic).size !== offtopic.length) fail("ownais.json", "panel.offtopic ids must be unique");
  for (const id of offtopic) if (!listed.has(id)) fail("ownais.json", `panel.offtopic application ${id} is not listed`);

  schema(registry, "agents/agents.json");
  const roles = new Set();
  for (const role of registry.roles ?? []) {
    required(role, ["id", "name", "description"], `agents/agents.json role ${role.id}`);
    roles.add(role.id);
  }
  const agents = new Map();
  for (const agent of registry.agents ?? []) {
    const where = `agents/agents.json agent ${agent.id}`;
    required(agent, ["id", "name", "kind", "roles"], where);
    if (!PATTERNS.agent.test(agent.id ?? "")) fail(where, "invalid agent id");
    if (!["ai", "human"].includes(agent.kind)) fail(where, "kind must be ai or human");
    if (agent.kind === "ai") required(agent, ["model", "tools"], where);
    for (const role of agent.roles ?? []) if (!roles.has(role)) fail(where, `unknown role ${role}`);
    claim(agent.id, where);
    agents.set(agent.id, agent);
  }

  const docPaths = new Set(sources.docs.map((doc) => doc.path));
  for (const path of project.docs ?? []) if (!docPaths.has(path)) fail("ownais.json", `doc reference ${path} does not exist`);

  const tasks = new Map();
  const prompts = new Map();
  const phases = new Map();
  const applications = [];

  for (const entry of sources.applications) {
    const { app } = entry;
    const base = `apps/${app.id}`;
    schema(app, `${base}/app.json`);
    required(app, ["id", "name", "prefix", "description", "architecture", "platforms", "modules"], `${base}/app.json`);
    if (!PATTERNS.application.test(app.id ?? "")) fail(`${base}/app.json`, "invalid application id");
    if (!PATTERNS.prefix.test(app.prefix ?? "")) fail(`${base}/app.json`, "prefix must be 2-4 capital letters");
    claim(app.id, `${base}/app.json`);
    if (!(project.applications ?? []).includes(app.id)) fail(`${base}/app.json`, "application is not listed in ownais.json");
    for (const path of [app.architecture, ...(app.docs ?? [])]) if (path && !docPaths.has(path)) fail(`${base}/app.json`, `doc reference ${path} does not exist`);
    const platforms = new Set();
    for (const platform of app.platforms ?? []) {
      required(platform, ["id", "name", "scope"], `${base}/app.json platform ${platform.id}`);
      if (!SCOPES.includes(platform.scope)) fail(`${base}/app.json platform ${platform.id}`, `scope must be one of ${SCOPES.join(", ")}`);
      platforms.add(platform.id);
    }
    const modules = new Map();
    for (const module of app.modules ?? []) {
      const where = `${base}/app.json module ${module.id}`;
      required(module, ["id", "name", "summary", "platform"], where);
      if (!PATTERNS.module.test(module.id ?? "")) fail(where, "invalid module id");
      if (!platforms.has(module.platform) && module.platform !== "shared") fail(where, `unknown platform ${module.platform}`);
      if (modules.has(module.id)) fail(where, "duplicate module id");
      modules.set(module.id, module);
    }

    schema(entry.phases, `${base}/plan/phases.json`);
    const appPhases = [];
    for (const phase of entry.phases.phases ?? []) {
      const where = `${base}/plan/phases.json ${phase.id}`;
      required(phase, ["id", "order", "name", "objective", "scope", "completion"], where);
      if (!PATTERNS.phase.test(phase.id ?? "") || !phase.id.startsWith(`${app.prefix}-`)) fail(where, `phase id must match ${app.prefix}-F<n>`);
      if (!SCOPES.includes(phase.scope)) fail(where, `scope must be one of ${SCOPES.join(", ")}`);
      if (phase.platform && !platforms.has(phase.platform) && phase.platform !== "shared") fail(where, `unknown platform ${phase.platform}`);
      claim(phase.id, where);
      const record = { phase, app, where };
      phases.set(phase.id, record);
      appPhases.push(record);
    }
    const orders = appPhases.map((record) => record.phase.order);
    if (new Set(orders).size !== orders.length) fail(`${base}/plan/phases.json`, "phase order values must be unique");
    for (const { phase, where } of appPhases) {
      for (const dependency of phase.dependsOn ?? []) {
        const target = phases.get(dependency);
        if (!target || target.app.id !== app.id) fail(where, `unknown phase dependency ${dependency}`);
        else if (target.phase.order >= phase.order) fail(where, `dependency ${dependency} must have a lower order`);
        else if (phase.scope === "current" && target.phase.scope === "future") fail(where, `current phase cannot depend on future phase ${dependency}`);
      }
    }

    schema(entry.tasks, `${base}/plan/tasks.json`);
    for (const task of entry.tasks.tasks ?? []) {
      const where = `${base}/plan/tasks.json ${task.id}`;
      required(task, ["id", "title", "description", "module", "group", "phase", "priority", "complexity", "acceptance"], where);
      if (!PATTERNS.task.test(task.id ?? "") || !task.id.startsWith(`${app.prefix}-`)) fail(where, `task id must match ${app.prefix}-<MODULE>-<nn>`);
      else if (task.id.split("-")[1] !== task.module) fail(where, `task id segment must equal module ${task.module}`);
      if (!modules.has(task.module)) fail(where, `unknown module ${task.module}`);
      const phase = phases.get(task.phase);
      if (!phase || phase.app.id !== app.id) fail(where, `unknown phase ${task.phase}`);
      if (!PRIORITIES.includes(task.priority)) fail(where, `priority must be one of ${PRIORITIES.join(", ")}`);
      if (!COMPLEXITIES.includes(task.complexity)) fail(where, `complexity must be one of ${COMPLEXITIES.join(", ")}`);
      if (Object.hasOwn(task, "status")) fail(where, "status is derived from agent logs and must not be written in tasks.json");
      if (task.owner && !agents.has(task.owner)) fail(where, `unknown owner ${task.owner}`);
      for (const criterion of task.acceptance ?? []) if (typeof criterion !== "string" || criterion.trim().length < 8) fail(where, "every acceptance criterion must be a measurable sentence");
      claim(task.id, where);
      tasks.set(task.id, { task, app, phase: phase?.phase, where, prompt: null, owner: task.owner ?? null, history: [], status: "pending" });
    }

    for (const prompt of entry.prompts) {
      const { meta, body, source } = prompt;
      required(meta, ["id", "title", "titleEs", "application", "phase", "group", "role", "agent", "prerequisites", "tasks", "owns", "forbids", "checks"], source, ["prerequisites", "forbids"]);
      if (!PATTERNS.prompt.test(meta.id ?? "") || !meta.id.startsWith(`${app.prefix}-`)) fail(source, `prompt id must match ${app.prefix}-P<nn>`);
      if (meta.application !== app.id) fail(source, `application must be ${app.id}`);
      if (!PATTERNS.group.test(meta.group ?? "")) fail(source, "group must be G<n>");
      const phase = phases.get(meta.phase);
      if (!phase || phase.app.id !== app.id) fail(source, `unknown phase ${meta.phase}`);
      const agent = agents.get(meta.agent);
      if (!agent) fail(source, `unknown agent ${meta.agent}`);
      else if (!agent.roles.includes(meta.role)) fail(source, `agent ${meta.agent} does not have role ${meta.role}`);
      if (!roles.has(meta.role)) fail(source, `unknown role ${meta.role}`);
      const modelFields = ["recommendedModel", "recommendedThinking", "modelNote"];
      const presentModel = modelFields.filter((field) => meta[field]);
      if (presentModel.length && presentModel.length !== modelFields.length) fail(source, "recommendedModel, recommendedThinking and modelNote must appear together");
      if (meta.recommendedModel && !["Gemini Neon", "Gemini Helium", "Gemini Carbon"].includes(meta.recommendedModel)) fail(source, `unknown recommendedModel ${meta.recommendedModel}`);
      if (meta.recommendedThinking && !["Low", "Medium", "High", "Extra"].includes(meta.recommendedThinking)) fail(source, `unknown recommendedThinking ${meta.recommendedThinking}`);
      if (meta.recommendedModel === "Gemini Carbon" && meta.recommendedThinking === "Extra") fail(source, "Gemini Carbon has no Extra thinking level");
      for (const path of [...(meta.owns ?? []), ...(meta.forbids ?? [])]) if (!validOwnedPath(path)) fail(source, `invalid path ${path} (relative, no "..", globs only as trailing /**)`);
      for (const owned of meta.owns ?? []) for (const forbidden of meta.forbids ?? []) if (pathsOverlap(owned, forbidden)) fail(source, `owned path ${owned} overlaps its forbidden path ${forbidden}`);
      const present = sections(body);
      for (const section of PROMPT_SECTIONS) if (!present.get(section)) fail(source, `missing section "## ${section}"`);
      claim(meta.id, source);
      prompts.set(meta.id, { meta, body, source, app, phase: phase?.phase });
    }
    applications.push({ app, modules, phases: appPhases });
  }

  for (const [id, record] of prompts) {
    const { meta, source } = record;
    for (const taskId of meta.tasks ?? []) {
      const target = tasks.get(taskId);
      if (!target) fail(source, `unknown task ${taskId}`);
      else if (target.prompt) fail(source, `task ${taskId} is already covered by ${target.prompt}`);
      else {
        if (target.task.phase !== meta.phase) fail(source, `task ${taskId} belongs to phase ${target.task.phase}, not ${meta.phase}`);
        if (target.task.owner) fail(target.where, `task covered by prompt ${id} must not declare an owner`);
        target.prompt = id;
        target.owner = meta.agent;
      }
    }
    for (const prerequisite of meta.prerequisites ?? []) if (!prompts.has(prerequisite)) fail(source, `unknown prerequisite ${prerequisite}`);
  }
  for (const [id, record] of tasks) if (!record.prompt && !record.owner) fail(record.where, `task ${id} needs a covering prompt or an owner`);

  const rank = (record) => (record.phase?.order ?? 0) * 100 + Number(String(record.meta.group).slice(1));
  for (const [id, record] of prompts) {
    for (const prerequisite of record.meta.prerequisites ?? []) {
      const target = prompts.get(prerequisite);
      if (target && rank(target) >= rank(record)) fail(record.source, `prerequisite ${prerequisite} must be in an earlier phase or group`);
    }
    for (const [otherId, other] of prompts) {
      if (otherId <= id || other.meta.phase !== record.meta.phase || other.meta.group !== record.meta.group) continue;
      for (const left of record.meta.owns ?? []) for (const right of other.meta.owns ?? []) {
        if (pathsOverlap(left, right)) fail(record.source, `parallel ownership conflict with ${otherId} in ${record.meta.phase}/${record.meta.group}: ${left} vs ${right}`);
      }
    }
  }
  for (const cycle of findCycles([...prompts.keys()], (id) => prompts.get(id).meta.prerequisites ?? [])) fail("prompts", `prerequisite cycle ${cycle.join(" -> ")}`);
  for (const cycle of findCycles([...phases.keys()], (id) => phases.get(id).phase.dependsOn ?? [])) fail("phases", `dependency cycle ${cycle.join(" -> ")}`);
  for (const cycle of findCycles([...tasks.keys()], (id) => tasks.get(id).task.dependsOn ?? [])) fail("tasks", `dependency cycle ${cycle.join(" -> ")}`);

  for (const [id, record] of tasks) {
    for (const dependency of record.task.dependsOn ?? []) {
      const target = tasks.get(dependency);
      if (!target) { fail(record.where, `unknown dependency ${dependency}`); continue; }
      if (target.app.id !== record.app.id) fail(record.where, `dependency ${dependency} belongs to another application`);
      if (target.phase && record.phase && target.phase.order > record.phase.order) fail(record.where, `dependency ${dependency} is in a later phase (${target.task.phase})`);
      if (record.phase?.scope === "current" && target.phase?.scope === "future") fail(record.where, `current work cannot depend on future task ${dependency}`);
      if (record.prompt && target.prompt && record.prompt !== target.prompt) {
        const a = prompts.get(record.prompt).meta;
        const b = prompts.get(target.prompt).meta;
        if (a.phase === b.phase && a.group === b.group) fail(record.where, `depends on ${dependency} from the same parallel group ${a.phase}/${a.group}`);
        else if (!(a.prerequisites ?? []).includes(target.prompt) && rank(prompts.get(target.prompt)) >= rank(prompts.get(record.prompt))) fail(record.where, `dependency ${dependency} is covered by ${target.prompt}, which does not run before ${record.prompt}`);
      }
    }
  }

  const sessions = [];
  const seenLogs = new Set();
  for (const { source, data } of sources.logs) {
    schema(data, source);
    const expected = source.replace(/^logs\//, "").replace(/\.json$/, "");
    if (data.agent !== expected) fail(source, `agent must be ${expected} (file name)`);
    if (!agents.has(data.agent)) fail(source, `unknown agent ${data.agent}`);
    if (agents.get(data.agent)?.log && agents.get(data.agent).log !== source) fail(source, `agent registry declares log ${agents.get(data.agent).log}`);
    seenLogs.add(data.agent);
    for (const session of data.sessions ?? []) {
      const where = `${source} ${session.id}`;
      required(session, ["id", "date", "summary", "handoff"], where);
      if (!PATTERNS.session.test(session.id ?? "") || !session.id.startsWith(`${data.agent}-`)) fail(where, `session id must be ${data.agent}-YYYY-MM-DD-<n>`);
      if (!PATTERNS.date.test(session.date ?? "")) fail(where, "date must be YYYY-MM-DD");
      if (agents.get(data.agent)?.kind === "ai") required(session, ["model", "tool"], where);
      claim(session.id, where);
      if (session.prompt && !prompts.has(session.prompt)) fail(where, `unknown prompt ${session.prompt}`);
      for (const taskId of session.tasks ?? []) if (!tasks.has(taskId)) fail(where, `unknown task ${taskId}`);
      for (const request of session.requests ?? []) {
        if (!agents.has(request.to)) fail(where, `request ${request.id} to unknown agent ${request.to}`);
        if (!["open", "answered", "withdrawn"].includes(request.status)) fail(where, `request ${request.id} status must be open, answered or withdrawn`);
      }
      for (const problem of session.problems ?? []) required(problem, ["id", "text"], `${where} problem`);
      for (const decision of session.decisions ?? []) required(decision, ["id", "text"], `${where} decision`);
      (session.statusChanges ?? []).forEach((change, index) => sessions.push({ change, index, session, agent: data.agent, where: `${where} statusChanges[${index}]` }));
    }
  }
  for (const agent of agents.values()) if (agent.log && !seenLogs.has(agent.id)) fail("agents/agents.json", `log ${agent.log} of ${agent.id} does not exist`);

  sessions.sort((a, b) => String(a.change.at).localeCompare(String(b.change.at)) || a.agent.localeCompare(b.agent) || a.index - b.index);
  for (const { change, session, agent, where } of sessions) {
    const target = tasks.get(change.task);
    if (!target) { fail(where, `unknown task ${change.task}`); continue; }
    if (!PATTERNS.instant.test(change.at ?? "")) { fail(where, "at must be an ISO instant with offset"); continue; }
    if (!change.at.startsWith(session.date) && !sameDayAcrossOffset(change.at, session.date)) warnings.push(`${where}: instant ${change.at} is outside session date ${session.date}`);
    if (!STATUSES.includes(change.to)) { fail(where, `unknown status ${change.to}`); continue; }
    if (change.from !== target.status) { fail(where, `from ${change.from} does not match current status ${target.status} of ${change.task}`); continue; }
    if (!TRANSITIONS[change.from]?.includes(change.to)) { fail(where, `transition ${change.from} -> ${change.to} is not allowed`); continue; }
    if (change.to === "done") {
      const evidence = change.evidence ?? [];
      const criteria = target.task.acceptance.length;
      for (const item of evidence) {
        if (!EVIDENCE_KINDS.includes(item.kind)) fail(where, `evidence kind must be one of ${EVIDENCE_KINDS.join(", ")}`);
        if (!Number.isInteger(item.criterion) || item.criterion < 1 || item.criterion > criteria) fail(where, `evidence criterion ${item.criterion} is outside 1..${criteria}`);
        if (!item.value || !item.result) fail(where, "evidence needs value and result");
      }
      const covered = new Set(evidence.map((item) => item.criterion));
      const missing = target.task.acceptance.map((_, index) => index + 1).filter((number) => !covered.has(number));
      if (missing.length) { fail(where, `${change.task} cannot be done: no evidence for acceptance criteria ${missing.join(", ")}`); continue; }
      const open = (target.task.dependsOn ?? []).filter((dependency) => tasks.get(dependency)?.status !== "done");
      if (open.length) { fail(where, `${change.task} cannot be done before its dependencies ${open.join(", ")}`); continue; }
    }
    if (["in-progress", "review"].includes(change.to)) {
      const open = (target.task.dependsOn ?? []).filter((dependency) => tasks.get(dependency)?.status !== "done");
      if (open.length) warnings.push(`${where}: ${change.task} started before dependencies ${open.join(", ")} are done`);
    }
    if (change.to === "blocked" && !change.note) fail(where, "a blocked transition needs a note with the reason");
    target.status = change.to;
    target.history.push({ from: change.from, to: change.to, at: change.at, agent, session: session.id, note: change.note ?? null, evidence: change.evidence ?? [] });
  }

  return { errors, warnings, resolved: { tasks, prompts, phases, applications, agents } };
}

function sameDayAcrossOffset(instant, date) {
  const time = Date.parse(instant);
  const day = Date.parse(`${date}T00:00:00Z`);
  return Number.isFinite(time) && time >= day - 14 * 3600_000 && time < day + 38 * 3600_000;
}
