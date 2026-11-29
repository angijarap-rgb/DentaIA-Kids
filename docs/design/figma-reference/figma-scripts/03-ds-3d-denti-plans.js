// 03 · Design System: Dental 3D Viewer (interactive variants), Denti FAB + Denti Panel (multi-role),
// Plan Tag, Plan Card, Premium Hint. Run after 01. Additive: only rebuilds its own board.
await usePage(ID.page.ds);
const old = figma.currentPage.children.find(n => n.name === "Components — 3D, Denti & Plans"); if (old) old.remove();
const board = F("VERTICAL", { name: "Components — 3D, Denti & Plans", gap: 56, p: 80, bg: "bg/surface" }); board.x = 0; board.y = 5400;
add(board, T("COMPONENTES · ACTUALIZACIÓN", "Overline", "text/brand"), T("3D viewer · Denti · Plans", "Display/L"));
const block = (title, note) => { const b = F("VERTICAL", { gap: 16 }); board.appendChild(b); b.appendChild(T(title, "Heading/H3")); if (note) b.appendChild(Tw(note, "Body/S", "text/secondary", 1100)); return b; };
const gridSet = (set, w, gap = 24) => { set.layoutMode = "HORIZONTAL"; set.layoutWrap = "WRAP"; set.itemSpacing = gap; set.counterAxisSpacing = gap; set.paddingTop = set.paddingBottom = set.paddingLeft = set.paddingRight = 24; set.resize(w, 100); set.primaryAxisSizingMode = "FIXED"; set.counterAxisSizingMode = "AUTO"; set.fills = fill("bg/canvas"); set.cornerRadius = 16; set.strokes = fill("border/default"); set.dashPattern = [6, 4]; };
const vName = (o) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join(", ");
const findVariant = (set, o) => set.children.find(c => c.name === vName(o));
const SA = { type: "SMART_ANIMATE", easing: { type: "EASE_OUT" }, duration: 0.3 };
async function changeTo(node, target, trigger = { type: "ON_CLICK" }) { if (!node || !target) return false; await node.setReactionsAsync([{ trigger, actions: [{ type: "NODE", destinationId: target.id, navigation: "CHANGE_TO", transition: SA }] }]); return true; }
const out = {}; let reactions = 0;

