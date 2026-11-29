// 10 · Product page: A01 Landing v2 (desktop 1440). Archives the previous landing once instead of deleting it.
await usePage(ID.page.product);
const sec = section("04 · Landing & Public Pages", 0, 0);
sticker(sec, "04 · Landing & Public Pages (v2)", "Hero con el visor dental 3D como protagonista (simulación interactiva con variantes), Denti flotante, denticiones FDI y precios con pestañas Familias/Odontólogos. La v1 queda archivada a la derecha como referencia.");
{ const cur = sec.children.find(n => n.name === "A01 · Landing"), arch = sec.children.find(n => n.name === "A01 · Landing (v1 archivada)");
  if (cur && !arch && !cur.findOne(n => n.name === "Hero 3D")) { cur.name = "A01 · Landing (v1 archivada)"; cur.x = 3200; } }
const f = screen(sec, "A01 · Landing", 1440, null, 80, 200, { bg: "bg/surface" });
// Header
const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 28, p: [0, 72], bg: "bg/surface", h: 80 }); f.appendChild(h); fillW(h);
h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
h.appendChild((await figma.getNodeByIdAsync(ID.logo)).createInstance()); spacer(h);
for (const [l, go] of [["Cómo funciona", null], ["Familias", null], ["Odontólogos", "P02 · Planes — Odontólogos"], ["Planes", "P01 · Planes — Familias"], ["Aprender", null]]) { const t = T(l, "Label/M", "text/secondary"); if (go) t.name = "go:" + go; h.appendChild(t); }
const hg = F("HORIZONTAL", { gap: 10 }); h.appendChild(hg); add(hg, await btn("Ingresar", "Secondary", { go: "B01 · Ingreso profesional" }), await btn("Comenzar gratis", "Primary", { go: "A02 · Crear cuenta", icon: false }));
const wrap = (o = {}) => { const s = F(o.dir || "VERTICAL", { gap: o.gap ?? 32, p: o.p ?? [96, 120], bg: o.bg, name: o.name, align: o.align }); f.appendChild(s); fillW(s); return s; };
const eyebrow = (p, t, tok = "text/brand") => p.appendChild(T(t, "Overline", tok));

// HERO 3D
const hero = wrap({ dir: "HORIZONTAL", gap: 56, p: [72, 72, 88, 120], name: "Hero 3D", align: "CENTER" });
const hl = F("VERTICAL", { gap: 24, w: 600 }); hero.appendChild(hl);
eyebrow(hl, "ODONTOPEDIATRÍA DIGITAL · DENTAIA KIDS");
const h1 = F("VERTICAL", { gap: 0 }); add(h1, T("Cuidamos sus sonrisas", "Display/XL"), T("mientras crecen.", "Display/Serif", "text/brand")); hl.appendChild(h1);
P(hl, "Una plataforma para acompañar la salud bucodental infantil con educación interactiva, herramientas de inteligencia artificial y conexión con profesionales odontológicos.", "Body/L");
const cta = F("HORIZONTAL", { gap: 12 }); hl.appendChild(cta);
add(cta, await btn("Comenzar gratis", "Primary", { go: "A02 · Crear cuenta" }), await btn("Soy odontólogo", "Secondary", { go: "B01 · Ingreso profesional", icon: false }));
const tr = F("HORIZONTAL", { gap: 18, wrap: true }); hl.appendChild(tr); fillW(tr);
for (const [ic, t] of [["shield", "Tú decides qué compartir"], ["clipboard", "Revisión por profesionales verificados"], ["info", "La IA orienta, no diagnostica"]]) { const r = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(r, await icon(ic, 18, "text/brand"), T(t, "Label/S", "text/secondary")); tr.appendChild(r); }
const stage = figma.createFrame(); stage.name = "Escena 3D"; stage.resize(680, 600); stage.fills = []; stage.clipsContent = false; hero.appendChild(stage);
const blob = figma.createEllipse(); blob.resize(640, 560); blob.x = 40; blob.y = 30; blob.fills = fill("bg/brand-soft"); blob.opacity = 0.7; stage.appendChild(blob);
const blob2 = figma.createEllipse(); blob2.resize(180, 180); blob2.x = 0; blob2.y = 400; blob2.fills = fill("bg/learn-accent"); stage.appendChild(blob2);
const viewer = await IN("Dental 3D Viewer", {}, { Dentition: "Temporal", View: "Frontal" }); viewer.name = "Visor 3D interactivo"; stage.appendChild(viewer); viewer.x = 30; viewer.y = 10;
const ann = F("VERTICAL", { gap: 6, p: [12, 14], r: 14, bg: "bg/surface", name: "Nota visor" }); fx(ann, "Elevation/2 Raised"); add(ann, T("Explora la dentición de tu hijo", "Label/M"), T("Rota, acerca y toca una pieza · prototipo", "Caption", "text/secondary")); stage.appendChild(ann); ann.x = 470; ann.y = 520;

