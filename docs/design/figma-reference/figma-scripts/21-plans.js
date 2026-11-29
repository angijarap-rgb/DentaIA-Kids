// 21 · Product page: plan comparison (families / professionals), plan selection and demo confirmation.
await usePage(ID.page.product);
const sec = section("16 · Planes y suscripción", 0, 21600);
sticker(sec, "16 · Planes y suscripción", "Free y Premium para familias y para odontólogos. Precios Premium ‘Por definir’ hasta la validación financiera; teleconsultas con tarifa propia de cada profesional. Sin descuentos, precios tachados ni testimonios. La confirmación es demostrativa: no hay cobro.");
const X = i => 80 + i * 1540;
const ROWS = {
  Familias: [["Cuenta familiar y perfiles infantiles", "✓", "✓"], ["Educación básica y temporizador de cepillado", "✓", "✓"], ["Denti educativo", "✓", "Con contexto autorizado"], ["Directorio, citas y teleconsultas", "✓", "✓"], ["Captura guiada de fotografías", "✓", "✓"], ["Visualizador dental 3D ilustrativo", "✓", "✓"], ["Análisis de IA", "—", "Experimental · cuando esté disponible"], ["Historial longitudinal y comparación de fotos", "—", "✓"], ["Odontograma con observaciones vinculadas", "Ilustrativo", "✓"], ["Educación y hábitos personalizados", "Básico", "✓"], ["Avisos de seguridad y privacidad", "✓", "✓"]],
  Odontólogos: [["Registro y verificación COP", "✓", "✓"], ["Perfil público y directorio", "✓", "✓"], ["Agenda y solicitudes", "Básica", "Herramientas operativas"], ["Pacientes autorizados", "Gestión básica", "Seguimiento profesional"], ["Odontograma clínico", "Manual", "Manual + análisis por pieza"], ["Evaluaciones compartidas", "✓", "✓"], ["Revisión asistida por IA y detecciones", "—", "✓"], ["Segmentaciones y máscaras", "—", "Experimental · cuando esté disponible"], ["Comparación longitudinal e informes", "—", "Avanzados"], ["Denti", "Asistencia básica", "Denti Clinical avanzado"], ["Seguridad y registros clínicos", "✓", "✓"]]
};
async function compareTable(parent, aud) {
  const t = card({ gap: 0, p: 0, name: "Comparación" }); parent.appendChild(t); fillW(t); t.clipsContent = true;
  const head = F("HORIZONTAL", { gap: 16, p: [14, 20], bg: "bg/subtle" }); t.appendChild(head); fillW(head);
  const W = [520, 300, 340]; ["Función", aud === "Familias" ? "Free · Gratis" : "Professional Free · Gratis", aud === "Familias" ? "Premium · Suscripción" : "Professional Premium · Suscripción"].forEach((x, i) => { const n = T(x, "Label/M", i === 2 ? "text/brand" : "text/primary"); head.appendChild(n); n.resize(W[i], n.height); });
  for (const r of ROWS[aud]) { const row = F("HORIZONTAL", { gap: 16, p: [12, 20], align: "CENTER" }); t.appendChild(row); fillW(row); row.strokes = fill("border/default"); row.strokeWeight = 0; row.strokeTopWeight = 1;
    for (let i = 0; i < 3; i++) { const v = r[i]; const cell = F("HORIZONTAL", { gap: 6, align: "CENTER", w: W[i] }); row.appendChild(cell);
      if (i > 0 && v === "✓") { cell.appendChild(await icon("check", 18, "status/success")); cell.appendChild(T("Incluido", "Body/S", "text/primary")); }
      else if (i > 0 && v === "—") cell.appendChild(T("No incluido", "Body/S", "text/secondary"));
      else { if (i > 0 && v.startsWith("Experimental")) cell.appendChild(await I(await byName("Plan Tag"), {}, { Kind: "Experimental" })); cell.appendChild(T(i > 0 && v.startsWith("Experimental") ? v.replace("Experimental · ", "") : v, i === 0 ? "Label/M" : "Body/S", "text/primary")); } } }
  return t;
}
async function plansPage(name, x, aud) {
  const f = screen(sec, name, 1440, null, x, 200, { bg: "bg/canvas" });
  await publicHeader(f, null);
  const body = F("VERTICAL", { gap: 32, p: [64, 120, 96, 120] }); f.appendChild(body); fillW(body);
  const hd = F("VERTICAL", { gap: 8, align: "CENTER" }); body.appendChild(hd); fillW(hd);
  add(hd, T("PLANES", "Overline", "text/brand"), T("Un plan para cada etapa de cuidado.", "Display/L"), T("Empieza con las herramientas esenciales y amplía tu experiencia cuando lo necesites.", "Body/L", "text/secondary"));
  const tabs = F("HORIZONTAL", { gap: 4, p: 4, r: 12, bg: "bg/surface", stroke: "border/default", name: "Pestañas de planes" }); hd.appendChild(tabs);
  for (const [l, a, go] of [["Para familias", "Familias", "P01 · Planes — Familias"], ["Para odontólogos", "Odontólogos", "P02 · Planes — Odontólogos"]]) { const on = a === aud; const t = F("HORIZONTAL", { p: [10, 18], r: 9, bg: on ? (a === "Odontólogos" ? "action/clinical" : "action/primary") : undefined, name: on ? "tab/" + l : "go:" + go }); t.appendChild(T(l, "Label/M", on ? "text/inverse" : "text/secondary")); tabs.appendChild(t); }
  const cards = F("HORIZONTAL", { gap: 24, justify: "CENTER", align: "MIN" }); body.appendChild(cards); fillW(cards);
  const free = await IN("Plan Card", {}, { Audience: aud, Tier: "Free" }); cards.appendChild(free); nested(free, "CTA", {}, aud === "Familias" ? "go:A02 · Crear cuenta" : "go:B01 · Ingreso profesional");
  const prem = await IN("Plan Card", {}, { Audience: aud, Tier: "Premium" }); cards.appendChild(prem); nested(prem, "CTA", {}, aud === "Familias" ? "go:P03 · Elegir plan — Premium" : "go:P05 · Elegir plan — Professional Premium");
  body.appendChild(T("Comparación detallada", "Heading/H2"));
  await compareTable(body, aud);
  const g = F("HORIZONTAL", { gap: 24, align: "MIN" }); body.appendChild(g); fillW(g);
  const diff = card({ gap: 12 }); g.appendChild(diff); diff.layoutGrow = 1; diff.appendChild(T("Qué cambia en tu experiencia", "Heading/H4"));
  const DIFF = aud === "Familias" ? [["Con Free", "Registras, aprendes y pides ayuda profesional. El odontograma es ilustrativo y las fotos se guardan por evaluación."], ["Con Premium", "Ves la evolución en el tiempo: comparas fotos, sigues hábitos y el odontograma enlaza cada observación con su revisión."]] : [["Con Professional Free", "Recibes solicitudes, gestionas tu agenda y registras el odontograma manualmente con las evaluaciones que te comparten."], ["Con Professional Premium", "Revisas detecciones de IA por pieza, comparas evaluaciones en el tiempo y generas informes y seguimientos."]];
  for (const [a, b] of DIFF) { const r = F("VERTICAL", { gap: 2 }); diff.appendChild(r); fillW(r); r.appendChild(T(a, "Label/M", "text/brand")); P(r, b, "Body/S", "text/primary"); }
  const cost = card({ gap: 10, w: 420 }); g.appendChild(cost); cost.appendChild(T("Costos adicionales", "Heading/H4"));
  for (const s of (aud === "Familias" ? ["Teleconsultas: tarifa definida por cada profesional, visible antes de solicitar.", "Premium: tarifa por definir hasta completar la validación financiera.", "Puedes volver a Free cuando quieras; tus datos no se borran."] : ["Comisión por teleconsulta: por definir.", "Professional Premium: tarifa por definir.", "Verificación COP y perfil público: sin costo."])) P(cost, "• " + s, "Body/S", "text/primary");
  const fq = card({ gap: 10 }); body.appendChild(fq); fillW(fq); fq.appendChild(T("Preguntas sobre planes", "Heading/H4"));
  const Q = aud === "Familias" ? [["¿Necesito Premium para pedir una teleconsulta?", "No. Las solicitudes de citas y teleconsultas están en Free."], ["¿Premium ve más avisos de seguridad?", "No. Los avisos de seguridad y privacidad son iguales en todos los planes."], ["¿El análisis de IA ya está disponible?", "Está en desarrollo. Se activará en Premium cuando esté validado."]] : [["¿La verificación COP es de pago?", "No. Es obligatoria y gratuita para todos los profesionales."], ["¿Puedo llevar historias clínicas en Free?", "Sí. El registro clínico y el odontograma manual no dependen del plan."], ["¿Las segmentaciones ya funcionan?", "Son experimentales. Se indican como tales hasta su validación."]];
  for (const [q, a] of Q) { const r = F("VERTICAL", { gap: 2 }); fq.appendChild(r); fillW(r); P(r, q, "Label/M", "text/primary"); P(r, a, "Body/S"); }
  return f;
}
await plansPage("P01 · Planes — Familias", X(0), "Familias");
await plansPage("P02 · Planes — Odontólogos", X(1), "Odontólogos");
async function choose(name, x, aud, confirmTo) {
  const f = screen(sec, name, 1440, 1024, x, 200, { bg: "bg/canvas" });
  await publicHeader(f, null);
  const body = F("HORIZONTAL", { gap: 32, p: [48, 120], align: "MIN" }); f.appendChild(body); fillW(body); fillH(body);
  const l = card({ gap: 20, p: 32 }); body.appendChild(l); l.layoutGrow = 1;
  const st = F("HORIZONTAL", { gap: 16 }); l.appendChild(st); for (const [s, v] of [["Plan", "Done"], ["Periodicidad", "Current"], ["Confirmación", "Upcoming"]]) st.appendChild(await I(ID.c.stepper, { Label: s }, { State: v }));
  l.appendChild(T(aud === "Familias" ? "Elige cómo pagar Premium" : "Elige cómo pagar Professional Premium", "Heading/H2"));
  for (const [p, d, on] of [["Mensual", "Tarifa por definir · cancelas cuando quieras", true], ["Anual", "Tarifa por definir", false]]) { const o = F("HORIZONTAL", { gap: 14, p: 18, r: 14, bg: on ? "bg/brand-faint" : "bg/surface", stroke: on ? "border/brand" : "border/default", sw: on ? 2 : 1, align: "CENTER" }); l.appendChild(o); fillW(o);
    const dot = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 22, h: 22, r: 999, bg: "bg/surface", stroke: on ? "border/brand" : "border/strong", sw: 2 }); if (on) dot.appendChild(F("HORIZONTAL", { w: 10, h: 10, r: 999, bg: "action/primary" })); o.appendChild(dot);
    const c = F("VERTICAL"); o.appendChild(c); c.layoutGrow = 1; add(c, T(p, "Label/L"), T(d, "Body/S", "text/secondary")); o.appendChild(await I(await byName("Plan Tag"), {}, { Kind: "Por definir" })); }
  const pay = F("VERTICAL", { gap: 8, p: 18, r: 14, bg: "bg/subtle", stroke: "border/default", dash: true }); l.appendChild(pay); fillW(pay);
  add(pay, T("Método de pago", "Label/M")); P(pay, "Pago de demostración: el prototipo no solicita tarjeta ni realiza cobros.", "Body/S");
  const k = await I(ID.c.checkbox, { Label: "Entiendo que la tarifa aún está por definir y que esta confirmación es demostrativa." }, { State: "Checked" }); l.appendChild(k); fillW(k);
  const acts = F("HORIZONTAL", { gap: 12 }); l.appendChild(acts); add(acts, await btn("Volver a planes", "Secondary", { back: true, icon: false }), await btn("Confirmar (demostración)", aud === "Familias" ? "Primary" : "Clinical", { go: confirmTo }));
  const s = F("VERTICAL", { gap: 14, w: 460 }); body.appendChild(s);
  const card_ = await IN("Plan Card", {}, { Audience: aud, Tier: "Premium" }); s.appendChild(card_); const cta = card_.findOne(n => n.name === "CTA"); if (cta) cta.visible = false;
  return f;
}
await choose("P03 · Elegir plan — Premium", X(2), "Familias", "P04 · Confirmación — Premium");
await choose("P05 · Elegir plan — Professional Premium", X(4), "Odontólogos", "P06 · Confirmación — Professional Premium");
async function confirm(name, x, aud, next, manage) {
  const f = screen(sec, name, 1440, 1024, x, 200, { bg: "bg/canvas" });
  await publicHeader(f, null);
  const w = F("HORIZONTAL", { justify: "CENTER", p: [64, 120] }); f.appendChild(w); fillW(w);
  const c = card({ gap: 18, p: 40, w: 640 }); w.appendChild(c);
  const ok = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 56, h: 56, r: 999, bg: "status/success-bg" }); ok.appendChild(await icon("check", 28, "status/success")); c.appendChild(ok);
  add(c, T(aud === "Familias" ? "Premium activado (demostración)" : "Professional Premium activado (demostración)", "Heading/H2"));
  P(c, "Así se verá la confirmación real. En este prototipo no se realizó ningún cobro ni se guardaron datos de pago.", "Body/M");
  const l = F("VERTICAL", { gap: 8, p: 16, r: 12, bg: "bg/subtle" }); c.appendChild(l); fillW(l);
  for (const s of (aud === "Familias" ? ["Historial y comparación de fotografías", "Odontograma con observaciones vinculadas", "Seguimiento de hábitos y educación personalizada", "Denti con contexto educativo autorizado"] : ["Revisión asistida por IA y detecciones", "Análisis por pieza y comparación longitudinal", "Informes avanzados y seguimiento", "Denti Clinical avanzado"])) { const r = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(r, await icon("check", 16, "status/success"), T(s, "Body/S")); l.appendChild(r); }
  const a = F("HORIZONTAL", { gap: 12 }); c.appendChild(a); add(a, await btn(aud === "Familias" ? "Ir a Mi panel" : "Ir a Hoy", aud === "Familias" ? "Primary" : "Clinical", { go: next }), await btn("Ver mi suscripción", "Secondary", { go: manage, icon: false }));
  return f;
}
await confirm("P04 · Confirmación — Premium", X(3), "Familias", "F02 · Mi panel — Premium", "F03 · Mi suscripción");
await confirm("P06 · Confirmación — Professional Premium", X(5), "Odontólogos", "B02 · Hoy", "B12 · Mi plan profesional");
fitSection(sec);
return done();
