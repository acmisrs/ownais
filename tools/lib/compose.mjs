import { createHash } from "node:crypto";
import { indexDocs } from "./docs.mjs";
import { GENERATOR } from "./model.mjs";
import { computeProgress, phaseStatus } from "./progress.mjs";

export function sourceDigest(inputs) {
  const hash = createHash("sha256");
  for (const input of [...inputs].sort((a, b) => a.path.localeCompare(b.path))) hash.update(`${input.path}\0${input.text}\0`);
  return hash.digest("hex");
}

export function composePrompt(record, context) {
  const { meta, body, app, phase } = record;
  const agent = context.agents.get(meta.agent);
  const siblings = [...context.prompts.values()].filter((other) => other.meta.id !== meta.id && other.meta.phase === meta.phase && other.meta.group === meta.group).map((other) => other.meta.id).sort();
  const lines = [
    `You are agent \`${agent.id}\` (${agent.name}${agent.model ? `, ${agent.model}` : ""}) working on ${app.name}, an application of the Ownais suite.`,
    `This is prompt ${meta.id}: ${meta.title}.`,
    `Phase: ${phase.name} (${phase.id}), parallel group ${meta.group}. Role: ${meta.role}.`,
    `Prerequisites: ${meta.prerequisites.length ? `${meta.prerequisites.join(", ")} must be integrated before you start.` : "none."}`,
    `Parallel sessions in the same group: ${siblings.length ? `${siblings.join(", ")}. Never edit their owned paths.` : "none."}`,
    ...(meta.recommendedModel ? [`Recommended Gemini model in Antigravity: ${meta.recommendedModel}, thinking ${meta.recommendedThinking}. ${meta.modelNote}`] : []),
    "",
    "=== STANDING ORDERS ===",
    `Read AGENTS.md, docs/coordination.md and docs/source-code-policy.md of the Ownais repository completely, then ${app.architecture} and every file under Required reading. Never rely on memory of an earlier session. Source code comments are strictly prohibited in every language, including documentation comments and comment-based lint suppressions; explanations belong in Markdown.`,
    "",
    "=== FILE OWNERSHIP ===",
    `Repository: ${app.codeRepository}.`,
    `You may write only: ${meta.owns.join(", ")}.`,
    `You must not write: ${meta.forbids.length ? meta.forbids.join(", ") : "anything outside your owned paths"}.`,
    "Every other path is read-only. To change a shared contract or a path you do not own, add a request entry to your log addressed to its owner and continue with a local stub.",
    "",
    "=== TASKS AND ACCEPTANCE CRITERIA ===",
  ];
  for (const taskId of meta.tasks) {
    const { task } = context.tasks.get(taskId);
    lines.push(`${task.id} ${task.title} [${task.priority}, ${task.complexity}]${task.dependsOn?.length ? ` depends on ${task.dependsOn.join(", ")}` : ""}`);
    task.acceptance.forEach((criterion, index) => lines.push(`  ${index + 1}. ${criterion}`));
  }
  lines.push("", "=== REQUIRED CHECKS ===", ...meta.checks.map((check) => `- ${check}`), "", "=== BRIEF ===", body, "", "=== SESSION LOG ===", `Record the session in logs/${agent.id}.json of the Ownais repository (format: docs/templates/agent-log.json). A task reaches done only with one evidence item per acceptance criterion. End your answer with the Spanish handoff of docs/templates/handoff.md.`);
  return lines.join("\n");
}

