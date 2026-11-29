// 13 · Product page: A08 Revisar fotografías, A09 Procesando, A10 Resultado preliminar.
await usePage(ID.page.product);
const sec = section("06–07 · Family Portal & DentaIA Scan", 0, 7600);
const X = i => 80 + i * 1540;

// A08 · Revisar fotografías
{
  const { main } = await familyShell(sec, "A08 · Revisar fotografías", X(4), 200, "Evaluaciones", "Revisa las fotografías de Sofía", "Comprueba que se vean los dientes antes de enviarlas", { crumb: "Evaluaciones › Nueva" });
  const st = F("HORIZONTAL", { gap: 20, align: "CENTER" }); main.appendChild(st);
  for (const [l, s] of [["Perfil", "Done"], ["Consentimiento", "Done"], ["Preparación", "Done"], ["Fotografías", "Done"], ["Revisión", "Current"]]) st.appendChild(await I(ID.c.stepper, { Label: l }, { State: s }));
  const warn = await I(ID.c.alert, { Title: "Necesitamos una foto más nítida", Body: "La lateral izquierda salió borrosa. Puedes repetirla ahora o enviarla así: esa zona quedará como ‘no evaluable’." }, { Type: "Warning" }); main.appendChild(warn); fillW(warn);
  const g = F("HORIZONTAL", { gap: 24 }); main.appendChild(g); fillW(g);
  for (const [v, s, blur] of [["Frontal", "Capturada", false], ["Lateral derecha", "Capturada", false], ["Lateral izquierda", "Borrosa", true]]) {
    const c = card({ p: 16, gap: 12 }); g.appendChild(c); c.layoutGrow = 1; if (blur) { c.strokes = fill("status/warning"); c.strokeWeight = 2; }
    const ph = demoPhoto(380, 260, { blur }); c.appendChild(ph); ph.layoutSizingHorizontal = "FILL";
    const r = F("HORIZONTAL", { gap: 8, align: "CENTER" }); c.appendChild(r); fillW(r);
    r.appendChild(await icon(blur ? "alert" : "check", 18, blur ? "status/warning" : "status/success")); const t = T(v, "Label/L"); r.appendChild(t); t.layoutGrow = 1;
    r.appendChild(T(blur ? "Borrosa" : "Nítida", "Label/S", blur ? "status/warning" : "status/success"));
    const a = await btn(blur ? "Repetir foto" : "Repetir", blur ? "Primary" : "Ghost", { go: "A07 · Captura frontal", icon: false }); c.appendChild(a); if (blur) fillW(a);
  }
  const r = F("HORIZONTAL", { gap: 12, align: "CENTER" }); main.appendChild(r); fillW(r);
  P(r, "Al enviar, las fotos se analizan en un servidor seguro. El resultado es preliminar y requiere revisión profesional.", "Body/S");
  add(r, await btn("Enviar a análisis", "Secondary", { go: "A09 · Procesando", icon: false }));
}
// A09 · Procesando
{
  const { main } = await familyShell(sec, "A09 · Procesando", X(5), 200, "Evaluaciones", "Estamos revisando las fotos", null, { crumb: "Evaluaciones › Nueva" });
  const wrap = F("HORIZONTAL", { justify: "CENTER" }); main.appendChild(wrap); fillW(wrap); fillH(wrap);
  const c = card({ p: 40, gap: 20, w: 560, align: "CENTER" }); wrap.appendChild(c);
  const dn = (await comp(ID.denti, { Mood: "Tranquilo" })).createInstance(); dn.rescale(0.8); c.appendChild(dn);
  const t = T("Esto suele tardar menos de un minuto", "Heading/H3"); c.appendChild(t);
  const list = F("VERTICAL", { gap: 12, p: 20, r: 12, bg: "bg/subtle" }); c.appendChild(list); fillW(list);
  for (const [ic, s, tok] of [["check", "3 fotografías recibidas", "status/success"], ["check", "Calidad revisada · 1 foto no evaluable", "status/success"], ["refresh", "Buscando zonas visibles para revisar…", "status/info"]]) { const r = F("HORIZONTAL", { gap: 10, align: "CENTER" }); add(r, await icon(ic, 18, tok), T(s, "Body/M", tok === "status/info" ? "text/primary" : "text/secondary")); list.appendChild(r); }
  const bar = F("HORIZONTAL", { h: 8, r: 999, bg: "bg/subtle" }); c.appendChild(bar); fillW(bar); bar.appendChild(F("HORIZONTAL", { w: 330, h: 8, r: 999, bg: "action/primary" }));
  P(c, "Puedes salir de esta pantalla. Te avisaremos cuando el resultado preliminar esté listo.", "Body/S");
  const r = F("HORIZONTAL", { gap: 12 }); c.appendChild(r); add(r, await btn("Ir a mi panel", "Secondary", { go: "A04 · Mi panel", icon: false }), await btn("Ver resultado (demo)", "Primary", { go: "A10 · Resultado preliminar" }));
}
fitSection(sec);

