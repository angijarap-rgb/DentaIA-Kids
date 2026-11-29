// 22 · Product page: Free/Premium portal states (families + professionals), subscription, agenda, patients,
// manual clinical odontogram, authorized history, 3D family viewer, Denti overlays and mobile Denti/plans.
await usePage(ID.page.product);
const sec = section("17 · Portales Free/Premium y Denti", 0, 23600);
sticker(sec, "17 · Portales Free/Premium · Denti", "Los planes se reflejan dentro de los portales con mensajes no bloqueantes (máx. uno por pantalla). Las tareas esenciales y los avisos de seguridad nunca dependen de Premium. Denti abre como overlay desde el botón flotante.");
const X = i => 80 + i * 1540, Y2 = 1400;
const tag = async (k) => I(await byName("Plan Tag"), {}, { Kind: k });
async function hint(parent, theme, msg, go) { const h = await IN("Premium Hint", msg ? { Message: msg } : {}, { Theme: theme }); parent.appendChild(h); fillW(h); const l = h.findOne(n => n.name === "Ver planes"); if (l) l.name = "go:" + go; return h; }
async function planChip(top, label, kind, go) { const c = F("HORIZONTAL", { gap: 8, p: [6, 6, 6, 12], r: 999, bg: "bg/surface", stroke: "border/default", align: "CENTER", name: "go:" + go }); add(c, T(label, "Label/S", "text/secondary"), await tag(kind)); top.insertChild(Math.max(0, top.children.length - 1), c); return c; }

