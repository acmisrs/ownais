"use strict";

const ESTADOS = {
  pending: "Pendiente",
  "in-progress": "En curso",
  review: "En revisión",
  blocked: "Bloqueada",
  done: "Hecha",
  cancelled: "Cancelada",
  active: "En curso",
};

const ROLES = { owner: "Propietario", integrator: "Integrador", implementer: "Implementador", reviewer: "Revisor" };

const COLORES = { acmis: "#c2477f", claude: "#c4693f", grok: "#3f6fd9", gemini: "#1f9e74" };

const SECCIONES = [
  { id: "plan", nombre: "Plan por fases", icono: "◆" },
  { id: "orden", nombre: "Orden de envío", icono: "➜" },
  { id: "checklist", nombre: "Checklist", icono: "☑" },
  { id: "progreso", nombre: "Progreso", icono: "▲" },
  { id: "informes", nombre: "Informes", icono: "✦" },
  { id: "arquitectura", nombre: "Arquitectura", icono: "◇" },
  { id: "agentes", nombre: "Agentes", icono: "●" },
  { id: "peticiones", nombre: "Peticiones", icono: "⇄" },
  { id: "registro", nombre: "Registro", icono: "≡" },
  { id: "entorno", nombre: "Entorno", icono: "⚙" },
  { id: "offtopic", nombre: "Offtopic", icono: "◌" },
  { id: "normas", nombre: "Normas de Ownais", icono: "◎" },
];

const SIN_LISTA = new Set(["orden", "entorno"]);

const datos = { plan: null, docs: null };
const estado = { app: null, seccion: "plan", elemento: null, movil: "secciones" };

function leerHash() {
  let texto = location.hash.replace(/^#/, "");
  try {
    texto = decodeURI(texto);
  } catch (error) {
    texto = "";
  }
  const [app, seccion, ...resto] = texto.split("/");
  return { app: app || null, seccion: seccion || null, elemento: resto.length ? resto.join("/") : null };
}

if (window.top === window.self && location.pathname.startsWith("/admin/ownais")) {
  const destino = leerHash().app;
  location.replace(destino ? `/admin#ownais/${encodeURIComponent(destino)}` : "/admin#ownais/simcas");
}

function escribirHash() {
  const partes = [estado.app, estado.seccion];
  if (estado.elemento) partes.push(estado.elemento);
  const hash = `#${encodeURI(partes.join("/"))}`;
  if (location.hash !== hash) history.replaceState(null, "", hash);
}

function clavePreferencia() {
  return `ownais-panel-${estado.app}`;
}

function leerPreferencia() {
  try {
    const valor = JSON.parse(localStorage.getItem(clavePreferencia()) || "null");
    if (valor && SECCIONES.some((s) => s.id === valor.seccion)) {
      estado.seccion = valor.seccion;
      estado.elemento = typeof valor.elemento === "string" ? valor.elemento : null;
    }
  } catch (error) {
    estado.seccion = "plan";
  }
}

function guardarPreferencia() {
  try {
    localStorage.setItem(clavePreferencia(), JSON.stringify({ seccion: estado.seccion, elemento: estado.elemento }));
  } catch (error) {
    return;
  }
}

function nodo(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined && texto !== null) elemento.textContent = String(texto);
  return elemento;
}

function enriquecido(etiqueta, clase, texto) {
  const contenedor = nodo(etiqueta, clase);
  for (const parte of String(texto ?? "").split(/(`[^`]+`|\*\*[^*]+\*\*)/g)) {
    if (!parte) continue;
    if (parte.startsWith("`") && parte.endsWith("`")) contenedor.append(nodo("code", null, parte.slice(1, -1)));
    else if (parte.startsWith("**") && parte.endsWith("**")) contenedor.append(nodo("strong", null, parte.slice(2, -2)));
    else contenedor.append(document.createTextNode(parte));
  }
  return contenedor;
}

function chip(texto, tipo) {
  return nodo("span", `chip ${tipo ?? ""}`.trim(), texto);
}

function chipEstado(valor, alcance) {
  if (alcance === "future" && valor === "pending") return chip("Futuro", "estado-future");
  return chip(ESTADOS[valor] ?? valor ?? "Pendiente", `estado-${valor ?? "pending"}`);
}

function cifraDe(medida) {
  return medida && medida.percent !== null && medida.percent !== undefined ? medida.percent : null;
}

function porcentaje(medida) {
  const valor = cifraDe(medida);
  return valor === null ? "—" : `${Math.round(valor)} %`;
}

function medidor(medida, clase) {
  const valor = cifraDe(medida) ?? 0;
  const barra = nodo("span", `medidor ${clase ?? ""}`.trim());
  barra.setAttribute("role", "progressbar");
  barra.setAttribute("aria-valuemin", "0");
  barra.setAttribute("aria-valuemax", "100");
  barra.setAttribute("aria-valuenow", String(Math.round(valor)));
  const relleno = nodo("span", "relleno");
  relleno.style.width = `${Math.max(0, Math.min(100, valor))}%`;
  barra.append(relleno);
  return barra;
}

function cifraGrande(medida, texto) {
  const caja = nodo("div", "cifra");
  caja.append(nodo("strong", null, texto ?? porcentaje(medida)), medidor(medida, "grande"));
  return caja;
}

function fechaLarga(dia) {
  const fecha = new Date(`${dia}T12:00:00`);
  if (Number.isNaN(fecha.getTime())) return dia;
  return fecha.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function fechaHora(instante) {
  const fecha = new Date(instante);
  if (Number.isNaN(fecha.getTime())) return instante ?? "";
  return fecha.toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function panelPrincipal() {
  return datos.plan.project.panel?.primary ?? datos.plan.applications.find((item) => item.listing !== "offtopic")?.id ?? datos.plan.applications[0].id;
}

function appsOfftopic() {
  return datos.plan.project.panel?.offtopic ?? [];
}

function appsVisibles() {
  const ocultas = new Set(appsOfftopic());
  return datos.plan.applications.filter((item) => !ocultas.has(item.id));
}

function appPorId(id) {
  return datos.plan.applications.find((item) => item.id === id) ?? null;
}

function app() {
  const apps = appsVisibles();
  return apps.find((item) => item.id === estado.app) ?? apps[0];
}

function seccionesVisibles() {
  const host = datos.plan.project.panel?.offtopicHost ?? panelPrincipal();
  return SECCIONES.filter((seccion) => seccion.id !== "offtopic" || (appsOfftopic().length && app().id === host));
}

function modeloRecomendado(item) {
  if (!item?.recommendedModel) return null;
  return `${item.recommendedModel} · ${item.recommendedThinking}`;
}

function corto(id) {
  const prefijo = `${app().prefix}-`;
  return id && id.startsWith(prefijo) ? id.slice(prefijo.length) : id;
}

function tarea(id) {
  return app().tasks.find((item) => item.id === id) ?? null;
}

function prompt(id) {
  return app().prompts.find((item) => item.id === id) ?? null;
}

function fase(id) {
  return app().phases.find((item) => item.id === id) ?? null;
}

function modulo(id) {
  return app().modules.find((item) => item.id === id) ?? null;
}

function agente(id) {
  return datos.plan.agents.find((item) => item.id === id) ?? { id, name: id ?? "sin asignar", kind: "ai", roles: [], tools: [] };
}

function etiquetaAgente(id) {
  const item = agente(id);
  return item.kind === "human" ? "Tú" : item.model ?? item.name;
}

function colorAgente(id) {
  return COLORES[id] ?? "#7b82a8";
}

function chipAgente(id) {
  const marca = chip(etiquetaAgente(id), "agente");
  marca.style.background = colorAgente(id);
  return marca;
}

function numeroGrupo(grupo) {
  return Number(String(grupo).replace(/\D/g, "")) || 0;
}

function nombreFaseCorto(id) {
  const item = fase(id);
  return item ? item.name.replace(/\s*·.*$/, "") : id;
}

function gruposDeFase(item) {
  const grupos = new Map();
  for (const id of item.prompts) {
    const actual = prompt(id);
    if (!actual) continue;
    if (!grupos.has(actual.group)) grupos.set(actual.group, []);
    grupos.get(actual.group).push(actual);
  }
  return [...grupos.entries()].sort((a, b) => numeroGrupo(a[0]) - numeroGrupo(b[0]));
}

function medidaDe(tareas) {
  const pesos = { S: 1, M: 2, L: 3, XL: 5 };
  const valores = { done: 1, review: 0.75, "in-progress": 0.5 };
  const counts = { pending: 0, "in-progress": 0, review: 0, blocked: 0, done: 0, cancelled: 0 };
  let peso = 0;
  let logrado = 0;
  let contadas = 0;
  for (const item of tareas) {
    counts[item.status] = (counts[item.status] ?? 0) + 1;
    if (item.status === "cancelled") continue;
    const w = pesos[item.complexity] ?? 1;
    peso += w;
    logrado += w * (valores[item.status] ?? 0);
    contadas += 1;
  }
  return { tasks: tareas.length, counted: contadas, weight: peso, earned: logrado, percent: peso ? Math.round((logrado / peso) * 1000) / 10 : null, counts };
}

function tareasActuales() {
  return app().tasks.filter((item) => item.scope !== "future");
}

function idsDeApp() {
  return new Set(app().tasks.map((item) => item.id));
}

function sesionesDeApp() {
  const ids = idsDeApp();
  return datos.plan.activity.filter((sesion) => !(sesion.tasks ?? []).length || (sesion.tasks ?? []).some((id) => ids.has(id)) || (sesion.statusChanges ?? []).some((cambio) => ids.has(cambio.task)));
}

function deApp(item) {
  if (item.application) return item.application === app().id;
  if (String(item.text ?? "").includes(`${app().prefix}-`)) return true;
  return sesionesDeApp().some((sesion) => sesion.id === item.session);
}

function peticiones() {
  return datos.plan.requests.filter(deApp);
}

function peticionesAbiertas() {
  return peticiones().filter((item) => item.status === "open");
}

function bloqueos() {
  const lista = [];
  for (const item of datos.plan.blockers.filter(deApp)) lista.push({ id: item.id, texto: item.text || "Sin nota", quien: item.agent ?? "" });
  for (const item of tareasActuales()) if (item.status === "blocked") lista.push({ id: item.id, texto: item.title, quien: item.owner });
  for (const item of datos.plan.problems.filter(deApp)) if (item.blocking && !item.resolved) lista.push({ id: item.id, texto: item.text, quien: item.agent });
  return lista;
}

function documentos() {
  return datos.docs.docs;
}

function documento(id) {
  return documentos().find((item) => item.id === id) ?? null;
}

function seccionDeDocumento(doc) {
  if (!doc.application) return "normas";
  if (doc.section === "reports") return "informes";
  return "arquitectura";
}

function tituloPlano(texto) {
  return String(texto ?? "").replace(/[`*]/g, "");
}

