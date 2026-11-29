// 01 · Design System page: fix Sidebar Item fills + composite components.
// Run: 00-lib.js + this file. Page: Design System.
await usePage(ID.page.ds);

// --- Accessibility fix (WCAG AA, checked offline): coral #E9785A gave 2.6–2.7:1 on Learn backgrounds and
// lilac #6B5FC7 gave 4.31:1 on its badge background. Darken the primitives; semantic names stay the same.
{
  const setHex = (name, h) => { const v = V[name]; if (!v) return; const m = Object.keys(v.valuesByMode)[0]; v.setValueForMode(m, { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 }); };
  setHex("coral/500", "A8432A");  // 5.7:1 on sun/50, 5.35:1 on sun/100, 4.97:1 on coral/100, white on it 6.0:1
  setHex("lilac/500", "5F52BD");  // 5.14:1 on lilac/100
}

// --- Fix Sidebar Item: some bound tokens rendered black on this set; use literal hex values that
// match the tokens (documented in the description) so the shells render correctly.
const sideSet = await figma.getNodeByIdAsync(ID.c.sidebarItem);
const diag = [];
if (sideSet && sideSet.type === "COMPONENT_SET") {
  sideSet.fills = hexFill("#EEF3F7");
  const map = { "Family,Default": "#FFFFFF", "Family,Active": "#DFF4F3", "Clinical,Default": "#0B2236", "Clinical,Active": "#275FA4" };
  for (const v of sideSet.children) {
    const th = v.name.includes("Family") ? "Family" : "Clinical", st = v.name.includes("Active") ? "Active" : "Default";
    const before = v.fills[0]?.boundVariables?.color?.id;
    if (before) { const bv = await figma.variables.getVariableByIdAsync(before); diag.push({ v: v.name, token: bv?.name, resolved: bv?.resolveForConsumer(v)?.value }); }
    v.fills = hexFill(map[`${th},${st}`]);
  }
  sideSet.description = "Item de navegación lateral. Theme Family (bg/surface, activo bg/brand-soft) o Clinical (bg/clinical-nav, activo action/clinical). Fills literales equivalentes a esos tokens: el binding renderizaba negro en este set.";
}

// --- Composite components board
const old = figma.currentPage.children.find(n => n.name === "Components — Composites"); if (old) old.remove();
const board = F("VERTICAL", { name: "Components — Composites", gap: 48, p: 80, bg: "bg/surface" }); board.x = 2760; board.y = 3000;
add(board, T("COMPONENTES COMPUESTOS", "Overline", "text/brand"), T("Cards, dialogs & states", "Display/L"));
const row = (title, note) => { const b = F("VERTICAL", { gap: 16 }); board.appendChild(b); b.appendChild(T(title, "Heading/H3")); if (note) b.appendChild(Tw(note, "Body/S", "text/secondary", 900)); const r = F("HORIZONTAL", { gap: 24, align: "MIN" }); b.appendChild(r); return r; };
const mk = (name, dir = "VERTICAL", o = {}) => { const c = figma.createComponent(); c.name = name; c.layoutMode = dir; c.fills = []; if (o.w) { c.resize(o.w, 10); c.primaryAxisSizingMode = dir === "VERTICAL" ? "AUTO" : "FIXED"; c.counterAxisSizingMode = dir === "VERTICAL" ? "FIXED" : "AUTO"; } else { c.primaryAxisSizingMode = "AUTO"; c.counterAxisSizingMode = "AUTO"; } return c; };
const prop = (c, node, name, val) => { const k = c.addComponentProperty(name, "TEXT", val); node.componentPropertyReferences = { characters: k }; };
const out = {};