// ---------------- FAMILY ----------------
// F01 · Mi panel — Free
{
  const { main, top } = await familyShell(sec, "F01 · Mi panel — Free", X(0), 200, "Inicio", "Hola, Carla", "Plan Free · prevención y educación para Sofía y Mateo");
  await planChip(top, "Tu plan", "Gratis", "P01 · Planes — Familias");
  top.appendChild(await btn("Nueva captura de fotos", "Primary", { go: "A05 · Nueva evaluación" }));
  const r1 = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(r1); fillW(r1);
  const learn = F("VERTICAL", { gap: 12, p: 28, r: 20, bg: "bg/learn", name: "go:D01 · Espacio infantil" }); r1.appendChild(learn); learn.layoutGrow = 1;
  add(learn, T("PARA SOFÍA", "Overline", "learn/coral")); P(learn, "Misión de hoy: cepillar las muelas de atrás", "Kids/Subtitle", "text/primary"); P(learn, "3 de 5 días esta semana. Abre su espacio infantil para continuar.", "Kids/Body");
  const lb = F("HORIZONTAL", { gap: 8, p: [12, 18], r: 999, bg: "action/learn", align: "CENTER" }); add(lb, await icon("play", 18, "text/primary"), T("Abrir espacio infantil", "Kids/Label")); learn.appendChild(lb);
  const od = card({ gap: 12, p: 20, w: 520, name: "Odontograma 3D" }); r1.appendChild(od);
  const oh = F("HORIZONTAL", { align: "CENTER" }); od.appendChild(oh); fillW(oh); const ot = T("Dientes de Sofía", "Heading/H4"); oh.appendChild(ot); ot.layoutGrow = 1; oh.appendChild(await link("Ver en 3D", "F05 · Odontograma ilustrativo 3D"));
  od.appendChild(await anatomicArch(480, 300, "Temporal", { "52": "Exfoliada" }, null, { caption: "Temporal · vista ilustrativa" }));
  P(od, "Vista ilustrativa de su etapa. Registra cuándo se cae o sale un diente.", "Body/S");
  const r2 = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(r2); fillW(r2);
  const tc = card({ gap: 10, p: 20 }); r2.appendChild(tc); tc.layoutGrow = 1; add(tc, T("¿Tienes una duda sobre sus dientes?", "Heading/H4")); P(tc, "Busca un odontólogo verificado y solicita una teleconsulta. Disponible en todos los planes.", "Body/S"); tc.appendChild(await btn("Buscar odontólogo", "Secondary", { go: "C01 · Directorio", icon: false }));
  const ev = card({ gap: 10, p: 20 }); r2.appendChild(ev); ev.layoutGrow = 1; add(ev, T("Fotografías guardadas", "Heading/H4")); P(ev, "2 evaluaciones con fotos guiadas. Puedes verlas y compartirlas con un profesional.", "Body/S"); ev.appendChild(await link("Ver evaluaciones", "F06 · Historial — Free"));
  await hint(main, "Family", "El análisis de IA y la comparación de fotos en el tiempo están incluidos en Premium. Todo lo demás sigue disponible.", "P01 · Planes — Familias");
}
// F02 · Mi panel — Premium
{
  const { main, top } = await familyShell(sec, "F02 · Mi panel — Premium", X(1), 200, "Inicio", "Hola, Carla", "Plan Premium · seguimiento continuo de Sofía");
  await planChip(top, "Tu plan", "Suscripción", "F03 · Mi suscripción");
  top.appendChild(await btn("Nueva evaluación", "Primary", { go: "A05 · Nueva evaluación" }));
  const r1 = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(r1); fillW(r1);
  const nx = card({ bg: "bg/brand-faint", stroke: "border/brand", p: 28, gap: 12 }); r1.appendChild(nx); nx.layoutGrow = 1;
  add(nx, T("SIGUIENTE PASO", "Overline", "text/brand"), await badge("Revisión pendiente")); P(nx, "Resultado preliminar del 18 nov listo para revisar", "Heading/H2", "text/primary");
  P(nx, "La IA señaló 1 zona en la pieza 54. La Dra. Rojas confirmará o corregirá la observación.", "Body/M");
  const nr = F("HORIZONTAL", { gap: 12 }); nx.appendChild(nr); add(nr, await btn("Ver resultado", "Primary", { go: "A10 · Resultado preliminar" }), await btn("Odontograma", "Secondary", { go: "A11 · Odontograma", icon: false }));
  const hist = card({ gap: 12, p: 20, w: 480 }); r1.appendChild(hist);
  const hh = F("HORIZONTAL", { align: "CENTER" }); hist.appendChild(hh); fillW(hh); const ht = T("Evolución · pieza 54", "Heading/H4"); hh.appendChild(ht); ht.layoutGrow = 1; hh.appendChild(await tag("Premium"));
  const pr = F("HORIZONTAL", { gap: 10 }); hist.appendChild(pr); fillW(pr);
  for (const [d, s] of [["Ago", "Sin observaciones"], ["Nov", "Observación preliminar"]]) { const c = F("VERTICAL", { gap: 6 }); pr.appendChild(c); c.layoutGrow = 1; const p = demoPhoto(210, 130); c.appendChild(p); p.layoutSizingHorizontal = "FILL"; add(c, T(d + " 2026", "Label/S"), await badge(s)); }
  hist.appendChild(await link("Ver historial completo", "A13 · Pieza e historial"));
  const r2 = F("HORIZONTAL", { gap: 24 }); main.appendChild(r2); fillW(r2);
  const hb = card({ gap: 10, p: 20 }); r2.appendChild(hb); hb.layoutGrow = 1; add(hb, T("Hábitos de Sofía", "Heading/H4"));
  const days = F("HORIZONTAL", { gap: 6 }); hb.appendChild(days); for (const [d, on] of [["L", 1], ["M", 1], ["M", 0], ["J", 1], ["V", 1], ["S", 0], ["D", 0]]) { const x = F("VERTICAL", { gap: 2, align: "CENTER", w: 36 }); const b = F("HORIZONTAL", { w: 28, h: 28, r: 999, bg: on ? "action/primary" : "bg/subtle" }); add(x, b, T(d, "Caption", "text/secondary")); days.appendChild(x); }
  P(hb, "Cepillado nocturno: 4 de 5 días. Recomendación personalizada: reforzar muelas inferiores.", "Body/S");
  const tcc = card({ gap: 10, p: 20 }); r2.appendChild(tcc); tcc.layoutGrow = 1; add(tcc, T("Teleconsulta", "Heading/H4")); P(tcc, "Comparte la evolución con un profesional. La tarifa la define cada odontólogo.", "Body/S"); tcc.appendChild(await btn("Solicitar teleconsulta", "Secondary", { go: "C03 · Solicitar teleconsulta", icon: false }));
}
// F03 · Mi suscripción
{
  const { main } = await familyShell(sec, "F03 · Mi suscripción", X(2), 200, "Privacidad", "Mi suscripción", "Plan, periodicidad y cambios", { crumb: "Mi perfil › Suscripción" });
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const s = card({ gap: 14, p: 28 }); b.appendChild(s); s.layoutGrow = 1;
  const sh = F("HORIZONTAL", { gap: 10, align: "CENTER" }); s.appendChild(sh); add(sh, T("DentaIA Kids Premium", "Heading/H2"), await tag("Suscripción"));
  for (const [k, v] of [["Estado", "Activa (demostración)"], ["Periodicidad", "Mensual · tarifa por definir"], ["Próxima renovación", "Por definir"], ["Método de pago", "No registrado en el prototipo"]]) { const r = F("HORIZONTAL", { justify: "SPACE_BETWEEN" }); s.appendChild(r); fillW(r); add(r, T(k, "Body/M", "text/secondary"), T(v, "Label/M")); }
  const a = F("HORIZONTAL", { gap: 12 }); s.appendChild(a); add(a, await btn("Comparar planes", "Secondary", { go: "P01 · Planes — Familias", icon: false }), await btn("Volver a Free", "Destructive", { go: "F01 · Mi panel — Free", icon: false }));
  P(s, "Si vuelves a Free, conservas tus fotos y perfiles. El historial comparativo queda guardado y vuelve a estar visible si regresas a Premium.", "Body/S");
  const side = card({ gap: 10, w: 400, bg: "bg/subtle" }); b.appendChild(side); add(side, T("Pagos", "Heading/H4")); P(side, "Sin cobros en el prototipo. Las teleconsultas se pagan aparte a cada profesional.", "Body/S");
}
// F05 · Odontograma ilustrativo 3D (familias)
{
  const { main } = await familyShell(sec, "F05 · Odontograma ilustrativo 3D", X(3), 200, "Odontograma", "Dientes de Sofía", "Vista simplificada para familias · Dentición temporal");
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const v = await IN("Dental 3D Viewer", {}, { Dentition: "Temporal", View: "Frontal" }); v.name = "Visor 3D interactivo"; b.appendChild(v);
  const s = F("VERTICAL", { gap: 16 }); b.appendChild(s); s.layoutGrow = 1;
  const c = card({ gap: 10 }); s.appendChild(c); fillW(c); add(c, T("Cómo usar el visor", "Heading/H4"));
  for (const t of ["Rotar: alterna vista frontal y desde arriba.", "Acercar o tocar la pieza destacada: abre su ficha.", "Temporal · Mixta · Permanente: compara etapas."]) P(c, "• " + t, "Body/S", "text/primary");
  const al = await I(ID.c.alert, { Title: "Modelo ilustrativo", Body: "Muestra una boca típica de su etapa, no la de Sofía. La reconstrucción personalizada está en investigación." }, { Type: "Info" }); s.appendChild(al); fillW(al);
  await hint(s, "Family", "Con Premium, cada pieza muestra sus observaciones y revisiones vinculadas.", "P01 · Planes — Familias");
  s.appendChild(await link("Ver odontograma 2D", "A11 · Odontograma"));
}
// F06 · Historial — Free (non-blocking)
{
  const { main } = await familyShell(sec, "F06 · Historial — Free", X(4), 200, "Evaluaciones", "Evaluaciones de Sofía", "Cada evaluación queda guardada con sus fotos");
  const g = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(g); fillW(g);
  for (const [t, m, s] of [["Evaluación del 18 de noviembre", "3 fotografías · compartida con Dra. Rojas", "Revisión pendiente"], ["Evaluación del 12 de agosto", "3 fotografías", "Revisión confirmada"]]) { const e = await IN("Evaluation Card", { Title: t, Meta: m }); g.appendChild(e); nested(e, "Estado", { Status: s }); }
  const cmp = card({ gap: 12, p: 24, bg: "bg/subtle", stroke: "border/default" }); main.appendChild(cmp); fillW(cmp);
  add(cmp, T("Comparar evaluaciones en el tiempo", "Heading/H4")); P(cmp, "Ves cada evaluación por separado. La vista comparativa lado a lado y el seguimiento evolutivo están en Premium.", "Body/S");
  await hint(cmp, "Family", null, "P01 · Planes — Familias");
}