function ir(seccion, elemento) {
  estado.seccion = seccion;
  estado.elemento = elemento ?? null;
  estado.movil = elemento || SIN_LISTA.has(seccion) ? "detalle" : "lista";
  guardarPreferencia();
  pintar();
}

function enlace(texto, seccion, elemento, titulo) {
  const boton = nodo("button", "enlace", texto);
  boton.type = "button";
  if (titulo) boton.title = titulo;
  boton.addEventListener("click", (evento) => {
    evento.preventDefault();
    evento.stopPropagation();
    ir(seccion, elemento);
  });
  return boton;
}

function destinoPrompt(id) {
  const item = prompt(id);
  return item ? `${item.phase}@prompt-${id}` : null;
}

function irAPrompt(id) {
  ir("plan", destinoPrompt(id));
}

function enlacePrompt(id) {
  const item = prompt(id);
  return enlace(corto(id), "plan", destinoPrompt(id), item ? item.titleEs : null);
}

function enlaceTarea(id) {
  const item = tarea(id);
  return enlace(corto(id), "checklist", item ? `${item.module}@${id}` : null, item ? item.title : null);
}

function botonCopiar(texto) {
  const boton = nodo("button", "accion", "Copiar prompt");
  boton.type = "button";
  boton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "Copiado";
    } catch (error) {
      boton.textContent = "Selecciona y copia";
    }
    setTimeout(() => {
      boton.textContent = "Copiar prompt";
    }, 1800);
  });
  return boton;
}

function seccionGrupo(titulo) {
  const bloque = nodo("section", "grupo");
  bloque.append(nodo("h2", null, titulo));
  return bloque;
}

function cabeceraDetalle(titulo, sub) {
  const caja = nodo("div", "cabecera-detalle");
  const volver = nodo("button", "volver", "‹ Lista");
  volver.type = "button";
  volver.addEventListener("click", () => {
    estado.movil = document.getElementById("vista").classList.contains("sin-lista") ? "secciones" : "lista";
    pintar();
  });
  caja.append(volver, nodo("h1", null, titulo));
  if (sub) caja.append(enriquecido("p", "sub", sub));
  return caja;
}

function filaBarra(nombre, medida, extra) {
  const fila = nodo("div", "hito");
  const arriba = nodo("div", "hito-arriba");
  arriba.append(nodo("span", "texto", nombre));
  if (extra) arriba.append(extra);
  fila.append(arriba, medidor(medida));
  return fila;
}

function chipsTareas(ids) {
  const caja = nodo("div", "hito-tareas");
  for (const id of ids) {
    const item = tarea(id);
    const marca = chip(corto(id), `estado-${item ? item.status : "pending"}`);
    if (item) marca.title = `${item.title} · ${ESTADOS[item.status] ?? item.status}`;
    caja.append(marca);
  }
  return caja;
}

function listaRutas(titulo, rutas, vacio) {
  const caja = nodo("div");
  caja.append(nodo("strong", null, titulo));
  const lista = nodo("ul");
  for (const ruta of rutas) lista.append(enriquecido("li", null, `\`${ruta}\``));
  if (!rutas.length) lista.append(nodo("li", "tenue", vacio));
  caja.append(lista);
  return caja;
}

function tarjetaPrompt(item) {
  const tarjeta = nodo("article", "tarjeta");
  tarjeta.id = `prompt-${item.id}`;
  const arriba = nodo("div", "tarjeta-arriba");
  arriba.append(chipAgente(item.agent), chipEstado(item.status), chip(ROLES[item.role] ?? item.role, ""));
  if (modeloRecomendado(item)) arriba.append(chip(modeloRecomendado(item), "modelo"));
  arriba.append(nodo("strong", null, `${corto(item.id)} · ${item.titleEs}`));
  tarjeta.append(arriba);
  const quien = agente(item.agent);
  tarjeta.append(nodo("p", "tenue", [quien.name, (quien.tools ?? []).join(", ")].filter(Boolean).join(" · ")));
  if (item.modelNote) tarjeta.append(enriquecido("p", "tenue", item.modelNote));
  const lista = nodo("dl", "metadatos");
  const fila = (nombre, rellenar) => {
    const dd = nodo("dd");
    rellenar(dd);
    lista.append(nodo("dt", null, nombre), dd);
  };
  fila("Requisitos", (dd) => {
    if (!item.prerequisites.length) dd.append(nodo("span", null, "Ninguno: puede empezar ya"));
    for (const id of item.prerequisites) dd.append(enlacePrompt(id));
  });
  const paralelos = app().prompts.filter((otro) => otro.phase === item.phase && otro.group === item.group && otro.id !== item.id);
  fila("En paralelo", (dd) => {
    if (!paralelos.length) dd.append(nodo("span", null, "No, va solo en su grupo"));
    for (const otro of paralelos) dd.append(enlacePrompt(otro.id));
  });
  fila("Tareas", (dd) => dd.append(...chipsTareas(item.tasks).childNodes));
  if (modeloRecomendado(item)) fila("Modelo Gemini", (dd) => dd.append(nodo("span", null, modeloRecomendado(item))));
  tarjeta.append(lista);
  const acciones = nodo("div", "acciones");
  acciones.append(botonCopiar(item.text));
  const plegable = nodo("details", "prompt");
  plegable.append(nodo("summary", null, `Ver prompt (${Math.max(1, Math.round(item.text.length / 1000))} mil caracteres, en inglés)`), nodo("pre", null, item.text));
  acciones.append(plegable);
  const archivos = nodo("details", "prompt");
  archivos.append(nodo("summary", null, "Archivos y comprobaciones"));
  archivos.append(listaRutas("Puede modificar", item.owns, "—"), listaRutas("No puede tocar", item.forbids, "Nada explícito; el resto es de solo lectura."), listaRutas("Comprobaciones", item.checks, "—"));
  archivos.append(enriquecido("p", "tenue", `Fuente: \`${item.source}\``));
  acciones.append(archivos);
  tarjeta.append(acciones);
  return tarjeta;
}

