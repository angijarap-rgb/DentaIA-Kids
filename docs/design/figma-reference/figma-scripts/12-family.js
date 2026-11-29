// 12 · Product page: A04 Mi panel, A05 Nueva evaluación, A06 Preparación, A07 Captura.
await usePage(ID.page.product);
const sec = section("06–07 · Family Portal & DentaIA Scan", 0, 7600);
sticker(sec, "06 · Family Portal  ·  07 · DentaIA Scan", "Panel accionable (no un dashboard de gráficos) y flujo guiado de captura intraoral. Cada pantalla responde: dónde estoy, qué veo, qué hago y qué pasará al continuar.");
const X = i => 80 + i * 1540;

// A04 · Mi panel
{
  const { main, top } = await familyShell(sec, "A04 · Mi panel", X(0), 200, "Inicio", "Hola, Carla", "Esto es lo más importante sobre Sofía hoy.");
  top.appendChild(await btn("Nueva evaluación", "Primary", { go: "A05 · Nueva evaluación" }));
  const kids = F("HORIZONTAL", { gap: 10, align: "CENTER" }); main.appendChild(kids);
  add(kids, await I(ID.c.childChip, {}, { State: "Selected" }), await I(ID.c.childChip, { Name: "Mateo", Detail: "9 años · dentición mixta", Initials: "MQ" }, { State: "Default" }));
  const addk = F("HORIZONTAL", { gap: 6, p: [10, 14], r: 999, stroke: "border/strong", dash: true, align: "CENTER" }); add(addk, await icon("plus", 16, "text/secondary"), T("Agregar perfil", "Label/S", "text/secondary")); kids.appendChild(addk);
  const r1 = F("HORIZONTAL", { gap: 24 }); main.appendChild(r1); fillW(r1);
  const next = card({ bg: "bg/brand-faint", stroke: "border/brand", p: 28, gap: 14 }); r1.appendChild(next); next.layoutGrow = 1;
  add(next, T("SIGUIENTE PASO", "Overline", "text/brand"), await badge("Revisión pendiente"));
  P(next, "La evaluación del 18 de noviembre espera la revisión de la Dra. Rojas", "Heading/H2", "text/primary");
  P(next, "Ya puedes ver las observaciones preliminares. Te avisaremos cuando la odontóloga confirme o corrija el resultado.", "Body/M");
  const nr = F("HORIZONTAL", { gap: 12 }); next.appendChild(nr); add(nr, await btn("Ver resultado preliminar", "Primary", { go: "A10 · Resultado preliminar" }), await btn("Abrir odontograma", "Secondary", { go: "A11 · Odontograma", icon: false }));
  const apc = F("VERTICAL", { gap: 12, w: 520 }); r1.appendChild(apc); apc.appendChild(T("Próxima teleconsulta", "Heading/H4"));
  const ap = await IN("Appointment Card"); apc.appendChild(ap); fillW(ap); nested(ap, "Acción", { Label: "Ver detalle" }, "go:C05 · Mis teleconsultas");
  const r2 = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(r2); fillW(r2);
  const c1 = F("VERTICAL", { gap: 12 }); r2.appendChild(c1); c1.appendChild(T("Última evaluación", "Heading/H4")); const ev = await IN("Evaluation Card"); c1.appendChild(ev); ev.name = "go:A10 · Resultado preliminar";
  const c2 = card({ gap: 12, p: 20 }); r2.appendChild(c2); c2.layoutGrow = 1;
  const c2h = F("HORIZONTAL", { align: "CENTER" }); c2.appendChild(c2h); fillW(c2h); const c2t = T("Odontograma de Sofía", "Heading/H4"); c2h.appendChild(c2t); c2t.layoutGrow = 1; c2h.appendChild(await link("Abrir", "A11 · Odontograma"));
  c2.appendChild(await odontogram(420, 260, { "54": "Observación", "64": "Revisada", "52": "Exfoliada" }, null, { label: "Temporal · ilustrativo" }));
  P(c2, "1 pieza con observación preliminar · 1 diente en recambio", "Body/S");
  const c3 = F("VERTICAL", { gap: 12, w: 340 }); r2.appendChild(c3);
  c3.appendChild(T("Recordatorios", "Heading/H4"));
  for (const [ic, t, d] of [["calendar", "Control semestral", "Sugerido para enero 2027"], ["camera", "Nueva foto de seguimiento", "En 4 semanas, para comparar la pieza 54"]]) { const r = F("HORIZONTAL", { gap: 12, p: 14, r: 12, bg: "bg/surface", stroke: "border/default", align: "CENTER" }); c3.appendChild(r); fillW(r); add(r, await icon(ic, 20, "text/brand")); const cc = F("VERTICAL"); r.appendChild(cc); cc.layoutGrow = 1; add(cc, T(t, "Label/M"), T(d, "Caption", "text/secondary")); }
  c3.appendChild(T("Para Sofía", "Heading/H4"));
  const act = F("HORIZONTAL", { gap: 12, p: 14, r: 12, bg: "bg/learn-accent", align: "CENTER", name: "go:D01 · Espacio infantil" }); c3.appendChild(act); fillW(act);
  add(act, await icon("play", 20, "learn/coral")); const ac = F("VERTICAL"); act.appendChild(ac); ac.layoutGrow = 1; add(ac, T("Cepillado con Denti", "Kids/Label"), T("3 de 5 días esta semana", "Caption", "text/secondary")); act.appendChild(await icon("chevron-right", 18, "text/secondary"));
}
// Scan stepper helper
async function scanSteps(parent, current) {
  const L = ["Perfil", "Consentimiento", "Preparación", "Fotografías", "Revisión"];
  const r = F("HORIZONTAL", { gap: 20, align: "CENTER", name: "Stepper" }); parent.appendChild(r);
  for (let i = 0; i < L.length; i++) { const s = await I(ID.c.stepper, { Label: L[i] }, { State: i < current ? "Done" : i === current ? "Current" : "Upcoming" }); r.appendChild(s);
    const d = s.findOne(n => n.type === "TEXT" && /^\d$/.test(n.characters)); if (d) { await figma.loadFontAsync(d.fontName); d.characters = String(i + 1); } }
  return r;
}
// A05 · Nueva evaluación (perfil + consentimiento)
{
  const { main } = await familyShell(sec, "A05 · Nueva evaluación", X(1), 200, "Evaluaciones", "Nueva evaluación", "DentaIA Scan · toma 3 fotografías guiadas", { crumb: "Evaluaciones › Nueva" });
  await scanSteps(main, 1);
  const body = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(body); fillW(body);
  const c = card({ p: 32, gap: 20 }); body.appendChild(c); c.layoutGrow = 1;
  add(c, T("¿A quién vas a evaluar?", "Heading/H3"));
  const kids = F("HORIZONTAL", { gap: 10 }); c.appendChild(kids); add(kids, await I(ID.c.childChip, {}, { State: "Selected" }), await I(ID.c.childChip, { Name: "Mateo", Detail: "9 años · dentición mixta", Initials: "MQ" }, { State: "Default" }));
  divider(c);
  add(c, T("Consentimientos para esta evaluación", "Heading/H3"));
  P(c, "Son decisiones independientes. Puedes guardar las fotos sin que se analicen.", "Body/S");
  const k1 = await I(ID.c.checkbox, { Label: "Guardar las fotografías de Sofía en su historial privado." }, { State: "Checked" }); c.appendChild(k1); fillW(k1);
  const k2 = await I(ID.c.checkbox, { Label: "Analizar las fotografías con IA para obtener observaciones preliminares (no es un diagnóstico)." }, { State: "Checked" }); c.appendChild(k2); fillW(k2);
  const k3 = await I(ID.c.checkbox, { Label: "Compartir automáticamente el resultado con la Dra. Lucía Rojas." }, { State: "Unchecked" }); c.appendChild(k3); fillW(k3);
  const r = F("HORIZONTAL", { gap: 12 }); c.appendChild(r); add(r, await btn("Cancelar", "Ghost", { go: "A04 · Mi panel", icon: false }), await btn("Continuar", "Primary", { go: "A06 · Preparación" }));
  const side = card({ bg: "bg/subtle", w: 380, gap: 14 }); body.appendChild(side);
  add(side, T("Antes de empezar", "Heading/H4"));
  for (const [ic, t] of [["clock", "Toma unos 3 minutos"], ["sun", "Busca un lugar con buena luz"], ["user", "Un adulto sostiene el teléfono"], ["camera", "Usa la cámara trasera si puedes"]]) { const it = F("HORIZONTAL", { gap: 10, align: "CENTER" }); add(it, await icon(ic, 18, "text/brand"), T(t, "Body/S", "text/primary")); side.appendChild(it); }
}
// A06 · Preparación
{
  const { main } = await familyShell(sec, "A06 · Preparación", X(2), 200, "Evaluaciones", "Prepara la cámara", "Tres indicaciones rápidas antes de la primera foto", { crumb: "Evaluaciones › Nueva" });
  await scanSteps(main, 2);
  const g = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(g); fillW(g);
  for (const [ic, t, d, bg] of [["sun", "Luz", "Mira hacia una ventana o enciende una lámpara frente al niño. Evita el contraluz.", "bg/learn"], ["user", "Posición", "Que Sofía se siente con la cabeza apoyada y sonría mostrando los dientes.", "bg/brand-faint"], ["camera", "Distancia", "Acerca la cámara sin tocar la boca. Te avisaremos si la foto sale borrosa.", "bg/info-soft"]]) {
    const c = card({ bg, p: 28, gap: 14 }); g.appendChild(c); c.layoutGrow = 1;
    const ib = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 56, h: 56, r: 16, bg: "bg/surface" }); ib.appendChild(await icon(ic, 28, "text/brand")); c.appendChild(ib);
    P(c, t, "Heading/H3", "text/primary"); P(c, d, "Body/M"); }
  const perm = await I(ID.c.alert, { Title: "Tu navegador pedirá permiso para usar la cámara", Body: "Solo la usamos mientras tomas las fotos. Si prefieres, puedes subir imágenes desde tu galería." }, { Type: "Info" }); main.appendChild(perm); fillW(perm);
  const r = F("HORIZONTAL", { gap: 12 }); main.appendChild(r); add(r, await btn("Atrás", "Secondary", { back: true, icon: false }), await btn("Activar cámara", "Primary", { go: "A07 · Captura frontal" }), await btn("Subir desde galería", "Ghost", { icon: false }));
}
// A07 · Captura frontal (full-screen camera UI)
{
  const f = screen(sec, "A07 · Captura frontal", 1440, 1024, X(3), 200, { bg: "bg/clinical-nav", gap: 0 });
  const bar = F("HORIZONTAL", { align: "CENTER", gap: 16, p: [20, 32], name: "Barra cámara" }); f.appendChild(bar); fillW(bar);
  const ex = F("HORIZONTAL", { gap: 8, align: "CENTER", p: [10, 14], r: 10, name: "back" }); ex.fills = hexFill("#FFFFFF", 0.08); add(ex, await icon("x", 18, "text/inverse"), T("Salir", "Label/M", "text/inverse")); bar.appendChild(ex);
  const mid = F("VERTICAL", { align: "CENTER", gap: 2 }); bar.appendChild(mid); mid.layoutGrow = 1; add(mid, T("PASO 4 DE 5 · FOTOGRAFÍA 1 DE 3", "Overline", "text/muted"), T("Vista frontal", "Heading/H3", "text/inverse"));
  bar.appendChild(T("Sofía · 6 años", "Label/M", "text/muted"));
  const stage = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", gap: 40, p: [8, 32] }); f.appendChild(stage); fillW(stage); fillH(stage);
  const vp = figma.createFrame(); vp.name = "Visor"; vp.resize(760, 560); vp.cornerRadius = 24; vp.clipsContent = true; vp.fills = []; stage.appendChild(vp);
  const ph = demoPhoto(760, 560, { r: 24 }); vp.appendChild(ph);
  const guide = figma.createEllipse(); guide.name = "Guía de encuadre"; guide.resize(560, 300); guide.x = 100; guide.y = 120; guide.fills = []; guide.strokes = hexFill("#FFFFFF"); guide.strokeWeight = 3; guide.dashPattern = [14, 10]; vp.appendChild(guide);
  const tip = F("HORIZONTAL", { gap: 10, p: [12, 18], r: 999, bg: "bg/surface", align: "CENTER" }); add(tip, await icon("info", 18, "text/brand"), T("Acerca la cámara sin tocar la boca.", "Label/L")); vp.appendChild(tip); tip.x = 380 - 160; tip.y = 24;
  const q = F("VERTICAL", { gap: 12, w: 260 }); stage.appendChild(q);
  q.appendChild(T("Calidad en tiempo real", "Label/M", "text/muted"));
  for (const [t, ok] of [["Luz suficiente", true], ["Dientes dentro de la guía", true], ["Enfocando…", false]]) { const r = F("HORIZONTAL", { gap: 10, p: [10, 12], r: 10, align: "CENTER" }); r.fills = hexFill("#FFFFFF", 0.08); add(r, await icon(ok ? "check" : "refresh", 18, ok ? "status/success" : "action/learn"), T(t, "Body/S", "text/inverse")); q.appendChild(r); fillW(r); }
  P(q, "El botón se activa cuando la imagen está nítida.", "Caption", "text/muted");
  const bot = F("HORIZONTAL", { align: "CENTER", gap: 24, p: [16, 32, 32, 32], name: "Controles" }); f.appendChild(bot); fillW(bot);
  const th = F("HORIZONTAL", { gap: 12 }); bot.appendChild(th);
  for (const [v, st] of [["Frontal", "Pendiente"], ["Lateral derecha", "Pendiente"], ["Lateral izquierda", "Pendiente"]]) { const s = await I(ID.c.photoSlot, { View: v }, { State: st }); s.rescale(0.62); th.appendChild(s); s.findAll(n => n.type === "TEXT").forEach(t => t.fills = fill("text/inverse")); }
  spacer(bot);
  const shut = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 88, h: 88, r: 999, bg: "bg/surface", name: "go:A08 · Revisar fotografías" }); shut.strokes = fill("action/primary"); shut.strokeWeight = 6; add(shut, await icon("camera", 32, "text/primary")); bot.appendChild(shut);
  spacer(bot);
  const alt = F("VERTICAL", { gap: 4, w: 240, align: "MAX" }); bot.appendChild(alt); add(alt, T("¿Problemas con la cámara?", "Label/M", "text/inverse"), T("Subir una foto desde la galería", "Body/S", "text/muted"));
}
fitSection(sec);
return done();
