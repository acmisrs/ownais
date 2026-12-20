"use strict";

const ESTADOS = {
  pending: "Pendiente",
  "in-progress": "En curso",
  review: "En revisión",
  blocked: "Bloqueada",
  done: "Hecha",
  cancelled: "Cancelada",
  active: "Activa",
};

const ROLES_ES = { owner: "Propietario", integrator: "Integrador", implementer: "Implementador", reviewer: "Revisor" };

const VISTAS = [
  ["resumen", "Resumen"],
  ["aplicaciones", "Aplicaciones"],
  ["plan", "Plan de construcción"],
  ["docs", "Documentación"],
  ["agentes", "Agentes"],
  ["actividad", "Actividad"],
];

const estado = { plan: null, docs: null };

function el(tag, attributes, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function enlace(href, ...children) {
  return el("a", { href }, ...children);
}

function chip(status, scope) {
  const label = scope === "future" && status === "pending" ? "Futuro" : ESTADOS[status] ?? status;
  const kind = scope === "future" && status === "pending" ? "future" : status;
  return el("span", { class: `estado estado-${kind}` }, label);
}

function porcentaje(measure) {
  if (!measure || measure.percent === null || measure.percent === undefined) return "sin tareas";
  return `${measure.percent.toLocaleString("es-ES", { maximumFractionDigits: 1 })} %`;
}

function barra(measure) {
  const value = measure && measure.percent !== null ? measure.percent : 0;
  const bar = el("div", { class: "barra-progreso", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": value });
  const fill = el("span");
  fill.style.width = `${Math.max(0, Math.min(100, value))}%`;
  bar.append(fill);
  return bar;
}

function recuento(measure) {
  if (!measure) return "";
  const counts = measure.counts;
  const parts = [`${counts.done} hechas`, `${counts.review} en revisión`, `${counts["in-progress"]} en curso`, `${counts.blocked} bloqueadas`, `${counts.pending} pendientes`];
  return `${measure.counted} tareas · ${parts.join(" · ")}`;
}

function tarjetaProgreso(title, measure, href, extra) {
  const body = [el("h3", {}, title), el("div", { class: "cifra" }, porcentaje(measure)), barra(measure), el("div", { class: "tenue" }, recuento(measure)), extra];
  return href ? el("a", { class: "tarjeta", href }, body) : el("div", { class: "tarjeta" }, body);
}

function aplicacion(id) {
  return estado.plan.applications.find((app) => app.id === id);
}

function todasLasTareas() {
  return estado.plan.applications.flatMap((app) => app.tasks.map((task) => ({ app, task })));
}

function buscarTarea(id) {
  return todasLasTareas().find((entry) => entry.task.id === id);
}

function buscarPrompt(id) {
  for (const app of estado.plan.applications) {
    const prompt = app.prompts.find((item) => item.id === id);
    if (prompt) return { app, prompt };
  }
  return null;
}

function agente(id) {
  return estado.plan.agents.find((item) => item.id === id);
}

function nombreAgente(id) {
  return agente(id)?.name ?? id ?? "sin asignar";
}

function migas(...items) {
  const nodes = [];
  items.forEach((item, index) => {
    if (index) nodes.push(" / ");
    nodes.push(Array.isArray(item) ? enlace(item[1], item[0]) : item);
  });
  return el("div", { class: "migas" }, nodes);
}

function filaTarea(task) {
  return el("li", {}, enlace(`#tarea/${task.id}`, el("span", { class: "id" }, task.id), el("span", { class: "principal" }, task.title), el("span", { class: "tenue" }, task.complexity), chip(task.status, task.scope)));
}

function filaPrompt(prompt) {
  return el("li", {}, enlace(`#prompt/${prompt.id}`, el("span", { class: "id" }, prompt.id), el("span", { class: "principal" }, prompt.titleEs, el("span", { class: "tenue" }, ` · ${nombreAgente(prompt.agent)} · ${prompt.group}`)), chip(prompt.status)));
}

function vistaResumen() {
  const plan = estado.plan;
  const nodes = [el("h1", {}, plan.project.name), el("p", { class: "tenue" }, plan.project.description)];
  const cards = [tarjetaProgreso("Progreso actual de Ownais", plan.progress.overall, null, el("div", { class: "tenue" }, "Solo fases del alcance actual."))];
  for (const app of plan.applications) cards.push(tarjetaProgreso(app.name, app.progress.current, `#aplicaciones/${app.id}`, el("div", { class: "tenue" }, `Futuro: ${porcentaje(app.progress.future)}`)));
  cards.push(tarjetaProgreso("Fases futuras", plan.progress.future, null, el("div", { class: "tenue" }, "No cuentan en el progreso actual.")));
  nodes.push(el("div", { class: "rejilla" }, cards));

  const active = todasLasTareas().filter(({ task }) => ["in-progress", "review", "blocked"].includes(task.status));
  nodes.push(el("h2", {}, "Tareas en marcha"));
  nodes.push(active.length ? el("ul", { class: "lista" }, active.map(({ task }) => filaTarea(task))) : el("p", { class: "tenue" }, "Ninguna tarea en curso."));

  nodes.push(el("h2", {}, "Bloqueos"));
  nodes.push(plan.blockers.length ? el("ul", { class: "lista" }, plan.blockers.map((blocker) => el("li", {}, el("div", { class: "fila" }, el("span", { class: "id" }, blocker.id), el("span", { class: "principal" }, blocker.text || "Sin nota"))))) : el("p", { class: "tenue" }, "Sin bloqueos."));

  const open = plan.requests.filter((request) => request.status === "open");
  nodes.push(el("h2", {}, "Peticiones abiertas"));
  nodes.push(open.length ? listaPeticiones(open) : el("p", { class: "tenue" }, "Sin peticiones abiertas."));

  if (plan.warnings.length) {
    nodes.push(el("h2", {}, "Avisos del generador"));
    nodes.push(el("ul", { class: "lista" }, plan.warnings.map((warning) => el("li", {}, el("div", { class: "fila" }, warning)))));
  }

  nodes.push(el("h2", {}, "Última actividad"));
  nodes.push(listaSesiones(plan.activity.slice(0, 5)));
  nodes.push(el("p", { class: "tenue" }, `Generado por ${plan.generator.name} ${plan.generator.version} · esquema ${plan.generator.schemaVersion} · huella ${plan.sourceDigest.slice(0, 12)}`));
  return nodes;
}

function vistaAplicaciones(id) {
  if (!id) {
    return [el("h1", {}, "Aplicaciones"), el("div", { class: "rejilla" }, estado.plan.applications.map((app) => tarjetaProgreso(app.name, app.progress.current, `#aplicaciones/${app.id}`, el("p", { class: "tenue" }, app.description))))];
  }
  const app = aplicacion(id);
  if (!app) return noEncontrado();
  const nodes = [migas(["Aplicaciones", "#aplicaciones"], app.name), el("h1", {}, app.name), el("p", {}, app.description)];
  nodes.push(el("div", { class: "etiquetas" }, app.platforms.map((platform) => el("span", { class: `estado ${platform.scope === "future" ? "estado-future" : "estado-active"}` }, `${platform.name} · ${platform.scope === "future" ? "futuro" : "actual"}`))));
  nodes.push(el("p", { class: "tenue" }, `Prefijo ${app.prefix} · Código: ${app.codeRepository}`));
  nodes.push(el("div", { class: "rejilla" }, tarjetaProgreso("Alcance actual", app.progress.current, `#plan/${app.id}`), tarjetaProgreso("Alcance futuro", app.progress.future, null)));

  nodes.push(el("h2", {}, "Fases"));
  nodes.push(tablaFases(app));

  nodes.push(el("h2", {}, "Módulos"));
  const rows = app.modules.map((module) => {
    const measure = app.progress.modules[module.id];
    return el("tr", {}, el("td", {}, el("code", {}, module.id)), el("td", {}, el("strong", {}, module.name), el("div", { class: "tenue" }, module.summary)), el("td", {}, porcentaje(measure)), el("td", { class: "tenue" }, measure ? `${measure.counts.done}/${measure.counted}` : "futuro"));
  });
  nodes.push(el("div", { class: "desplazable" }, el("table", { class: "tabla" }, el("thead", {}, el("tr", {}, el("th", {}, "Módulo"), el("th", {}, "Descripción"), el("th", {}, "Progreso"), el("th", {}, "Hechas"))), el("tbody", {}, rows))));

  nodes.push(el("h2", {}, "Documentos de referencia"));
  nodes.push(el("ul", { class: "lista" }, app.docs.map((path) => {
    const doc = estado.docs.docs.find((item) => item.path === path);
    return el("li", {}, enlace(`#docs/${path.replace(/\.md$/, "")}`, el("span", { class: "principal" }, doc ? inline(doc.title, doc.path) : path), el("span", { class: "tenue" }, path)));
  })));
  return nodes;
}

function tablaFases(app) {
  const rows = app.phases.map((phase) => {
    const measure = app.progress.phases[phase.id];
    return el("tr", {}, el("td", {}, enlace(`#plan/${app.id}/${phase.id}`, phase.id)), el("td", {}, phase.name), el("td", {}, chip(phase.status, phase.scope)), el("td", {}, porcentaje(measure)), el("td", { class: "tenue" }, `${phase.prompts.length} prompts · ${phase.tasks.length} tareas`));
  });
  return el("div", { class: "desplazable" }, el("table", { class: "tabla" }, el("thead", {}, el("tr", {}, el("th", {}, "Fase"), el("th", {}, "Nombre"), el("th", {}, "Estado"), el("th", {}, "Progreso"), el("th", {}, "Contenido"))), el("tbody", {}, rows)));
}

function vistaPlan(appId, phaseId) {
  const apps = estado.plan.applications;
  const app = aplicacion(appId ?? apps[0]?.id);
  if (!app) return [el("h1", {}, "Plan de construcción"), el("p", { class: "tenue" }, "No hay aplicaciones.")];
  const nodes = [migas(["Plan de construcción", `#plan/${app.id}`], app.name), el("h1", {}, `Plan de ${app.name}`)];
  if (apps.length > 1) nodes.push(el("div", { class: "filtros" }, apps.map((item) => el("a", { href: `#plan/${item.id}`, "aria-current": item.id === app.id ? "page" : null }, item.name))));
  nodes.push(el("div", { class: "filtros" }, app.phases.map((phase) => el("a", { href: `#plan/${app.id}/${phase.id}`, "aria-current": phase.id === phaseId ? "page" : null }, `${phase.id.split("-").at(-1)} · ${phase.name.replace(/^[^·]*·\s*/, "")}`))));
  if (!phaseId) {
    nodes.push(tablaFases(app));
    return nodes;
  }
  const phase = app.phases.find((item) => item.id === phaseId);
  if (!phase) return noEncontrado();
  nodes.push(el("h2", {}, phase.name, " ", chip(phase.status, phase.scope)));
  nodes.push(el("p", {}, phase.objective));
  nodes.push(tarjetaProgreso("Progreso de la fase", app.progress.phases[phase.id], null));
  if (phase.dependsOn.length) nodes.push(el("p", { class: "tenue" }, "Depende de: ", phase.dependsOn.map((id, index) => [index ? ", " : "", enlace(`#plan/${app.id}/${id}`, id)])));
  nodes.push(el("h3", {}, "Criterios de finalización"));
  nodes.push(el("ul", {}, phase.completion.map((item) => el("li", {}, item))));

  const groups = new Map();
  for (const id of phase.prompts) {
    const prompt = app.prompts.find((item) => item.id === id);
    if (!groups.has(prompt.group)) groups.set(prompt.group, []);
    groups.get(prompt.group).push(prompt);
  }
  for (const [group, prompts] of groups) {
    nodes.push(el("h3", {}, `Grupo ${group} · ${prompts.length > 1 ? "en paralelo" : "secuencial"}`));
    nodes.push(el("ul", { class: "lista" }, prompts.map(filaPrompt)));
  }
  const tasks = phase.tasks.map((id) => app.tasks.find((task) => task.id === id));
  nodes.push(el("h3", {}, "Tareas"));
  nodes.push(el("ul", { class: "lista" }, tasks.map(filaTarea)));
  return nodes;
}

function vistaTarea(id) {
  const entry = buscarTarea(id);
  if (!entry) return noEncontrado();
  const { app, task } = entry;
  const phase = app.phases.find((item) => item.id === task.phase);
  const module = app.modules.find((item) => item.id === task.module);
  const nodes = [migas(["Plan de construcción", `#plan/${app.id}`], [phase.name, `#plan/${app.id}/${phase.id}`], task.id)];
  nodes.push(el("h1", {}, task.title));
  nodes.push(el("div", { class: "etiquetas" }, chip(task.status, task.scope), el("span", { class: "estado" }, `Prioridad ${task.priority}`), el("span", { class: "estado" }, `Complejidad ${task.complexity}`), el("span", { class: "estado" }, `${module?.name ?? task.module} · ${task.group}`)));
  nodes.push(el("p", {}, task.description));
  nodes.push(el("p", {}, "Responsable: ", enlace(`#agentes/${task.owner}`, nombreAgente(task.owner)), task.prompt ? [" · Prompt: ", enlace(`#prompt/${task.prompt}`, task.prompt)] : ""));
  if (task.dependsOn?.length) nodes.push(el("p", {}, "Depende de: ", task.dependsOn.map((dep, index) => [index ? ", " : "", enlace(`#tarea/${dep}`, dep), " ", chip(buscarTarea(dep)?.task.status ?? "pending")])));
  nodes.push(el("h2", {}, "Criterios de aceptación"));
  nodes.push(el("ol", {}, task.acceptance.map((item) => el("li", {}, item))));
  nodes.push(el("h2", {}, "Historial"));
  if (!task.history.length) nodes.push(el("p", { class: "tenue" }, "Sin cambios de estado registrados."));
  for (const change of task.history) {
    nodes.push(el("div", { class: "tarjeta" }, el("div", {}, chip(change.from), " → ", chip(change.to), el("span", { class: "tenue" }, ` · ${fecha(change.at)} · ${nombreAgente(change.agent)} · ${change.session}`)), change.note ? el("p", {}, change.note) : null, change.evidence.length ? el("ul", {}, change.evidence.map((item) => el("li", {}, `Criterio ${item.criterion} · ${item.kind}: `, el("code", {}, item.value), ` → ${item.result}`))) : null));
  }
  return nodes;
}

function vistaPrompt(id) {
  const found = buscarPrompt(id);
  if (!found) return noEncontrado();
  const { app, prompt } = found;
  const phase = app.phases.find((item) => item.id === prompt.phase);
  const nodes = [migas(["Plan de construcción", `#plan/${app.id}`], [phase.name, `#plan/${app.id}/${phase.id}`], prompt.id)];
  nodes.push(el("h1", {}, prompt.titleEs));
  nodes.push(el("p", { class: "tenue" }, prompt.title));
  nodes.push(el("div", { class: "etiquetas" }, chip(prompt.status), el("span", { class: "estado" }, `Grupo ${prompt.group}`), el("span", { class: "estado" }, ROLES_ES[prompt.role] ?? prompt.role), el("span", { class: "estado" }, nombreAgente(prompt.agent))));
  if (prompt.prerequisites.length) nodes.push(el("p", {}, "Requisitos previos: ", prompt.prerequisites.map((item, index) => [index ? ", " : "", enlace(`#prompt/${item}`, item), " ", chip(buscarPrompt(item)?.prompt.status ?? "pending")])));
  nodes.push(el("h2", {}, "Tareas"));
  nodes.push(el("ul", { class: "lista" }, prompt.tasks.map((taskId) => filaTarea(app.tasks.find((task) => task.id === taskId)))));
  nodes.push(el("h2", {}, "Propiedad de archivos"));
  nodes.push(el("div", { class: "rejilla" }, el("div", { class: "tarjeta" }, el("h3", {}, "Puede modificar"), el("ul", {}, prompt.owns.map((path) => el("li", {}, el("code", {}, path))))), el("div", { class: "tarjeta" }, el("h3", {}, "Prohibido"), prompt.forbids.length ? el("ul", {}, prompt.forbids.map((path) => el("li", {}, el("code", {}, path)))) : el("p", { class: "tenue" }, "Nada explícito; el resto es de solo lectura."))));
  nodes.push(el("h2", {}, "Prompt completo"));
  const status = el("span", { class: "tenue", "aria-live": "polite" });
  const copy = el("button", { type: "button" }, "Copiar prompt");
  copy.addEventListener("click", () => {
    navigator.clipboard.writeText(prompt.text).then(() => { status.textContent = "Copiado."; }, () => { status.textContent = "No se pudo copiar; selecciona el texto."; });
  });
  nodes.push(el("div", { class: "acciones" }, copy, status));
  nodes.push(el("pre", { class: "prompt-texto" }, el("code", {}, prompt.text)));
  nodes.push(el("p", { class: "tenue" }, `Fuente: ${prompt.source}`));
  return nodes;
}

function grupoDocumentos(doc) {
  if (!doc.application) return doc.section === "general" ? "Ownais" : doc.section === "templates" ? "Ownais · plantillas" : `Ownais · ${doc.section}`;
  const app = aplicacion(doc.application);
  const name = app?.name ?? doc.application;
  if (doc.section === "general") return name;
  if (doc.section === "adr") return `${name} · decisiones (ADR)`;
  if (doc.section === "specs") return `${name} · especificaciones`;
  return `${name} · ${doc.section}`;
}

function vistaDocs(rest) {
  const [id, anchor] = (rest ?? "").split("@");
  const docs = estado.docs.docs;
  const groups = new Map();
  for (const doc of docs) {
    const group = grupoDocumentos(doc);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(doc);
  }
  const index = el("nav", { class: "indice", "aria-label": "Documentos" }, [...groups].map(([group, items]) => [el("h3", {}, group), items.map((doc) => el("a", { href: `#docs/${doc.id}`, "aria-current": doc.id === id ? "page" : null }, inline(doc.title, doc.path)))]));
  const current = docs.find((doc) => doc.id === id);
  let main;
  if (!id) {
    main = el("div", {}, el("h1", {}, "Documentación"), el("p", { class: "tenue" }, `${docs.length} documentos. Los documentos técnicos están en inglés; los textos para el propietario, en español.`));
  } else if (!current) {
    main = el("div", {}, noEncontrado());
  } else {
    main = el("article", { class: "documento" }, el("div", { class: "migas" }, current.path), renderMarkdown(current.content, current.path));
  }
  if (anchor) requestAnimationFrame(() => document.getElementById(`h-${anchor}`)?.scrollIntoView());
  return [el("div", { class: "dos-columnas" }, index, main)];
}

function vistaAgentes(id) {
  const plan = estado.plan;
  if (!id) {
    const nodes = [el("h1", {}, "Agentes")];
    nodes.push(el("div", { class: "rejilla" }, plan.agents.map((item) => tarjetaProgreso(item.name, item.progress, `#agentes/${item.id}`, el("div", { class: "tenue" }, [item.kind === "human" ? "Persona" : item.model, " · ", item.roles.map((role) => ROLES_ES[role] ?? role).join(", ")])))));
    nodes.push(el("h2", {}, "Roles"));
    nodes.push(el("ul", { class: "lista" }, plan.roles.map((role) => el("li", {}, el("div", { class: "fila" }, el("strong", { class: "id" }, ROLES_ES[role.id] ?? role.name), el("span", { class: "principal" }, role.description))))));
    return nodes;
  }
  const item = agente(id);
  if (!item) return noEncontrado();
  const nodes = [migas(["Agentes", "#agentes"], item.name), el("h1", {}, item.name)];
  nodes.push(el("p", { class: "tenue" }, [item.kind === "human" ? "Persona" : `${item.model} · ${(item.tools ?? []).join(", ")}`, " · ", item.roles.map((role) => ROLES_ES[role] ?? role).join(", "), " · ", el("code", {}, item.log)]));
  nodes.push(el("div", { class: "rejilla" }, tarjetaProgreso("Progreso actual", item.progress, null)));
  if (item.latestSession) {
    nodes.push(el("h2", {}, "Último relevo"));
    nodes.push(el("div", { class: "tarjeta" }, el("div", { class: "tenue" }, `${item.latestSession.id} · ${item.latestSession.date}`), el("p", {}, item.latestSession.summary), el("pre", {}, el("code", {}, item.latestSession.handoff))));
  }
  const tasks = (ids) => ids.map((taskId) => buscarTarea(taskId)?.task).filter(Boolean);
  nodes.push(el("h2", {}, "En marcha"));
  nodes.push(item.currentTasks.length ? el("ul", { class: "lista" }, tasks(item.currentTasks).map(filaTarea)) : el("p", { class: "tenue" }, "Nada en marcha."));
  const pending = tasks(item.assignedTasks).filter((task) => task.status === "pending" && task.scope === "current");
  nodes.push(el("h2", {}, `Pendientes (${pending.length})`));
  nodes.push(pending.length ? el("ul", { class: "lista" }, pending.map(filaTarea)) : el("p", { class: "tenue" }, "Nada pendiente."));
  nodes.push(el("h2", {}, `Terminadas (${item.completedTasks.length})`));
  nodes.push(item.completedTasks.length ? el("ul", { class: "lista" }, tasks(item.completedTasks).map(filaTarea)) : el("p", { class: "tenue" }, "Ninguna todavía."));
  const sessions = plan.activity.filter((session) => session.agent === id);
  nodes.push(el("h2", {}, "Sesiones"));
  nodes.push(listaSesiones(sessions));
  return nodes;
}

function listaSesiones(sessions) {
  if (!sessions.length) return el("p", { class: "tenue" }, "Sin sesiones registradas.");
  return el("div", {}, sessions.map((session) => el("div", { class: "tarjeta" },
    el("div", {}, el("strong", {}, nombreAgente(session.agent)), el("span", { class: "tenue" }, ` · ${session.date} · ${session.id}${session.prompt ? ` · ${session.prompt}` : ""}`)),
    el("p", {}, session.summary),
    (session.statusChanges ?? []).length ? el("ul", {}, session.statusChanges.map((change) => el("li", {}, enlace(`#tarea/${change.task}`, change.task), " ", chip(change.from), " → ", chip(change.to)))) : null,
    (session.verification ?? []).length ? el("details", {}, el("summary", {}, "Verificación"), el("ul", {}, session.verification.map((item) => el("li", {}, el("code", {}, item.command), ` → ${item.result}`)))) : null,
    (session.changedFiles ?? []).length ? el("details", {}, el("summary", {}, `Archivos (${session.changedFiles.length})`), el("ul", {}, session.changedFiles.map((file) => el("li", {}, el("code", {}, file))))) : null,
    el("details", {}, el("summary", {}, "Relevo"), el("pre", {}, el("code", {}, session.handoff))),
  )));
}

function listaPeticiones(requests) {
  return el("ul", { class: "lista" }, requests.map((request) => el("li", {}, el("div", { class: "fila" }, el("span", { class: "id" }, request.id), el("span", { class: "principal" }, `${nombreAgente(request.from)} → ${nombreAgente(request.to)}: ${request.text}`), el("span", { class: `estado ${request.status === "open" ? "estado-review" : "estado-done"}` }, request.status === "open" ? "Abierta" : request.status === "answered" ? "Respondida" : "Retirada")))));
}

function vistaActividad() {
  const plan = estado.plan;
  const nodes = [el("h1", {}, "Actividad")];
  nodes.push(el("h2", {}, "Sesiones"));
  nodes.push(listaSesiones(plan.activity));
  nodes.push(el("h2", {}, "Decisiones"));
  nodes.push(plan.decisions.length ? el("ul", { class: "lista" }, plan.decisions.map((item) => el("li", {}, el("div", { class: "fila" }, el("span", { class: "id" }, item.id), el("span", { class: "principal" }, item.text), el("span", { class: "tenue" }, `${nombreAgente(item.agent)} · ${item.date}`))))) : el("p", { class: "tenue" }, "Sin decisiones."));
  nodes.push(el("h2", {}, "Problemas"));
  nodes.push(plan.problems.length ? el("ul", { class: "lista" }, plan.problems.map((item) => el("li", {}, el("div", { class: "fila" }, el("span", { class: "id" }, item.id), el("span", { class: "principal" }, item.text), el("span", { class: `estado ${item.resolved ? "estado-done" : item.blocking ? "estado-blocked" : "estado-review"}` }, item.resolved ? "Resuelto" : item.blocking ? "Bloquea" : "Abierto"))))) : el("p", { class: "tenue" }, "Sin problemas."));
  nodes.push(el("h2", {}, "Peticiones"));
  nodes.push(plan.requests.length ? listaPeticiones(plan.requests) : el("p", { class: "tenue" }, "Sin peticiones."));
  return nodes;
}

function noEncontrado() {
  return [el("h1", {}, "No encontrado"), el("p", {}, enlace("#resumen", "Volver al resumen"))];
}

function fecha(instant) {
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return instant;
  return date.toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" });
}

function slug(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

function resolverRuta(from, target) {
  const [path, anchor] = target.split("#");
  const base = from.split("/").slice(0, -1);
  const parts = path ? [...base, ...decodeURI(path).split("/")] : from.split("/");
  const out = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return { path: out.join("/"), anchor: anchor ?? "" };
}

function hrefDocumento(from, target) {
  if (/^https?:\/\//i.test(target)) return { href: target, external: true };
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return null;
  const { path, anchor } = resolverRuta(from, target);
  if (!path.endsWith(".md")) return null;
  return { href: `#docs/${path.replace(/\.md$/, "")}${anchor ? `@${anchor}` : ""}`, external: false };
}

function inline(text, from) {
  const nodes = [];
  const pattern = /(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[1]) nodes.push(el("code", {}, match[1].slice(1, -1)));
    else if (match[2] !== undefined) {
      const target = hrefDocumento(from, match[3]);
      if (!target) nodes.push(el("span", {}, inline(match[2], from)));
      else if (target.external) nodes.push(el("a", { href: target.href, target: "_blank", rel: "noopener noreferrer" }, inline(match[2], from)));
      else nodes.push(el("a", { href: target.href }, inline(match[2], from)));
    } else if (match[4] !== undefined) nodes.push(el("strong", {}, inline(match[4], from)));
    else if (match[5] !== undefined) nodes.push(el("em", {}, inline(match[5], from)));
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function celdas(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

function renderMarkdown(source, from) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const root = el("div");
  let index = 0;
  const isBlockStart = (line) => /^(#{1,6} |```|>|\s*[-*] |\s*\d+\. |\|)/.test(line) || line.trim() === "";
  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === "") { index += 1; continue; }
    const fence = /^```(\S*)/.exec(line);
    if (fence) {
      const body = [];
      index += 1;
      while (index < lines.length && !/^```/.test(lines[index])) { body.push(lines[index]); index += 1; }
      index += 1;
      root.append(el("pre", {}, el("code", { "data-lenguaje": fence[1] || null }, body.join("\n"))));
      continue;
    }
    const heading = /^(#{1,6}) (.+)$/.exec(line);
    if (heading) {
      const text = heading[2].trim();
      root.append(el(`h${Math.min(heading[1].length, 4)}`, { id: `h-${slug(text)}` }, inline(text, from)));
      index += 1;
      continue;
    }
    if (line.startsWith("|") && index + 1 < lines.length && /^\|?\s*:?-{3,}/.test(lines[index + 1])) {
      const header = celdas(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].startsWith("|")) { rows.push(celdas(lines[index])); index += 1; }
      root.append(el("table", {}, el("thead", {}, el("tr", {}, header.map((cell) => el("th", {}, inline(cell, from))))), el("tbody", {}, rows.map((row) => el("tr", {}, row.map((cell) => el("td", {}, inline(cell, from))))))));
      continue;
    }
    if (line.startsWith(">")) {
      const body = [];
      while (index < lines.length && lines[index].startsWith(">")) { body.push(lines[index].replace(/^>\s?/, "")); index += 1; }
      root.append(el("blockquote", {}, renderMarkdown(body.join("\n"), from)));
      continue;
    }
    const listItem = /^(\s*)([-*]|\d+\.) (.*)$/.exec(line);
    if (listItem) {
      const ordered = /\d/.test(listItem[2]);
      const list = el(ordered ? "ol" : "ul");
      while (index < lines.length) {
        const item = /^(\s*)([-*]|\d+\.) (.*)$/.exec(lines[index]);
        if (item) {
          const nested = item[1].length >= 2 && list.lastElementChild;
          const target = nested ? (list.lastElementChild.querySelector(":scope > ul, :scope > ol") ?? list.lastElementChild.appendChild(el(/\d/.test(item[2]) ? "ol" : "ul"))) : list;
          target.append(el("li", {}, inline(item[3], from)));
          index += 1;
        } else if (/^\s{2,}\S/.test(lines[index]) && list.lastElementChild) {
          list.lastElementChild.append(" ", ...inline(lines[index].trim(), from));
          index += 1;
        } else break;
      }
      root.append(list);
      continue;
    }
    const paragraph = [];
    while (index < lines.length && (paragraph.length === 0 || !isBlockStart(lines[index]))) { paragraph.push(lines[index].trim()); index += 1; }
    root.append(el("p", {}, inline(paragraph.join(" "), from)));
  }
  return root;
}

function indicadores() {
  const plan = estado.plan;
  const box = document.getElementById("indicadores");
  const active = todasLasTareas().filter(({ task }) => task.status === "in-progress" || task.status === "review").length;
  box.replaceChildren(
    el("span", { class: "indicador" }, "Progreso", el("strong", {}, porcentaje(plan.progress.overall))),
    el("span", { class: "indicador" }, "En marcha", el("strong", {}, active)),
    el("span", { class: "indicador" }, "Bloqueos", el("strong", {}, plan.blockers.length)),
    el("span", { class: "indicador" }, "Peticiones", el("strong", {}, plan.requests.filter((request) => request.status === "open").length)),
  );
}

function navegacion(view) {
  const nav = document.getElementById("navegacion");
  const mapped = { tarea: "plan", prompt: "plan" }[view] ?? view;
  nav.replaceChildren(...VISTAS.map(([id, label]) => el("a", { href: `#${id}`, "aria-current": id === mapped ? "page" : null }, label)));
}

function render() {
  const hash = decodeURIComponent(location.hash.replace(/^#/, "")) || "resumen";
  const slash = hash.indexOf("/");
  const view = slash === -1 ? hash : hash.slice(0, slash);
  const rest = slash === -1 ? null : hash.slice(slash + 1);
  const [first, second] = (rest ?? "").split("/");
  const views = {
    resumen: () => vistaResumen(),
    aplicaciones: () => vistaAplicaciones(first || null),
    plan: () => vistaPlan(first || null, second || null),
    tarea: () => vistaTarea(first),
    prompt: () => vistaPrompt(first),
    docs: () => vistaDocs(rest),
    agentes: () => vistaAgentes(first || null),
    actividad: () => vistaActividad(),
  };
  const content = document.getElementById("contenido");
  navegacion(view);
  content.replaceChildren(...(views[view] ?? noEncontrado)());
  const title = content.querySelector("h1")?.textContent;
  document.title = title ? `${title} · Ownais` : "Ownais";
  if (!rest || !rest.includes("@")) window.scrollTo(0, 0);
}

async function cargar(path) {
  const response = await fetch(path, { credentials: "same-origin", cache: "no-store" });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

async function iniciar() {
  try {
    [estado.plan, estado.docs] = await Promise.all([cargar("data/ownais.json"), cargar("data/docs.json")]);
  } catch (error) {
    document.getElementById("contenido").replaceChildren(el("div", { class: "error" }, "No se pudieron cargar los datos del panel. Comprueba que la sesión de administración sigue abierta y recarga la página. ", el("code", {}, String(error.message))));
    return;
  }
  indicadores();
  window.addEventListener("hashchange", render);
  render();
}

iniciar();