function filaTarea(item, abierta) {
  const caja = nodo("details", "item");
  caja.id = `tarea-${item.id}`;
  if (abierta) caja.open = true;
  const resumen = nodo("summary");
  const marcasEstado = { done: "✓", "in-progress": "…", review: "◐", blocked: "!" };
  resumen.append(nodo("span", `caja ${item.status}`, marcasEstado[item.status] ?? ""));
  const texto = nodo("span", "texto");
  texto.append(enriquecido("span", null, item.title));
  const sub = nodo("span", "tenue");
  sub.append(`${corto(item.id)} · ${nombreFaseCorto(item.phase)} · `);
  if (item.prompt) sub.append(enlacePrompt(item.prompt));
  else sub.append(item.owner === "acmis" ? "lo haces tú" : `lo hace ${agente(item.owner).name}`);
  texto.append(sub);
  const marcas = nodo("span", "marcas");
  marcas.append(chip(item.priority, `prio-${item.priority}`), chip(item.complexity, ""), chipAgente(item.owner), chipEstado(item.status, item.scope));
  resumen.append(texto, marcas);
  caja.append(resumen);
  const cuerpo = nodo("div", "cuerpo");
  if (item.description) cuerpo.append(enriquecido("p", "parrafo", item.description));
  if ((item.dependsOn ?? []).length) {
    const linea = nodo("p", "tenue", "Depende de: ");
    for (const id of item.dependsOn) linea.append(enlaceTarea(id), " ");
    cuerpo.append(linea);
  }
  cuerpo.append(nodo("strong", null, "Criterios de aceptación"));
  const criterios = nodo("ol");
  for (const criterio of item.acceptance) criterios.append(enriquecido("li", null, criterio));
  cuerpo.append(criterios);
  if (item.history.length) {
    cuerpo.append(nodo("strong", null, "Historial"));
    const historial = nodo("ul");
    for (const cambio of item.history) {
      const linea = nodo("li");
      linea.append(chipEstado(cambio.from), " → ", chipEstado(cambio.to), ` ${fechaHora(cambio.at)} · ${agente(cambio.agent).name}`);
      if (cambio.note) linea.append(enriquecido("div", "tenue", cambio.note));
      for (const prueba of cambio.evidence ?? []) linea.append(enriquecido("div", "tenue", `Criterio ${prueba.criterion} · \`${prueba.value}\` → ${prueba.result}`));
      historial.append(linea);
    }
    cuerpo.append(historial);
  }
  caja.append(cuerpo);
  return caja;
}

function entradaSesion(sesion) {
  const caja = nodo("details", "entrada");
  const resumen = nodo("summary");
  resumen.append(chipAgente(sesion.agent), nodo("span", "texto", sesion.summary), nodo("span", "tenue", `${sesion.date} · ${sesion.id}`));
  caja.append(resumen);
  caja.append(enriquecido("p", "parrafo", sesion.summary));
  if ((sesion.statusChanges ?? []).length) {
    const lista = nodo("ul");
    for (const cambio of sesion.statusChanges) {
      const linea = nodo("li");
      linea.append(enlaceTarea(cambio.task), " ", chipEstado(cambio.from), " → ", chipEstado(cambio.to));
      lista.append(linea);
    }
    caja.append(lista);
  }
  if ((sesion.verification ?? []).length) {
    caja.append(nodo("strong", null, "Verificación"));
    const lista = nodo("ul");
    for (const prueba of sesion.verification) lista.append(enriquecido("li", null, `\`${prueba.command}\` → ${prueba.result}`));
    caja.append(lista);
  }
  if ((sesion.changedFiles ?? []).length) {
    const archivos = nodo("details");
    archivos.append(nodo("summary", "tenue", `Archivos (${sesion.changedFiles.length})`));
    const lista = nodo("ul");
    for (const archivo of sesion.changedFiles) lista.append(enriquecido("li", null, `\`${archivo}\``));
    archivos.append(lista);
    caja.append(archivos);
  }
  if (sesion.handoff) {
    caja.append(nodo("strong", null, "Relevo"));
    caja.append(nodo("pre", "bloque-codigo", sesion.handoff));
  }
  return caja;
}

function pintarIndicadores() {
  const zona = document.getElementById("indicadores");
  const actual = app();
  const medida = actual.progress.current;
  const activa = actual.phases.find((item) => item.status === "active");
  const hechos = actual.prompts.filter((item) => item.status === "done").length;
  const abiertas = peticionesAbiertas().length;
  const bloqueadas = bloqueos().length;
  const marcas = [chip(`Total ${porcentaje(medida)}`, "progreso")];
  if (activa) marcas.push(chip(`${activa.name} · ${porcentaje(actual.progress.phases[activa.id])}`, "estado-active"));
  marcas.push(chip(`Tareas ${medida.counts.done}/${medida.counted}`, ""));
  marcas.push(chip(`Prompts ${hechos}/${actual.prompts.length}`, ""));
  marcas.push(chip(`Peticiones abiertas ${abiertas}`, abiertas ? "estado-blocked" : ""));
  marcas.push(chip(`Bloqueos ${bloqueadas}`, bloqueadas ? "estado-blocked" : ""));
  zona.replaceChildren(...marcas);
}

function pintarSecciones() {
  const columna = document.getElementById("col-secciones");
  const abiertas = peticionesAbiertas().length;
  const bloqueadas = bloqueos().length;
  columna.replaceChildren(...seccionesVisibles().map((seccion) => {
    const boton = nodo("button", `fila${estado.seccion === seccion.id ? " activa" : ""}`);
    boton.type = "button";
    boton.append(nodo("span", "icono", seccion.icono), nodo("span", "texto", seccion.nombre));
    if (seccion.id === "peticiones" && abiertas) boton.append(nodo("span", "contador", abiertas));
    if (seccion.id === "progreso" && bloqueadas) boton.append(nodo("span", "contador", bloqueadas));
    boton.addEventListener("click", () => ir(seccion.id, null));
    return boton;
  }));
}

function filaLista(clave, titulo, sub, extra, color) {
  const boton = nodo("button", `fila${estado.elemento === clave ? " activa" : ""}`);
  boton.type = "button";
  if (color) {
    const punto = nodo("span", "punto");
    punto.style.background = color;
    boton.append(punto);
  }
  const textos = nodo("span", "texto");
  textos.append(nodo("span", "titulo", titulo));
  if (sub) textos.append(nodo("span", "sub", sub));
  boton.append(textos);
  if (extra) boton.append(extra);
  boton.addEventListener("click", () => ir(estado.seccion, clave));
  return boton;
}