// THREE EXPERIENCES (asymmetric)
const ex = wrap({ dir: "HORIZONTAL", gap: 20, p: [24, 120, 96, 120], name: "Tres experiencias", align: "MIN" });
const fam = F("VERTICAL", { gap: 14, p: 32, r: 24, bg: "bg/brand-faint" }); ex.appendChild(fam); fam.layoutGrow = 1;
add(fam, T("PARA FAMILIAS", "Overline", "text/brand")); P(fam, "Sabe qué observar y cuándo consultar", "Heading/H2", "text/primary"); P(fam, "Fotos guiadas, odontograma de cada hijo y teleconsultas con estado real.", "Body/M");
const fr = F("HORIZONTAL", { gap: 10, p: 14, r: 14, bg: "bg/surface", align: "CENTER" }); fam.appendChild(fr); fillW(fr); add(fr, await badge("Revisión pendiente")); P(fr, "Evaluación del 18 nov · Sofía", "Label/S", "text/primary");
const kid = F("VERTICAL", { gap: 14, p: 32, r: 24, bg: "bg/learn", w: 330 }); ex.appendChild(kid);
add(kid, T("PARA NIÑOS", "Overline", "learn/coral")); P(kid, "Aprenden jugando con Denti", "Kids/Subtitle", "text/primary"); P(kid, "Misiones cortas, temporizador y preguntas con respuestas a su medida.", "Kids/Body");
const dk = (await comp(ID.denti, { Mood: "Celebra" })).createInstance(); dk.rescale(0.8); kid.appendChild(dk);
const pro = F("VERTICAL", { gap: 14, p: 32, r: 24, bg: "bg/clinical-nav", w: 380 }); ex.appendChild(pro);
add(pro, T("PARA ODONTÓLOGOS", "Overline", "text/muted")); P(pro, "Revisa, confirma y da seguimiento", "Heading/H2", "text/inverse"); P(pro, "Solo pacientes que te autorizan. COP verificado.", "Body/M", "text/muted");
const prw = F("HORIZONTAL", { gap: 10, p: 14, r: 14, align: "CENTER" }); prw.fills = hexFill("#FFFFFF", 0.08); pro.appendChild(prw); fillW(prw); add(prw, await icon("clipboard", 18, "text/inverse")); P(prw, "4 revisiones pendientes · demo", "Label/S", "text/inverse");

// DENTITIONS (anatomical FDI)
const dn = wrap({ bg: "bg/canvas", name: "Denticiones", gap: 28 }); eyebrow(dn, "ANATOMÍA DENTAL · NOTACIÓN FDI");
const dh = F("HORIZONTAL", { gap: 64, align: "MAX" }); dn.appendChild(dh); fillW(dh);
const dl = F("VERTICAL", { gap: 0, w: 560 }); dh.appendChild(dl); add(dl, T("Sus dientes cambian.", "Display/L"), T("Su seguimiento también.", "Display/Serif", "text/brand"));
P(dh, "De los 20 dientes de leche a los 32 permanentes: el odontograma se adapta a cada etapa y usa la numeración FDI que emplean los odontólogos.", "Body/L");
const row = F("HORIZONTAL", { gap: 20 }); dn.appendChild(row); fillW(row);
for (const [d, age, cnt] of [["Temporal", "6 meses – 6 años", "20 piezas temporales"], ["Mixta", "6 – 12 años", "Temporales y permanentes conviven"], ["Permanente", "Desde los 12 años", "Hasta 32 piezas"]]) {
  const c = card({ gap: 10, p: 20 }); row.appendChild(c); c.layoutGrow = 1;
  const hr = F("HORIZONTAL", { align: "CENTER" }); c.appendChild(hr); fillW(hr); const tt = T(d, "Heading/H3"); hr.appendChild(tt); tt.layoutGrow = 1; hr.appendChild(T(age, "Label/S", "text/brand"));
  c.appendChild(await anatomicArch(360, 300, d, {}, null, { labels: d !== "Permanente", caption: " " })); P(c, cnt, "Body/S");
}
P(dn, "Ilustraciones anatómicas simplificadas. No representan la boca de ningún paciente.", "Caption");

