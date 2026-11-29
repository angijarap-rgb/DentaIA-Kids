// 14 · Product page: A11 Odontograma, A12 Vista 3D ilustrativa, A13 Pieza e historial.
await usePage(ID.page.product);
const sec = section("08 · Results & Dental 3D", 0, 9000);
const X = i => 80 + i * 1540;
async function dentitionSwitch(parent, active = "Temporal") {
  const seg = F("HORIZONTAL", { gap: 4, p: 4, r: 12, bg: "bg/subtle", name: "Dentición" }); parent.appendChild(seg);
  for (const d of ["Temporal", "Mixta", "Permanente"]) { const it = F("HORIZONTAL", { p: [8, 16], r: 9, bg: d === active ? "bg/surface" : undefined }); if (d === active) fx(it, "Elevation/1 Card"); it.appendChild(T(d, "Label/M", d === active ? "text/primary" : "text/secondary")); seg.appendChild(it); }
  return seg;
}
async function viewSwitch(parent, active) {
  const seg = F("HORIZONTAL", { gap: 4, p: 4, r: 12, bg: "bg/subtle", name: "Vista" }); parent.appendChild(seg);
  for (const [d, go] of [["2D", "A11 · Odontograma"], ["3D ilustrativo", "A12 · Vista 3D ilustrativa"]]) { const on = d === active; const it = F("HORIZONTAL", { p: [8, 16], r: 9, bg: on ? "bg/surface" : undefined, name: on ? "vista/" + d : "go:" + go }); it.appendChild(T(d, "Label/M", on ? "text/primary" : "text/secondary")); seg.appendChild(it); }
}
async function piecePanel(parent, o = {}) {
  const p = card({ gap: 14, w: 400 }); parent.appendChild(p);
  const h = F("HORIZONTAL", { gap: 12, align: "CENTER" }); p.appendChild(h);
  const t = await I(ID.c.tooth, { FDI: "54" }, { State: "Observación" }); h.appendChild(t);
  const hc = F("VERTICAL", { gap: 2 }); h.appendChild(hc); add(hc, T("Pieza 54", "Heading/H3"), T("Primer molar superior derecho · temporal", "Body/S", "text/secondary"));
  add(p, await badge("Observación preliminar"));
  for (const [k, v] of [["Estado de erupción", "Erupcionado"], ["Recambio esperado", "Entre los 10 y 12 años"], ["Última foto", "18 nov 2026 · frontal"], ["Revisión profesional", "Pendiente · Dra. Rojas"]]) { const r = F("HORIZONTAL", { justify: "SPACE_BETWEEN" }); p.appendChild(r); fillW(r); add(r, T(k, "Body/S", "text/secondary"), T(v, "Label/M")); }
  divider(p);
  if (o.go) p.appendChild(await link("Ver historial y fotos de la pieza", o.go));
  return p;
}
// A11 · Odontograma 2D
{
  const { main, top } = await familyShell(sec, "A11 · Odontograma", X(1), 200, "Odontograma", "Odontograma de Sofía", "Toca una pieza para ver sus observaciones e historial");
  await viewSwitch(top, "2D");
  const tb = F("HORIZONTAL", { gap: 16, align: "CENTER" }); main.appendChild(tb); await dentitionSwitch(tb, "Temporal"); tb.appendChild(T("Sugerida por edad: temporal con inicio de recambio", "Caption", "text/secondary"));
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const c = card({ p: 32, gap: 20 }); b.appendChild(c); c.layoutGrow = 1;
  c.appendChild(await odontogram(760, 520, { "64": "Revisada", "52": "Exfoliada", "62": "En erupción" }, "54", { goTooth: "A13 · Pieza e historial", label: "Arcada superior · Arcada inferior" }));
  await legend(c);
  await piecePanel(b, { go: "A13 · Pieza e historial" });
  const n = await I(ID.c.alert, { Title: "Representación ilustrativa", Body: "El odontograma muestra el registro de la familia y del profesional. No es una imagen de la boca de Sofía." }, { Type: "Info" }); main.appendChild(n); fillW(n);
}
// A12 · Vista 3D ilustrativa
{
  const { main, top } = await familyShell(sec, "A12 · Vista 3D ilustrativa", X(2), 200, "Odontograma", "Modelo dental 3D", "Modelo representativo para explorar la dentición");
  await viewSwitch(top, "3D ilustrativo");
  const lab = F("HORIZONTAL", { gap: 10, p: [10, 14], r: 10, bg: "status/warning-bg", align: "CENTER" }); main.appendChild(lab);
  add(lab, await icon("info", 18, "status/warning"), T("Odontograma 3D ilustrativo · no es una reconstrucción de la boca de Sofía. El modelo intraoral personalizado está en investigación.", "Label/M", "text/primary"));
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const viewer = await IN("Dental 3D Viewer", {}, { Dentition: "Temporal", View: "Frontal" }); viewer.name = "Visor 3D interactivo"; b.appendChild(viewer);
  const side = F("VERTICAL", { gap: 16 }); b.appendChild(side); side.layoutGrow = 1;
  await piecePanel(side, { go: "A13 · Pieza e historial" });
  const st = card({ gap: 8, bg: "bg/subtle", stroke: "border/default" }); side.appendChild(st); fillW(st);
  add(st, T("Otros estados del visor", "Label/M")); for (const s of ["Cargando modelo… (esqueleto con progreso)", "Tu dispositivo no muestra 3D → se abre la vista 2D", "Sin modelo personalizado: se usa el modelo representativo"]) P(st, "• " + s, "Caption");
}
// A13 · Pieza e historial (comparación longitudinal)
{
  const { main } = await familyShell(sec, "A13 · Pieza e historial", X(3), 200, "Odontograma", "Pieza 54 · historial", "Primer molar superior derecho · temporal", { crumb: "Odontograma › Pieza 54" });
  const back = await link("Volver al odontograma", "A11 · Odontograma"); main.appendChild(back);
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const cmp = card({ gap: 16 }); b.appendChild(cmp); cmp.layoutGrow = 1;
  const ch = F("HORIZONTAL", { align: "CENTER" }); cmp.appendChild(ch); fillW(ch); const ct = T("Comparar fotografías", "Heading/H3"); ch.appendChild(ct); ct.layoutGrow = 1; ch.appendChild(T("Misma vista frontal", "Caption", "text/secondary"));
  const pr = F("HORIZONTAL", { gap: 16 }); cmp.appendChild(pr); fillW(pr);
  for (const [d, s] of [["12 ago 2026", "Sin observaciones"], ["18 nov 2026", "Observación preliminar"]]) { const c = F("VERTICAL", { gap: 8 }); pr.appendChild(c); c.layoutGrow = 1; const ph = demoPhoto(400, 280); c.appendChild(ph); ph.layoutSizingHorizontal = "FILL"; const r = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(r, T(d, "Label/M"), await badge(s)); c.appendChild(r); }
  P(cmp, "Las fotos se alinean por vista, no por píxel. Las diferencias de luz pueden cambiar el color aparente.", "Caption");
  const tl = card({ gap: 0, w: 440 }); b.appendChild(tl); tl.appendChild(T("Historial de la pieza", "Heading/H3"));
  const H = [["18 nov 2026", "Observación preliminar (IA)", "Posible mancha o cavidad visible. Pendiente de revisión.", "status/info"], ["20 sep 2026", "Registro de la familia", "Sensibilidad al comer frío, según la tutora.", "text/secondary"], ["12 ago 2026", "Revisión profesional", "Dra. Rojas: sin hallazgos en esta pieza. Control en 3 meses.", "status/success"], ["03 mar 2023", "Erupción registrada", "Registrada al crear el perfil.", "text/secondary"]];
  for (const [d, t, x, tok] of H) { const r = F("HORIZONTAL", { gap: 14, p: [16, 0] }); tl.appendChild(r); fillW(r);
    const dot = F("VERTICAL", { w: 12, h: 12, r: 999, bg: tok.startsWith("status") ? tok : "border/strong" }); dot.fills = fill(tok.startsWith("status") ? tok : "bg/subtle"); dot.strokes = fill("border/strong"); dot.strokeWeight = tok.startsWith("status") ? 0 : 1.5; r.appendChild(dot);
    const c = F("VERTICAL", { gap: 2 }); r.appendChild(c); c.layoutGrow = 1; add(c, T(d, "Caption", "text/secondary"), T(t, "Label/M")); P(c, x, "Body/S"); }
  tl.appendChild(await btn("Solicitar teleconsulta sobre esta pieza", "Primary", { go: "C03 · Solicitar teleconsulta" }));
}
fitSection(sec);
return done();