function elementosDe(seccion) {
  const actual = app();
  if (seccion === "plan") {
    return actual.phases.map((item) => {
      const grupos = gruposDeFase(item).length;
      const sub = item.prompts.length ? `${item.prompts.length} prompts · ${grupos} ${grupos === 1 ? "envío" : "envíos"}` : `${item.tasks.length} tareas · sin prompts todavía`;
      const marca = item.scope === "future" ? chip("Futuro", "estado-future") : chip(porcentaje(actual.progress.phases[item.id]), item.status === "active" ? "estado-active" : "progreso");
      return { clave: item.id, fila: () => filaLista(item.id, item.name, sub, marca) };
    });
  }
  if (seccion === "checklist") {
    return actual.modules.map((item) => {
      const tareas = actual.tasks.filter((t) => t.module === item.id);
      const medida = medidaDe(tareas);
      const futuro = tareas.every((t) => t.scope === "future");
      return { clave: item.id, fila: () => filaLista(item.id, item.name, `${medida.counts.done}/${medida.counted} tareas`, futuro ? chip("Futuro", "estado-future") : chip(porcentaje(medida), "progreso")) };
    });
  }
  if (seccion === "progreso") {
    const bloqueadas = bloqueos().length;
    return [
      ["total", "Total de la aplicación", null],
      ["fases", "Por fase", null],
      ["modulos", "Por módulo", null],
      ["agentes", "Por agente", null],
      ["estadisticas", "Estadísticas de desarrollo", null],
      ["bloqueos", "Bloqueos", chip(String(bloqueadas), bloqueadas ? "estado-blocked" : "")],
    ].map(([clave, titulo, extra]) => ({ clave, fila: () => filaLista(clave, titulo, null, extra) }));
  }
  if (seccion === "informes" || seccion === "arquitectura" || seccion === "normas") {
    const propios = documentos().filter((doc) => seccionDeDocumento(doc) === seccion && (!doc.application || doc.application === actual.id));
    const lista = [];
    if (seccion === "arquitectura") lista.push({ clave: "decisiones", fila: () => filaLista("decisiones", "Decisiones registradas", `${datos.plan.decisions.filter(deApp).length} decisiones`, null) });
    const titulos = { general: seccion === "normas" ? "Normas" : "Producto y plan", specs: "Especificaciones", adr: "Decisiones de arquitectura (ADR)", templates: "Plantillas", reports: "Próximas actualizaciones" };
    const orden = { general: 0, specs: 1, adr: 2, templates: 3, reports: 4 };
    if (seccion === "informes") propios.sort((a, b) => b.path.localeCompare(a.path));
    else propios.sort((a, b) => (orden[a.section] ?? 9) - (orden[b.section] ?? 9));
    let anterior = null;
    for (const doc of propios) {
      if (doc.section !== anterior) {
        lista.push({ titulo: titulos[doc.section] ?? doc.section });
        anterior = doc.section;
      }
      lista.push({ clave: doc.id, fila: () => filaLista(doc.id, tituloPlano(doc.title), doc.path.split("/").at(-1), null) });
    }
    return lista;
  }
  if (seccion === "agentes") {
    return datos.plan.agents.filter((item) => actual.progress.agents[item.id]).map((item) => ({
      clave: item.id,
      fila: () => filaLista(item.id, item.name, item.kind === "human" ? "Propietario" : item.model, chip(porcentaje(actual.progress.agents[item.id]), "progreso"), colorAgente(item.id)),
    }));
  }
  if (seccion === "peticiones") {
    return [...peticiones()].sort((a, b) => Number(a.status !== "open") - Number(b.status !== "open") || String(b.date).localeCompare(String(a.date))).map((item) => ({
      clave: item.id,
      fila: () => filaLista(item.id, `${item.id} · ${item.text}`, `${agente(item.from).name} → ${agente(item.to).name}`, chip(item.status === "open" ? "Abierta" : item.status === "answered" ? "Respondida" : "Retirada", item.status === "open" ? "estado-blocked" : "estado-done")),
    }));
  }
  if (seccion === "offtopic") {
    return appsOfftopic().map((id) => {
      const archivo = appPorId(id);
      const medida = archivo?.progress.current;
      return { clave: id, fila: () => filaLista(id, archivo?.name ?? id, archivo?.description ?? "Archivo histórico", chip(porcentaje(medida), "progreso")) };
    });
  }
  if (seccion === "registro") {
    const dias = new Map();
    const sumar = (dia) => dias.set(dia, (dias.get(dia) ?? 0) + 1);
    for (const sesion of sesionesDeApp()) sumar(sesion.date);
    for (const item of [...datos.plan.decisions, ...datos.plan.problems, ...datos.plan.requests].filter(deApp)) sumar(item.date);
    return [...dias.keys()].sort().reverse().map((dia) => ({ clave: dia, fila: () => filaLista(dia, fechaLarga(dia), null, chip(String(dias.get(dia)), "")) }));
  }
  return [];
}

function porDefecto(elementos) {
  if (estado.seccion === "plan") {
    const activa = app().phases.find((item) => item.status === "active");
    if (activa) return activa.id;
  }
  return elementos.find((e) => e.clave)?.clave ?? null;
}

function pintarLista() {
  const columna = document.getElementById("col-lista");
  const vista = document.getElementById("vista");
  const elementos = SIN_LISTA.has(estado.seccion) ? [] : elementosDe(estado.seccion);
  vista.classList.toggle("sin-lista", elementos.length === 0);
  columna.replaceChildren();
  if (!elementos.length) return;
  const cabecera = nodo("div", "cabecera-columna");
  const volver = nodo("button", "volver", "‹ Secciones");
  volver.type = "button";
  volver.addEventListener("click", () => {
    estado.movil = "secciones";
    pintar();
  });
  cabecera.append(volver, nodo("span", "nombre-columna", seccionesVisibles().find((s) => s.id === estado.seccion)?.nombre ?? ""));
  columna.append(cabecera);
  const base = (estado.elemento ?? "").split("@")[0];
  if (!elementos.some((e) => e.clave === base)) estado.elemento = porDefecto(elementos);
  for (const e of elementos) columna.append(e.clave ? e.fila() : nodo("div", "titulo-lista", e.titulo));
}

function detalleFase(item) {
  const zona = document.createDocumentFragment();
  const actual = app();
  zona.append(cabeceraDetalle(item.name, item.objective));
  if (item.scope !== "future") zona.append(cifraGrande(actual.progress.phases[item.id]));
  const datosFase = nodo("p", "tenue");
  datosFase.append(chipEstado(item.status, item.scope), ` ${actual.platforms.find((p) => p.id === item.platform)?.name ?? item.platform ?? ""}`);
  if (item.dependsOn.length) {
    datosFase.append(" · Depende de ");
    item.dependsOn.forEach((id, indice) => datosFase.append(indice ? ", " : "", enlace(fase(id)?.name ?? id, "plan", id)));
  }
  zona.append(datosFase);
  const criterios = nodo("details", "entrada");
  criterios.append(nodo("summary", null, `Criterios de cierre de la fase (${item.completion.length})`));
  const lista = nodo("ol");
  for (const criterio of item.completion) lista.append(enriquecido("li", null, criterio));
  criterios.append(lista);
  zona.append(criterios);
  for (const [grupo, prompts] of gruposDeFase(item)) {
    const numero = numeroGrupo(grupo);
    const bloque = seccionGrupo(prompts.length > 1 ? `Grupo ${numero} · ${prompts.length} prompts a la vez` : `Grupo ${numero}`);
    const rejilla = nodo("div", "rejilla");
    for (const p of prompts) rejilla.append(tarjetaPrompt(p));
    bloque.append(rejilla);
    zona.append(bloque);
  }
  const tareas = item.tasks.map(tarea).filter(Boolean);
  if (item.prompts.length) {
    const plegable = nodo("details", "entrada");
    plegable.append(nodo("summary", null, `Tareas de la fase (${tareas.length})`));
    for (const t of tareas) plegable.append(filaTarea(t));
    zona.append(plegable);
  } else {
    zona.append(nodo("p", "nota", "Fase sin prompts todavía: se escribirán al abrirla. Estas son sus tareas."));
    const bloque = seccionGrupo(`Tareas (${tareas.length})`);
    for (const t of tareas) bloque.append(filaTarea(t));
    zona.append(bloque);
  }
  return zona;
}