// HOW IT WORKS + AI ROLE
const how = wrap({ dir: "HORIZONTAL", gap: 64, name: "Cómo funciona", align: "CENTER" });
const photo = figma.createFrame(); photo.name = "Ejemplo de resultado"; photo.resize(520, 380); photo.fills = []; photo.clipsContent = false; how.appendChild(photo);
photo.appendChild(demoPhoto(520, 380, { r: 24 })); region(photo, 280, 140, 80, 90, "Zona para revisar · 54");
const hr2 = F("VERTICAL", { gap: 18 }); how.appendChild(hr2); hr2.layoutGrow = 1;
eyebrow(hr2, "CÓMO FUNCIONA"); P(hr2, "Fotos guiadas, observaciones claras y un profesional que decide", "Heading/H1", "text/primary");
for (const [n, t, d] of [["1", "Toma 3 fotos con ayuda", "La cámara indica luz, encuadre y nitidez."], ["2", "Lee observaciones preliminares", "Con Premium, la IA señala zonas visibles para revisar."], ["3", "Comparte con un odontólogo", "Solo si autorizas. La revisión profesional confirma o corrige."]]) {
  const r = F("HORIZONTAL", { gap: 14, align: "MIN" }); hr2.appendChild(r); fillW(r); const nb = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 36, h: 36, r: 999, bg: "bg/brand-soft" }); nb.appendChild(T(n, "Label/M", "text/brand")); r.appendChild(nb);
  const c = F("VERTICAL", { gap: 2 }); r.appendChild(c); c.layoutGrow = 1; P(c, t, "Heading/H4", "text/primary"); P(c, d, "Body/S"); }
const nd = F("HORIZONTAL", { gap: 8, p: [10, 12], r: 10, bg: "bg/subtle", align: "CENTER" }); hr2.appendChild(nd); add(nd, await icon("info", 16, "text/secondary"), T("La IA no diagnostica ni mide la gravedad de una lesión.", "Label/S", "text/secondary"));

// DENTI
const de = wrap({ dir: "HORIZONTAL", gap: 64, bg: "bg/learn", name: "Denti", align: "CENTER" });
const dlc = F("VERTICAL", { gap: 18, w: 520 }); de.appendChild(dlc); dlc.appendChild(T("DENTI · ASISTENTE MULTIRROL", "Overline", "learn/coral"));
P(dlc, "Denti responde, no diagnostica", "Heading/H1", "text/primary");
P(dlc, "Un asistente que acompaña a cada persona según su rol: aprende con los niños, orienta a las familias en la plataforma y ayuda a los odontólogos a encontrar lo que necesitan.", "Body/L");
for (const [r, d] of [["Denti Kids", "Preguntas sencillas, bajo supervisión del tutor."], ["Denti Family", "Cómo tomar fotos, leer estados y pedir una teleconsulta."], ["Denti Clinical", "Atajos del portal: revisiones, odontograma e historial autorizado."]]) { const it = F("HORIZONTAL", { gap: 10, align: "CENTER" }); add(it, await icon("message", 18, "learn/coral")); const c2 = F("VERTICAL"); add(c2, T(r, "Label/M"), T(d, "Caption", "text/secondary")); it.appendChild(c2); dlc.appendChild(it); }
const dp = await IN("Denti Panel", {}, { Role: "Family", State: "Bienvenida" }); dp.name = "Denti Family (interactivo)"; de.appendChild(dp);

// PRICING
const pr = wrap({ name: "Planes", gap: 28, bg: "bg/canvas" });
const ph = F("VERTICAL", { gap: 8, align: "CENTER" }); pr.appendChild(ph); fillW(ph);
eyebrow(ph, "PLANES"); ph.appendChild(T("Un plan para cada etapa de cuidado.", "Display/L"));
ph.appendChild(T("Empieza con las herramientas esenciales y amplía tu experiencia cuando lo necesites.", "Body/L", "text/secondary"));
const tabs = F("HORIZONTAL", { gap: 4, p: 4, r: 12, bg: "bg/surface", stroke: "border/default", name: "Pestañas de planes" }); ph.appendChild(tabs);
const t1 = F("HORIZONTAL", { p: [10, 18], r: 9, bg: "action/primary", name: "tab/Para familias" }); t1.appendChild(T("Para familias", "Label/M", "text/inverse"));
const t2 = F("HORIZONTAL", { p: [10, 18], r: 9, name: "go:P02 · Planes — Odontólogos" }); t2.appendChild(T("Para odontólogos", "Label/M", "text/secondary")); add(tabs, t1, t2);
const pc = F("HORIZONTAL", { gap: 24, align: "MIN", justify: "CENTER" }); pr.appendChild(pc); fillW(pc);
const fFree = await IN("Plan Card", {}, { Audience: "Familias", Tier: "Free" }); pc.appendChild(fFree); nested(fFree, "CTA", {}, "go:A02 · Crear cuenta");
const fPrem = await IN("Plan Card", {}, { Audience: "Familias", Tier: "Premium" }); pc.appendChild(fPrem); nested(fPrem, "CTA", {}, "go:P03 · Elegir plan — Premium");
const side = F("VERTICAL", { gap: 14, p: 24, r: 20, bg: "bg/surface", stroke: "border/default", w: 300 }); pc.appendChild(side);
add(side, T("Costos adicionales", "Heading/H4"));
for (const s of ["Teleconsultas: cada profesional define su tarifa y la ves antes de solicitar.", "Premium: tarifa por definir, en validación financiera.", "Sin costos por cancelar una solicitud antes de que se confirme."]) P(side, "• " + s, "Body/S", "text/primary");
side.appendChild(await link("Comparar planes en detalle", "P01 · Planes — Familias"));