export function compose(sources, validation) {
  const { tasks, prompts, applications, agents } = validation.resolved;
  const context = { tasks, prompts, agents };
  const items = [...tasks.values()].map((record) => ({
    id: record.task.id,
    application: record.app.id,
    phase: record.task.phase,
    module: record.task.module,
    group: record.task.group,
    owner: record.owner,
    scope: record.phase?.scope ?? "current",
    complexity: record.task.complexity,
    status: record.status,
  }));
  const offtopic = new Set(sources.project.panel?.offtopic ?? []);
  const progress = computeProgress(items);
  const liveProgress = computeProgress(items.filter((item) => !offtopic.has(item.application)));
  const sessions = sources.logs.flatMap(({ data }) => (data.sessions ?? []).map((session) => ({ agent: data.agent, ...session })));
  sessions.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const requests = sessions.flatMap((session) => (session.requests ?? []).map((request) => ({ ...request, from: session.agent, session: session.id, date: session.date })));
  const problems = sessions.flatMap((session) => (session.problems ?? []).map((problem) => ({ ...problem, agent: session.agent, session: session.id, date: session.date })));
  const decisions = sessions.flatMap((session) => (session.decisions ?? []).map((decision) => ({ ...decision, agent: session.agent, session: session.id, date: session.date })));
  const blockers = [
    ...[...tasks.values()].filter((record) => record.status === "blocked").map((record) => ({ kind: "task", id: record.task.id, application: record.app.id, text: record.history.at(-1)?.note ?? "" })),
    ...problems.filter((problem) => problem.blocking && !problem.resolved).map((problem) => ({ kind: "problem", id: problem.id, application: null, text: problem.text })),
  ];
  const latestHandoff = (agentId) => sessions.find((session) => session.agent === agentId) ?? null;

  const plan = {
    generator: GENERATOR,
    sourceDigest: sourceDigest(sources.inputs),
    project: sources.project,
    roles: sources.agents.roles,
    agents: sources.agents.agents.map((agent) => {
      const own = [...tasks.values()].filter((record) => record.owner === agent.id);
      const last = latestHandoff(agent.id);
      return {
        ...agent,
        progress: liveProgress.agents[agent.id] ?? null,
        currentTasks: own.filter((record) => ["in-progress", "review", "blocked"].includes(record.status)).map((record) => record.task.id),
        completedTasks: own.filter((record) => record.status === "done").map((record) => record.task.id),
        assignedTasks: own.map((record) => record.task.id),
        latestSession: last ? { id: last.id, date: last.date, summary: last.summary, handoff: last.handoff } : null,
      };
    }),
    applications: applications.map(({ app, phases }) => {
      const own = [...tasks.values()].filter((record) => record.app.id === app.id);
      return {
        ...app,
        listing: offtopic.has(app.id) ? "offtopic" : "panel",
        progress: progress.applications[app.id],
        phases: phases.map(({ phase }) => {
          const phaseTasks = own.filter((record) => record.task.phase === phase.id);
          return {
            ...phase,
            status: phaseStatus(phaseTasks.map((record) => ({ status: record.status }))),
            tasks: phaseTasks.map((record) => record.task.id),
            prompts: [...prompts.values()].filter((record) => record.meta.phase === phase.id).sort((a, b) => a.meta.group.localeCompare(b.meta.group, "en", { numeric: true }) || a.meta.id.localeCompare(b.meta.id)).map((record) => record.meta.id),
          };
        }).sort((a, b) => a.order - b.order),
        tasks: own.map((record) => ({ ...record.task, status: record.status, owner: record.owner, prompt: record.prompt, scope: record.phase?.scope ?? "current", history: record.history })).sort((a, b) => a.id.localeCompare(b.id)),
        prompts: [...prompts.values()].filter((record) => record.app.id === app.id).map((record) => ({ ...record.meta, source: record.source, status: promptStatus(record.meta.tasks.map((id) => tasks.get(id)?.status ?? "pending")), text: composePrompt(record, context) })).sort((a, b) => a.id.localeCompare(b.id)),
      };
    }),
    progress: { overall: liveProgress.overall, future: liveProgress.future, agents: liveProgress.agents },
    activity: sessions,
    requests,
    decisions,
    problems,
    blockers,
    warnings: validation.warnings,
  };
  const docErrors = [];
  const docs = { generator: GENERATOR, sourceDigest: plan.sourceDigest, docs: indexDocs(sources.docs, docErrors) };
  return { plan, docs, errors: docErrors };
}

function promptStatus(statuses) {
  const counted = statuses.filter((status) => status !== "cancelled");
  if (counted.length && counted.every((status) => status === "done")) return "done";
  if (counted.some((status) => status === "blocked")) return "blocked";
  if (counted.some((status) => status !== "pending")) return "in-progress";
  return "pending";
}