function detalleOrden() {
  const zona = document.createDocumentFragment();
  const actual = app();
  zona.append(cabeceraDetalle("Orden de envío", "Qué prompt enviar a cada agente y cuándo. Los de la misma línea se envían a la vez; cada línea empieza cuando la anterior está hecha. Si usas Gemini, cada prompt siguiente indica Helium o Carbon como alternativa a Neon."));
  const secuencia = nodo("div", "secuencia");
  for (const item of actual.phases) {
    const bloque = nodo("div", `paso-fase${item.scope === "future" ? " futura" : ""}`);
    const titulo = nodo("h3");
    titulo.append(enlace(item.name, "plan", item.id), " ", item.scope === "future" ? chip("Futuro", "estado-future") : chip(porcentaje(actual.progress.phases[item.id]), item.status === "active" ? "estado-active" : "progreso"));
    bloque.append(titulo);
    const grupos = gruposDeFase(item);
    if (!grupos.length) bloque.append(nodo("p", "tenue", `${item.tasks.length} tareas; sin prompts todavía.`));
    for (const [grupo, prompts] of grupos) {
      const ola = nodo("div", "ola");
      ola.append(nodo("span", "tenue", `Grupo ${numeroGrupo(grupo)}`));
      for (const p of prompts) {
        const modelo = modeloRecomendado(p);
        const boton = nodo("button", `chip prompt-mini estado-${p.status}`, `${corto(p.id)} · ${etiquetaAgente(p.agent)}${modelo ? ` · ${modelo}` : ""} · ${p.titleEs}`);
        boton.type = "button";
        boton.addEventListener("click", () => irAPrompt(p.id));
        ola.append(boton);
      }
      bloque.append(ola);
    }
    secuencia.append(bloque);
  }
  zona.append(secuencia);
  return zona;
}

function detalleModulo(item, abrir) {
  const zona = document.createDocumentFragment();
  const tareas = app().tasks.filter((t) => t.module === item.id);
  const medida = medidaDe(tareas);
  const futuro = tareas.every((t) => t.scope === "future");
  zona.append(cabeceraDetalle(item.name, item.summary));
  zona.append(cifraGrande(medida, futuro ? "Futuro" : porcentaje(medida)));
  const grupos = new Map();
  for (const t of tareas) {
    if (!grupos.has(t.group)) grupos.set(t.group, []);
    grupos.get(t.group).push(t);
  }
  for (const [grupo, lista] of grupos) {
    const bloque = seccionGrupo(grupo);
    for (const t of lista) bloque.append(filaTarea(t, t.id === abrir));
    zona.append(bloque);
  }
  zona.append(nodo("p", "nota", "Prioridad: P0 imprescindible, P1 necesaria para la versión completa, P2 mejora. Complejidad S, M, L y XL: pesa 1, 2, 3 y 5 en el progreso."));
  return zona;
}

function recuentoEstados(medida) {
  const c = medida.counts;
  return `**${c.done}** hechas · **${c.review}** en revisión · **${c["in-progress"]}** en curso · **${c.blocked}** bloqueadas · **${c.pending}** pendientes`;
}

function detalleProgreso(clave) {
  const zona = document.createDocumentFragment();
  const actual = app();
  if (clave === "total") {
    const medida = actual.progress.current;
    zona.append(cabeceraDetalle(`Progreso de ${actual.name}`, "Solo cuentan las fases del alcance actual; cada tarea pesa según su complejidad."));
    zona.append(cifraGrande(medida));
    zona.append(enriquecido("p", "parrafo", `${medida.counted} tareas: ${recuentoEstados(medida)}.`));
    const bloque = seccionGrupo("Alcance");
    bloque.append(filaBarra("Alcance actual", medida, chip(porcentaje(medida), "progreso")));
    bloque.append(filaBarra("Alcance futuro (no cuenta)", actual.progress.future, chip(porcentaje(actual.progress.future), "estado-future")));
    zona.append(bloque);
    const plataformas = seccionGrupo("Plataformas");
    for (const p of actual.platforms) {
      const linea = nodo("div", "linea");
      linea.append(nodo("span", "texto", p.name), chip(p.scope === "future" ? "Futuro" : "Actual", p.scope === "future" ? "estado-future" : "estado-active"));
      plataformas.append(linea);
    }
    zona.append(plataformas);
    return zona;
  }
  if (clave === "fases") {
    zona.append(cabeceraDetalle("Progreso por fase", "Cada chip es una tarea; pasa el cursor para ver su título."));
    for (const item of actual.phases) {
      const medida = item.scope === "future" ? medidaDe(item.tasks.map(tarea).filter(Boolean)) : actual.progress.phases[item.id];
      const fila = filaBarra(item.name, medida, item.scope === "future" ? chip("Futuro", "estado-future") : chip(porcentaje(medida), item.status === "active" ? "estado-active" : "progreso"));
      fila.append(chipsTareas(item.tasks));
      zona.append(fila);
    }
    return zona;
  }
  if (clave === "modulos") {
    zona.append(cabeceraDetalle("Progreso por módulo", null));
    for (const item of actual.modules) {
      const tareas = actual.tasks.filter((t) => t.module === item.id);
      const medida = medidaDe(tareas);
      const futuro = tareas.every((t) => t.scope === "future");
      const fila = filaBarra(`${item.id} · ${item.name}`, medida, futuro ? chip("Futuro", "estado-future") : chip(porcentaje(medida), "progreso"));
      fila.append(chipsTareas(tareas.map((t) => t.id)));
      zona.append(fila);
    }
    return zona;
  }
  if (clave === "agentes") {
    zona.append(cabeceraDetalle("Progreso por agente", "Tareas del alcance actual asignadas a cada agente."));
    for (const item of datos.plan.agents) {
      const medida = actual.progress.agents[item.id];
      if (!medida) continue;
      const fila = filaBarra(`${item.name} · ${medida.counts.done}/${medida.counted} tareas`, medida, chip(porcentaje(medida), "progreso"));
      fila.append(enriquecido("p", "tenue", recuentoEstados(medida)));
      zona.append(fila);
    }
    return zona;
  }
  if (clave === "estadisticas") return detalleEstadisticas();
  zona.append(cabeceraDetalle("Bloqueos", null));
  const lista = bloqueos();
  if (!lista.length) zona.append(nodo("p", "nota", "Sin bloqueos."));
  for (const item of lista) {
    const linea = nodo("div", "linea");
    linea.append(nodo("code", null, corto(item.id)), enriquecido("span", "texto", item.texto));
    if (item.quien) linea.append(chipAgente(item.quien));
    zona.append(linea);
  }
  return zona;
}

function estadistica(valor, nombre) {
  const caja = nodo("div", "tarjeta estadistica");
  caja.append(nodo("strong", null, valor), nodo("span", "tenue", nombre));
  return caja;
}