// ---------------- PROFESSIONAL ----------------
const Xp = i => 80 + i * 1540;
// B10 · Hoy — Free
{
  const { main, top } = await clinicalShell(sec, "B10 · Hoy — Free", Xp(0), Y2, "Hoy", "Jueves 4 de diciembre", "Professional Free · Dra. Lucía Rojas");
  await planChip(top, "Plan", "Gratis", "B12 · Mi plan profesional");
  const tiles = F("HORIZONTAL", { gap: 16 }); main.appendChild(tiles); fillW(tiles);
  for (const t of [["Citas hoy", "4", "Próxima 09:30"], ["Solicitudes nuevas", "3", "Responder antes de 24 h"], ["Evaluaciones compartidas", "2", "Sin revisar"]]) { const x = await IN("Summary Tile", { Label: t[0], Value: t[1], Note: t[2] }); tiles.appendChild(x); x.layoutGrow = 1; }
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const ag = card({ gap: 10 }); b.appendChild(ag); ag.layoutGrow = 1;
  const ah = F("HORIZONTAL", { align: "CENTER" }); ag.appendChild(ah); fillW(ah); const at = T("Agenda de hoy", "Heading/H4"); ah.appendChild(at); at.layoutGrow = 1; ah.appendChild(await link("Abrir agenda", "B07 · Agenda", "text/clinical"));
  for (const [h, p, s] of [["09:30", "Sofía Quispe · teleconsulta", "Cita confirmada"], ["11:00", "Iker Mendoza · presencial", "Cita confirmada"], ["17:00", "Thiago Ramos · por confirmar", "Solicitud enviada"]]) { const r = F("HORIZONTAL", { gap: 12, p: 12, r: 10, bg: "bg/subtle", align: "CENTER" }); ag.appendChild(r); fillW(r); r.appendChild(T(h, "Data/Mono")); const c = T(p, "Label/M"); r.appendChild(c); c.layoutGrow = 1; r.appendChild(await badge(s)); }
  const pa = card({ gap: 10, w: 440 }); b.appendChild(pa); add(pa, T("Evaluaciones compartidas", "Heading/H4"));
  for (const [p, d] of [["Sofía Quispe · 6 a", "18 nov · 3 fotos"], ["Mateo Quispe · 9 a", "16 nov · 3 fotos"]]) { const r = F("HORIZONTAL", { gap: 10, p: 12, r: 10, bg: "bg/subtle", align: "CENTER", name: p.startsWith("Sofía") ? "go:B08 · Pacientes autorizados" : "Evaluación" }); pa.appendChild(r); fillW(r); const c = F("VERTICAL"); r.appendChild(c); c.layoutGrow = 1; add(c, T(p, "Label/M"), T(d, "Caption", "text/secondary")); r.appendChild(await icon("chevron-right", 18, "text/secondary")); }
  await hint(main, "Clinical", "La revisión asistida por IA y las detecciones están en Professional Premium. Puedes revisar las fotos y registrar el odontograma manualmente.", "P02 · Planes — Odontólogos");
}
// B07 · Agenda (semana)
{
  const { main } = await clinicalShell(sec, "B07 · Agenda", Xp(1), Y2, "Agenda", "Agenda · semana del 1 al 5 de diciembre", "Hora de Lima (UTC−5)");
  const tb = F("HORIZONTAL", { gap: 24, align: "CENTER" }); main.appendChild(tb); fillW(tb);
  for (const [l, on] of [["Día", false], ["Semana", true], ["Mes", false]]) tb.appendChild(await I(ID.c.tab, { Label: l }, { State: on ? "Active" : "Default" })); spacer(tb); tb.appendChild(await btn("Editar disponibilidad", "Secondary", { icon: false }));
  const cal = card({ dir: "HORIZONTAL", gap: 0, p: 0 }); main.appendChild(cal); fillW(cal); cal.clipsContent = true;
  const hours = F("VERTICAL", { gap: 0, w: 64, p: [44, 0, 0, 0] }); cal.appendChild(hours); for (let hh = 9; hh <= 18; hh++) { const c = F("VERTICAL", { h: 56, p: [0, 8] }); c.appendChild(T(`${hh}:00`, "Caption", "text/secondary")); hours.appendChild(c); }
  const EV = { "Lun 1": [[0, 1, "Luana Paredes", "Presencial"]], "Mar 2": [[2, 1, "Bloque no disponible", null]], "Mié 3": [[1, 1, "Iker Mendoza", "Teleconsulta"], [7, 1, "Thiago Ramos", "Por confirmar"]], "Jue 4": [[0.5, 0.5, "Sofía Quispe", "Teleconsulta"], [2, 1, "Iker Mendoza", "Presencial"], [7.5, 0.5, "Luana Paredes", "Presencial"]], "Vie 5": [[1, 0.5, "Mateo Quispe", "Control"]] };
  for (const [d, evs] of Object.entries(EV)) { const col = figma.createFrame(); col.name = d; col.resize(220, 44 + 56 * 10); col.fills = d === "Jue 4" ? fill("bg/info-soft") : fill("bg/surface"); col.strokes = fill("border/default"); col.strokeWeight = 0; col.strokeLeftWeight = 1; cal.appendChild(col); col.layoutGrow = 1;
    const hd = T(d, "Label/M", d === "Jue 4" ? "text/clinical" : "text/primary"); col.appendChild(hd); hd.x = 12; hd.y = 12;
    for (const [s, len, who, kind] of evs) { const e = F("VERTICAL", { gap: 2, p: [6, 8], r: 8, bg: kind ? (kind === "Por confirmar" ? "status/pending-bg" : "bg/brand-soft") : "bg/subtle", w: 196, h: 56 * len - 4 }); col.appendChild(e); e.x = 12; e.y = 44 + 56 * s + 2; add(e, T(who, "Label/S", kind ? "text/primary" : "text/secondary")); if (kind && len >= 0.5) e.appendChild(T(kind, "Caption", "text/secondary")); } }
  const n = await I(ID.c.alert, { Title: "Agenda básica incluida en Free", Body: "Las herramientas operativas (recordatorios automáticos, lista de espera) llegan con Professional Premium." }, { Type: "Info" }); main.appendChild(n); fillW(n);
  main.appendChild(await link("Ver pacientes autorizados", "B08 · Pacientes autorizados", "text/clinical"));
}
// B08 · Pacientes autorizados
{
  const { main } = await clinicalShell(sec, "B08 · Pacientes autorizados", Xp(2), Y2, "Pacientes", "Pacientes autorizados", "Solo ves pacientes cuyas familias te dieron permiso");
  const fb = F("HORIZONTAL", { gap: 10 }); main.appendChild(fb); for (const [l, on] of [["Todos (6)", true], ["Con evaluación nueva (2)", false], ["Permiso por vencer (1)", false]]) fb.appendChild(await chip(l, on));
  const t = card({ gap: 0, p: 0 }); main.appendChild(t); fillW(t); t.clipsContent = true;
  const W = [300, 140, 260, 240, 160]; const hd = F("HORIZONTAL", { gap: 16, p: [12, 16], bg: "bg/subtle" }); t.appendChild(hd); fillW(hd); ["Paciente", "Dentición", "Última evaluación", "Permiso", ""].forEach((x, i) => { const n = T(x, "Label/S", "text/secondary"); hd.appendChild(n); n.resize(W[i], n.height); });
  for (const [p, d, e, perm, go] of [["Sofía Quispe · 6 a", "Temporal", "18 nov · revisión pendiente", "Hasta 18 dic 2026", true], ["Mateo Quispe · 9 a", "Mixta", "16 nov · sin observaciones", "Hasta 16 dic 2026", false], ["Iker Mendoza · 4 a", "Temporal", "4 dic · 2 observaciones", "Hasta 4 ene 2027", false], ["Luana Paredes · 8 a", "Mixta", "2 dic · no evaluable", "Vence en 3 días", false]]) {
    const r = F("HORIZONTAL", { gap: 16, p: [12, 16], align: "CENTER", name: go ? "go:B09 · Odontograma clínico manual" : "Fila" }); t.appendChild(r); fillW(r); r.strokes = fill("border/default"); r.strokeWeight = 0; r.strokeTopWeight = 1;
    [p, d, e, perm].forEach((v, i) => { const n = T(v, i === 0 ? "Label/M" : "Body/S", i === 3 && v.startsWith("Vence") ? "status/warning" : i === 0 ? "text/primary" : "text/secondary"); r.appendChild(n); n.resize(W[i], n.height); });
    r.appendChild(await btn("Abrir ficha", go ? "Clinical" : "Secondary", { icon: false, go: go ? "B09 · Odontograma clínico manual" : undefined })); }
}
// B09 · Odontograma clínico manual
{
  const { main } = await clinicalShell(sec, "B09 · Odontograma clínico manual", Xp(3), Y2, "Pacientes", "Odontograma clínico · Sofía Quispe", "Registro manual · disponible en todos los planes", { crumb: "Pacientes › Sofía Quispe" });
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const c = card({ gap: 16, p: 24 }); b.appendChild(c); c.layoutGrow = 1;
  const sw = F("HORIZONTAL", { gap: 4, p: 4, r: 10, bg: "bg/subtle" }); c.appendChild(sw); for (const d of ["Temporal", "Mixta", "Permanente"]) { const it = F("HORIZONTAL", { p: [6, 12], r: 8, bg: d === "Temporal" ? "bg/surface" : undefined }); it.appendChild(T(d, "Label/S", d === "Temporal" ? "text/primary" : "text/secondary")); sw.appendChild(it); }
  c.appendChild(await clinicalChart("Temporal", { "54": { surfaces: ["O", "V"] }, "64": { surfaces: ["O"] }, "52": { absent: true } }, "54"));
  const ed = card({ gap: 12, w: 400 }); b.appendChild(ed); add(ed, T("Pieza 54 · Primer molar superior derecho", "Heading/H4"));
  ed.appendChild(T("Estado", "Label/M")); const st = F("HORIZONTAL", { gap: 8, wrap: true }); ed.appendChild(st); fillW(st); for (const [s, on] of [["Sana", false], ["Lesión inicial", true], ["Caries cavitada", false], ["Restaurada", false], ["Ausente", false]]) st.appendChild(await chip(s, on));
  ed.appendChild(T("Superficies: O, V", "Body/S", "text/secondary"));
  const nt = await I(ID.c.input, { Label: "Nota clínica", Value: "Mancha blanca en O y V. Control en 4 semanas.", Helper: "Se registra con tu nombre y la fecha." }, { State: "Filled" }); ed.appendChild(nt); fillW(nt);
  const sv = await btn("Guardar registro", "Clinical", { go: "B10 · Hoy — Free" }); ed.appendChild(sv); fillW(sv);
  P(ed, "Historial de cambios y registro clínico disponibles en todos los planes.", "Caption");
}
// B11 · Historial autorizado (Premium)
{
  const { main, top } = await clinicalShell(sec, "B11 · Historial autorizado", Xp(4), Y2, "Pacientes", "Historial · Sofía Quispe", "Comparación longitudinal · Professional Premium", { crumb: "Pacientes › Sofía Quispe › Historial" });
  await planChip(top, "Función", "Premium", "B12 · Mi plan profesional");
  const ok = await I(ID.c.alert, { Title: "Revisión guardada", Body: "D1 confirmada en la pieza 54. Compara con evaluaciones anteriores antes de definir el seguimiento." }, { Type: "Success" }); main.appendChild(ok); fillW(ok);
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const cmp = card({ gap: 12 }); b.appendChild(cmp); cmp.layoutGrow = 1; cmp.appendChild(T("Pieza 54 · frontal", "Heading/H4"));
  const pr = F("HORIZONTAL", { gap: 14 }); cmp.appendChild(pr); fillW(pr);
  for (const [d, s] of [["12 ago 2026", "Sin observaciones"], ["18 nov 2026", "Revisión confirmada"]]) { const c = F("VERTICAL", { gap: 6 }); pr.appendChild(c); c.layoutGrow = 1; const fr = figma.createFrame(); fr.resize(380, 250); fr.fills = []; fr.clipsContent = false; c.appendChild(fr); fr.layoutSizingHorizontal = "FILL"; fr.appendChild(demoPhoto(380, 250)); if (d.startsWith("18")) region(fr, 210, 90, 60, 70, "D1 · 54"); add(c, T(d, "Label/S"), await badge(s)); }
  const tl = card({ gap: 8, w: 420 }); b.appendChild(tl); tl.appendChild(T("Detecciones por pieza", "Heading/H4"));
  for (const [p, a, n] of [["54", "Sin hallazgos", "Lesión inicial confirmada"], ["64", "—", "Revisada · sana"], ["52", "Presente", "Exfoliada (recambio)"]]) { const r = F("HORIZONTAL", { gap: 10, p: [8, 0], align: "CENTER" }); tl.appendChild(r); fillW(r); r.appendChild(T(p, "Data/Mono", "text/clinical")); const c = F("VERTICAL"); r.appendChild(c); c.layoutGrow = 1; add(c, T("Ago: " + a, "Caption", "text/secondary"), T("Nov: " + n, "Label/S")); }
  tl.appendChild(await btn("Definir seguimiento", "Clinical", { go: "B06 · Recomendación y seguimiento" }));
}
// B12 · Mi plan profesional
{
  const { main } = await clinicalShell(sec, "B12 · Mi plan profesional", Xp(5), Y2, "Mi plan", "Mi plan profesional", "Dra. Lucía Rojas · COP 31452 (dato ficticio)");
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const s = card({ gap: 12, p: 28 }); b.appendChild(s); s.layoutGrow = 1;
  const sh = F("HORIZONTAL", { gap: 10, align: "CENTER" }); s.appendChild(sh); add(sh, T("DentaIA Professional Free", "Heading/H2"), await tag("Gratis"));
  for (const [k, v] of [["Verificación COP", "Verificada · no depende del plan"], ["Perfil público", "Visible en el directorio"], ["Agenda", "Básica"], ["Revisión asistida por IA", "No incluida"]]) { const r = F("HORIZONTAL", { justify: "SPACE_BETWEEN" }); s.appendChild(r); fillW(r); add(r, T(k, "Body/M", "text/secondary"), T(v, "Label/M")); }
  const a = F("HORIZONTAL", { gap: 12 }); s.appendChild(a); add(a, await btn("Comparar planes profesionales", "Clinical", { go: "P02 · Planes — Odontólogos" }), await btn("Volver a Hoy", "Secondary", { go: "B10 · Hoy — Free", icon: false }));
  const side = card({ gap: 10, w: 420, bg: "bg/subtle" }); b.appendChild(side); add(side, T("Siempre incluido", "Heading/H4")); for (const t of ["Verificación COP y seguridad de la cuenta", "Registro clínico y odontograma manual", "Acceso a evaluaciones que te autorizan", "Avisos de seguridad de Denti"]) { const r = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(r, await icon("check", 16, "status/success"), T(t, "Body/S")); side.appendChild(r); }
}