// PRIVACY + FAQ
const pv = wrap({ dir: "HORIZONTAL", gap: 64, name: "Privacidad y preguntas", align: "MIN" });
const pvl = F("VERTICAL", { gap: 16, w: 520 }); pv.appendChild(pvl); eyebrow(pvl, "PRIVACIDAD Y CONFIANZA"); P(pvl, "Datos de niños, cuidados como tales", "Heading/H1", "text/primary");
for (const [ic, t] of [["lock", "Consentimientos separados para guardar fotos y analizarlas"], ["users", "Cada profesional ve solo lo que compartes"], ["eye", "Historial de accesos visible"], ["x", "Revoca permisos cuando quieras"]]) { const r = F("HORIZONTAL", { gap: 10, align: "CENTER" }); add(r, await icon(ic, 18, "text/brand"), T(t, "Body/M", "text/primary")); pvl.appendChild(r); }
P(pvl, "En referencia a la Ley N.° 29733 de Protección de Datos Personales del Perú. Prototipo académico: no procesa datos reales.", "Caption");
const fq = F("VERTICAL", { gap: 10 }); pv.appendChild(fq); fq.layoutGrow = 1; fq.appendChild(T("Preguntas frecuentes", "Heading/H3"));
const FQ = [["¿La aplicación diagnostica caries?", "No. Señala zonas visibles que conviene revisar. Solo un odontólogo puede diagnosticar."], ["¿Qué incluye el plan gratuito?", null], ["¿Las teleconsultas están incluidas en Premium?", null], ["¿El modelo 3D es la boca de mi hijo?", null], ["¿Quién puede ver las fotos de mi hijo?", null]];
for (const [q, a] of FQ) { const it = card({ gap: 8, p: [16, 18] }); fq.appendChild(it); fillW(it); const r = F("HORIZONTAL", { align: "CENTER" }); it.appendChild(r); fillW(r); const qt = T(q, "Label/L"); r.appendChild(qt); qt.layoutGrow = 1; r.appendChild(await icon(a ? "chevron-down" : "plus", 20, "text/secondary")); if (a) P(it, a, "Body/M"); }

// FINAL CTA + FOOTER
const fin = wrap({ dir: "HORIZONTAL", gap: 40, p: [72, 120], bg: "bg/brand-faint", name: "CTA final", align: "CENTER" });
const fc = F("VERTICAL", { gap: 8 }); fin.appendChild(fc); fc.layoutGrow = 1; P(fc, "Empieza con el perfil de tu hijo", "Display/L", "text/primary"); P(fc, "Gratis, en menos de 3 minutos. Puedes eliminar la cuenta cuando quieras.", "Body/L");
add(fin, await btn("Comenzar gratis", "Primary", { go: "A02 · Crear cuenta" }), await btn("Soy odontólogo", "Secondary", { go: "B01 · Ingreso profesional", icon: false }));
const foot = wrap({ dir: "HORIZONTAL", gap: 48, p: [48, 120], name: "Footer", align: "MIN" });
const fb = F("VERTICAL", { gap: 12, w: 360 }); foot.appendChild(fb); fb.appendChild((await figma.getNodeByIdAsync(ID.logo)).createInstance()); P(fb, "Proyecto Capstone · Ingeniería de Sistemas de Información · USIL. Prototipo con datos ficticios.", "Caption");
for (const [hh, ls] of [["Producto", ["DentaIA Scan", "DentaIA Learn", "Teleconsultas", "Planes"]], ["Profesionales", ["Acceso profesional", "Verificación COP", "Professional Premium"]], ["Legal", ["Privacidad", "Términos", "Datos pediátricos"]]]) { const c = F("VERTICAL", { gap: 10 }); foot.appendChild(c); c.layoutGrow = 1; c.appendChild(T(hh, "Label/M")); for (const l of ls) c.appendChild(T(l, "Body/S", "text/secondary")); }
// Denti floating button, fixed while scrolling (bottom-right of a 1440×1024 viewport)
await dentiFab(f, "Family", "overlay:OV · Denti Family", { viewportH: 1024, fixed: true });
fitSection(sec);
return done({ landingH: f.height });