function detalleEstadisticas() {
  const zona = document.createDocumentFragment();
  const actual = app();
  const sesiones = sesionesDeApp();
  const evidencias = actual.tasks.reduce((suma, t) => suma + t.history.reduce((s, cambio) => s + (cambio.evidence ?? []).length, 0), 0);
  const envios = actual.phases.reduce((suma, f) => suma + gruposDeFase(f).length, 0);
  const caracteres = actual.prompts.reduce((suma, p) => suma + p.text.length, 0);
  const docs = documentos().filter((doc) => doc.application === actual.id);
  zona.append(cabeceraDetalle("Estadísticas de desarrollo", `${actual.name} · generado por ${datos.plan.generator.name} ${datos.plan.generator.version}`));
  const rejilla = nodo("div", "estadisticas");
  rejilla.append(
    estadistica(tareasActuales().length, "tareas del alcance actual"),
    estadistica(actual.tasks.length - tareasActuales().length, "tareas futuras"),
    estadistica(actual.phases.length, "fases"),
    estadistica(actual.modules.length, "módulos"),
    estadistica(actual.prompts.length, "prompts"),
    estadistica(envios, "envíos (grupos)"),
    estadistica(`${Math.round(caracteres / 1000)} mil`, "caracteres de prompts"),
    estadistica(docs.length, "documentos"),
    estadistica(docs.filter((doc) => doc.section === "adr").length, "ADR"),
    estadistica(sesiones.length, "sesiones registradas"),
    estadistica(evidencias, "evidencias de cierre"),
    estadistica(datos.plan.decisions.filter(deApp).length, "decisiones"),
    estadistica(peticiones().length, "peticiones"),
    estadistica(datos.plan.problems.filter(deApp).length, "problemas"),
  );
  zona.append(rejilla);
  const porPrioridad = seccionGrupo("Tareas por prioridad");
  for (const prioridad of ["P0", "P1", "P2"]) {
    const medida = medidaDe(tareasActuales().filter((t) => t.priority === prioridad));
    if (!medida.tasks) continue;
    porPrioridad.append(filaBarra(`${prioridad} · ${medida.counts.done}/${medida.counted} hechas`, medida, chip(porcentaje(medida), `prio-${prioridad}`)));
  }
  zona.append(porPrioridad);
  const porComplejidad = seccionGrupo("Tareas por complejidad");
  for (const complejidad of ["S", "M", "L", "XL"]) {
    const medida = medidaDe(tareasActuales().filter((t) => t.complexity === complejidad));
    if (!medida.tasks) continue;
    porComplejidad.append(filaBarra(`${complejidad} · ${medida.counted} tareas · peso ${medida.weight}`, medida, chip(porcentaje(medida), "progreso")));
  }
  zona.append(porComplejidad);
  const porAgente = seccionGrupo("Prompts por agente");
  for (const item of datos.plan.agents) {
    const propios = actual.prompts.filter((p) => p.agent === item.id);
    if (!propios.length) continue;
    const hechos = propios.filter((p) => p.status === "done").length;
    porAgente.append(filaBarra(`${item.name} · ${hechos}/${propios.length} prompts hechos`, { percent: (hechos / propios.length) * 100 }, chipAgente(item.id)));
  }
  zona.append(porAgente);
  return zona;
}

function detalleInformesVacio() {
  const zona = document.createDocumentFragment();
  zona.append(cabeceraDetalle("Informes", `Planificación de las próximas actualizaciones de ${app().name}.`));
  zona.append(nodo("p", "nota", "Todavía no hay informes."));
  zona.append(enriquecido("p", "nota", `Cada informe es un documento \`apps/${app().id}/docs/reports/AAAA-MM-DD-nombre.md\` del repositorio de Ownais con un título \`# \` y aparece aquí al publicar el panel.`));
  return zona;
}

function detalleDecisiones() {
  const zona = document.createDocumentFragment();
  zona.append(cabeceraDetalle("Decisiones registradas", "Decisiones tomadas durante las sesiones; las de arquitectura duraderas están en los ADR."));
  const lista = datos.plan.decisions.filter(deApp);
  if (!lista.length) zona.append(nodo("p", "nota", "Sin decisiones."));
  for (const item of lista) {
    const linea = nodo("div", "linea");
    linea.append(nodo("code", null, item.id), enriquecido("span", "texto", item.text), nodo("span", "tenue", `${agente(item.agent).name} · ${item.date}`));
    zona.append(linea);
  }
  const problemas = datos.plan.problems.filter(deApp);
  if (problemas.length) {
    const bloque = seccionGrupo("Problemas");
    for (const item of problemas) {
      const linea = nodo("div", "linea");
      linea.append(nodo("code", null, item.id), enriquecido("span", "texto", item.text), chip(item.resolved ? "Resuelto" : item.blocking ? "Bloquea" : "Abierto", item.resolved ? "estado-done" : "estado-blocked"));
      bloque.append(linea);
    }
    zona.append(bloque);
  }
  return zona;
}

function detalleAgente(item) {
  const zona = document.createDocumentFragment();
  const actual = app();
  const medida = actual.progress.agents[item.id];
  zona.append(cabeceraDetalle(item.name, item.kind === "human" ? "Persona · propietario" : `${item.model} · ${(item.tools ?? []).join(", ")}`));
  if (medida) zona.append(cifraGrande(medida));
  const roles = nodo("div", "hito-tareas");
  for (const rol of item.roles) {
    const marca = chip(ROLES[rol] ?? rol, "progreso");
    marca.title = datos.plan.roles.find((r) => r.id === rol)?.description ?? "";
    roles.append(marca);
  }
  zona.append(roles);
  const propias = actual.tasks.filter((t) => t.owner === item.id);
  const grupos = [
    ["En marcha", propias.filter((t) => ["in-progress", "review", "blocked"].includes(t.status))],
    ["Pendientes", propias.filter((t) => t.status === "pending" && t.scope !== "future")],
    ["Hechas", propias.filter((t) => t.status === "done")],
  ];
  for (const [titulo, lista] of grupos) {
    const bloque = seccionGrupo(`${titulo} (${lista.length})`);
    if (!lista.length) bloque.append(nodo("p", "nota", "Ninguna."));
    for (const t of lista) bloque.append(filaTarea(t));
    zona.append(bloque);
  }
  const prompts = actual.prompts.filter((p) => p.agent === item.id);
  if (prompts.length) {
    const bloque = seccionGrupo(`Prompts (${prompts.length})`);
    const caja = nodo("div", "hito-tareas");
    for (const p of prompts) {
      const boton = nodo("button", `chip prompt-mini estado-${p.status}`, `${corto(p.id)} · ${p.titleEs}`);
      boton.type = "button";
      boton.addEventListener("click", () => irAPrompt(p.id));
      caja.append(boton);
    }
    bloque.append(caja);
    zona.append(bloque);
  }
  const sesiones = sesionesDeApp().filter((s) => s.agent === item.id);
  const bloque = seccionGrupo(`Sesiones (${sesiones.length})`);
  if (!sesiones.length) bloque.append(nodo("p", "nota", "Sin sesiones registradas."));
  for (const sesion of sesiones) bloque.append(entradaSesion(sesion));
  zona.append(bloque);
  return zona;
}

function detallePeticion(item) {
  const zona = document.createDocumentFragment();
  zona.append(cabeceraDetalle(item.id, `${agente(item.from).name} → ${agente(item.to).name} · ${item.date}`));
  zona.append(chip(item.status === "open" ? "Abierta" : item.status === "answered" ? "Respondida" : "Retirada", item.status === "open" ? "estado-blocked" : "estado-done"));
  zona.append(enriquecido("p", "parrafo", item.text));
  if (item.answer) zona.append(enriquecido("p", "parrafo", `**Respuesta:** ${item.answer}`));
  zona.append(nodo("p", "tenue", `Sesión ${item.session}`));
  return zona;
}

function detalleDia(dia) {
  const zona = document.createDocumentFragment();
  zona.append(cabeceraDetalle(fechaLarga(dia), null));
  const sesiones = sesionesDeApp().filter((s) => s.date === dia);
  if (sesiones.length) {
    const bloque = seccionGrupo("Sesiones");
    for (const sesion of sesiones) bloque.append(entradaSesion(sesion));
    zona.append(bloque);
  }
  const apartados = [
    ["Decisiones", datos.plan.decisions],
    ["Peticiones", datos.plan.requests],
    ["Problemas", datos.plan.problems],
  ];
  for (const [titulo, lista] of apartados) {
    const delDia = lista.filter((item) => item.date === dia && deApp(item));
    if (!delDia.length) continue;
    const bloque = seccionGrupo(titulo);
    for (const item of delDia) {
      const linea = nodo("div", "linea");
      linea.append(nodo("code", null, item.id), enriquecido("span", "texto", item.text), chipAgente(item.agent ?? item.from));
      bloque.append(linea);
    }
    zona.append(bloque);
  }
  return zona;
}