// 1) Evaluation card
{
  const c = mk("Evaluation Card", "VERTICAL", { w: 320 }); c.itemSpacing = 0; c.cornerRadius = 16; c.fills = fill("bg/surface"); c.strokes = fill("border/default"); c.strokeWeight = 1; c.clipsContent = true; fx(c, "Elevation/1 Card");
  const ph = demoPhoto(320, 150, { r: 0 }); c.appendChild(ph); ph.layoutSizingHorizontal = "FILL";
  const body = F("VERTICAL", { gap: 10, p: [16, 18, 18, 18] }); c.appendChild(body); fillW(body);
  const b = await badge("Revisión pendiente"); b.name = "Estado"; body.appendChild(b); b.isExposedInstance = true;
  const t1 = T("Evaluación del 18 de noviembre", "Heading/H4"); body.appendChild(t1); prop(c, t1, "Title", t1.characters);
  const t2 = T("Sofía · 3 fotografías", "Body/S", "text/secondary"); body.appendChild(t2); prop(c, t2, "Meta", t2.characters);
  const l = await link("Ver resultado", null); l.name = "Acción"; body.appendChild(l);
  c.description = "Tarjeta de evaluación. Props: Title, Meta. Estado = instancia expuesta de Status Badge.";
  row("Evaluation card", "Muestra estado real del proceso (analizando, pendiente, revisada). Miniatura siempre ilustrativa en el prototipo.").appendChild(c); out.evaluationCard = c.id;
}
// 2) Appointment card
{
  const c = mk("Appointment Card", "HORIZONTAL", { w: 520 }); c.itemSpacing = 16; c.counterAxisAlignItems = "MIN"; c.paddingTop = c.paddingBottom = 18; c.paddingLeft = c.paddingRight = 18; c.cornerRadius = 16; c.fills = fill("bg/surface"); c.strokes = fill("border/default"); c.strokeWeight = 1;
  const d = F("VERTICAL", { align: "CENTER", justify: "CENTER", w: 64, h: 72, r: 12, bg: "bg/brand-faint", gap: 0 }); const dd = T("04", "Heading/H2", "text/brand"), mm = T("DIC", "Overline", "text/brand"); add(d, dd, mm); c.appendChild(d);
  const col = F("VERTICAL", { gap: 6 }); c.appendChild(col); col.layoutGrow = 1;
  const b = await badge("Cita confirmada"); b.name = "Estado"; col.appendChild(b); b.isExposedInstance = true;
  const t = T("Teleconsulta de seguimiento", "Heading/H4"); col.appendChild(t);
  const p1 = T("Dra. Lucía Rojas · Odontopediatra", "Body/S", "text/secondary"); col.appendChild(p1);
  const tr = F("HORIZONTAL", { gap: 6, align: "CENTER" }); const tm = T("Jueves · 16:30 (hora de Lima) · 30 min", "Label/S", "text/primary"); add(tr, await icon("clock", 16, "text/secondary"), tm); col.appendChild(tr);
  prop(c, dd, "Day", "04"); prop(c, mm, "Month", "DIC"); prop(c, t, "Title", t.characters); prop(c, p1, "Professional", p1.characters); prop(c, tm, "When", tm.characters);
  const a = await btn("Ver detalle", "Secondary", { icon: false }); a.name = "Acción"; c.appendChild(a); a.isExposedInstance = true;
  c.description = "Cita o solicitud. Una solicitud enviada NO es una cita: usar Estado ‘Solicitud enviada’ hasta la confirmación.";
  row("Appointment card", "Horarios siempre en zona America/Lima, con duración y modalidad.").appendChild(c); out.appointmentCard = c.id;
}
// 3) Professional card
{
  const c = mk("Professional Card", "VERTICAL", { w: 360 }); c.itemSpacing = 14; c.paddingTop = c.paddingBottom = c.paddingLeft = c.paddingRight = 20; c.cornerRadius = 16; c.fills = fill("bg/surface"); c.strokes = fill("border/default"); c.strokeWeight = 1;
  const top = F("HORIZONTAL", { gap: 12, align: "CENTER" }); c.appendChild(top); fillW(top);
  const av = avatar("LR", 52, "bg/info-soft"); top.appendChild(av);
  const nc = F("VERTICAL", { gap: 2 }); top.appendChild(nc); nc.layoutGrow = 1;
  const n = T("Dra. Lucía Rojas Paredes", "Heading/H4"); const s = T("Odontopediatra · Miraflores", "Body/S", "text/secondary"); add(nc, n, s);
  const ver = F("HORIZONTAL", { gap: 6, align: "CENTER", p: [4, 10], r: 999, bg: "bg/brand-faint" }); const vt = T("COP 31452 verificado · dato ficticio", "Label/S", "text/brand"); add(ver, await icon("shield", 14, "text/brand"), vt); c.appendChild(ver);
  const chips = F("HORIZONTAL", { gap: 8, wrap: true }); c.appendChild(chips); fillW(chips); add(chips, await chip("Teleconsulta"), await chip("Presencial"), await chip("Español · Quechua"));
  divider(c);
  const info = F("HORIZONTAL", { justify: "SPACE_BETWEEN", align: "CENTER" }); c.appendChild(info); fillW(info);
  const pr = F("VERTICAL"); const price = T("S/ 60 · 30 min", "Label/M"); const next = T("Próximo horario: jue 4 dic, 16:30", "Caption", "text/secondary"); add(pr, price, next); info.appendChild(pr);
  const a = await btn("Ver perfil", "Secondary", { icon: false }); a.name = "Acción"; info.appendChild(a); a.isExposedInstance = true;
  prop(c, n, "Name", n.characters); prop(c, s, "Specialty", s.characters); prop(c, vt, "Credential", vt.characters); prop(c, price, "Price", price.characters); prop(c, next, "Next slot", next.characters);
  c.description = "Ficha de directorio. Mostrar COP y especialidad solo cuando estén verificados; en el prototipo se marcan como dato ficticio.";
  row("Professional card", null).appendChild(c); out.professionalCard = c.id;
}
// 4) Learn activity card
{
  const c = mk("Activity Card", "VERTICAL", { w: 300 }); c.itemSpacing = 12; c.paddingTop = c.paddingBottom = c.paddingLeft = c.paddingRight = 20; c.cornerRadius = 24; c.fills = fill("bg/learn-accent");
  const ic = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 52, h: 52, r: 16, bg: "bg/surface" }); ic.appendChild(await icon("clock", 26, "learn/coral")); c.appendChild(ic);
  const t = T("Cepillado de 2 minutos", "Kids/Subtitle"); c.appendChild(t);
  const d = T("Con Denti y una canción", "Kids/Body", "text/secondary"); c.appendChild(d);
  const bar = F("HORIZONTAL", { h: 10, r: 999, bg: "bg/surface" }); c.appendChild(bar); fillW(bar); const prog = F("HORIZONTAL", { w: 150, h: 10, r: 999, bg: "learn/coral" }); bar.appendChild(prog);
  const st = T("3 de 5 días esta semana", "Kids/Label", "text/primary"); c.appendChild(st);
  prop(c, t, "Title", t.characters); prop(c, d, "Detail", d.characters); prop(c, st, "Progress", st.characters);
  c.description = "Actividad educativa (Learn). Recompensa la práctica realizada, nunca la ausencia de enfermedad.";
  row("Activity card (DentaIA Learn)", null).appendChild(c); out.activityCard = c.id;
}
// 5) Empty state + 6) Permission dialog
const r56 = row("Empty state · Permission dialog", "El diálogo de permisos explica qué se comparte, con quién y cómo revocarlo.");
{
  const c = mk("Empty State", "VERTICAL", { w: 360 }); c.itemSpacing = 12; c.counterAxisAlignItems = "CENTER"; c.paddingTop = c.paddingBottom = 32; c.paddingLeft = c.paddingRight = 24; c.cornerRadius = 16; c.fills = fill("bg/surface"); c.strokes = fill("border/default"); c.strokeWeight = 1; c.dashPattern = [6, 4];
  const dn = (await comp(ID.denti, { Mood: "Tranquilo" })).createInstance(); dn.rescale(0.8); c.appendChild(dn);
  const t = T("Aún no hay evaluaciones", "Heading/H4"); c.appendChild(t);
  const b = Tw("Cuando tomes las primeras fotografías de Sofía, verás aquí su historial.", "Body/S", "text/secondary", 300); b.textAlignHorizontal = "CENTER"; c.appendChild(b);
  const a = await btn("Nueva evaluación", "Primary"); a.name = "Acción"; c.appendChild(a); a.isExposedInstance = true;
  prop(c, t, "Title", t.characters); prop(c, b, "Body", b.characters);
  r56.appendChild(c); out.emptyState = c.id;
}
{
  const c = mk("Permission Dialog", "VERTICAL", { w: 480 }); c.itemSpacing = 16; c.paddingTop = c.paddingBottom = c.paddingLeft = c.paddingRight = 28; c.cornerRadius = 20; c.fills = fill("bg/surface"); fx(c, "Elevation/3 Overlay");
  const ic = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 12, bg: "bg/brand-soft" }); ic.appendChild(await icon("shield", 22, "text/brand")); c.appendChild(ic);
  const t = T("¿Compartir esta evaluación?", "Heading/H3"); c.appendChild(t);
  const b = P(c, "La Dra. Lucía Rojas podrá ver las 3 fotografías y las observaciones preliminares de Sofía durante 30 días.", "Body/M", "text/secondary");
  const list = F("VERTICAL", { gap: 8, p: 14, r: 12, bg: "bg/subtle" }); c.appendChild(list); fillW(list);
  for (const s of ["Fotografías de la evaluación del 18 nov", "Observaciones preliminares y su estado", "Edad y dentición de Sofía (sin documento de identidad)"]) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(it, await icon("check", 16, "status/success"), T(s, "Body/S")); list.appendChild(it); }
  P(c, "Puedes revocar este permiso en Privacidad en cualquier momento.", "Caption", "text/secondary");
  const acts = F("HORIZONTAL", { gap: 12, justify: "MAX" }); c.appendChild(acts); fillW(acts);
  const cancel = await btn("Cancelar", "Ghost", { icon: false }); cancel.name = "Cancelar";
  const ok = await btn("Autorizar y compartir", "Primary", { icon: false }); ok.name = "Confirmar";
  add(acts, cancel, ok); cancel.isExposedInstance = true; ok.isExposedInstance = true;
  prop(c, t, "Title", t.characters); prop(c, b, "Body", b.characters);
  r56.appendChild(c); out.permissionDialog = c.id;
}
// 7) Summary tile (dentist dashboard)
{
  const c = mk("Summary Tile", "VERTICAL", { w: 240 }); c.itemSpacing = 6; c.paddingTop = c.paddingBottom = 18; c.paddingLeft = c.paddingRight = 18; c.cornerRadius = 14; c.fills = fill("bg/surface"); c.strokes = fill("border/default"); c.strokeWeight = 1;
  const l = T("Revisiones pendientes", "Label/M", "text/secondary"); const v = T("4", "Display/L"); const n = T("2 con más de 48 h", "Caption", "text/secondary");
  add(c, l, v, n); prop(c, l, "Label", l.characters); prop(c, v, "Value", "4"); prop(c, n, "Note", n.characters);
  c.description = "Conteo operativo accionable (no KPI decorativo). Valores de demostración.";
  row("Summary tile (portal profesional)", "Solo conteos que llevan a una acción; sin gráficos de relleno.").appendChild(c); out.summaryTile = c.id;
}
return done({ ...out, board: board.id, sidebarDiag: diag });