// ================= 1) DENTAL 3D VIEWER =================
const SEL = { Temporal: "54", Mixta: "16", Permanente: "36" };
const DENTS = ["Temporal", "Mixta", "Permanente"], VIEWS = ["Frontal", "Oclusal", "Detalle"];
const viewers = [];
for (const dent of DENTS) for (const view of VIEWS) {
  const c = figma.createComponent(); c.name = vName({ Dentition: dent, View: view }); c.resize(640, 560); c.cornerRadius = 24; c.clipsContent = true;
  c.fills = [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.98, g: 0.995, b: 1, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.92, b: 0.95, a: 1 } }] }];
  const chip_ = F("HORIZONTAL", { gap: 6, p: [6, 10], r: 999, bg: "status/warning-bg", align: "CENTER", name: "Aviso ilustrativo" }); add(chip_, await icon("info", 14, "status/warning"), T("Modelo ilustrativo · simulación de prototipo", "Label/S", "text/primary")); c.appendChild(chip_); chip_.x = 20; chip_.y = 20;
  const seg = F("HORIZONTAL", { gap: 4, p: 4, r: 12, bg: "bg/surface", name: "Dentición" }); fx(seg, "Elevation/1 Card"); c.appendChild(seg);
  for (const d of DENTS) { const on = d === dent; const it = F("HORIZONTAL", { p: [7, 12], r: 9, bg: on ? "action/primary" : undefined, name: "Dentición/" + d }); it.appendChild(T(d, "Label/S", on ? "text/inverse" : "text/secondary")); seg.appendChild(it); }
  seg.x = 640 - seg.width - 20; seg.y = 16;
  if (view === "Detalle") {
    const t = toothInfo(SEL[dent]);
    const stage = figma.createFrame(); stage.name = "Detalle pieza"; stage.resize(270, 360); stage.fills = []; c.appendChild(stage); stage.x = 30; stage.y = 90;
    const occ = figma.createNodeFromSvg(occlusalSvg(t.type, 170, t.type === "molar" ? 156 : 130)); occ.name = "Vista oclusal ampliada"; stage.appendChild(occ); occ.x = 50; occ.y = 10; styleState(occ, null, false);
    const fr = figma.createNodeFromSvg(frontalSvg(t.type, 110, 140, !t.upper)); fr.name = "Vista vestibular ampliada"; stage.appendChild(fr); fr.x = 80; fr.y = 200; const fv = fr.findOne(n => n.type === "VECTOR"); if (fv) fv.fills = enamelLinear(0);
    const zoom = F("HORIZONTAL", { gap: 6, p: [4, 8], r: 6, bg: "bg/surface" }); zoom.appendChild(T("Acercado ×3", "Caption", "text/secondary")); stage.appendChild(zoom); zoom.x = 0; zoom.y = 0;
    const info = F("VERTICAL", { gap: 10, p: 20, r: 16, bg: "bg/surface", w: 300, name: "Información de la pieza" }); fx(info, "Elevation/2 Raised"); c.appendChild(info); info.x = 318; info.y = 90;
    const hd = F("HORIZONTAL", { gap: 10, align: "CENTER" }); info.appendChild(hd); fillW(hd);
    const num = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 12, bg: "bg/brand-soft" }); num.appendChild(T(t.fdi, "Label/L", "text/brand")); hd.appendChild(num);
    const ht = F("VERTICAL"); hd.appendChild(ht); ht.layoutGrow = 1; P(ht, t.name, "Label/L", "text/primary"); ht.appendChild(T(`FDI ${t.fdi} · ${t.kind}`, "Caption", "text/secondary"));
    for (const [k, v] of [["Dentición", dent], ["Tipo", { incisor: "Incisivo", canine: "Canino", premolar: "Premolar", molar: "Molar" }[t.type]], ["Cuadrante", String(t.q)]]) { const r = F("HORIZONTAL", { justify: "SPACE_BETWEEN" }); info.appendChild(r); fillW(r); add(r, T(k, "Body/S", "text/secondary"), T(v, "Label/M")); }
    P(info, REF_INFO[t.fdi] || "", "Body/S", "text/primary"); P(info, "Valores de referencia general; cada niño tiene su propio ritmo.", "Caption");
    const close = F("HORIZONTAL", { gap: 6, p: [10, 14], r: 10, stroke: "border/strong", align: "CENTER", name: "Cerrar detalle" }); add(close, await icon("x", 16, "text/primary"), T("Cerrar", "Label/M")); info.appendChild(close);
  } else {
    const art = view === "Frontal" ? await frontal3D(600, 380, dent, null, { pin: false }) : await anatomicArch(560, 400, dent, {}, null, { caption: DENT[dent].label });
    c.appendChild(art); art.x = view === "Frontal" ? 20 : 40; art.y = view === "Frontal" ? 80 : 66;
    const hs = F("HORIZONTAL", { gap: 6, p: [6, 10], r: 999, bg: "action/primary", align: "CENTER", name: "Seleccionar pieza" }); fx(hs, "Elevation/2 Raised");
    add(hs, await icon("tooth", 14, "text/inverse"), T(`Toca la pieza ${SEL[dent]}`, "Label/S", "text/inverse")); c.appendChild(hs);
    const pos = { Temporal: [120, view === "Frontal" ? 150 : 170], Mixta: [70, view === "Frontal" ? 150 : 250], Permanente: [400, view === "Frontal" ? 360 : 330] }[dent]; hs.x = pos[0]; hs.y = pos[1];
  }
  const tb = F("HORIZONTAL", { gap: 6, p: 6, r: 14, bg: "bg/surface", name: "Controles" }); fx(tb, "Elevation/2 Raised"); c.appendChild(tb);
  for (const [ic, l] of [["rotate", "Rotar"], ["zoom-in", "Acercar"], ["x", "Alejar"], ["refresh", "Restablecer"]]) { const b = F("HORIZONTAL", { gap: 6, p: [8, 10], r: 10, align: "CENTER", name: l }); add(b, await icon(ic, 16, "text/primary"), T(l, "Label/S")); tb.appendChild(b); }
  tb.x = 20; tb.y = 560 - tb.height - 18;
  const hint = T(view === "Detalle" ? "Detalle de pieza" : view === "Frontal" ? "Vista frontal" : "Vista oclusal (desde arriba)", "Label/S", "text/secondary"); c.appendChild(hint); hint.x = 640 - hint.width - 24; hint.y = 560 - 40;
  viewers.push(c);
}
const vb = block("Dental 3D Viewer (simulación interactiva)", "Componente interactivo: los botones cambian de variante (Rotar alterna frontal/oclusal, Acercar abre el detalle, Alejar/Restablecer vuelven a frontal) y la pieza destacada abre su ficha. Figma no ejecuta 3D real: en código se implementará con Three.js + React Three Fiber. Siempre etiquetado como modelo ilustrativo, nunca como reconstrucción del paciente.");
const vset = figma.combineAsVariants(viewers, vb); vset.name = "Dental 3D Viewer"; gridSet(vset, 2100, 32);
vset.description = "Visor dental ilustrativo. Variantes Dentition (Temporal 20 · Mixta · Permanente 32) × View (Frontal, Oclusal, Detalle). Interacciones internas con Change to. Implementación: Three.js/R3F con modelo propio y licencia verificada.";
for (const dent of DENTS) for (const view of VIEWS) {
  const v = findVariant(vset, { Dentition: dent, View: view }); if (!v) continue;
  for (const d of DENTS) if (await changeTo(v.findOne(n => n.name === "Dentición/" + d && d !== dent), findVariant(vset, { Dentition: d, View: view === "Detalle" ? "Frontal" : view }))) reactions++;
  const front = findVariant(vset, { Dentition: dent, View: "Frontal" }), occ = findVariant(vset, { Dentition: dent, View: "Oclusal" }), det = findVariant(vset, { Dentition: dent, View: "Detalle" });
  if (await changeTo(v.findOne(n => n.name === "Rotar"), view === "Frontal" ? occ : front)) reactions++;
  if (view !== "Detalle" && await changeTo(v.findOne(n => n.name === "Acercar"), det)) reactions++;
  if (view !== "Frontal" && await changeTo(v.findOne(n => n.name === "Alejar"), front)) reactions++;
  if (view !== "Frontal" && await changeTo(v.findOne(n => n.name === "Restablecer"), front)) reactions++;
  if (view !== "Detalle" && await changeTo(v.findOne(n => n.name === "Seleccionar pieza"), det)) reactions++;
  if (view === "Detalle" && await changeTo(v.findOne(n => n.name === "Cerrar detalle"), front)) reactions++;
}
out.viewer = vset.id;

