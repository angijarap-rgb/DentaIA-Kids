// 18 · Product page: Mobile 390 (M01–M06) + Tablet 768 (T01).
await usePage(ID.page.product);
const sec = section("14 · Responsive Mobile", 0, 16000);
sticker(sec, "14 · Responsive (390 · 768)", "No es el escritorio reducido: navegación inferior, una tarea por pantalla, tablas convertidas en listas, captura a pantalla completa y Denti nunca sobre acciones.");
const X = i => 80 + i * 490;
// M01 · Mi panel
{
  const { body } = await mobileShell(sec, "M01 · Mi panel", X(0), 200, "Hola, Carla", "Inicio");
  const kids = F("HORIZONTAL", { gap: 8 }); body.appendChild(kids); add(kids, await I(ID.c.childChip, {}, { State: "Selected" }), await I(ID.c.childChip, { Name: "Mateo", Detail: "9 años", Initials: "MQ" }, { State: "Default" }));
  const nx = card({ bg: "bg/brand-faint", stroke: "border/brand", p: 18, gap: 10 }); body.appendChild(nx); fillW(nx);
  add(nx, await badge("Revisión pendiente")); P(nx, "La evaluación del 18 nov espera revisión", "Heading/H4", "text/primary"); P(nx, "Ya puedes ver las observaciones preliminares.", "Body/S");
  const b = await btn("Ver resultado", "Primary", { go: "M03 · Resultado" }); nx.appendChild(b); fillW(b);
  body.appendChild(T("Próxima teleconsulta", "Label/M"));
  const ap = F("HORIZONTAL", { gap: 12, p: 14, r: 14, bg: "bg/surface", stroke: "border/default", align: "CENTER" }); body.appendChild(ap); fillW(ap);
  const d = F("VERTICAL", { align: "CENTER", w: 52, p: [8, 0], r: 10, bg: "bg/brand-faint" }); add(d, T("04", "Heading/H3", "text/brand"), T("DIC", "Overline", "text/brand")); ap.appendChild(d);
  const ac = F("VERTICAL", { gap: 4 }); ap.appendChild(ac); ac.layoutGrow = 1; add(ac, await badge("Cita confirmada"), T("Dra. Lucía Rojas", "Label/M"), T("Jue · 16:30 (Lima)", "Caption", "text/secondary"));
  const q = F("HORIZONTAL", { gap: 12 }); body.appendChild(q); fillW(q);
  for (const [ic, l, go] of [["camera", "Nueva evaluación", "M02 · Captura guiada"], ["tooth", "Odontograma", null], ["book", "Aprender", null]]) { const t = F("VERTICAL", { gap: 8, p: 14, r: 14, bg: "bg/surface", stroke: "border/default", name: go ? "go:" + go : "Acceso" }); q.appendChild(t); t.layoutGrow = 1; add(t, await icon(ic, 22, "text/brand"), T(l, "Label/S")); }
}
// M02 · Captura guiada
{
  const f = screen(sec, "M02 · Captura guiada", 390, 844, X(1), 200, { bg: "bg/clinical-nav" });
  const bar = F("HORIZONTAL", { align: "CENTER", gap: 8, p: [12, 16] }); f.appendChild(bar); fillW(bar);
  bar.appendChild(await iconBtn("x", "text/inverse", { name: "go:M01 · Mi panel" })); const t = F("VERTICAL", { align: "CENTER" }); bar.appendChild(t); t.layoutGrow = 1; add(t, T("FOTO 1 DE 3", "Overline", "text/muted"), T("Vista frontal", "Heading/H4", "text/inverse")); bar.appendChild(F("HORIZONTAL", { w: 44, h: 44 }));
  const vp = figma.createFrame(); vp.name = "Visor"; vp.resize(358, 470); vp.cornerRadius = 20; vp.fills = []; vp.clipsContent = true; const vw = F("HORIZONTAL", { p: [0, 16] }); vw.appendChild(vp); f.appendChild(vw);
  vp.appendChild(demoPhoto(358, 470, { r: 20 })); const g = figma.createEllipse(); g.resize(290, 170); g.x = 34; g.y = 140; g.fills = []; g.strokes = hexFill("#FFFFFF"); g.strokeWeight = 3; g.dashPattern = [12, 8]; vp.appendChild(g);
  const tip = F("HORIZONTAL", { gap: 8, p: [10, 14], r: 999, bg: "bg/surface", align: "CENTER" }); add(tip, await icon("info", 16, "text/brand"), T("Acerca la cámara sin tocar la boca.", "Label/S")); vp.appendChild(tip); tip.x = 40; tip.y = 16;
  const q = F("HORIZONTAL", { gap: 8, p: [12, 16], justify: "CENTER" }); f.appendChild(q); fillW(q);
  for (const [l, ok] of [["Luz", true], ["Encuadre", true], ["Enfoque", false]]) { const c = F("HORIZONTAL", { gap: 6, p: [6, 10], r: 999, align: "CENTER" }); c.fills = hexFill("#FFFFFF", 0.1); add(c, await icon(ok ? "check" : "refresh", 14, ok ? "status/success" : "action/learn"), T(l, "Label/S", "text/inverse")); q.appendChild(c); }
  const bot = F("HORIZONTAL", { justify: "SPACE_BETWEEN", align: "CENTER", p: [8, 32, 32, 32] }); f.appendChild(bot); fillW(bot);
  bot.appendChild(await iconBtn("image", "text/inverse", { name: "Galería" }));
  const sh = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 80, h: 80, r: 999, bg: "bg/surface", name: "go:M03 · Resultado" }); sh.strokes = fill("action/primary"); sh.strokeWeight = 6; sh.appendChild(await icon("camera", 28)); bot.appendChild(sh);
  bot.appendChild(await iconBtn("sun", "text/inverse", { name: "Linterna" }));
}
// M03 · Resultado
{
  const { body } = await mobileShell(sec, "M03 · Resultado", X(2), 200, "Resultado preliminar", "Inicio", { back: true });
  add(body, await badge("Revisión pendiente"));
  const v = figma.createFrame(); v.name = "Visor"; v.resize(358, 250); v.fills = []; v.clipsContent = false; body.appendChild(v); v.appendChild(demoPhoto(358, 250, { r: 16 })); region(v, 200, 90, 56, 60, "Pieza 54");
  const ob = F("VERTICAL", { gap: 6, p: 14, r: 12, bg: "status/info-bg" }); body.appendChild(ob); fillW(ob); add(ob, T("1 zona para revisar", "Label/L")); P(ob, "Posible mancha o cavidad visible en la pieza 54. Solo un odontólogo puede confirmarlo.", "Body/S");
  const ne = F("HORIZONTAL", { gap: 8, p: 12, r: 10, bg: "bg/subtle", align: "CENTER" }); body.appendChild(ne); fillW(ne); add(ne, await icon("alert", 16, "text/secondary")); P(ne, "Lateral izquierda no evaluable.", "Caption");
  const a = await btn("Solicitar teleconsulta", "Primary", { go: "M04 · Directorio" }); body.appendChild(a); fillW(a);
  const b = await btn("Ver en odontograma", "Secondary", { icon: false }); body.appendChild(b); fillW(b);
}
// M04 · Directorio (cards, no table)
{
  const { body } = await mobileShell(sec, "M04 · Directorio", X(3), 200, "Odontólogos", "Citas");
  const s = await I(ID.c.search, { Placeholder: "Buscar por nombre o distrito" }); body.appendChild(s); fillW(s);
  const ch = F("HORIZONTAL", { gap: 8 }); body.appendChild(ch); add(ch, await chip("Odontopediatría", true), await chip("Teleconsulta", true), await chip("Filtros"));
  for (const p of [{ Name: "Dra. Lucía Rojas Paredes", Specialty: "Odontopediatra · Miraflores" }, { Name: "Dr. Andrés Salazar Ríos", Specialty: "Cirujano dentista · San Borja", Credential: "COP 28817 verificado · dato ficticio", Price: "S/ 45 · 30 min", "Next slot": "Próximo: vie 5 dic, 10:00" }]) { const c = await IN("Professional Card", p); body.appendChild(c); fillW(c); }
}
// M05 · Profesional — Hoy
{
  const { body } = await mobileShell(sec, "M05 · Profesional — Hoy", X(4), 200, "Hoy · jue 4 dic", "Hoy", { clinical: true, barBg: "bg/clinical-nav", barText: "text/inverse" });
  const tl = F("HORIZONTAL", { gap: 10 }); body.appendChild(tl); fillW(tl);
  for (const [l, v] of [["Teleconsultas", "5"], ["Revisiones", "4"]]) { const t = F("VERTICAL", { gap: 2, p: 14, r: 12, bg: "bg/surface", stroke: "border/default" }); tl.appendChild(t); t.layoutGrow = 1; add(t, T(v, "Heading/H2"), T(l, "Caption", "text/secondary")); }
  body.appendChild(T("Agenda", "Label/M"));
  for (const [h, p, s] of [["09:30", "Sofía Quispe · teleconsulta", "Cita confirmada"], ["10:15", "Iker Mendoza · teleconsulta", "Cita confirmada"], ["17:00", "Thiago Ramos · por confirmar", "Solicitud enviada"]]) { const r = F("HORIZONTAL", { gap: 12, p: 14, r: 12, bg: "bg/surface", stroke: "border/default", align: "CENTER" }); body.appendChild(r); fillW(r); r.appendChild(T(h, "Data/Mono")); const c = F("VERTICAL", { gap: 4 }); r.appendChild(c); c.layoutGrow = 1; add(c, T(p, "Label/M"), await badge(s)); }
  const n = await I(ID.c.alert, { Title: "Revisión clínica completa", Body: "En el teléfono puedes confirmar o descartar detecciones. Para editar máscaras y superficies, usa una pantalla más grande." }, { Type: "Info" }); body.appendChild(n); fillW(n);
}
// T01 · Mi panel (tablet 768)
{
  const f = screen(sec, "T01 · Mi panel (tablet)", 768, 1024, X(5), 200, { bg: "bg/canvas" });
  const bar = F("HORIZONTAL", { align: "CENTER", gap: 12, p: [16, 24], bg: "bg/surface", h: 72 }); f.appendChild(bar); fillW(bar);
  bar.appendChild(await iconBtn("menu", "text/primary", { name: "Menú" })); const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.8); bar.appendChild(lg); spacer(bar); bar.appendChild(await btn("Nueva evaluación", "Primary", { icon: false }));
  const body = F("VERTICAL", { gap: 20, p: [24, 24] }); f.appendChild(body); fillW(body); fillH(body);
  add(body, T("Hola, Carla", "Heading/H1"));
  const kids = F("HORIZONTAL", { gap: 10 }); body.appendChild(kids); add(kids, await I(ID.c.childChip, {}, { State: "Selected" }), await I(ID.c.childChip, { Name: "Mateo", Detail: "9 años", Initials: "MQ" }, { State: "Default" }));
  const nx = card({ bg: "bg/brand-faint", stroke: "border/brand", gap: 10 }); body.appendChild(nx); fillW(nx); add(nx, await badge("Revisión pendiente")); P(nx, "La evaluación del 18 nov espera revisión de la Dra. Rojas", "Heading/H3", "text/primary"); nx.appendChild(await btn("Ver resultado preliminar", "Primary"));
  const r = F("HORIZONTAL", { gap: 16, align: "MIN" }); body.appendChild(r); fillW(r);
  const ev = await IN("Evaluation Card"); r.appendChild(ev); ev.layoutGrow = 1;
  const od = card({ gap: 10, p: 16 }); r.appendChild(od); od.layoutGrow = 1; od.appendChild(T("Odontograma", "Heading/H4")); od.appendChild(await odontogram(300, 220, { "54": "Observación" }, null, { label: "Temporal" }));
}
fitSection(sec);
return done();