// A10 · Resultado preliminar
const sec8 = section("08 · Results & Dental 3D", 0, 9000);
sticker(sec8, "08 · Results & Dental 3D", "El resultado separa lo que ve la familia (lenguaje claro, estado de revisión, siguiente paso) de los detalles técnicos (solo para el odontólogo). Nunca porcentajes de severidad.");
{
  const { main, top } = await familyShell(sec8, "A10 · Resultado preliminar", 80, 200, "Evaluaciones", "Resultado preliminar", "Evaluación del 18 de noviembre · Sofía", { crumb: "Evaluaciones › 18 nov 2026" });
  top.appendChild(await badge("Revisión pendiente"));
  const b = F("HORIZONTAL", { gap: 28, align: "MIN" }); main.appendChild(b); fillW(b); fillH(b);
  const left = F("VERTICAL", { gap: 14 }); b.appendChild(left); left.layoutGrow = 1;
  const tabs = F("HORIZONTAL", { gap: 24 }); left.appendChild(tabs);
  add(tabs, await I(ID.c.tab, { Label: "Frontal" }, { State: "Active" }), await I(ID.c.tab, { Label: "Lateral derecha" }, { State: "Default" }), await I(ID.c.tab, { Label: "Lateral izquierda · no evaluable" }, { State: "Default" }));
  const view = figma.createFrame(); view.name = "Visor resultado"; view.resize(700, 480); view.fills = []; view.clipsContent = false; left.appendChild(view);
  view.appendChild(demoPhoto(700, 480, { r: 20 })); region(view, 380, 180, 96, 100, "Zona para revisar · pieza 54");
  const tools = F("HORIZONTAL", { gap: 8 }); left.appendChild(tools);
  add(tools, await iconBtn("zoom-in", "text/secondary", { stroke: "border/default", bg: "bg/surface" }), await iconBtn("eye", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Mostrar/ocultar marcas" }));
  tools.appendChild(T("Las marcas indican zonas visibles, no lesiones confirmadas.", "Caption", "text/secondary"));
  const right = F("VERTICAL", { gap: 16, w: 460 }); b.appendChild(right);
  const s = card({ gap: 12 }); right.appendChild(s); fillW(s);
  add(s, T("Encontramos 1 zona que conviene revisar", "Heading/H3"));
  const ob = F("VERTICAL", { gap: 6, p: 16, r: 12, bg: "status/info-bg" }); s.appendChild(ob); fillW(ob);
  add(ob, await badge("Observación preliminar")); P(ob, "Posible mancha o cavidad visible en la pieza 54", "Label/L", "text/primary"); P(ob, "Primer molar superior derecho (diente de leche).", "Body/S");
  P(s, "Qué significa: el modelo vio un cambio de color o forma en esa zona. Puede ser una mancha, restos de comida o una lesión inicial; solo un odontólogo puede saberlo.", "Body/S", "text/primary");
  const ne = F("HORIZONTAL", { gap: 8, p: 12, r: 10, bg: "bg/subtle", align: "CENTER" }); s.appendChild(ne); fillW(ne); add(ne, await icon("alert", 16, "text/secondary")); P(ne, "Lateral izquierda: no se pudo evaluar esta zona. Puedes intentarlo nuevamente.", "Caption", "text/secondary");
  const rec = card({ gap: 10, bg: "bg/brand-faint", stroke: "border/brand" }); right.appendChild(rec); fillW(rec);
  add(rec, T("Te recomendamos", "Heading/H4")); P(rec, "Mantener el cepillado con pasta con flúor dos veces al día y consultar con un odontólogo en las próximas semanas.", "Body/S", "text/primary");
  const a1 = await btn("Solicitar teleconsulta", "Primary", { go: "C03 · Solicitar teleconsulta" }); rec.appendChild(a1); fillW(a1);
  const a2 = await btn("Ver en odontograma", "Secondary", { go: "A11 · Odontograma", icon: false }); rec.appendChild(a2); fillW(a2);
  const tech = F("HORIZONTAL", { gap: 8, p: [12, 14], r: 12, stroke: "border/default", bg: "bg/surface", align: "CENTER" }); right.appendChild(tech); fillW(tech);
  add(tech, await icon("lock", 16, "text/secondary")); P(tech, "Detalles técnicos (clase, confianza del modelo) visibles solo para el profesional que revisa.", "Caption", "text/secondary");
}
fitSection(sec8);
return done();