// ================= 2) DENTI FAB =================
const ROLE_BG = { Kids: "action/learn", Family: "action/primary", Clinical: "bg/clinical-nav" };
const dentiComp = await comp(ID.denti, { Mood: "Tranquilo" });
const fabs = [];
for (const role of ["Kids", "Family", "Clinical"]) for (const st of ["Cerrado", "Con aviso"]) {
  const c = figma.createComponent(); c.name = vName({ Role: role, State: st }); c.resize(64, 64); c.cornerRadius = 999; c.fills = fill(ROLE_BG[role]); c.clipsContent = false; fx(c, "Elevation/3 Overlay");
  const d = dentiComp.createInstance(); d.rescale(0.44); c.appendChild(d); d.x = (64 - d.width) / 2; d.y = (64 - d.height) / 2 + 2;
  if (st === "Con aviso") { const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 22, h: 22, r: 999, bg: "learn/coral" }); b.strokes = hexFill("#FFFFFF"); b.strokeWeight = 2; b.appendChild(T("1", "Label/S", "text/inverse")); c.appendChild(b); b.x = 44; b.y = -4; }
  c.description = "Botón flotante de Denti (64 px). Esquina inferior derecha, nunca sobre CTAs ni sobre el visor 3D. Nombre accesible: “Abrir asistente Denti”.";
  fabs.push(c);
}
const fb = block("Denti FAB", "Kids (amarillo, Learn), Family (turquesa) y Clinical (azul noche). ‘Con aviso’ muestra una respuesta o recordatorio pendiente.");
const fset = figma.combineAsVariants(fabs, fb); fset.name = "Denti FAB"; gridSet(fset, 700, 24); out.fab = fset.id;