// ---------------- DENTI OVERLAYS + MOBILE ----------------
for (const [role, name, y] of [["Family", "OV · Denti Family", 2800], ["Clinical", "OV · Denti Clinical", 2800], ["Kids", "OV · Denti Kids", 2800]]) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const p = await IN("Denti Panel", {}, { Role: role, State: "Bienvenida" });
  const fr = figma.createFrame(); fr.name = name; fr.fills = []; fr.resize(p.width, p.height); fr.appendChild(p); sec.appendChild(fr);
  fr.x = 80 + ["Family", "Clinical", "Kids"].indexOf(role) * 460; fr.y = y; created.push(fr.id);
  const cl = p.findOne(n => n.name === "Cerrar Denti"); if (cl) cl.name = "back";
  const act = p.findOne(n => n.name === "Acción sugerida"); if (act) act.name = "go:" + ({ Family: "A05 · Nueva evaluación", Clinical: "B03 · Revisiones pendientes", Kids: "D02 · Temporizador de cepillado" }[role]);
}
// States board of Denti (static instances for review)
{
  const old = sec.children.find(n => n.name === "Denti · estados"); if (old) old.remove();
  const bd = F("HORIZONTAL", { name: "Denti · estados", gap: 24, p: 32, r: 20, bg: "bg/surface", stroke: "border/default" }); sec.appendChild(bd); bd.x = 1520; bd.y = 2800; created.push(bd.id);
  for (const st of ["Cargando", "Escribiendo", "Respondiendo", "Error", "Límite"]) { const c = F("VERTICAL", { gap: 8 }); bd.appendChild(c); c.appendChild(T(st, "Label/M")); c.appendChild(await IN("Denti Panel", {}, { Role: "Family", State: st })); }
}
// M06 · Denti (mobile)
{
  const { body } = await mobileShell(sec, "M06 · Denti (mobile)", 80, 3600, "Denti", "Inicio", { back: true, tabs: false, noDenti: true });
  body.paddingLeft = body.paddingRight = 0; body.paddingTop = 0;
  const p = await IN("Denti Panel", {}, { Role: "Family", State: "Bienvenida" }); body.appendChild(p); p.resize(390, 760); p.cornerRadius = 0; p.effects = [];
  const cl = p.findOne(n => n.name === "Cerrar Denti"); if (cl) cl.name = "back";
}
// M07 · Planes (mobile)
{
  const { body } = await mobileShell(sec, "M07 · Planes (mobile)", 570, 3600, "Planes", "Más", { back: true });
  const tabs = F("HORIZONTAL", { gap: 4, p: 4, r: 12, bg: "bg/surface", stroke: "border/default" }); body.appendChild(tabs); fillW(tabs);
  const a = F("HORIZONTAL", { p: [10, 0], r: 9, bg: "action/primary", justify: "CENTER" }); a.appendChild(T("Familias", "Label/M", "text/inverse")); tabs.appendChild(a); a.layoutGrow = 1;
  const b2 = F("HORIZONTAL", { p: [10, 0], r: 9, justify: "CENTER" }); b2.appendChild(T("Odontólogos", "Label/M", "text/secondary")); tabs.appendChild(b2); b2.layoutGrow = 1;
  const pc = await IN("Plan Card", {}, { Audience: "Familias", Tier: "Premium" }); body.appendChild(pc); pc.resize(358, pc.height); nested(pc, "CTA", {}, "go:P03 · Elegir plan — Premium");
}
// Kids Denti button on D01 (additive)
{
  const learnSec = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === "09 · DentaIA Learn");
  const d01 = learnSec?.children.find(n => n.name === "D01 · Espacio infantil");
  if (d01 && !d01.findOne(n => n.name === "overlay:OV · Denti Kids")) await dentiFab(d01, "Kids", "overlay:OV · Denti Kids");
}
fitSection(sec);
return done();