function detalleOfftopic(id) {
  const archivo = appPorId(id);
  const zona = document.createDocumentFragment();
  if (!archivo) {
    zona.append(nodo("p", "nota", "Ese archivo offtopic no está en el plan."));
    return zona;
  }
  zona.append(cabeceraDetalle(archivo.name, archivo.description));
  zona.append(nodo("p", "nota", "Archivo histórico. El trabajo vivo está en Simcas. Esta sección conserva el plan, los prompts y el progreso de la aplicación retirada del panel principal."));
  zona.append(cifraGrande(archivo.progress.current));
  const fases = seccionGrupo("Fases");
  for (const faseArchivo of archivo.phases) {
    const linea = nodo("div", "linea");
    linea.append(nodo("strong", null, faseArchivo.name), chipEstado(faseArchivo.status, faseArchivo.scope), chip(porcentaje(archivo.progress.phases[faseArchivo.id]), "progreso"));
    fases.append(linea);
  }
  zona.append(fases);
  const prompts = seccionGrupo(`Prompts (${archivo.prompts.length})`);
  const caja = nodo("div", "hito-tareas");
  for (const item of archivo.prompts) {
    caja.append(chip(`${item.id} · ${item.titleEs}`, `prompt-mini estado-${item.status}`));
  }
  prompts.append(caja);
  zona.append(prompts);
  const docs = documentos().filter((doc) => doc.application === archivo.id);
  if (docs.length) {
    const bloque = seccionGrupo(`Documentos (${docs.length})`);
    for (const doc of docs) bloque.append(enriquecido("p", "tenue", `${tituloPlano(doc.title)} · \`${doc.path}\``));
    zona.append(bloque);
  }
  return zona;
}

function detalleEntorno() {
  const zona = document.createDocumentFragment();
  const actual = app();
  zona.append(cabeceraDetalle(actual.name, actual.description));
  const lista = nodo("dl", "metadatos");
  const fila = (nombre, contenido) => {
    const dd = nodo("dd");
    dd.append(contenido);
    lista.append(nodo("dt", null, nombre), dd);
  };
  fila("Suite", enriquecido("span", null, `${datos.plan.project.name} · ${datos.plan.project.description}`));
  fila("Prefijo", enriquecido("span", null, `\`${actual.prefix}\``));
  fila("Código", enriquecido("span", null, actual.codeRepository ? `\`${actual.codeRepository}\`` : "Pendiente de decidir"));
  fila("Planificación", enriquecido("span", null, `\`${datos.plan.project.repository}\``));
  const plataformas = nodo("span", "hito-tareas");
  for (const p of actual.platforms) plataformas.append(chip(`${p.name} · ${p.scope === "future" ? "futuro" : "actual"}`, p.scope === "future" ? "estado-future" : "estado-active"));
  fila("Plataformas", plataformas);
  const arquitectura = documento(actual.architecture?.replace(/\.md$/, ""));
  fila("Arquitectura", arquitectura ? enlace(tituloPlano(arquitectura.title), "informes", arquitectura.id) : nodo("span", null, actual.architecture ?? "—"));
  fila("Generador", enriquecido("span", null, `${datos.plan.generator.name} ${datos.plan.generator.version} · esquema ${datos.plan.generator.schemaVersion} · huella \`${datos.plan.sourceDigest.slice(0, 12)}\``));
  zona.append(lista);
  const avisos = seccionGrupo("Avisos del generador");
  if (!datos.plan.warnings.length) avisos.append(nodo("p", "nota", "Sin avisos: el plan es coherente."));
  for (const aviso of datos.plan.warnings) avisos.append(enriquecido("div", "linea", aviso));
  zona.append(avisos);
  const publicar = seccionGrupo("Cómo se actualiza este panel");
  const pasos = nodo("ol");
  for (const paso of [
    "Los agentes registran sus sesiones en `logs/<agente>.json` del repositorio de Ownais.",
    "`npm run build` valida el plan y regenera el panel; `npm run verify` falla si algo no cuadra.",
    "`npm run publish:masific` abre un pull request en Masific; al fusionarlo se despliega solo en masific.com/admin.",
  ]) pasos.append(enriquecido("li", null, paso));
  publicar.append(pasos);
  zona.append(publicar);
  return zona;
}