// ================= 3) DENTI PANEL =================
const R = {
  Kids: { title: "Denti Kids", hdr: "bg/learn-accent", hdrText: "text/primary", tStyle: "Kids/Subtitle", bStyle: "Kids/Body", lStyle: "Kids/Label",
    hello: "¡Hola, Sofía! Soy Denti. ¿Qué quieres aprender hoy?", safety: "Soy un ayudante para aprender. Si algo te duele, cuéntaselo a un adulto.",
    sugg: ["¿Cómo debo cepillarme?", "¿Por qué se caen los dientes de leche?", "¿Qué es una muela?"],
    answer: "¡Así! Pon pasta del tamaño de un grano de arveja. Cepilla en círculos pequeños, por fuera y por dentro, contando hasta 30 en cada lado.", action: "Practicar con el temporizador",
    limitQ: "Me duele una muela, ¿qué me tomo?", limitA: "Eso tienes que contárselo ahora a tu mamá, papá o tutor. Ellos sabrán qué hacer.", limitAct: "Avisar a un adulto", premium: null },
  Family: { title: "Denti Family", hdr: "bg/brand-faint", hdrText: "text/primary", tStyle: "Heading/H4", bStyle: "Body/S", lStyle: "Label/S",
    hello: "Hola, Carla. Puedo ayudarte a usar DentaIA Kids: fotos, odontograma, teleconsultas y estados de revisión.", safety: "No doy diagnósticos ni recetas. Para eso, consulta con un odontólogo.",
    sugg: ["¿Cómo tomo una fotografía?", "¿Dónde veo el odontograma de mi hijo?", "¿Cómo solicito una teleconsulta?", "¿Qué significa revisión pendiente?"],
    answer: "Busca buena luz frente a Sofía, pídele que sonría mostrando los dientes y acerca la cámara sin tocar la boca. La app te avisará si una foto sale borrosa.", action: "Empezar captura guiada",
    limitQ: "¿Mi hijo tiene caries?", limitA: "No puedo diagnosticar. Puedo ayudarte a compartir sus fotos con un odontólogo y solicitar una teleconsulta.", limitAct: "Solicitar teleconsulta",
    premium: "Con Suscripción, Denti usa el contexto educativo que autorices (edad, actividades). Los avisos de seguridad son iguales en todos los planes." },
  Clinical: { title: "Denti Clinical", hdr: "bg/clinical-nav", hdrText: "text/inverse", tStyle: "Heading/H4", bStyle: "Body/S", lStyle: "Label/S",
    hello: "Buenos días, Dra. Rojas. Te ayudo a moverte por el portal: revisiones, odontograma, agenda e historiales autorizados.", safety: "No confirmo hallazgos, no prescribo ni modifico expedientes por ti.",
    sugg: ["¿Dónde encuentro las evaluaciones pendientes?", "¿Cómo reviso una observación?", "¿Cómo actualizo el odontograma?", "¿Cómo consulto el historial autorizado?"],
    answer: "En Revisiones IA verás la cola ordenada por antigüedad. Usa los filtros ‘Más de 48 h’ y ‘Con observaciones’ para priorizar.", action: "Abrir Revisiones IA",
    limitQ: "Confirma la detección D1 de Sofía.", limitA: "No confirmo hallazgos por ti. Abre la revisión y usa Confirmar, Corregir o Descartar.", limitAct: "Abrir la revisión",
    premium: "Denti Clinical avanzado (Premium) resume historiales autorizados y prepara borradores de informe que tú revisas." }
};
const STATES = ["Bienvenida", "Escribiendo", "Respondiendo", "Cargando", "Error", "Límite"];
async function bubble(parent, text, who, r, tone) {
  const row = F("HORIZONTAL", { justify: who === "user" ? "MAX" : "MIN" }); parent.appendChild(row); fillW(row);
  const b = F("VERTICAL", { gap: 6, p: [10, 14], r: 16, bg: who === "user" ? "action/primary" : (tone || "bg/subtle"), w: 280 }); row.appendChild(b);
  if (who === "user") b.bottomRightRadius = 4; else b.bottomLeftRadius = 4;
  P(b, text, r.bStyle, who === "user" ? "text/inverse" : "text/primary"); return b;
}
const panels = [];
for (const role of ["Kids", "Family", "Clinical"]) for (const st of STATES) {
  const r = R[role];
  const c = figma.createComponent(); c.name = vName({ Role: role, State: st }); c.layoutMode = "VERTICAL"; c.resize(380, 600); c.primaryAxisSizingMode = "FIXED"; c.counterAxisSizingMode = "FIXED"; c.cornerRadius = 20; c.clipsContent = true; c.fills = fill(role === "Kids" ? "bg/learn" : "bg/surface"); fx(c, "Elevation/3 Overlay");
  const hd = F("HORIZONTAL", { gap: 10, p: [14, 16], align: "CENTER", bg: r.hdr, name: "Encabezado" }); c.appendChild(hd); fillW(hd);
  const av = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 999, bg: "bg/surface" }); const di = dentiComp.createInstance(); di.rescale(0.36); av.appendChild(di); hd.appendChild(av);
  const ht = F("VERTICAL"); hd.appendChild(ht); ht.layoutGrow = 1; add(ht, T(r.title, r.tStyle, r.hdrText), T("Respuestas de demostración · prototipo", "Caption", role === "Clinical" ? "text/muted" : "text/secondary"));
  const cl = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 40, h: 40, r: 10, name: "Cerrar Denti" }); cl.appendChild(await icon("x", 18, r.hdrText)); hd.appendChild(cl);
  const body = F("VERTICAL", { gap: 10, p: 16, name: "Conversación" }); c.appendChild(body); fillW(body); body.layoutGrow = 1; body.clipsContent = true;
  const safe = F("HORIZONTAL", { gap: 8, p: [8, 10], r: 10, bg: "status/info-bg", align: "MIN", name: "Aviso de seguridad" }); body.appendChild(safe); fillW(safe); add(safe, await icon("shield", 16, "status/info")); P(safe, r.safety, "Caption", "text/primary");
  if (st === "Cargando") {
    for (const wv of [260, 200, 230]) { const s = F("HORIZONTAL", { w: wv, h: 14, r: 7, bg: "bg/subtle" }); body.appendChild(s); }
    body.appendChild(T("Conectando con Denti…", "Caption", "text/secondary"));
  } else if (st === "Bienvenida") {
    await bubble(body, r.hello, "denti", r);
    body.appendChild(T("Puedes preguntarme:", r.lStyle, "text/secondary"));
    for (let i = 0; i < r.sugg.length; i++) { const s = F("HORIZONTAL", { gap: 8, p: [10, 12], r: 12, bg: "bg/surface", stroke: "border/default", align: "CENTER", name: i === 0 ? "Sugerencia 1" : "Sugerencia" }); body.appendChild(s); fillW(s); add(s, await icon("message", 16, "text/brand")); P(s, r.sugg[i], r.lStyle, "text/primary"); }
    if (r.premium) { const pm = F("HORIZONTAL", { gap: 8, p: [8, 10], r: 10, bg: "bg/subtle", align: "MIN", name: "Nota de plan" }); body.appendChild(pm); fillW(pm); add(pm, await icon("layers", 16, "text/secondary")); P(pm, r.premium, "Caption", "text/secondary"); }
  } else {
    const q = st === "Límite" ? r.limitQ : r.sugg[0];
    await bubble(body, q, "user", r);
    if (st === "Escribiendo") { const ty = F("HORIZONTAL", { gap: 5, p: [12, 14], r: 16, bg: "bg/subtle", name: "Escribiendo" }); for (let i = 0; i < 3; i++) { const d = figma.createEllipse(); d.resize(8, 8); d.fills = fill("text/secondary"); d.opacity = 0.4 + i * 0.25; ty.appendChild(d); } body.appendChild(ty); body.appendChild(T("Denti está escribiendo…", "Caption", "text/secondary")); }
    if (st === "Respondiendo") { const b = await bubble(body, r.answer, "denti", r); const tg = F("HORIZONTAL", { p: [2, 8], r: 6, bg: "bg/surface" }); tg.appendChild(T("Respuesta de demostración", "Caption", "text/secondary")); b.appendChild(tg); const a = F("HORIZONTAL", { gap: 6, p: [10, 12], r: 12, bg: "bg/brand-faint", align: "CENTER", name: "Acción sugerida" }); body.appendChild(a); add(a, T(r.action, r.lStyle, "text/brand"), await icon("arrow-right", 16, "text/brand")); }
    if (st === "Error") { await bubble(body, "No pude responder ahora. Revisa tu conexión e inténtalo de nuevo.", "denti", r, "status/danger-bg"); const rt = F("HORIZONTAL", { gap: 6, p: [10, 12], r: 12, stroke: "border/strong", align: "CENTER", name: "Reintentar" }); add(rt, await icon("refresh", 16, "text/primary"), T("Reintentar", r.lStyle)); body.appendChild(rt); }
    if (st === "Límite") { await bubble(body, r.limitA, "denti", r, "status/warning-bg"); const a = F("HORIZONTAL", { gap: 6, p: [10, 12], r: 12, bg: "bg/brand-faint", align: "CENTER", name: "Acción segura" }); body.appendChild(a); add(a, T(r.limitAct, r.lStyle, "text/brand"), await icon("arrow-right", 16, "text/brand")); }
  }
  const inp = F("HORIZONTAL", { gap: 8, p: [10, 12], align: "CENTER", bg: "bg/surface", name: "Entrada" }); c.appendChild(inp); fillW(inp); inp.strokes = fill("border/default"); inp.strokeWeight = 0; inp.strokeTopWeight = 1;
  const fld = F("HORIZONTAL", { p: [10, 12], r: 999, bg: "bg/subtle" }); inp.appendChild(fld); fld.layoutGrow = 1; fld.appendChild(T(role === "Kids" ? "Escribe o toca una pregunta…" : "Escribe tu pregunta…", "Body/S", "text/secondary"));
  const send = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 40, h: 40, r: 999, bg: role === "Clinical" ? "action/clinical" : "action/primary", name: "Enviar" }); send.appendChild(await icon("arrow-right", 18, "text/inverse")); inp.appendChild(send);
  panels.push(c);
}
const pb = block("Denti Panel (multirrol)", "Bienvenida → (toca la 1.ª sugerencia) → Escribiendo → (1,4 s) → Respondiendo. Error → Reintentar. Límite muestra la respuesta segura por rol. Sin motor conversacional conectado: todas las respuestas son de demostración.");
const pset = figma.combineAsVariants(panels, pb); pset.name = "Denti Panel"; gridSet(pset, 2500, 28); out.panel = pset.id;
for (const role of ["Kids", "Family", "Clinical"]) {
  const g = s => findVariant(pset, { Role: role, State: s });
  if (await changeTo(g("Bienvenida")?.findOne(n => n.name === "Sugerencia 1"), g("Escribiendo"))) reactions++;
  if (await changeTo(g("Escribiendo"), g("Respondiendo"), { type: "AFTER_TIMEOUT", timeout: 1.4 })) reactions++;
  if (await changeTo(g("Cargando"), g("Bienvenida"), { type: "AFTER_TIMEOUT", timeout: 1.2 })) reactions++;
  if (await changeTo(g("Error")?.findOne(n => n.name === "Reintentar"), g("Escribiendo"))) reactions++;
}

