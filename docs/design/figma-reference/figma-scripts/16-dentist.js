// 16 · Product page: B02 Hoy, B03 Revisiones pendientes, B04 Revisión clínica, B05 Odontograma profesional, B06 Recomendación.
await usePage(ID.page.product);
const sec = section("11–12 · Dentist Portal & Clinical Review", 0, 11800);
sticker(sec, "11 · Dentist Portal  ·  12 · Clinical Review", "Interfaz clínica densa y eficiente, con navegación oscura y acento azul para diferenciarla del portal familiar. Solo pacientes que autorizaron el acceso.");
const X = i => 80 + i * 1540;
const tile = (Label, Value, Note) => IN("Summary Tile", { Label, Value, Note });
function tableRow(parent, cells, o = {}) {
  const r = F("HORIZONTAL", { gap: 16, p: [12, 16], align: "CENTER", bg: o.head ? "bg/subtle" : "bg/surface", name: o.name || "Fila" }); parent.appendChild(r); fillW(r);
  if (!o.head) { r.strokes = fill("border/default"); r.strokeWeight = 0; r.strokeBottomWeight = 1; }
  return r;
}
// B02 · Hoy
{
  const { main } = await clinicalShell(sec, "B02 · Hoy", X(0), 200, "Hoy", "Jueves 4 de diciembre", "Buenos días, Dra. Rojas");
  const tiles = F("HORIZONTAL", { gap: 16 }); main.appendChild(tiles); fillW(tiles);
  for (const t of [["Teleconsultas hoy", "5", "Próxima a las 09:30"], ["Revisiones pendientes", "4", "2 con más de 48 h"], ["Solicitudes nuevas", "3", "Responder antes de 24 h"], ["Seguimientos vencidos", "1", "Mateo Quispe · control"]]) { const x = await tile(...t); tiles.appendChild(x); x.layoutGrow = 1; }
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const ag = card({ gap: 0, p: 0 }); b.appendChild(ag); ag.layoutGrow = 1; ag.clipsContent = true;
  const ah = F("HORIZONTAL", { p: [16, 20], align: "CENTER" }); ag.appendChild(ah); fillW(ah); const at = T("Agenda de hoy", "Heading/H4"); ah.appendChild(at); at.layoutGrow = 1; ah.appendChild(T("Hora de Lima", "Caption", "text/secondary"));
  const AG = [["09:30", "Sofía Quispe · 6 a", "Teleconsulta · seguimiento pieza 54", "Cita confirmada"], ["10:15", "Iker Mendoza · 4 a", "Teleconsulta · primera orientación", "Cita confirmada"], ["11:00", "—", "Bloque libre", null], ["16:30", "Luana Paredes · 8 a", "Presencial · Miraflores", "Cita confirmada"], ["17:00", "Thiago Ramos · 7 a", "Teleconsulta · solicitud por confirmar", "Solicitud enviada"]];
  for (const [h, p, d, s] of AG) { const r = tableRow(ag, []); const tt = T(h, "Data/Mono"); r.appendChild(tt); tt.resize(56, tt.height); const c = F("VERTICAL"); r.appendChild(c); c.layoutGrow = 1; add(c, T(p, "Label/M", p === "—" ? "text/secondary" : "text/primary"), T(d, "Caption", "text/secondary")); if (s) r.appendChild(await badge(s)); if (h === "09:30") r.appendChild(await btn("Preparar", "Secondary", { icon: false })); }
  const rq = F("VERTICAL", { gap: 16, w: 440 }); b.appendChild(rq);
  const rv = card({ gap: 12 }); rq.appendChild(rv); fillW(rv);
  const rh = F("HORIZONTAL", { align: "CENTER" }); rv.appendChild(rh); fillW(rh); const rt = T("Revisiones de IA pendientes", "Heading/H4"); rh.appendChild(rt); rt.layoutGrow = 1; rh.appendChild(await link("Ver todas", "B03 · Revisiones pendientes"));
  for (const [p, d, old] of [["Sofía Quispe · 6 a", "1 observación · 1 foto no evaluable", "hace 2 días"], ["Mateo Quispe · 9 a", "Sin observaciones · confirmar", "hace 3 días"], ["Iker Mendoza · 4 a", "2 observaciones", "hoy"]]) { const r = F("HORIZONTAL", { gap: 12, p: 12, r: 10, bg: "bg/subtle", align: "CENTER", name: p.startsWith("Sofía") ? "go:B04 · Revisión clínica" : "Revisión" }); rv.appendChild(r); fillW(r); const c = F("VERTICAL"); r.appendChild(c); c.layoutGrow = 1; add(c, T(p, "Label/M"), T(d, "Caption", "text/secondary")); r.appendChild(T(old, "Caption", old.includes("2") || old.includes("3") ? "status/warning" : "text/secondary")); r.appendChild(await icon("chevron-right", 18, "text/secondary")); }
  const sq = card({ gap: 10 }); rq.appendChild(sq); fillW(sq); add(sq, T("Solicitudes nuevas", "Heading/H4"));
  const s1 = F("HORIZONTAL", { gap: 10, align: "CENTER" }); sq.appendChild(s1); fillW(s1); const sc = F("VERTICAL"); s1.appendChild(sc); sc.layoutGrow = 1; add(sc, T("Thiago Ramos · 7 a", "Label/M"), T("Hoy 17:00 · comparte 1 evaluación", "Caption", "text/secondary"));
  add(s1, await btn("Proponer otro", "Ghost", { icon: false }), await btn("Confirmar", "Clinical", { icon: false }));
}
// B03 · Revisiones pendientes
{
  const { main } = await clinicalShell(sec, "B03 · Revisiones pendientes", X(1), 200, "Revisiones IA", "Revisiones pendientes", "Evaluaciones compartidas contigo que esperan tu validación");
  const fb = F("HORIZONTAL", { gap: 10, align: "CENTER" }); main.appendChild(fb);
  for (const [l, on] of [["Todas (4)", true], ["Con observaciones (3)", false], ["Más de 48 h (2)", false], ["No evaluables (1)", false]]) fb.appendChild(await chip(l, on));
  const t = card({ gap: 0, p: 0 }); main.appendChild(t); fillW(t); t.clipsContent = true;
  const hd = tableRow(t, [], { head: true }); const W = [260, 160, 280, 160, 140];
  ["Paciente", "Evaluación", "Observaciones IA", "Compartida", "Estado"].forEach((h, i) => { const x = T(h, "Label/S", "text/secondary"); hd.appendChild(x); x.resize(W[i], x.height); });
  const R = [["Sofía Quispe · 6 a", "18 nov · 3 fotos", "1 observación · pieza 54 · 1 no evaluable", "hace 2 días", "Revisión pendiente", true], ["Mateo Quispe · 9 a", "16 nov · 3 fotos", "Sin observaciones", "hace 3 días", "Revisión pendiente"], ["Iker Mendoza · 4 a", "4 dic · 4 fotos", "2 observaciones · piezas 74, 84", "hoy", "Revisión pendiente"], ["Luana Paredes · 8 a", "2 dic · 2 fotos", "Imagen no evaluable", "ayer", "No evaluable"]];
  for (const [p, e, o, c, s, go] of R) { const r = tableRow(t, [], { name: go ? "go:B04 · Revisión clínica" : "Fila" }); [p, e, o, c].forEach((v, i) => { const x = T(v, i === 0 ? "Label/M" : "Body/S", i === 0 ? "text/primary" : "text/secondary"); r.appendChild(x); x.resize(W[i], x.height); x.textAutoResize = "HEIGHT"; }); const bd = await badge(s); r.appendChild(bd); spacer(r); r.appendChild(await btn("Revisar", go ? "Clinical" : "Secondary", { icon: false, go: go ? "B04 · Revisión clínica" : undefined })); }
  P(main, "Solo ves pacientes cuyas familias te autorizaron. El acceso expira según el permiso otorgado.", "Caption");
}
// B04 · Revisión clínica
{
  const { main, top } = await clinicalShell(sec, "B04 · Revisión clínica", X(2), 200, "Revisiones IA", "Revisión · Sofía Quispe, 6 años", "Evaluación del 18 nov 2026 · compartida por Carla Quispe (tutora)", { crumb: "Revisiones IA › Sofía Quispe" });
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b); fillH(b);
  const l = F("VERTICAL", { gap: 12 }); b.appendChild(l); l.layoutGrow = 1;
  const tb = F("HORIZONTAL", { gap: 8, align: "CENTER" }); l.appendChild(tb); fillW(tb);
  add(tb, await I(ID.c.tab, { Label: "Frontal" }, { State: "Active" }), await I(ID.c.tab, { Label: "Lateral derecha" }, { State: "Default" }), await I(ID.c.tab, { Label: "Lateral izquierda" }, { State: "Default" })); spacer(tb);
  for (const [l2, on] of [["Detecciones", true], ["Máscara", false], ["FDI", true]]) { const tg = F("HORIZONTAL", { gap: 6, p: [6, 10], r: 8, bg: on ? "bg/info-soft" : "bg/surface", stroke: "border/default", align: "CENTER" }); add(tg, await icon(on ? "eye" : "layers", 16, on ? "text/clinical" : "text/secondary"), T(l2, "Label/S", on ? "text/clinical" : "text/secondary")); tb.appendChild(tg); }
  const v = figma.createFrame(); v.name = "Visor clínico"; v.resize(760, 520); v.fills = []; v.clipsContent = false; l.appendChild(v);
  v.appendChild(demoPhoto(760, 520, { r: 16 })); region(v, 410, 190, 100, 110, "D1 · caries_visible · 54", "status/info"); region(v, 180, 210, 80, 90, "D2 · placa · 52", "text/secondary");
  for (const [x, n] of [[200, "52"], [300, "51"], [400, "61"], [460, "54"]]) { const tg = F("HORIZONTAL", { p: [2, 6], r: 6, bg: "bg/surface" }); tg.appendChild(T(n, "Data/Mono")); v.appendChild(tg); tg.x = x; tg.y = 430; }
  const tools = F("HORIZONTAL", { gap: 8 }); l.appendChild(tools);
  for (const [ic, n] of [["zoom-in", "Acercar"], ["sun", "Brillo/contraste"], ["plus", "Agregar observación manual"], ["refresh", "Restablecer"]]) tools.appendChild(await iconBtn(ic, "text/secondary", { stroke: "border/default", bg: "bg/surface", name: n }));
  tools.appendChild(T("Atajos: C confirmar · X descartar · E corregir · N no evaluable", "Caption", "text/secondary"));
  const r = F("VERTICAL", { gap: 14, w: 460 }); b.appendChild(r);
  const list = card({ gap: 10, p: 16 }); r.appendChild(list); fillW(list); list.appendChild(T("Detecciones del modelo (2)", "Heading/H4"));
  const det = (sel, id, cls, fdi, conf, area) => { const d = F("VERTICAL", { gap: 8, p: 14, r: 12, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: "Detección " + id }); list.appendChild(d); fillW(d);
    const h = F("HORIZONTAL", { gap: 8, align: "CENTER" }); d.appendChild(h); fillW(h); const ht = T(`${id} · ${cls}`, "Label/M"); h.appendChild(ht); ht.layoutGrow = 1; h.appendChild(T("Pieza " + fdi, "Data/Mono", "text/clinical"));
    const m = F("HORIZONTAL", { gap: 16 }); d.appendChild(m); add(m, T("Confianza técnica " + conf, "Caption", "text/secondary"), T(area, "Caption", "text/secondary")); return d; };
  const d1 = det(true, "D1", "caries_visible", "54", "0.71", "Área visible segmentada: 3,2 % de la imagen");
  const acts = F("HORIZONTAL", { gap: 8, wrap: true }); d1.appendChild(acts); fillW(acts);
  const cf = await btn("Confirmar", "Clinical", { icon: false, go: "B05 · Odontograma profesional" }); add(acts, cf, await btn("Corregir", "Secondary", { icon: false }), await btn("Descartar", "Ghost", { icon: false }));
  det(false, "D2", "placa_bacteriana", "52", "0.48", "Sin máscara");
  P(list, "La confianza técnica describe al modelo, no la probabilidad de enfermedad. El área es la superficie visible en la foto, no la severidad.", "Caption");
  const ne = card({ gap: 8, p: 16 }); r.appendChild(ne); fillW(ne); add(ne, T("Lateral izquierda", "Label/M"), await badge("No evaluable")); P(ne, "Foto borrosa. Puedes solicitar a la familia una nueva captura.", "Caption");
  const save = F("HORIZONTAL", { gap: 10 }); r.appendChild(save); fillW(save); const sv = await btn("Guardar revisión", "Clinical", { go: "B11 · Historial autorizado" }); save.appendChild(sv); sv.layoutGrow = 1; save.appendChild(await btn("Pedir nueva foto", "Secondary", { icon: false }));
}
// B05 · Odontograma profesional
{
  const { main } = await clinicalShell(sec, "B05 · Odontograma profesional", X(3), 200, "Pacientes", "Odontograma · Sofía Quispe", "Actualiza el estado de las piezas a partir de tu revisión", { crumb: "Pacientes › Sofía Quispe › Odontograma" });
  const ok = await I(ID.c.alert, { Title: "D1 confirmada en la pieza 54", Body: "Elige el estado clínico y la superficie para registrar el cambio." }, { Type: "Success" }); main.appendChild(ok); fillW(ok);
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const c = card({ gap: 16, p: 24 }); b.appendChild(c); c.layoutGrow = 1;
  c.appendChild(await clinicalChart("Temporal", { "54": { surfaces: ["O", "V"] }, "64": { surfaces: ["O"] }, "52": { absent: true } }, "54"));
  await legend(c);
  const ed = card({ gap: 14, w: 440 }); b.appendChild(ed);
  add(ed, T("Pieza 54 · editar", "Heading/H4"));
  ed.appendChild(T("Estado", "Label/M")); const st = F("HORIZONTAL", { gap: 8, wrap: true }); ed.appendChild(st); fillW(st);
  for (const [s, on] of [["Sana", false], ["Lesión inicial (mancha blanca)", true], ["Caries cavitada", false], ["Restaurada", false], ["Ausente", false]]) st.appendChild(await chip(s, on));
  ed.appendChild(T("Superficies", "Label/M"));
  const sf = F("HORIZONTAL", { gap: 6 }); ed.appendChild(sf);
  for (const [s, on] of [["O", true], ["M", false], ["D", false], ["V", true], ["P", false]]) { const x = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, bg: on ? "action/clinical" : "bg/surface", stroke: on ? undefined : "border/strong" }); x.appendChild(T(s, "Label/M", on ? "text/inverse" : "text/primary")); sf.appendChild(x); }
  const nt = await I(ID.c.input, { Label: "Nota clínica", Value: "Mancha blanca en oclusal y vestibular. Sin cavitación aparente.", Helper: "Visible para otros profesionales autorizados." }, { State: "Filled" }); ed.appendChild(nt); fillW(nt);
  P(ed, "Asociada a: evaluación 18 nov · foto frontal · detección D1", "Caption");
  const a = await btn("Guardar y escribir recomendación", "Clinical", { go: "B06 · Recomendación y seguimiento" }); ed.appendChild(a); fillW(a);
  divider(ed); add(ed, T("Historial de cambios", "Label/M"));
  for (const h of ["12 ago 2026 · Sana · Dra. Rojas", "03 mar 2023 · Erupcionada · registro de la familia"]) P(ed, h, "Caption");
}
// B06 · Recomendación y seguimiento
{
  const { main } = await clinicalShell(sec, "B06 · Recomendación y seguimiento", X(4), 200, "Pacientes", "Recomendación para la familia", "Sofía Quispe · evaluación del 18 nov", { crumb: "Pacientes › Sofía Quispe › Recomendación" });
  const b = F("HORIZONTAL", { gap: 20, align: "MIN" }); main.appendChild(b); fillW(b);
  const f = card({ gap: 18, p: 28 }); b.appendChild(f); f.layoutGrow = 1;
  const r1 = await I(ID.c.input, { Label: "Mensaje para la familia (lenguaje claro)", Value: "La mancha en la muela 54 parece una lesión inicial. Es reversible con buen cepillado y flúor.", Helper: "Evita términos técnicos. La familia verá este texto en su panel." }, { State: "Filled" }); f.appendChild(r1); fillW(r1);
  f.appendChild(T("Siguiente paso", "Label/M")); const nx = F("HORIZONTAL", { gap: 8, wrap: true }); f.appendChild(nx); fillW(nx);
  for (const [s, on] of [["Control por foto en 4 semanas", false], ["Teleconsulta de seguimiento", false], ["Visita presencial recomendada", true], ["Sin acciones adicionales", false]]) nx.appendChild(await chip(s, on));
  f.appendChild(T("Actividad de DentaIA Learn", "Label/M")); const ac = F("HORIZONTAL", { gap: 8 }); f.appendChild(ac); add(ac, await chip("Cepillado de muelas · 5 días", true), await chip("Alimentos y azúcar"));
  const k = await I(ID.c.checkbox, { Label: "Notificar a la tutora cuando guarde la revisión." }, { State: "Checked" }); f.appendChild(k); fillW(k);
  const r = F("HORIZONTAL", { gap: 12 }); f.appendChild(r); add(r, await btn("Atrás", "Secondary", { back: true, icon: false }), await btn("Enviar y solicitar seguimiento", "Clinical", { go: "B02 · Hoy" }));
  const pv = card({ gap: 12, w: 420, bg: "bg/subtle" }); b.appendChild(pv); add(pv, T("Vista previa para la familia", "Label/M"));
  const fam = card({ gap: 10, bg: "bg/surface" }); pv.appendChild(fam); fillW(fam); add(fam, await badge("Revisión confirmada")); P(fam, "La Dra. Rojas revisó la evaluación del 18 nov", "Heading/H4", "text/primary"); P(fam, "La mancha en la muela 54 parece una lesión inicial. Es reversible con buen cepillado y flúor.", "Body/S"); add(fam, await badge("Evaluación recomendada"));
  const toast = await I(ID.c.toast, { Message: "Revisión guardada y enviada a Carla Quispe" }); pv.appendChild(toast);
}
fitSection(sec);
return done();