function detalleDocumento(doc) {
  const zona = document.createDocumentFragment();
  zona.append(cabeceraDetalle(tituloPlano(doc.title), null));
  zona.append(enriquecido("p", "ruta", `\`${doc.path}\``));
  const articulo = nodo("article", "documento");
  articulo.append(renderMarkdown(doc.content.replace(/^\s*# [^\n]*\n/, ""), doc.path));
  zona.append(articulo);
  return zona;
}

function slug(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

function resolverRuta(desde, destino) {
  const [ruta, ancla] = destino.split("#");
  const base = desde.split("/").slice(0, -1);
  const partes = ruta ? [...base, ...decodeURI(ruta).split("/")] : desde.split("/");
  const salida = [];
  for (const parte of partes) {
    if (parte === "" || parte === ".") continue;
    if (parte === "..") salida.pop();
    else salida.push(parte);
  }
  return { ruta: salida.join("/"), ancla: ancla ?? "" };
}

function enlaceDocumento(texto, desde, destino) {
  if (/^https?:\/\//i.test(destino)) {
    const externo = nodo("a", null);
    externo.href = destino;
    externo.target = "_blank";
    externo.rel = "noopener noreferrer";
    externo.append(...texto);
    return externo;
  }
  const { ruta, ancla } = resolverRuta(desde, destino);
  const doc = ruta.endsWith(".md") ? documento(ruta.replace(/\.md$/, "")) : null;
  if (!doc) {
    const plano = nodo("span");
    plano.append(...texto);
    return plano;
  }
  const boton = enlace("", seccionDeDocumento(doc), ancla ? `${doc.id}@${ancla}` : doc.id);
  boton.append(...texto);
  return boton;
}

function inline(texto, desde) {
  const nodos = [];
  const patron = /(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;
  let ultimo = 0;
  for (const encontrado of texto.matchAll(patron)) {
    if (encontrado.index > ultimo) nodos.push(document.createTextNode(texto.slice(ultimo, encontrado.index)));
    if (encontrado[1]) nodos.push(nodo("code", null, encontrado[1].slice(1, -1)));
    else if (encontrado[2] !== undefined) nodos.push(enlaceDocumento(inline(encontrado[2], desde), desde, encontrado[3]));
    else if (encontrado[4] !== undefined) {
      const fuerte = nodo("strong");
      fuerte.append(...inline(encontrado[4], desde));
      nodos.push(fuerte);
    } else if (encontrado[5] !== undefined) {
      const cursiva = nodo("em");
      cursiva.append(...inline(encontrado[5], desde));
      nodos.push(cursiva);
    }
    ultimo = encontrado.index + encontrado[0].length;
  }
  if (ultimo < texto.length) nodos.push(document.createTextNode(texto.slice(ultimo)));
  return nodos;
}

function conInline(etiqueta, texto, desde, id) {
  const elemento = nodo(etiqueta);
  if (id) elemento.id = id;
  elemento.append(...inline(texto, desde));
  return elemento;
}

function celdas(linea) {
  return linea.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((celda) => celda.trim().replace(/\\\|/g, "|"));
}

function renderMarkdown(fuente, desde) {
  const lineas = fuente.replace(/\r\n/g, "\n").split("\n");
  const raiz = nodo("div");
  let indice = 0;
  const empiezaBloque = (linea) => /^(#{1,6} |```|>|\s*[-*] |\s*\d+\. |\|)/.test(linea) || linea.trim() === "";
  while (indice < lineas.length) {
    const linea = lineas[indice];
    if (linea.trim() === "") {
      indice += 1;
      continue;
    }
    if (/^```/.test(linea)) {
      const cuerpo = [];
      indice += 1;
      while (indice < lineas.length && !/^```/.test(lineas[indice])) {
        cuerpo.push(lineas[indice]);
        indice += 1;
      }
      indice += 1;
      const bloque = nodo("pre");
      bloque.append(nodo("code", null, cuerpo.join("\n")));
      raiz.append(bloque);
      continue;
    }
    const titulo = /^(#{1,6}) (.+)$/.exec(linea);
    if (titulo) {
      const texto = titulo[2].trim();
      raiz.append(conInline(`h${Math.min(titulo[1].length, 4)}`, texto, desde, `h-${slug(texto)}`));
      indice += 1;
      continue;
    }
    if (linea.startsWith("|") && indice + 1 < lineas.length && /^\|?\s*:?-{3,}/.test(lineas[indice + 1])) {
      const cabecera = celdas(linea);
      indice += 2;
      const tabla = nodo("table");
      const thead = nodo("thead");
      const filaCabecera = nodo("tr");
      for (const celda of cabecera) filaCabecera.append(conInline("th", celda, desde));
      thead.append(filaCabecera);
      const tbody = nodo("tbody");
      while (indice < lineas.length && lineas[indice].startsWith("|")) {
        const fila = nodo("tr");
        for (const celda of celdas(lineas[indice])) fila.append(conInline("td", celda, desde));
        tbody.append(fila);
        indice += 1;
      }
      tabla.append(thead, tbody);
      raiz.append(tabla);
      continue;
    }
    if (linea.startsWith(">")) {
      const cuerpo = [];
      while (indice < lineas.length && lineas[indice].startsWith(">")) {
        cuerpo.push(lineas[indice].replace(/^>\s?/, ""));
        indice += 1;
      }
      const cita = nodo("blockquote");
      cita.append(renderMarkdown(cuerpo.join("\n"), desde));
      raiz.append(cita);
      continue;
    }
    const item = /^(\s*)([-*]|\d+\.) (.*)$/.exec(linea);
    if (item) {
      const lista = nodo(/\d/.test(item[2]) ? "ol" : "ul");
      while (indice < lineas.length) {
        const actual = /^(\s*)([-*]|\d+\.) (.*)$/.exec(lineas[indice]);
        if (actual) {
          const anidado = actual[1].length >= 2 && lista.lastElementChild;
          const destino = anidado ? (lista.lastElementChild.querySelector(":scope > ul, :scope > ol") ?? lista.lastElementChild.appendChild(nodo(/\d/.test(actual[2]) ? "ol" : "ul"))) : lista;
          destino.append(conInline("li", actual[3], desde));
          indice += 1;
        } else if (/^\s{2,}\S/.test(lineas[indice]) && lista.lastElementChild) {
          lista.lastElementChild.append(" ", ...inline(lineas[indice].trim(), desde));
          indice += 1;
        } else break;
      }
      raiz.append(lista);
      continue;
    }
    const parrafo = [];
    while (indice < lineas.length && (parrafo.length === 0 || !empiezaBloque(lineas[indice]))) {
      parrafo.push(lineas[indice].trim());
      indice += 1;
    }
    raiz.append(conInline("p", parrafo.join(" "), desde));
  }
  return raiz;
}

function pintarDetalle() {
  const columna = document.getElementById("col-detalle");
  const [clave, ancla] = (estado.elemento ?? "").split("@");
  let contenido = null;
  if (estado.seccion === "plan") {
    const item = fase(clave);
    if (item) contenido = detalleFase(item);
  } else if (estado.seccion === "orden") {
    contenido = detalleOrden();
  } else if (estado.seccion === "checklist") {
    const item = modulo(clave);
    if (item) contenido = detalleModulo(item, ancla);
  } else if (estado.seccion === "progreso") {
    if (clave) contenido = detalleProgreso(clave);
  } else if (estado.seccion === "informes" || estado.seccion === "arquitectura" || estado.seccion === "normas") {
    if (clave === "decisiones") contenido = detalleDecisiones();
    else if (!clave && estado.seccion === "informes") contenido = detalleInformesVacio();
    else {
      const doc = documento(clave);
      if (doc) contenido = detalleDocumento(doc);
    }
  } else if (estado.seccion === "agentes") {
    const item = datos.plan.agents.find((a) => a.id === clave);
    if (item) contenido = detalleAgente(item);
  } else if (estado.seccion === "peticiones") {
    const item = peticiones().find((r) => r.id === clave);
    if (item) contenido = detallePeticion(item);
  } else if (estado.seccion === "registro") {
    if (clave) contenido = detalleDia(clave);
  } else if (estado.seccion === "entorno") {
    contenido = detalleEntorno();
  } else if (estado.seccion === "offtopic") {
    if (clave) contenido = detalleOfftopic(clave);
  }
  columna.replaceChildren(contenido ?? nodo("p", "nota", "Elige un elemento de la lista."));
  columna.scrollTop = 0;
  if (ancla) {
    const destino = document.getElementById(ancla) ?? document.getElementById(`tarea-${ancla}`) ?? document.getElementById(`h-${ancla}`);
    if (destino) {
      destino.classList.add("resaltada");
      requestAnimationFrame(() => destino.scrollIntoView({ block: "start" }));
    }
  }
}

function pintar() {
  const vista = document.getElementById("vista");
  if (!datos.plan) return;
  if (!seccionesVisibles().some((s) => s.id === estado.seccion)) estado.seccion = "plan";
  document.getElementById("nombre-app").textContent = app().name;
  document.title = `${app().name} · Ownais`;
  pintarIndicadores();
  pintarSecciones();
  pintarLista();
  pintarDetalle();
  vista.dataset.movil = estado.movil;
  escribirHash();
}

function aplicarHash() {
  const leido = leerHash();
  const visibles = appsVisibles();
  const offtopic = appsOfftopic();
  if (leido.app && offtopic.includes(leido.app)) {
    estado.app = datos.plan.project.panel?.offtopicHost ?? panelPrincipal();
    estado.seccion = "offtopic";
    estado.elemento = leido.app;
    return;
  }
  const cambiaApp = !estado.app || (leido.app && leido.app !== estado.app);
  estado.app = visibles.some((item) => item.id === leido.app) ? leido.app : estado.app && visibles.some((item) => item.id === estado.app) ? estado.app : panelPrincipal();
  if (leido.seccion && seccionesVisibles().some((s) => s.id === leido.seccion)) {
    estado.seccion = leido.seccion;
    estado.elemento = leido.elemento;
  } else if (cambiaApp) {
    estado.seccion = "plan";
    estado.elemento = null;
    leerPreferencia();
  }
}

async function cargar(ruta) {
  const respuesta = await fetch(ruta, { credentials: "same-origin", cache: "no-store" });
  if (!respuesta.ok) throw new Error(`${ruta}: ${respuesta.status}`);
  return respuesta.json();
}

async function iniciar() {
  try {
    [datos.plan, datos.docs] = await Promise.all([cargar("data/ownais.json"), cargar("data/docs.json")]);
  } catch (error) {
    const aviso = nodo("div", "error", "No se pudieron cargar los datos del panel. Comprueba que la sesión de administración sigue abierta y recarga la página. ");
    aviso.append(nodo("code", null, String(error.message)));
    document.getElementById("col-detalle").replaceChildren(aviso);
    return;
  }
  aplicarHash();
  window.addEventListener("hashchange", () => {
    aplicarHash();
    pintar();
  });
  pintar();
}

iniciar();