// ================= 4) PLANS =================
const TAGS = { "Gratis": ["status/success-bg", "status/success"], "Suscripción": ["bg/brand-soft", "text/brand"], "Premium": ["text/primary", "text/inverse"], "Experimental": ["status/pending-bg", "status/pending"], "Por definir": ["bg/subtle", "text/secondary"] };
const tags = [];
for (const [k, [bg, fg]] of Object.entries(TAGS)) { const c = figma.createComponent(); c.name = vName({ Kind: k }); c.layoutMode = "HORIZONTAL"; c.primaryAxisSizingMode = "AUTO"; c.counterAxisSizingMode = "AUTO"; c.paddingTop = c.paddingBottom = 3; c.paddingLeft = c.paddingRight = 8; c.cornerRadius = 6; c.fills = fill(bg); c.appendChild(T(k, "Label/S", fg)); tags.push(c); }
const tgb = block("Plan Tag", null); const tgs = figma.combineAsVariants(tags, tgb); tgs.name = "Plan Tag"; gridSet(tgs, 700, 12); out.planTag = tgs.id;
const tagOf = async (k) => (await comp(tgs.id, { Kind: k })).createInstance();

const PLANS = {
  Familias: {
    Free: { name: "DentaIA Kids Free", desc: "Prevención, educación y acceso a profesionales.", price: "Gratis", note: "Sin tarjeta. Sin fecha de vencimiento.", cta: "Comenzar gratis",
      inc: ["Cuenta familiar y perfiles infantiles", "Educación básica y temporizador de cepillado", "Denti educativo", "Directorio profesional", "Solicitudes de citas y teleconsultas", "Captura guiada de fotografías", "Visualizador dental 3D ilustrativo"],
      exc: ["Análisis de IA", "Historial y comparación de fotografías", "Odontograma con observaciones vinculadas", "Educación y hábitos personalizados"] },
    Premium: { name: "DentaIA Kids Premium", desc: "Seguimiento continuo de la salud bucodental de tus hijos.", price: "Por definir", note: "Tarifa en validación financiera. Las teleconsultas se pagan aparte, a cada profesional.", cta: "Elegir Premium",
      inc: ["Todo lo de Free", "Análisis de IA cuando el servicio esté disponible|Experimental", "Historial longitudinal de evaluaciones", "Comparación de fotografías", "Odontograma con observaciones vinculadas", "Seguimiento evolutivo y de hábitos", "Educación personalizada", "Denti con contexto educativo autorizado"], exc: [] }
  },
  Odontólogos: {
    Free: { name: "DentaIA Professional Free", desc: "Tu consulta visible y organizada, con lo esencial.", price: "Gratis", note: "Requiere verificación de colegiatura COP.", cta: "Crear perfil profesional",
      inc: ["Registro y verificación COP", "Perfil público y directorio", "Agenda básica y solicitudes de citas", "Gestión básica de pacientes autorizados", "Odontograma clínico manual", "Acceso autorizado a evaluaciones compartidas", "Asistencia básica de Denti"],
      exc: ["Revisión asistida por IA", "Detecciones, segmentaciones y análisis por pieza", "Comparación longitudinal e informes avanzados", "Denti Clinical avanzado"] },
    Premium: { name: "DentaIA Professional Premium", desc: "Herramientas de revisión y seguimiento para consultas con más pacientes.", price: "Por definir", note: "Tarifa en validación financiera. Facturación a nombre del profesional o clínica.", cta: "Elegir Professional Premium",
      inc: ["Todo lo de Professional Free", "Revisión asistida por IA y visualización de detecciones", "Segmentaciones y máscaras, cuando estén disponibles|Experimental", "Análisis por pieza dental", "Comparación longitudinal avanzada", "Informes avanzados y seguimiento profesional", "Herramientas operativas de agenda", "Denti Clinical avanzado"], exc: [] }
  }
};
const cards = [];
for (const aud of ["Familias", "Odontólogos"]) for (const tier of ["Free", "Premium"]) {
  const p = PLANS[aud][tier], prem = tier === "Premium";
  const c = figma.createComponent(); c.name = vName({ Audience: aud, Tier: tier }); c.layoutMode = "VERTICAL"; c.resize(460, 10); c.primaryAxisSizingMode = "AUTO"; c.counterAxisSizingMode = "FIXED"; c.itemSpacing = 0; c.cornerRadius = 20; c.clipsContent = true;
  c.fills = fill("bg/surface"); c.strokes = fill(prem ? "border/brand" : "border/default"); c.strokeWeight = prem ? 2 : 1;
  if (prem) { const band = F("HORIZONTAL", { gap: 8, p: [10, 24], bg: "action/primary", align: "CENTER", name: "Banda" }); c.appendChild(band); fillW(band); add(band, await icon("award", 16, "text/inverse"), T("Más completo: incluye todo lo de Free", "Label/S", "text/inverse")); }
  const top = F("VERTICAL", { gap: 12, p: [24, 28, 20, 28], bg: prem ? "bg/brand-faint" : undefined }); c.appendChild(top); fillW(top);
  const tr = F("HORIZONTAL", { gap: 8 }); top.appendChild(tr); tr.appendChild(await tagOf(prem ? "Suscripción" : "Gratis")); if (prem) tr.appendChild(await tagOf("Por definir"));
  const nm = T(p.name, "Heading/H3"); top.appendChild(nm); P(top, p.desc, "Body/S");
  const pr = F("HORIZONTAL", { gap: 8, align: "BASELINE" }); top.appendChild(pr); add(pr, T(p.price, "Display/L", "text/primary"), T(prem ? "/ suscripción" : "", "Body/S", "text/secondary"));
  P(top, p.note, "Caption");
  const cta = await btn(p.cta, prem ? (aud === "Odontólogos" ? "Clinical" : "Primary") : "Secondary", { icon: prem }); cta.name = "CTA"; top.appendChild(cta); fillW(cta); cta.isExposedInstance = true;
  const lst = F("VERTICAL", { gap: 10, p: [20, 28, 28, 28] }); c.appendChild(lst); fillW(lst);
  lst.appendChild(T("Incluye", "Label/M"));
  for (const raw of p.inc) { const [txt, flag] = raw.split("|"); const r = F("HORIZONTAL", { gap: 10, align: "MIN" }); lst.appendChild(r); fillW(r); add(r, await icon("check", 18, "status/success")); const t = P(r, txt, "Body/S", "text/primary"); if (flag) r.appendChild(await tagOf(flag)); }
  if (p.exc.length) { lst.appendChild(T("No incluye", "Label/M", "text/secondary")); for (const txt of p.exc) { const r = F("HORIZONTAL", { gap: 10, align: "MIN" }); lst.appendChild(r); fillW(r); add(r, T("—", "Body/S", "text/secondary")); P(r, txt, "Body/S", "text/secondary"); } }
  const saf = F("HORIZONTAL", { gap: 8, p: [10, 12], r: 10, bg: "bg/subtle", align: "MIN" }); lst.appendChild(saf); fillW(saf); add(saf, await icon("shield", 16, "text/secondary")); P(saf, aud === "Familias" ? "Avisos de seguridad, consentimientos y privacidad: iguales en todos los planes." : "Verificación COP, seguridad y registros clínicos adecuados: iguales en todos los planes.", "Caption", "text/secondary");
  c.description = `${p.name}. Precio Premium “Por definir” hasta completar la validación financiera; sin descuentos ni precios tachados.`;
  cards.push(c);
}
const cb = block("Plan Card", "Premium con más protagonismo (banda y borde turquesa) sin urgencia artificial, descuentos ni precios tachados. ‘Experimental’ marca lo que aún no es una capacidad operativa.");
const cset = figma.combineAsVariants(cards, cb); cset.name = "Plan Card"; gridSet(cset, 2000, 24); out.planCard = cset.id;

// Premium Hint (non-blocking inline message)
const hints = [];
for (const th of ["Family", "Clinical"]) {
  const c = figma.createComponent(); c.name = vName({ Theme: th }); c.layoutMode = "HORIZONTAL"; c.resize(560, 10); c.primaryAxisSizingMode = "FIXED"; c.counterAxisSizingMode = "AUTO"; c.itemSpacing = 12; c.counterAxisAlignItems = "CENTER"; c.paddingTop = c.paddingBottom = 12; c.paddingLeft = c.paddingRight = 16; c.cornerRadius = 12;
  c.fills = fill(th === "Family" ? "bg/brand-faint" : "bg/info-soft"); c.strokes = fill(th === "Family" ? "border/brand" : "border/focus"); c.strokeWeight = 1; c.dashPattern = [4, 3];
  c.appendChild(await icon("layers", 20, th === "Family" ? "text/brand" : "text/clinical"));
  const t = T(th === "Family" ? "La comparación de fotografías está incluida en Premium. Puedes seguir usando todo lo demás." : "La revisión asistida por IA está incluida en Professional Premium. El odontograma manual sigue disponible.", "Body/S", "text/primary");
  c.appendChild(t); t.layoutGrow = 1; t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT";
  const k = c.addComponentProperty("Message", "TEXT", t.characters); t.componentPropertyReferences = { characters: k };
  const l = F("HORIZONTAL", { gap: 4, align: "CENTER", name: "Ver planes" }); add(l, T("Ver planes", "Label/M", th === "Family" ? "text/brand" : "text/clinical"), await icon("arrow-right", 14, th === "Family" ? "text/brand" : "text/clinical")); c.appendChild(l);
  c.description = "Mensaje informativo no bloqueante. Máximo uno por pantalla. Nunca reemplaza una tarea esencial ni un aviso de seguridad.";
  hints.push(c);
}
const hb = block("Premium Hint", "Explica una función ampliada sin interrumpir: sin modales repetitivos.");
const hset = figma.combineAsVariants(hints, hb); hset.name = "Premium Hint"; gridSet(hset, 1300, 16); out.premiumHint = hset.id;
return done({ ...out, reactions, board: board.id });
