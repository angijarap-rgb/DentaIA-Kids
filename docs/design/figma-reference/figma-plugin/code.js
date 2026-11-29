// DentaIA Kids · plugin de construcción (generado por build-plugin.mjs). No editar a mano.
const STEPS = {};

STEPS["s01"] = { label: "01 · Design System: componentes compuestos", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s03"] = { label: "01b · Design System: visor 3D, Denti y planes", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s02"] = { label: "02 · Brief, auditoría, sitemap y flujos", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 02 · Brief page: Cover, Project brief, Design audit, Sitemap, User flows.
await usePage(ID.page.brief);
for (const n of ["00 · Cover & Project Brief", "01 · Design Audit", "02 · Sitemap", "02 · User Flows"]) { const o = figma.currentPage.children.find(c => c.name === n); if (o) o.remove(); }
const board = (name, x, y, w) => { const b = F("VERTICAL", { name, gap: 40, p: 80, bg: "bg/surface", w }); b.x = x; b.y = y; created.push(b.id); return b; };

// ---------- Cover ----------
const cover = board("00 · Cover & Project Brief", 0, 0, 1600);
cover.fills = fill("bg/canvas");
const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(1.6); cover.appendChild(lg);
const h = F("VERTICAL", { gap: 0 }); cover.appendChild(h);
add(h, T("UX/UI Master Design", "Display/XL"), T("odontopediatría digital, de casa a la consulta", "Display/Serif", "text/brand"));
cover.appendChild(Tw("Plataforma web responsive que conecta a familias con profesionales odontológicos verificados para prevención, orientación, evaluación visual preliminar, educación y seguimiento de la salud bucodental infantil.", "Body/L", "text/secondary", 980));
const meta = F("HORIZONTAL", { gap: 12, wrap: true }); cover.appendChild(meta); fillW(meta);
for (const m of ["Capstone · Ingeniería de Sistemas de Información · USIL", "Versión 0.1 · 28 nov 2026", "Prototipo demostrativo · datos ficticios", "HealthTech · B2B2C · SaaS"]) meta.appendChild(await chip(m));
const ideas = F("HORIZONTAL", { gap: 24 }); cover.appendChild(ideas); fillW(ideas);
for (const [who, what, ic, bg] of [["Familias", "Claridad, tranquilidad y prevención.", "users", "bg/brand-faint"], ["Niños", "Aprendizaje, participación y confianza.", "book", "bg/learn"], ["Odontólogos", "Eficiencia, control profesional y seguimiento clínico.", "clipboard", "bg/info-soft"]]) {
  const c = card({ bg, stroke: "border/default" }); ideas.appendChild(c); c.layoutGrow = 1; add(c, await icon(ic, 28, "text/primary"), T(who, "Heading/H3")); P(c, what, "Body/M");
}
const guard = card({ bg: "status/warning-bg", stroke: "status/warning" }); cover.appendChild(guard); fillW(guard);
add(guard, T("Límites del producto (aplican a todo el archivo)", "Heading/H4"));
for (const s of ["La IA ofrece observaciones preliminares que requieren interpretación profesional; no diagnostica.", "La reconstrucción intraoral personalizada y los modelos pediátricos mejorados son líneas de investigación, no capacidades clínicas validadas.", "Todas las imágenes intraorales del prototipo son ilustraciones; nombres, colegiaturas COP y horarios son ficticios.", "Una solicitud de teleconsulta no equivale a una cita confirmada."]) P(guard, "• " + s, "Body/S", "text/primary");
// File index (Starter plan: 3 pages → sections)
const idx = card({}); cover.appendChild(idx); fillW(idx);
add(idx, T("Índice del archivo", "Heading/H3"));
P(idx, "El plan Starter de Figma permite 3 páginas y los prototipos solo enlazan pantallas de una misma página. Las 18 páginas del brief se organizan así:", "Body/S");
const grid = F("HORIZONTAL", { gap: 12, wrap: true }); idx.appendChild(grid); fillW(grid);
const IDX = [["📘 Brief", "00 Cover · 01 Design Audit · 02 Sitemap & User Flows · 17 Handoff"], ["🎨 Design System", "03 Foundations · Brand & Icons · Core · Domain · Composites"], ["📱 Producto", "04 Landing · 05 Auth · 06 Family · 07 Scan · 08 Results & 3D · 09 Learn · 10 Directory & Teleconsultation · 11 Dentist · 12 Clinical Review · 13 Admin & Organization · 14 Mobile · 15 States · 16 Prototypes"]];
for (const [p, s] of IDX) { const c = F("VERTICAL", { gap: 6, p: 16, r: 12, bg: "bg/subtle", w: 450 }); add(c, T(p, "Label/L")); P(c, s, "Body/S"); grid.appendChild(c); }

// ---------- Audit ----------
const audit = board("01 · Design Audit", 1700, 0, 1600);
add(audit, T("01 · AUDITORÍA DE DISEÑO", "Overline", "text/brand"), T("Qué conservamos de DentaIA y qué cambia", "Display/L"));
audit.appendChild(Tw("Fuentes revisadas: landing pública (dent-ai-five.vercel.app), repositorio Jhanfranco07/DentaIA (rutas Next.js, globals.css, docs/REDISENO_UI.md). No había archivos Figma previos de DentaIA accesibles con esta conexión.", "Body/M", "text/secondary", 1100));
const cols = F("HORIZONTAL", { gap: 24, align: "MIN" }); audit.appendChild(cols); fillW(cols);
const AUD = [
 ["Conservar", "status/success", "status/success-bg", ["Paleta base #F4F8FC · #102A43 · #087F8C · #DCE6EC", "Marca: icono con esquina asimétrica (14/14/14/4) y ‘IA’ en turquesa", "Acento serif itálico del titular (‘a tu ritmo’) → Fraunces Italic", "Controles ≥44 px, foco visible azul, enlace ‘saltar al contenido’", "Tono honesto: ‘en desarrollo’, ‘no sustituye la atención’", "Consentimientos separados: almacenamiento ≠ procesamiento con IA", "Directorio con ubicación y especialidad"]],
 ["Rediseñar", "status/warning", "status/warning-bg", ["Hero con fotografía de stock adulta → composición propia centrada en el niño y el odontograma", "Tipografía del sistema (Aptos/Segoe) → Figtree + Fraunces + Nunito (OFL)", "Sección de planes Premium dominante → no es el foco del capstone; se mueve a pie/FAQ", "Copys centrados en ‘tu sonrisa’ adulta → familia, tutor y niño", "Panel de paciente genérico → panel familiar con selector de niño", "Vista profesional sin revisión de IA → flujo de revisión clínica completo"]],
 ["Faltante (nuevo)", "status/info", "status/info-bg", ["Perfiles infantiles y permisos del tutor", "Flujo guiado de captura intraoral con control de calidad", "Resultado preliminar con estados de revisión", "Odontograma pediátrico FDI (temporal, mixta, permanente) y vista 3D ilustrativa", "Teleconsulta completa: solicitud → confirmación → sala → informe", "Portal odontológico: agenda, pacientes autorizados, revisión de IA", "DentaIA Learn con Denti", "Organización / clínica con permisos por rol"]]
];
for (const [title, fg, bg, items] of AUD) {
  const c = card({ bg, stroke: fg }); cols.appendChild(c); c.layoutGrow = 1;
  const hd = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(hd, await icon(title.startsWith("Con") ? "check" : title.startsWith("Red") ? "refresh" : "plus", 20, fg), T(title, "Heading/H3")); c.appendChild(hd);
  for (const it of items) P(c, "• " + it, "Body/S", "text/primary");
}
const ex = card({}); audit.appendChild(ex); fillW(ex);
add(ex, T("Existe en código · prototipo previo · nuevo", "Heading/H3"));
const EX = [["Módulo", "Estado en DentaIA", "En DentaIA Kids"], ["Cuenta y autenticación (Supabase Auth)", "Existe en código", "Se adapta a tutor + perfiles infantiles"], ["Directorio de odontólogos", "Existe (datos ficticios)", "Filtros, verificación COP, horarios"], ["Solicitudes de atención", "Existe (no confirma cita)", "Teleconsulta con estados reales"], ["Fotografías con consentimiento", "Existe (almacenamiento privado)", "Captura guiada por vistas"], ["Análisis IA", "Demo con resultados fijos", "Resultado preliminar + revisión profesional"], ["Vista profesional", "Existe (lectura autorizada)", "Portal clínico completo"], ["Rutinas / buenas prácticas", "Existe", "DentaIA Learn gamificado"], ["Odontograma, 3D, agenda, clínica", "No existe", "Nuevo"]];
for (let i = 0; i < EX.length; i++) { const r = F("HORIZONTAL", { gap: 16, p: [10, 12], r: 8, bg: i === 0 ? "bg/subtle" : "bg/surface" }); ex.appendChild(r); fillW(r);
  EX[i].forEach((v, j) => { const t = T(v, i === 0 ? "Label/S" : "Body/S", j === 0 ? "text/primary" : "text/secondary"); r.appendChild(t); t.layoutGrow = 1; t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; }); }

// ---------- Sitemap ----------
const sm = board("02 · Sitemap", 0, 2000, 3300);
add(sm, T("02 · ARQUITECTURA DE INFORMACIÓN", "Overline", "text/brand"), T("Sitemap", "Display/L"));
sm.appendChild(Tw("Navegación de máximo 2 niveles en los portales. Las tareas frecuentes (nueva evaluación, ver resultado, solicitar teleconsulta, revisar evaluación) están a 1 clic del inicio de cada rol.", "Body/M", "text/secondary", 1100));
const tree = F("HORIZONTAL", { gap: 20, align: "MIN" }); sm.appendChild(tree); fillW(tree);
const SM = [
 ["Sitio público", "bg/subtle", ["Inicio (landing)", "Cómo funciona", "Para odontólogos", "Teleconsultas", "Directorio público › Perfil", "Privacidad y datos pediátricos", "Preguntas frecuentes"]],
 ["Registro y acceso", "bg/subtle", ["Crear cuenta (tutor)", "Confirmar correo", "Registrar niño/a", "Ingresar (familia / profesional)", "Recuperar contraseña", "Verificación profesional (COP)"]],
 ["Portal familiar", "bg/brand-faint", ["Mi panel", "Perfiles infantiles › crear · editar · permisos", "Evaluaciones › nueva (DentaIA Scan) · historial · resultado · comparar", "Odontograma › 2D · 3D ilustrativo · desarrollo dental", "Teleconsultas › directorio · solicitud · mis citas · sala · informe", "Privacidad › consentimientos · profesionales autorizados", "Mi perfil › datos · notificaciones · preferencias"]],
 ["DentaIA Learn (niño)", "bg/learn", ["Inicio infantil con Denti", "Temporizador de cepillado", "Misiones e insignias", "Anatomía dental", "Recambio dental", "Actividades del profesional", "↩ Salida protegida al panel del tutor"]],
 ["Portal odontológico", "bg/info-soft", ["Hoy (dashboard)", "Agenda › día · semana · mes · disponibilidad", "Pacientes autorizados › ficha clínica · odontograma · historial", "Revisiones IA › cola · revisión clínica", "Solicitudes › aceptar · reprogramar · rechazar", "Teleconsultas › sala · registro posterior", "Mi perfil › COP · especialidad · tarifas · horarios"]],
 ["Organización / Admin", "bg/subtle", ["Clínica › profesionales · consultorios · roles", "Asignación de pacientes (no automática)", "Admin plataforma › verificación COP · usuarios · auditoría"]],
 ["Estados y errores", "status/warning-bg", ["Acceso restringido / sin permiso", "Sesión expirada", "Cámara denegada · dispositivo no compatible", "Sin conexión · reintento", "404 · 500 amables"]]
];
for (const [t, bg, items] of SM) { const c = F("VERTICAL", { gap: 10, p: 20, r: 16, bg, w: 400 }); tree.appendChild(c); add(c, T(t, "Heading/H4"));
  for (const it of items) { const r = F("HORIZONTAL", { gap: 8, p: [10, 12], r: 10, bg: "bg/surface", stroke: "border/default" }); c.appendChild(r); fillW(r); P(r, it, "Body/S", "text/primary"); } }

// ---------- User flows ----------
const uf = board("02 · User Flows", 0, 3200, 3300);
add(uf, T("RECORRIDOS DEL PROTOTIPO", "Overline", "text/brand"), T("User flows", "Display/L"));
uf.appendChild(Tw("Cada paso corresponde a un frame de la página 📱 Producto con el mismo nombre. Los recorridos tienen punto de inicio de flujo en el prototipo.", "Body/M", "text/secondary", 1100));
const FLOWS = [
 ["A · Familia", "bg/brand-faint", ["A01 Landing", "A02 Crear cuenta", "A03 Registrar niño", "A04 Mi panel", "A05 Nueva evaluación", "A06 Preparación", "A07 Captura", "A08 Revisar fotos", "A09 Procesando", "A10 Resultado", "A11 Odontograma", "C03 Solicitar", "C04 Solicitud enviada"]],
 ["B · Odontólogo", "bg/info-soft", ["B01 Ingreso", "B02 Hoy", "B03 Revisiones pendientes", "B04 Revisión clínica", "B05 Odontograma profesional", "B06 Recomendación y seguimiento"]],
 ["C · Teleconsulta", "bg/subtle", ["C01 Directorio", "C02 Perfil y horarios", "C03 Solicitud", "C04 Pendiente", "C05 Mis teleconsultas", "C06 Sala", "C07 Informe y seguimiento"]],
 ["D · Educación", "bg/learn", ["A04 Mi panel", "D01 Espacio infantil", "D02 Temporizador", "D03 Actividad completada"]],
 ["E · Desarrollo dental", "bg/brand-faint", ["A11 Odontograma", "A12 Vista 3D ilustrativa", "A13 Pieza e historial"]],
 ["1 · Familia Free", "bg/brand-faint", ["A01 Landing", "A02 Crear cuenta", "A03 Registrar niño", "F01 Mi panel Free", "D01 Espacio infantil", "OV Denti Kids", "F05 Odontograma 3D"]],
 ["2 · Familia Premium", "bg/brand-faint", ["F02 Mi panel Premium", "A05 Nueva evaluación", "A10 Resultado", "A11 Odontograma", "A13 Historial", "C03 Solicitar teleconsulta"]],
 ["3 · Odontólogo Free", "bg/info-soft", ["B10 Hoy Free", "B07 Agenda", "B08 Pacientes", "B09 Odontograma manual"]],
 ["4 · Odontólogo Premium", "bg/info-soft", ["B02 Hoy", "B03 Revisiones", "B04 Revisión IA", "B11 Historial", "B06 Seguimiento"]],
 ["5 · Conversión de plan", "bg/subtle", ["A01 Landing · pestaña", "P01/P02 Comparación", "P03/P05 Selección", "P04/P06 Confirmación demo"]]
];
for (const [t, bg, steps] of FLOWS) { const r = F("VERTICAL", { gap: 12, p: 20, r: 16, bg }); uf.appendChild(r); fillW(r); r.appendChild(T(t, "Heading/H4"));
  const ch = F("HORIZONTAL", { gap: 8, align: "CENTER", wrap: true }); r.appendChild(ch); fillW(ch);
  for (let i = 0; i < steps.length; i++) { const s = F("HORIZONTAL", { p: [10, 14], r: 10, bg: "bg/surface", stroke: "border/default" }); s.appendChild(T(steps[i], "Label/S")); ch.appendChild(s); if (i < steps.length - 1) ch.appendChild(await icon("arrow-right", 16, "text/secondary")); } }
return done();

} };

STEPS["s10"] = { label: "03 · Landing", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s11"] = { label: "04 · Registro y acceso", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 11 · Product page: A02 Crear cuenta, A03 Registrar niño, B01 Ingreso profesional.
await usePage(ID.page.product);
const sec = section("05 · Auth & Onboarding", 0, 6200);
sticker(sec, "05 · Auth & Onboarding", "Registro del tutor, alta del primer perfil infantil y acceso profesional. Formularios con etiquetas visibles, ayuda contextual y consentimiento explícito.");
const input = (label, value, helper, state = "Filled") => I(ID.c.input, { Label: label, Value: value, Helper: helper }, { State: state });

async function split(name, x, panel) {
  const f = screen(sec, name, 1440, 1024, x, 200, { dir: "HORIZONTAL", bg: "bg/surface" });
  const left = F("VERTICAL", { gap: 28, p: [48, 96], name: "Formulario" }); f.appendChild(left); fillW(left); fillH(left);
  const lg = (await figma.getNodeByIdAsync(panel.clinical ? ID.logo : ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; left.appendChild(lg);
  const right = F("VERTICAL", { gap: 24, p: 64, justify: "MAX", bg: panel.clinical ? "bg/clinical-nav" : "bg/brand-faint", w: 560, name: "Panel" }); f.appendChild(right); fillH(right);
  await panel.build(right);
  return { f, left };
}
// A02 · Crear cuenta
{
  const { left } = await split("A02 · Crear cuenta", 80, { build: async (r) => {
    const dn = (await comp(ID.denti, { Mood: "Tranquilo" })).createInstance(); r.appendChild(dn);
    P(r, "Una cuenta para toda la familia", "Heading/H1", "text/primary");
    P(r, "Como tutor, administras los perfiles de tus hijos y decides con qué profesionales compartir sus evaluaciones.", "Body/L");
    for (const s of ["Hasta 5 perfiles infantiles", "Sin documento de identidad del niño", "Puedes eliminar la cuenta cuando quieras"]) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(it, await icon("check", 18, "text/brand"), T(s, "Body/M")); r.appendChild(it); }
  } });
  const form = F("VERTICAL", { gap: 20, w: 440 }); left.appendChild(form);
  add(form, T("PASO 1 DE 2", "Overline", "text/brand"), T("Crea tu cuenta de tutor", "Heading/H1"));
  P(form, "Usaremos tu correo para confirmar la cuenta y avisarte del estado de las revisiones.", "Body/M");
  for (const [l, v, h, s] of [["Nombre y apellido", "Carla Quispe", "Como quieres que te llamen los profesionales.", "Filled"], ["Correo electrónico", "carla.demo@correo.pe", "Te enviaremos un enlace de confirmación.", "Filled"], ["Contraseña", "••••••••••", "Mínimo 10 caracteres.", "Focus"]]) { const i = await input(l, v, h, s); form.appendChild(i); fillW(i); }
  const c1 = await I(ID.c.checkbox, { Label: "Soy madre, padre o tutor legal de los niños que registraré." }, { State: "Checked" }); form.appendChild(c1); fillW(c1);
  const c2 = await I(ID.c.checkbox, { Label: "Acepto los términos y la política de privacidad de datos pediátricos." }, { State: "Checked" }); form.appendChild(c2); fillW(c2);
  const b = await btn("Crear cuenta", "Primary", { go: "A03 · Registrar niño" }); form.appendChild(b); fillW(b);
  const alt = F("HORIZONTAL", { gap: 6 }); add(alt, T("¿Ya tienes cuenta?", "Body/S", "text/secondary"), T("Ingresar", "Label/M", "text/brand")); form.appendChild(alt);
}
// A03 · Registrar niño
{
  const { left } = await split("A03 · Registrar niño", 1620, { build: async (r) => {
    P(r, "¿Por qué pedimos estos datos?", "Heading/H3", "text/primary");
    for (const [t, d] of [["Fecha de nacimiento", "Para estimar la dentición esperada (temporal, mixta o permanente)."], ["Nombre o apodo", "Para que reconozcas su perfil. Puede ser solo el nombre de pila."], ["Observaciones", "Opcional: alergias o tratamientos que el odontólogo deba conocer."]]) { const c = F("VERTICAL", { gap: 4, p: 16, r: 12, bg: "bg/surface" }); r.appendChild(c); fillW(c); P(c, t, "Label/M", "text/primary"); P(c, d, "Body/S"); }
  } });
  const form = F("VERTICAL", { gap: 20, w: 480 }); left.appendChild(form);
  const st = F("HORIZONTAL", { gap: 16, align: "CENTER" }); form.appendChild(st);
  add(st, await I(ID.c.stepper, { Label: "Cuenta" }, { State: "Done" }), await I(ID.c.stepper, { Label: "Perfil del niño" }, { State: "Current" }));
  add(form, T("PASO 2 DE 2", "Overline", "text/brand"), T("Registra a tu hijo o hija", "Heading/H1"));
  for (const [l, v, h, s] of [["Nombre o apodo", "Sofía", "Puede ser solo el nombre de pila.", "Filled"], ["Fecha de nacimiento", "12/03/2020", "6 años · dentición temporal, inicio de recambio.", "Filled"], ["Observaciones (opcional)", "Ninguna", "Alergias, tratamientos u otra información útil.", "Default"]]) { const i = await input(l, v, h, s); form.appendChild(i); fillW(i); }
  const info = await I(ID.c.alert, { Title: "Tú controlas el acceso", Body: "Ningún profesional verá el perfil de Sofía hasta que tú lo autorices." }, { Type: "Info" }); form.appendChild(info); fillW(info);
  const row = F("HORIZONTAL", { gap: 12 }); form.appendChild(row); fillW(row);
  const b1 = await btn("Atrás", "Secondary", { back: true, icon: false }); const b2 = await btn("Guardar y continuar", "Primary", { go: "F01 · Mi panel — Free" }); add(row, b1, b2); b2.layoutGrow = 1;
}
// B01 · Ingreso profesional
{
  const { left } = await split("B01 · Ingreso profesional", 3160, { clinical: true, build: async (r) => {
    r.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted"));
    P(r, "Tu consulta, con la información ordenada", "Heading/H1", "text/inverse");
    P(r, "Accede a las evaluaciones que las familias comparten contigo, revisa las observaciones de la IA y gestiona tu agenda.", "Body/L", "text/muted");
    const v = F("HORIZONTAL", { gap: 10, p: 16, r: 12, align: "CENTER" }); v.fills = hexFill("#FFFFFF", 0.08); add(v, await icon("shield", 22, "text/inverse"), Tw("Validamos tu colegiatura COP antes de mostrar tu perfil a las familias.", "Body/S", "text/inverse", 360)); r.appendChild(v);
  } });
  const form = F("VERTICAL", { gap: 20, w: 420 }); left.appendChild(form);
  add(form, T("Ingresar como profesional", "Heading/H1"));
  const tabs = F("HORIZONTAL", { gap: 24 }); form.appendChild(tabs);
  const tf = await I(ID.c.tab, { Label: "Familia" }, { State: "Default" }); tf.name = "go:A02 · Crear cuenta"; add(tabs, tf, await I(ID.c.tab, { Label: "Profesional" }, { State: "Active" }));
  for (const [l, v, h, s] of [["Correo profesional", "lucia.rojas.demo@consultorio.pe", "El mismo con el que registraste tu COP.", "Filled"], ["Contraseña", "••••••••••", "¿Olvidaste tu contraseña?", "Filled"]]) { const i = await input(l, v, h, s); form.appendChild(i); fillW(i); }
  const b = await btn("Ingresar", "Clinical", { go: "B02 · Hoy" }); form.appendChild(b); fillW(b);
  P(form, "¿Aún no tienes cuenta? Solicita acceso: te pediremos tu número COP y especialidad para verificarlos.", "Body/S");
}
fitSection(sec);
return done();

} };

STEPS["s12"] = { label: "05 · Portal familiar y captura", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s13"] = { label: "06 · Revisión de fotos y resultado", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s14"] = { label: "07 · Odontograma y 3D", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s15"] = { label: "08 · Directorio y teleconsulta", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 15 · Product page: C01–C07 Directorio y teleconsulta.
await usePage(ID.page.product);
const sec = section("10 · Directory & Teleconsultation", 0, 10400);
sticker(sec, "10 · Directory & Teleconsultation", "Directorio con verificación COP y flujo de teleconsulta que siempre muestra el estado real: enviada ≠ confirmada. Horarios en America/Lima.");
const X = i => 80 + i * 1540;
const input = (label, value, helper, state = "Filled") => I(ID.c.input, { Label: label, Value: value, Helper: helper }, { State: state });
const PROS = [
  { Name: "Dra. Lucía Rojas Paredes", Specialty: "Odontopediatra · Miraflores", Credential: "COP 31452 verificado · dato ficticio", Price: "S/ 60 · 30 min", "Next slot": "Próximo horario: jue 4 dic, 16:30", ini: "LR" },
  { Name: "Dr. Andrés Salazar Ríos", Specialty: "Cirujano dentista · San Borja", Credential: "COP 28817 verificado · dato ficticio", Price: "S/ 45 · 30 min", "Next slot": "Próximo horario: vie 5 dic, 10:00", ini: "AS" },
  { Name: "Dra. Valeria Chávez Mori", Specialty: "Odontopediatra · Surco", Credential: "COP 35120 verificado · dato ficticio", Price: "S/ 70 · 40 min", "Next slot": "Sin horarios esta semana", ini: "VC" },
  { Name: "Dr. Martín Huamán Torres", Specialty: "Cirujano dentista · Los Olivos", Credential: "Verificación en proceso", Price: "S/ 40 · 30 min", "Next slot": "Próximo horario: lun 8 dic, 18:00", ini: "MH" }
];
// C01 · Directorio
{
  const { main } = await familyShell(sec, "C01 · Directorio", X(0), 200, "Teleconsultas", "Encuentra un odontólogo", "Profesionales verificados para orientación y seguimiento");
  const fb = F("HORIZONTAL", { gap: 12, align: "CENTER", wrap: true }); main.appendChild(fb); fillW(fb);
  const s = await I(ID.c.search, {}); s.resize(420, 48); fb.appendChild(s);
  for (const [l, on] of [["Odontopediatría", true], ["Teleconsulta", true], ["Cualquier distrito", false], ["Esta semana", false], ["Español", false], ["Hasta S/ 70", false]]) { const c = await chip(l, on); fb.appendChild(c); }
  fb.appendChild(await iconBtn("filter", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Más filtros" }));
  main.appendChild(T("4 profesionales · ordenados por disponibilidad", "Body/S", "text/secondary"));
  const g = F("HORIZONTAL", { gap: 20, wrap: true }); main.appendChild(g); fillW(g);
  for (let i = 0; i < PROS.length; i++) { const p = { ...PROS[i] }; delete p.ini; const c = await IN("Professional Card", p); g.appendChild(c); c.resize(536, c.height);
    const av = c.findOne(n => n.name === "Avatar"); const it = av?.findOne(n => n.type === "TEXT"); if (it) { await figma.loadFontAsync(it.fontName); it.characters = PROS[i].ini; }
    if (i === 0) nested(c, "Acción", { Label: "Ver perfil" }, "go:C02 · Perfil profesional");
    if (i === 3) { const v = c.findOne(n => n.type === "TEXT" && n.characters.startsWith("Verificación")); if (v) v.fills = fill("status/warning"); } }
}
// C02 · Perfil profesional + horarios
{
  const { main } = await familyShell(sec, "C02 · Perfil profesional", X(1), 200, "Teleconsultas", "Dra. Lucía Rojas Paredes", "Odontopediatra · Miraflores · teleconsulta y presencial", { crumb: "Teleconsultas › Directorio › Perfil" });
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const l = F("VERTICAL", { gap: 20 }); b.appendChild(l); l.layoutGrow = 1;
  const pc = card({ dir: "HORIZONTAL", gap: 20, align: "CENTER" }); l.appendChild(pc); fillW(pc);
  pc.appendChild(avatar("LR", 88, "bg/info-soft")); const pcc = F("VERTICAL", { gap: 8 }); pc.appendChild(pcc); pcc.layoutGrow = 1;
  const ver = F("HORIZONTAL", { gap: 6, align: "CENTER", p: [4, 10], r: 999, bg: "bg/brand-faint" }); add(ver, await icon("shield", 14, "text/brand"), T("COP 31452 · RNE odontopediatría · verificados (dato ficticio)", "Label/S", "text/brand")); pcc.appendChild(ver);
  P(pcc, "Atiendo a niños desde el primer diente. En teleconsulta reviso fotografías, oriento a la familia y defino si hace falta una visita presencial.", "Body/M");
  const ch = F("HORIZONTAL", { gap: 8 }); pcc.appendChild(ch); add(ch, await chip("Teleconsulta"), await chip("Presencial · Miraflores"), await chip("Español · Quechua"));
  const sch = card({ gap: 16 }); l.appendChild(sch); fillW(sch);
  const sh = F("HORIZONTAL", { align: "CENTER" }); sch.appendChild(sh); fillW(sh); const st = T("Elige cuándo puedes atenderte", "Heading/H3"); sh.appendChild(st); st.layoutGrow = 1; sh.appendChild(T("Hora de Lima (UTC−5)", "Caption", "text/secondary"));
  const days = F("HORIZONTAL", { gap: 12 }); sch.appendChild(days); fillW(days);
  const D = [["Jue", "4 dic", ["09:30", "16:30", "17:00"]], ["Vie", "5 dic", ["10:00", "11:30"]], ["Sáb", "6 dic", []], ["Lun", "8 dic", ["16:00", "16:30", "18:00"]], ["Mar", "9 dic", ["09:00"]]];
  for (const [d, n, slots] of D) { const c = F("VERTICAL", { gap: 8 }); days.appendChild(c); c.layoutGrow = 1; add(c, T(d, "Label/M"), T(n, "Caption", "text/secondary"));
    if (!slots.length) c.appendChild(T("Sin horarios", "Caption", "text/secondary"));
    for (const s of slots) { const on = d === "Jue" && s === "16:30"; const busy = d === "Jue" && s === "17:00";
      const sl = F("HORIZONTAL", { justify: "CENTER", p: [10, 0], r: 10, bg: on ? "action/primary" : busy ? "bg/subtle" : "bg/surface", stroke: on ? undefined : "border/default", name: on ? "Horario seleccionado" : busy ? "Horario ocupado" : "Horario" });
      sl.appendChild(T(busy ? "Ocupado" : s, "Label/M", on ? "text/inverse" : busy ? "text/secondary" : "text/primary")); c.appendChild(sl); fillW(sl); } }
  const side = card({ gap: 14, w: 380 }); b.appendChild(side);
  add(side, T("Teleconsulta", "Heading/H4"));
  for (const [k, v] of [["Duración", "30 minutos"], ["Tarifa", "S/ 60 (pago en la plataforma, demo)"], ["Seleccionado", "Jue 4 dic · 16:30"], ["Confirmación", "La doctora responde en 24 h"]]) { const r = F("HORIZONTAL", { justify: "SPACE_BETWEEN" }); side.appendChild(r); fillW(r); add(r, T(k, "Body/S", "text/secondary"), T(v, "Label/M")); }
  const a = await btn("Continuar con este horario", "Primary", { go: "C03 · Solicitar teleconsulta" }); side.appendChild(a); fillW(a);
  P(side, "Aún no es una cita: la doctora debe confirmarla.", "Caption");
}
// C03 · Solicitar teleconsulta
{
  const { main } = await familyShell(sec, "C03 · Solicitar teleconsulta", X(2), 200, "Teleconsultas", "Solicitar teleconsulta", "Con la Dra. Lucía Rojas · jue 4 dic, 16:30 (hora de Lima)", { crumb: "Teleconsultas › Solicitud" });
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const form = card({ gap: 20, p: 32 }); b.appendChild(form); form.layoutGrow = 1;
  add(form, T("¿Para quién es?", "Heading/H4")); const k = F("HORIZONTAL", { gap: 10 }); form.appendChild(k); add(k, await I(ID.c.childChip, {}, { State: "Selected" }), await I(ID.c.childChip, { Name: "Mateo", Detail: "9 años", Initials: "MQ" }, { State: "Default" }));
  add(form, T("Modalidad", "Heading/H4")); const m = F("HORIZONTAL", { gap: 10 }); form.appendChild(m); add(m, await chip("Teleconsulta (video)", true), await chip("Presencial en Miraflores"));
  const mo = await input("Motivo de la consulta", "Revisar la observación en la pieza 54 y la sensibilidad al frío.", "Cuéntale a la doctora qué notaste y desde cuándo."); form.appendChild(mo); fillW(mo);
  add(form, T("Evaluaciones para compartir", "Heading/H4"));
  const e1 = await I(ID.c.checkbox, { Label: "Evaluación del 18 nov 2026 · 3 fotos · revisión pendiente" }, { State: "Checked" }); form.appendChild(e1); fillW(e1);
  const e2 = await I(ID.c.checkbox, { Label: "Evaluación del 12 ago 2026 · 3 fotos · revisada" }, { State: "Unchecked" }); form.appendChild(e2); fillW(e2);
  const au = await I(ID.c.checkbox, { Label: "Autorizo a la Dra. Rojas a ver la información seleccionada durante 30 días. Puedo revocarlo en Privacidad." }, { State: "Checked" }); form.appendChild(au); fillW(au);
  const r = F("HORIZONTAL", { gap: 12 }); form.appendChild(r); add(r, await btn("Atrás", "Secondary", { back: true, icon: false }), await btn("Enviar solicitud", "Primary", { overlay: "OV · Compartir evaluación" }));
  const sum = card({ gap: 12, w: 380, bg: "bg/subtle" }); b.appendChild(sum); add(sum, T("Resumen", "Heading/H4"));
  const pc = await IN("Professional Card"); sum.appendChild(pc); fillW(pc); const pa = pc.findOne(n => n.name === "Acción"); if (pa) pa.visible = false;
  P(sum, "Si la doctora no puede en ese horario, te propondrá otro. No se realiza ningún cobro hasta la confirmación (demo).", "Caption");
}
// C04 · Solicitud enviada (pendiente)
{
  const { main } = await familyShell(sec, "C04 · Solicitud enviada", X(3), 200, "Teleconsultas", "Solicitud enviada", null, { crumb: "Teleconsultas › Solicitud" });
  const w = F("HORIZONTAL", { justify: "CENTER" }); main.appendChild(w); fillW(w);
  const c = card({ gap: 18, p: 40, w: 640 }); w.appendChild(c);
  add(c, await badge("Solicitud enviada"), T("Esperando confirmación de la Dra. Rojas", "Heading/H2"));
  P(c, "Te avisaremos por correo y en tu panel cuando la doctora confirme o proponga otro horario. Suele responder en menos de 24 horas.", "Body/M");
  const ap = await IN("Appointment Card", { Title: "Teleconsulta · Sofía", When: "Jue 4 dic · 16:30 (hora de Lima) · 30 min" }); c.appendChild(ap); fillW(ap); nested(ap, "Estado", { Status: "Solicitud enviada" }); const aa = ap.findOne(n => n.name === "Acción"); if (aa) aa.visible = false;
  const steps = F("VERTICAL", { gap: 10, p: 16, r: 12, bg: "bg/subtle" }); c.appendChild(steps); fillW(steps);
  for (const [ic, t, tok] of [["check", "Solicitud enviada · hoy 10:42", "status/success"], ["clock", "Confirmación de la doctora", "status/pending"], ["video", "Teleconsulta", "text/secondary"], ["file", "Informe y recomendaciones", "text/secondary"]]) { const r = F("HORIZONTAL", { gap: 10, align: "CENTER" }); add(r, await icon(ic, 18, tok), T(t, "Body/S", tok === "text/secondary" ? "text/secondary" : "text/primary")); steps.appendChild(r); }
  const r = F("HORIZONTAL", { gap: 12 }); c.appendChild(r); add(r, await btn("Ir a mis teleconsultas", "Primary", { go: "C05 · Mis teleconsultas" }), await btn("Cancelar solicitud", "Destructive", { icon: false }));
}
// C05 · Mis teleconsultas
{
  const { main } = await familyShell(sec, "C05 · Mis teleconsultas", X(4), 200, "Teleconsultas", "Mis teleconsultas", "Solicitudes, citas confirmadas e informes");
  const tabs = F("HORIZONTAL", { gap: 24 }); main.appendChild(tabs); add(tabs, await I(ID.c.tab, { Label: "Próximas (2)" }, { State: "Active" }), await I(ID.c.tab, { Label: "Anteriores" }, { State: "Default" }));
  const hl = card({ gap: 14, bg: "bg/brand-faint", stroke: "border/brand" }); main.appendChild(hl); fillW(hl);
  const hr = F("HORIZONTAL", { gap: 16, align: "CENTER" }); hl.appendChild(hr); fillW(hr);
  const hc = F("VERTICAL", { gap: 6 }); hr.appendChild(hc); hc.layoutGrow = 1; add(hc, await badge("Cita confirmada"), T("Tu teleconsulta empieza en 10 minutos", "Heading/H3"), T("Jue 4 dic · 16:30 (hora de Lima) · Dra. Lucía Rojas · Sofía", "Body/S", "text/secondary"));
  hr.appendChild(await btn("Entrar a la sala", "Primary", { go: "C06 · Sala de teleconsulta" }));
  P(hl, "Prueba tu cámara y micrófono antes de entrar. La sala se abre 10 minutos antes.", "Caption");
  const a2 = await IN("Appointment Card", { Day: "15", Month: "DIC", Title: "Control de seguimiento · Mateo", Professional: "Dr. Andrés Salazar · Cirujano dentista", When: "Lun 15 dic · 18:00 (hora de Lima) · 30 min" }); main.appendChild(a2); fillW(a2); nested(a2, "Estado", { Status: "Solicitud enviada" }); nested(a2, "Acción", { Label: "Reprogramar" });
  const rej = await IN("Appointment Card", { Day: "28", Month: "NOV", Title: "Orientación · Mateo", Professional: "Dra. Valeria Chávez · Odontopediatra", When: "La doctora no tenía disponibilidad. Elige otro horario." }); main.appendChild(rej); fillW(rej); nested(rej, "Estado", { Status: "Rechazada" }); nested(rej, "Acción", { Label: "Buscar otro horario" }, "go:C01 · Directorio");
}
// C06 · Sala de teleconsulta
{
  const f = screen(sec, "C06 · Sala de teleconsulta", 1440, 1024, X(5), 200, { dir: "HORIZONTAL", bg: "bg/clinical-nav" });
  const stage = F("VERTICAL", { gap: 16, p: 24 }); f.appendChild(stage); fillW(stage); fillH(stage);
  const top = F("HORIZONTAL", { align: "CENTER", gap: 12 }); stage.appendChild(top); fillW(top);
  const tt = T("Teleconsulta · Sofía con Dra. Lucía Rojas", "Label/L", "text/inverse"); top.appendChild(tt); tt.layoutGrow = 1;
  const rec = F("HORIZONTAL", { gap: 6, p: [6, 10], r: 999, align: "CENTER" }); rec.fills = hexFill("#FFFFFF", 0.1); add(rec, await icon("clock", 14, "text/inverse"), T("12:40 · no se graba", "Label/S", "text/inverse")); top.appendChild(rec);
  const vid = figma.createFrame(); vid.name = "Video profesional (placeholder)"; vid.resize(900, 640); vid.cornerRadius = 20; vid.fills = hexFill("#1D4C86"); stage.appendChild(vid); vid.layoutSizingHorizontal = "FILL"; vid.layoutSizingVertical = "FILL";
  const av = avatar("LR", 120, "bg/info-soft"); vid.appendChild(av); av.x = 380; av.y = 240;
  const self = figma.createFrame(); self.name = "Tu cámara"; self.resize(220, 150); self.cornerRadius = 14; self.fills = hexFill("#334E68"); vid.appendChild(self); self.x = 650; self.y = 460; const sa = avatar("CQ", 56, "bg/brand-soft"); self.appendChild(sa); sa.x = 82; sa.y = 47;
  const ctl = F("HORIZONTAL", { gap: 12, justify: "CENTER" }); stage.appendChild(ctl); fillW(ctl);
  for (const [ic, l] of [["mic", "Silenciar"], ["video", "Apagar cámara"], ["image", "Compartir evaluación"], ["message", "Chat"]]) { const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 56, h: 56, r: 999, name: l }); b.fills = hexFill("#FFFFFF", 0.12); b.appendChild(await icon(ic, 22, "text/inverse")); ctl.appendChild(b); }
  const end = F("HORIZONTAL", { gap: 8, p: [0, 22], h: 56, r: 999, align: "CENTER", name: "go:C07 · Informe y seguimiento" }); end.fills = hexFill("#A52E37"); add(end, await icon("phone-off", 22, "text/inverse"), T("Finalizar", "Label/L", "text/inverse")); ctl.appendChild(end);
  const side = F("VERTICAL", { gap: 14, p: 24, bg: "bg/surface", w: 400 }); f.appendChild(side); fillH(side);
  add(side, T("Evaluación compartida", "Heading/H4")); const ph = demoPhoto(352, 240); side.appendChild(ph); region(ph, 190, 90, 50, 56, "54");
  add(side, await badge("Observación preliminar")); P(side, "Pieza 54 · posible mancha o cavidad visible", "Label/M", "text/primary");
  const cx = await I(ID.c.alert, { Title: "Problemas de conexión", Body: "Si la llamada se corta, vuelve a entrar desde tu panel. La doctora te esperará 10 minutos." }, { Type: "Info" }); side.appendChild(cx); fillW(cx);
}
// C07 · Informe y seguimiento
{
  const { main } = await familyShell(sec, "C07 · Informe y seguimiento", X(6), 200, "Teleconsultas", "Informe de la teleconsulta", "Jue 4 dic · Dra. Lucía Rojas · Sofía", { crumb: "Teleconsultas › Anteriores › 4 dic" });
  const b = F("HORIZONTAL", { gap: 24, align: "MIN" }); main.appendChild(b); fillW(b);
  const r = card({ gap: 16, p: 32 }); b.appendChild(r); r.layoutGrow = 1;
  add(r, await badge("Revisión confirmada"), T("Resumen de la doctora", "Heading/H3"));
  P(r, "Revisé las fotos y conversamos sobre la sensibilidad. La zona de la pieza 54 parece una lesión inicial del esmalte. Recomiendo una visita presencial para confirmarlo y aplicar barniz de flúor.", "Body/M", "text/primary");
  const pres = await I(ID.c.alert, { Title: "Se recomienda atención presencial", Body: "Agenda una visita en las próximas 3 semanas. No es una urgencia." }, { Type: "Warning" }); r.appendChild(pres); fillW(pres);
  add(r, T("Recomendaciones para casa", "Heading/H4"));
  for (const s of ["Cepillado con pasta de 1000 ppm de flúor, cantidad de un grano de arveja, dos veces al día.", "Evitar bebidas azucaradas entre comidas.", "Actividad en DentaIA Learn: ‘Cepillado de muelas’, 5 días."]) P(r, "•  " + s, "Body/S", "text/primary");
  const side = F("VERTICAL", { gap: 16, w: 400 }); b.appendChild(side);
  const fu = card({ gap: 12 }); side.appendChild(fu); fillW(fu); add(fu, T("Seguimiento", "Heading/H4"));
  const ap = await IN("Appointment Card", { Day: "22", Month: "DIC", Title: "Visita presencial", Professional: "Dra. Lucía Rojas · Miraflores", When: "Por confirmar · propón un horario" }); fu.appendChild(ap); fillW(ap); nested(ap, "Estado", { Status: "Evaluación recomendada" }); nested(ap, "Acción", { Label: "Elegir horario" });
  const lr = F("HORIZONTAL", { gap: 12, p: 14, r: 12, bg: "bg/learn-accent", align: "CENTER", name: "go:D01 · Espacio infantil" }); side.appendChild(lr); fillW(lr); add(lr, await icon("book", 20, "learn/coral")); const lc = F("VERTICAL"); lr.appendChild(lc); lc.layoutGrow = 1; add(lc, T("Actividad recomendada", "Kids/Label"), T("Cepillado de muelas · 5 días", "Caption", "text/secondary"));
  side.appendChild(await btn("Descargar informe (PDF demo)", "Secondary", { icon: false }));
}
fitSection(sec);
return done();

} };

STEPS["s16"] = { label: "09 · Portal odontológico y revisión clínica", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s17"] = { label: "10 · DentaIA Learn y organización", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 17 · Product page: D01–D03 DentaIA Learn + O01 Organización.
await usePage(ID.page.product);
const sec = section("09 · DentaIA Learn", 0, 13200);
sticker(sec, "09 · DentaIA Learn", "Identidad lúdica propia (Nunito, amarillo y coral) sin romper la marca. Pensado para 5–10 años: textos cortos, objetivos táctiles grandes, Denti como guía. Recompensa la práctica, no la ausencia de enfermedad.");
const X = i => 80 + i * 1540;
async function kidsTop(f, title) {
  const bar = F("HORIZONTAL", { align: "CENTER", gap: 16, p: [24, 48], name: "Barra infantil" }); f.appendChild(bar); fillW(bar);
  const ex = F("HORIZONTAL", { gap: 8, align: "CENTER", p: [12, 16], r: 999, bg: "bg/surface", stroke: "border/default", name: "go:A04 · Mi panel" }); add(ex, await icon("lock", 18, "text/secondary"), T("Mantén presionado para volver con un adulto", "Label/S", "text/secondary")); bar.appendChild(ex);
  const t = T(title, "Kids/Subtitle"); bar.appendChild(t); t.layoutGrow = 1; t.textAlignHorizontal = "CENTER";
  const me = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [8, 16, 8, 8], r: 999, bg: "bg/surface" }); add(me, avatar("S", 40, "learn/coral-bg"), T("Sofía", "Kids/Label")); bar.appendChild(me);
  return bar;
}
// D01 · Espacio infantil
{
  const f = screen(sec, "D01 · Espacio infantil", 1440, 1024, X(0), 200, { bg: "bg/learn" });
  await kidsTop(f, "DentaIA Learn");
  const body = F("HORIZONTAL", { gap: 40, p: [16, 48, 48, 48], align: "MIN" }); f.appendChild(body); fillW(body); fillH(body);
  const hero = F("VERTICAL", { gap: 20, p: 40, r: 32, bg: "bg/surface", w: 520 }); body.appendChild(hero); fillH(hero);
  const dn = (await comp(ID.denti, { Mood: "Celebra" })).createInstance(); dn.rescale(1.6); hero.appendChild(dn);
  P(hero, "¡Hola, Sofía! Soy Denti.", "Kids/Title", "text/primary"); P(hero, "Hoy tenemos una misión: cepillar las muelas de atrás, donde se esconden los restos de comida.", "Kids/Body", "text/secondary");
  const go = F("HORIZONTAL", { gap: 10, p: [18, 28], r: 999, bg: "action/learn", align: "CENTER", name: "go:D02 · Temporizador de cepillado" }); add(go, await icon("play", 24, "text/primary"), T("¡Empezar misión!", "Kids/Subtitle")); hero.appendChild(go);
  const right = F("VERTICAL", { gap: 24 }); body.appendChild(right); right.layoutGrow = 1;
  right.appendChild(T("Tus actividades", "Kids/Subtitle"));
  const g = F("HORIZONTAL", { gap: 20, wrap: true }); right.appendChild(g); fillW(g);
  const A = [{ Title: "Cepillado de 2 minutos", Detail: "Con Denti y una canción", Progress: "3 de 5 días esta semana" }, { Title: "Cepillado de muelas", Detail: "Recomendada por la Dra. Rojas", Progress: "Nueva" }, { Title: "¿Por qué se caen los dientes?", Detail: "Recambio dental en 5 pasos", Progress: "2 de 5 pasos" }, { Title: "Conoce tus dientes", Detail: "Toca cada diente para saber su nombre", Progress: "Explora" }];
  for (let i = 0; i < A.length; i++) { const c = await IN("Activity Card", A[i]); g.appendChild(c); if (i === 0) c.name = "go:D02 · Temporizador de cepillado"; }
  const bd = F("HORIZONTAL", { gap: 16, p: 20, r: 24, bg: "bg/surface", align: "CENTER" }); right.appendChild(bd); fillW(bd);
  bd.appendChild(T("Tus insignias", "Kids/Label"));
  for (const [n, on] of [["Primera semana", true], ["Muelas brillantes", true], ["Explorador", false], ["Hilo dental", false]]) { const it = F("VERTICAL", { gap: 4, align: "CENTER", w: 96 }); const m = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 56, h: 56, r: 999, bg: on ? "bg/learn-accent" : "bg/subtle" }); m.appendChild(await icon("award", 26, on ? "learn/coral" : "text/secondary")); add(it, m, T(n, "Caption", on ? "text/primary" : "text/secondary")); bd.appendChild(it); }
}
// D02 · Temporizador de cepillado
{
  const f = screen(sec, "D02 · Temporizador de cepillado", 1440, 1024, X(1), 200, { bg: "bg/learn" });
  await kidsTop(f, "Misión: muelas brillantes");
  const body = F("HORIZONTAL", { gap: 48, p: [16, 96, 48, 96], align: "CENTER", justify: "CENTER" }); f.appendChild(body); fillW(body); fillH(body);
  const ring = figma.createFrame(); ring.name = "Temporizador"; ring.resize(520, 520); ring.fills = []; body.appendChild(ring);
  const bg = figma.createEllipse(); bg.resize(520, 520); bg.fills = []; bg.strokes = fill("bg/learn-accent"); bg.strokeWeight = 36; ring.appendChild(bg);
  const pr = figma.createEllipse(); pr.resize(520, 520); pr.fills = []; pr.strokes = fill("learn/coral"); pr.strokeWeight = 36; pr.strokeCap = "ROUND"; pr.arcData = { startingAngle: -Math.PI / 2, endingAngle: Math.PI * 0.6, innerRadius: 0.93 }; ring.appendChild(pr);
  const inner = F("VERTICAL", { gap: 8, align: "CENTER", w: 340 }); ring.appendChild(inner); inner.x = 90; inner.y = 150;
  const dn = (await comp(ID.denti, { Mood: "Tranquilo" })).createInstance(); inner.appendChild(dn);
  inner.appendChild(T("1:05", "Kids/Title")); inner.appendChild(T("quedan", "Kids/Body", "text/secondary"));
  const side = F("VERTICAL", { gap: 20, w: 460 }); body.appendChild(side);
  const now = F("VERTICAL", { gap: 10, p: 28, r: 28, bg: "bg/surface" }); side.appendChild(now); fillW(now);
  add(now, T("AHORA", "Overline", "learn/coral")); P(now, "Muelas de abajo, lado izquierdo", "Kids/Subtitle", "text/primary"); P(now, "Cepilla suave, en círculos pequeños, como si pintaras.", "Kids/Body");
  const zones = F("HORIZONTAL", { gap: 10 }); side.appendChild(zones);
  for (const [z, st] of [["Arriba izq.", "done"], ["Arriba der.", "done"], ["Abajo izq.", "now"], ["Abajo der.", "next"]]) { const c = F("VERTICAL", { gap: 4, align: "CENTER", p: [12, 10], r: 16, bg: st === "now" ? "learn/coral-bg" : "bg/surface", w: 104 }); c.appendChild(await icon(st === "done" ? "check" : "tooth", 22, st === "done" ? "status/success" : st === "now" ? "learn/coral" : "text/secondary")); c.appendChild(T(z, "Caption", "text/primary")); zones.appendChild(c); }
  const ctl = F("HORIZONTAL", { gap: 12 }); side.appendChild(ctl);
  const pause = F("HORIZONTAL", { gap: 8, p: [16, 24], r: 999, bg: "bg/surface", stroke: "border/default", align: "CENTER" }); add(pause, T("Pausar", "Kids/Label")); ctl.appendChild(pause);
  const fin = F("HORIZONTAL", { gap: 8, p: [16, 24], r: 999, bg: "action/learn", align: "CENTER", name: "go:D03 · Actividad completada" }); add(fin, T("¡Terminé!", "Kids/Label")); ctl.appendChild(fin);
  P(side, "Sin sonido: las indicaciones también se muestran en texto. Animaciones reducidas si el dispositivo lo pide.", "Caption");
}
// D03 · Actividad completada / progreso
{
  const f = screen(sec, "D03 · Actividad completada", 1440, 1024, X(2), 200, { bg: "bg/learn" });
  await kidsTop(f, "¡Misión cumplida!");
  const body = F("HORIZONTAL", { gap: 40, p: [16, 96, 48, 96], align: "CENTER", justify: "CENTER" }); f.appendChild(body); fillW(body); fillH(body);
  const c = F("VERTICAL", { gap: 18, p: 48, r: 32, bg: "bg/surface", align: "CENTER", w: 560 }); body.appendChild(c);
  const dn = (await comp(ID.denti, { Mood: "Celebra" })).createInstance(); dn.rescale(1.4); c.appendChild(dn);
  const t = T("¡Lo lograste, Sofía!", "Kids/Title"); c.appendChild(t);
  const p = Tw("Cepillaste 2 minutos completos. Tus muelas de atrás te lo agradecen.", "Kids/Body", "text/secondary", 440); p.textAlignHorizontal = "CENTER"; c.appendChild(p);
  const m = F("HORIZONTAL", { gap: 12, p: [14, 20], r: 20, bg: "bg/learn-accent", align: "CENTER" }); add(m, await icon("award", 28, "learn/coral"), T("Insignia: Muelas brillantes", "Kids/Label")); c.appendChild(m);
  const pr = F("VERTICAL", { gap: 16, w: 460 }); body.appendChild(pr);
  const wk = F("VERTICAL", { gap: 14, p: 28, r: 28, bg: "bg/surface" }); pr.appendChild(wk); fillW(wk);
  wk.appendChild(T("Tu semana", "Kids/Subtitle"));
  const days = F("HORIZONTAL", { gap: 8 }); wk.appendChild(days);
  for (const [d, on] of [["L", true], ["M", true], ["M", false], ["J", true], ["V", true], ["S", false], ["D", false]]) { const x = F("VERTICAL", { gap: 4, align: "CENTER", w: 48 }); const dot = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 999, bg: on ? "learn/coral" : "bg/subtle" }); if (on) dot.appendChild(await icon("check", 20, "text/inverse")); add(x, dot, T(d, "Kids/Label", "text/secondary")); days.appendChild(x); }
  P(wk, "4 de 5 días. ¡Mañana completas la misión de la semana!", "Kids/Body");
  const back = F("HORIZONTAL", { gap: 10, p: [18, 28], r: 999, bg: "action/learn", align: "CENTER", name: "go:D01 · Espacio infantil" }); add(back, T("Volver a mis actividades", "Kids/Subtitle")); pr.appendChild(back);
  P(pr, "El tutor ve este progreso en ‘Mi panel’. No se comparte con terceros sin permiso.", "Caption");
}
fitSection(sec);

// O01 · Organización (clínica) — P1
const sec13 = section("13 · Admin & Organization", 0, 14600);
sticker(sec13, "13 · Admin & Organization", "Variante para clínicas: profesionales, consultorios y roles. Ser parte de una organización NO da acceso automático a todos sus pacientes: cada familia autoriza a profesionales concretos.");
{
  const { main } = await clinicalShell(sec13, "O01 · Organización — Equipo y permisos", 80, 200, "Mi plan", "Clínica Sonrisitas · demo", "Profesionales, consultorios y permisos por rol", { crumb: "Organización › Equipo" });
  const tabs = F("HORIZONTAL", { gap: 24 }); main.appendChild(tabs); for (const [t, on] of [["Profesionales", true], ["Consultorios", false], ["Agenda compartida", false], ["Roles y permisos", false]]) tabs.appendChild(await I(ID.c.tab, { Label: t }, { State: on ? "Active" : "Default" }));
  const al = await I(ID.c.alert, { Title: "El acceso a pacientes es individual", Body: "Cada profesional ve solo a los pacientes cuyas familias lo autorizaron. La administración de la clínica no ve historiales clínicos." }, { Type: "Info" }); main.appendChild(al); fillW(al);
  const t = card({ gap: 0, p: 0 }); main.appendChild(t); fillW(t); t.clipsContent = true;
  const W = [300, 220, 200, 200, 160];
  const hd = F("HORIZONTAL", { gap: 16, p: [12, 16], bg: "bg/subtle" }); t.appendChild(hd); fillW(hd); ["Profesional", "Rol", "Consultorio", "Pacientes autorizados", "COP"].forEach((h, i) => { const x = T(h, "Label/S", "text/secondary"); hd.appendChild(x); x.resize(W[i], x.height); });
  for (const r of [["Dra. Lucía Rojas", "Odontopediatra · admin clínico", "Miraflores", "18", "Verificado"], ["Dr. Andrés Salazar", "Cirujano dentista", "San Borja", "11", "Verificado"], ["Dr. Martín Huamán", "Cirujano dentista", "Miraflores", "0", "En proceso"], ["Rosa Tello", "Recepción (sin acceso clínico)", "Ambos", "—", "No aplica"]]) {
    const row = F("HORIZONTAL", { gap: 16, p: [14, 16], bg: "bg/surface", align: "CENTER" }); t.appendChild(row); fillW(row); row.strokes = fill("border/default"); row.strokeWeight = 0; row.strokeTopWeight = 1;
    r.forEach((v, i) => { const x = T(v, i === 0 ? "Label/M" : "Body/S", i === 4 && v === "En proceso" ? "status/warning" : i === 0 ? "text/primary" : "text/secondary"); row.appendChild(x); x.resize(W[i], x.height); });
  }
  const acts = F("HORIZONTAL", { gap: 12 }); main.appendChild(acts); add(acts, await btn("Invitar profesional", "Clinical"), await btn("Agregar consultorio", "Secondary", { icon: false }));
}
fitSection(sec13);
return done();

} };

STEPS["s18"] = { label: "11 · Mobile y tablet", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s19"] = { label: "12 · Estados alternativos", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 19 · Product page: 15 · States & Edge Cases (grid of state frames).
await usePage(ID.page.product);
const sec = section("15 · States & Edge Cases", 0, 17200);
sticker(sec, "15 · States & Edge Cases", "Estados alternativos de captura, resultados, teleconsulta y acceso. Mensajes sin alarmismo, con una salida clara en cada caso.");
let col = 0, rowY = 200; const W = 440, GAP = 40, COLS = 5;
async function state(name, group, build) {
  const x = 80 + col * (W + GAP); const f = screen(sec, name, W, null, x, rowY, { bg: "bg/surface", p: 24, gap: 14 });
  f.cornerRadius = 16; f.strokes = fill("border/default"); f.strokeWeight = 1;
  f.appendChild(T(group.toUpperCase(), "Overline", "text/secondary"));
  await build(f);
  col++; if (col === COLS) { col = 0; rowY += 560; }
  return f;
}
const icoBox = async (ic, tok, bg) => { const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 52, h: 52, r: 16, bg }); b.appendChild(await icon(ic, 26, tok)); return b; };
// Scan
await state("E01 · Cámara denegada", "DentaIA Scan", async f => { add(f, await icoBox("camera", "status/danger", "status/danger-bg")); P(f, "No pudimos acceder a la cámara", "Heading/H3", "text/primary"); P(f, "Permite el acceso en la configuración del navegador (icono de candado junto a la dirección) y vuelve a intentarlo.", "Body/S"); const a = await btn("Reintentar", "Primary", { icon: false }); f.appendChild(a); fillW(a); const b = await btn("Subir desde galería", "Secondary", { icon: false }); f.appendChild(b); fillW(b); });
await state("E02 · Dispositivo no compatible", "DentaIA Scan", async f => { add(f, await icoBox("alert", "status/warning", "status/warning-bg")); P(f, "Este navegador no permite la captura guiada", "Heading/H3", "text/primary"); P(f, "Abre DentaIA Kids en Chrome, Safari o Edge actualizados, o sube fotos tomadas con la cámara del teléfono.", "Body/S"); const b = await btn("Subir fotos", "Primary", { icon: false }); f.appendChild(b); fillW(b); });
await state("E03 · Conexión interrumpida", "DentaIA Scan", async f => { add(f, await icoBox("refresh", "status/info", "status/info-bg")); P(f, "Se perdió la conexión al enviar", "Heading/H3", "text/primary"); P(f, "Tus 3 fotos siguen guardadas en este dispositivo. Las enviaremos cuando vuelvas a estar en línea.", "Body/S"); const b = await btn("Reintentar ahora", "Primary", { icon: false }); f.appendChild(b); fillW(b); });
await state("E04 · Imagen no evaluable", "Resultados", async f => { const p = demoPhoto(392, 180, { blur: true }); f.appendChild(p); add(f, await badge("No evaluable")); P(f, "No se pudo evaluar esta zona", "Heading/H4", "text/primary"); P(f, "La foto está desenfocada. Puedes intentarlo nuevamente; las otras vistas sí se analizaron.", "Body/S"); f.appendChild(await btn("Repetir esta foto", "Secondary", { icon: false })); });
await state("E05 · Analizando", "Resultados", async f => { add(f, await badge("Analizando")); P(f, "Revisando las fotografías…", "Heading/H4", "text/primary"); const bar = F("HORIZONTAL", { h: 8, r: 999, bg: "bg/subtle" }); f.appendChild(bar); fillW(bar); bar.appendChild(F("HORIZONTAL", { w: 220, h: 8, r: 999, bg: "action/primary" })); P(f, "Puedes cerrar esta pantalla; te avisaremos.", "Body/S"); });
// Result states
const RES = [["E06 · Sin observaciones relevantes", "Sin observaciones", "No encontramos zonas para revisar", "Sigue con el cepillado diario y los controles habituales. Un resultado sin observaciones no reemplaza la visita al odontólogo."], ["E07 · Observación preliminar", "Observación preliminar", "Encontramos 1 zona que conviene revisar", "Pieza 54: posible mancha o cavidad visible. Te sugerimos compartirla con un odontólogo."], ["E08 · Revisión pendiente", "Revisión pendiente", "La Dra. Rojas aún no revisa esta evaluación", "Suele responder en 2 días hábiles. Te avisaremos."], ["E09 · Revisión confirmada", "Revisión confirmada", "La Dra. Rojas revisó la evaluación", "Confirmó una lesión inicial en la pieza 54 y dejó recomendaciones."], ["E10 · Evaluación profesional recomendada", "Evaluación recomendada", "Se recomienda una visita presencial", "No es una urgencia. Agenda en las próximas 3 semanas."]];
for (const [n, s, t, d] of RES) await state(n, "Resultados", async f => { add(f, await badge(s)); P(f, t, "Heading/H4", "text/primary"); P(f, d, "Body/S"); });
// Teleconsult
await state("E11 · Horario ocupado", "Teleconsulta", async f => { const al = await I(ID.c.alert, { Title: "Este horario acaba de ocuparse", Body: "Elige otro horario disponible. No se envió ninguna solicitud." }, { Type: "Warning" }); f.appendChild(al); fillW(al); const r = F("HORIZONTAL", { gap: 8 }); f.appendChild(r); for (const h of ["16:00", "17:30", "18:00"]) { const s = F("HORIZONTAL", { p: [10, 16], r: 10, stroke: "border/default" }); s.appendChild(T(h, "Label/M")); r.appendChild(s); } });
await state("E12 · Profesional no disponible", "Teleconsulta", async f => { add(f, avatar("VC", 52, "bg/info-soft")); P(f, "La Dra. Valeria Chávez no tiene horarios esta semana", "Heading/H4", "text/primary"); P(f, "Puedes avisarte cuando abra nuevos horarios o ver profesionales similares.", "Body/S"); f.appendChild(await btn("Ver profesionales similares", "Secondary", { icon: false })); });
await state("E13 · Solicitud rechazada", "Teleconsulta", async f => { add(f, await badge("Rechazada")); P(f, "La doctora no pudo aceptar tu solicitud", "Heading/H4", "text/primary"); P(f, "Motivo: “No atiendo teleconsultas los sábados”. No se realizó ningún cobro.", "Body/S"); f.appendChild(await btn("Buscar otro horario", "Primary", { icon: false })); });
await state("E14 · Reprogramación propuesta", "Teleconsulta", async f => { add(f, await badge("Solicitud enviada")); P(f, "La Dra. Rojas propone otro horario", "Heading/H4", "text/primary"); P(f, "Vie 5 dic · 10:00 (hora de Lima) en lugar de jue 4 dic · 16:30.", "Body/S"); const r = F("HORIZONTAL", { gap: 8 }); f.appendChild(r); add(r, await btn("Aceptar", "Primary", { icon: false }), await btn("Elegir otro", "Secondary", { icon: false })); });
await state("E15 · Cancelar cita", "Teleconsulta", async f => { P(f, "¿Cancelar la teleconsulta del jue 4 dic?", "Heading/H4", "text/primary"); P(f, "Puedes cancelar sin costo hasta 12 horas antes. La doctora recibirá un aviso.", "Body/S"); const r = F("HORIZONTAL", { gap: 8 }); f.appendChild(r); add(r, await btn("Mantener cita", "Secondary", { icon: false }), await btn("Sí, cancelar", "Destructive", { icon: false })); });
await state("E16 · Problema de conexión en sala", "Teleconsulta", async f => { add(f, await icoBox("refresh", "status/warning", "status/warning-bg")); P(f, "Reconectando…", "Heading/H4", "text/primary"); P(f, "Tu conexión es inestable. Apagar la cámara puede ayudar. La doctora te esperará 10 minutos.", "Body/S"); f.appendChild(await btn("Continuar solo con audio", "Secondary", { icon: false })); });
await state("E17 · Requiere atención presencial", "Teleconsulta", async f => { const al = await I(ID.c.alert, { Title: "Se recomienda atención presencial", Body: "La doctora necesita examinar a Sofía en consultorio. Te ayudamos a agendar." }, { Type: "Warning" }); f.appendChild(al); fillW(al); f.appendChild(await btn("Elegir horario presencial", "Primary", { icon: false })); });
// Access
await state("E18 · Acceso restringido", "Acceso", async f => { add(f, await icoBox("lock", "text/secondary", "bg/subtle")); P(f, "No tienes permiso para ver este paciente", "Heading/H4", "text/primary"); P(f, "La familia no ha compartido esta información contigo o el permiso expiró.", "Body/S"); f.appendChild(await btn("Volver a mis pacientes", "Secondary", { icon: false })); });
await state("E19 · Sesión expirada", "Acceso", async f => { add(f, await icoBox("clock", "status/info", "status/info-bg")); P(f, "Tu sesión se cerró por seguridad", "Heading/H4", "text/primary"); P(f, "Ingresa nuevamente para continuar. No perdiste los cambios guardados.", "Body/S"); f.appendChild(await btn("Ingresar", "Primary", { icon: false })); });
await state("E20 · Sin evaluaciones", "Vacío", async f => { const e = await IN("Empty State"); f.appendChild(e); fillW(e); });
await state("E21 · Página no encontrada", "Errores", async f => { P(f, "404", "Display/L", "text/secondary"); P(f, "No encontramos esta página", "Heading/H4", "text/primary"); P(f, "Puede que el enlace haya cambiado.", "Body/S"); f.appendChild(await btn("Ir al inicio", "Primary", { icon: false })); });
// Overlay used by the prototype
{
  const old = sec.children.find(n => n.name === "OV · Compartir evaluación"); if (old) old.remove();
  const ov = await IN("Permission Dialog"); const fr = figma.createFrame(); fr.name = "OV · Compartir evaluación"; fr.fills = []; fr.resize(ov.width, ov.height); fr.appendChild(ov); sec.appendChild(fr); fr.x = 80; fr.y = rowY + 620; created.push(fr.id);
  nested(ov, "Confirmar", {}, "go:C04 · Solicitud enviada"); nested(ov, "Cancelar", {}, "back");
}
fitSection(sec);
return done();

} };

STEPS["s21"] = { label: "12b · Planes y suscripción", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s22"] = { label: "12c · Portales Free/Premium y Denti", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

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

} };

STEPS["s30"] = { label: "13 · Conectar prototipo", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 30 · Product page: wire the prototype from naming conventions and set flow starting points.
//   "go:<Frame>"      → On click · Navigate (dissolve 200 ms)
//   "overlay:<Frame>" → On click · Open overlay (centered, dimmed, closes on outside click)
//   "back"            → On click · Back
await usePage(ID.page.product);
const frames = {};
for (const s of figma.currentPage.children) {
  const kids = s.type === "SECTION" ? s.children : [s];
  for (const k of kids) if (k.type === "FRAME") frames[k.name] = k;
}
const transition = { type: "DISSOLVE", easing: { type: "EASE_OUT" }, duration: 0.2 };
const nodes = figma.currentPage.findAll(n => n.name.startsWith("go:") || n.name.startsWith("overlay:") || n.name === "back");
let linked = 0; const missing = new Set(), failed = [];
const outerInstance = n => { let top = null, p = n.parent; while (p && p.type !== "PAGE") { if (p.type === "INSTANCE") top = p; p = p.parent; } return top; };
for (const n of nodes) {
  let reactions;
  if (n.name === "back") reactions = [{ trigger: { type: "ON_CLICK" }, actions: [{ type: "BACK" }] }];
  else {
    const overlay = n.name.startsWith("overlay:"); const target = frames[n.name.slice(overlay ? 8 : 3)];
    if (!target) { missing.add(n.name); continue; }
    let top = n; while (top.parent && top.parent.type !== "SECTION" && top.parent.type !== "PAGE") top = top.parent;
    if (top === target) continue; // a screen cannot link to itself (e.g. the logo on the landing)
    if (overlay) try { const denti = target.name.startsWith("OV · Denti"); target.overlayPositionType = denti ? "BOTTOM_RIGHT" : "CENTER"; target.overlayBackground = denti ? { type: "NONE" } : { type: "SOLID_COLOR", color: { r: 0.063, g: 0.165, b: 0.263, a: 0.55 } }; target.overlayBackgroundInteraction = "CLOSE_ON_CLICK_OUTSIDE"; } catch (e) { failed.push("overlay " + target.name + " · " + String(e).slice(0, 120)); }
    reactions = [{ trigger: { type: "ON_CLICK" }, actions: [{ type: "NODE", destinationId: target.id, navigation: overlay ? "OVERLAY" : "NAVIGATE", transition: overlay ? { type: "DISSOLVE", easing: { type: "EASE_OUT" }, duration: 0.15 } : transition }] }];
  }
  const setR = async (x) => { if (typeof x.setReactionsAsync === "function") await x.setReactionsAsync(reactions); else x.reactions = reactions; };
  try { await setR(n); linked++; }
  catch (e) { const o = outerInstance(n); if (o) { try { await setR(o); linked++; continue; } catch (e2) {} } failed.push(n.name + " · " + String(e && e.message ? e.message : e).slice(0, 160)); }
}
const starts = [
  ["A01 · Landing", "1 · Familia Free: landing → registro → panel → educación → Denti → odontograma 3D"],
  ["F02 · Mi panel — Premium", "2 · Familia Premium: evaluación → resultado → odontograma → historial → teleconsulta"],
  ["B10 · Hoy — Free", "3 · Odontólogo Free: agenda → pacientes → odontograma manual"],
  ["B02 · Hoy", "4 · Odontólogo Premium: revisión IA → confirmación → historial → seguimiento"],
  ["P01 · Planes — Familias", "5 · Conversión de plan: comparación → selección → confirmación demo"],
  ["C01 · Directorio", "6 · Teleconsulta"],
  ["D01 · Espacio infantil", "7 · Educación con Denti Kids"],
  ["F05 · Odontograma ilustrativo 3D", "8 · Desarrollo dental (visor 3D)"],
  ["M01 · Mi panel", "9 · Mobile · Familia"],
  ["M05 · Profesional — Hoy", "10 · Mobile · Profesional"]
];
let flowErr = null;
try { figma.currentPage.flowStartingPoints = starts.filter(([f]) => frames[f]).map(([f, name]) => ({ nodeId: frames[f].id, name })); } catch (e) { flowErr = String(e && e.message ? e.message : e).slice(0, 160); }
const flows = figma.currentPage.flowStartingPoints.length;
const summary = `${linked}/${nodes.length} conexiones · ${flows} flujos` + (missing.size ? ` · sin destino: ${[...missing].slice(0, 3).join(", ")}` : "") + (failed.length ? ` · fallaron ${failed.length}: ${failed[0]}` : "") + (flowErr ? ` · flujos: ${flowErr}` : "");
console.log("Prototipo:", { linked, total: nodes.length, missing: [...missing], failed, flows, flowErr });
return { linked, total: nodes.length, missing: [...missing], failed, flows, flowErr, summary };

} };

STEPS["s40"] = { label: "14 · Handoff", run: async function () {
// ===== DentaIA Kids · shared helper library =====
// Prepend this file to every script before sending it to use_figma.
// Conventions:
//   - Frames named "A01 · ..." are prototype screens (exact names are used for wiring).
//   - Any node named "go:<Frame name>" becomes a click → navigate link in 30-prototype.js.
//   - "overlay:<Frame name>" opens an overlay, "back" goes back.
// Lessons applied: inner auto-layout frames get fills=[]; resize() before sizing modes.

const ID = {
  page: { brief: "0:1", ds: "5:3", product: "5:4" },
  icon: {"arrow-right":"7:8","arrow-left":"7:13","chevron-right":"7:18","chevron-down":"7:23","check":"7:28","x":"7:33","plus":"7:38","search":"7:44","calendar":"7:50","clock":"7:56","camera":"7:62","video":"7:68","user":"7:74","shield":"7:80","home":"7:85","tooth":"7:90","book":"7:95","bell":"7:100","info":"7:106","alert":"7:112","image":"7:119","eye":"7:125","layers":"7:130","sliders":"7:137","file":"7:142","log-out":"7:147","map-pin":"7:153","filter":"7:158","menu":"7:163","lock":"7:169","award":"7:175","rotate":"7:180","zoom-in":"7:186","message":"7:191","mic":"7:197","phone-off":"7:202","sun":"7:208","refresh":"7:213","play":"7:218","grid":"7:226","clipboard":"7:232","users":"7:238","building":"7:243"},
  logo: "7:247", logoInverse: "7:257", mark: "7:271", denti: "7:298",
  c: { button: "8:138", input: "8:175", status: "8:224", alert: "8:254", tab: "8:266", checkbox: "8:285",
       tooth: "9:91", sidebarItem: "9:111", childChip: "9:126", stepper: "9:143", photoSlot: "9:174", search: "9:178", toast: "9:183" }
};
const created = [];
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
const ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name] = s;
for (const [f, s] of [["Figtree","Regular"],["Figtree","Medium"],["Figtree","SemiBold"],["Figtree","Bold"],["Figtree","ExtraBold"],["Fraunces","Italic"],["Nunito","SemiBold"],["Nunito","Bold"],["Nunito","ExtraBold"]])
  await figma.loadFontAsync({ family: f, style: s });

// ---------- paint / text ----------
function fill(tok) {
  if (!V[tok]) throw new Error("Unknown token " + tok);
  return [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[tok])];
}
function hexFill(h, opacity = 1) { h = h.replace("#", ""); return [{ type: "SOLID", opacity, color: { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 } }]; }
// Plugins with documentAccess "dynamic-page" cannot assign textStyleId/effectStyleId synchronously.
// We apply the style's values right away (so auto-layout measures correctly) and link the style
// asynchronously in done(), which every script awaits through its final `return done()`.
const _styleLinks = [];
function T(chars, style = "Body/M", color = "text/primary") {
  const s = TS[style]; if (!s) throw new Error("Unknown text style " + style);
  const t = figma.createText(); t.fontName = s.fontName; t.fontSize = s.fontSize; t.lineHeight = s.lineHeight; t.letterSpacing = s.letterSpacing;
  t.characters = chars; t.fills = fill(color); _styleLinks.push(["text", t, s.id]); return t;
}
function fx(node, name) {
  const s = ES[name]; if (!s) throw new Error("Unknown effect style " + name);
  node.effects = s.effects; _styleLinks.push(["effect", node, s.id]); return node;
}
// Wrapping paragraph appended to an auto-layout parent, filling its width.
function P(parent, chars, style = "Body/M", color = "text/secondary") {
  const t = T(chars, style, color); parent.appendChild(t); t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; return t;
}
// Fixed-width wrapping text (for absolute layouts or hug parents).
function Tw(chars, style, color, w) { const t = T(chars, style, color); t.resize(w, 10); t.textAutoResize = "HEIGHT"; return t; }

// ---------- layout ----------
function F(dir = "VERTICAL", o = {}) {
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = false;
  if (o.name) f.name = o.name;
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) { const a = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (o.bg) f.fills = fill(o.bg);
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = [6, 4]; }
  if (o.align) f.counterAxisAlignItems = o.align;      // MIN | CENTER | MAX | BASELINE
  if (o.justify) f.primaryAxisAlignItems = o.justify;  // MIN | CENTER | MAX | SPACE_BETWEEN
  if (o.shadow) fx(f, o.shadow);
  if (o.wrap) { f.layoutWrap = "WRAP"; f.counterAxisSpacing = o.gap ?? 0; }
  if (o.w != null || o.h != null) size(f, o.w, o.h);
  return f;
}
function size(f, w, h) {
  f.resize(w ?? Math.max(f.width, 1), h ?? Math.max(f.height, 1));
  const H = f.layoutMode === "HORIZONTAL";
  f[H ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = w == null ? "AUTO" : "FIXED";
  f[H ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = h == null ? "AUTO" : "FIXED";
  return f;
}
function add(p, ...kids) { for (const k of kids) if (k) p.appendChild(k); return p; }
function fillW(n) { n.layoutSizingHorizontal = "FILL"; return n; }
function fillH(n) { n.layoutSizingVertical = "FILL"; return n; }
function card(o = {}) { return F(o.dir || "VERTICAL", { gap: 16, p: 24, bg: "bg/surface", r: 16, stroke: "border/default", ...o }); }
function divider(parent) { const r = figma.createRectangle(); r.resize(10, 1); r.fills = fill("border/default"); parent.appendChild(r); r.layoutSizingHorizontal = "FILL"; return r; }
function spacer(parent) { const s = F("HORIZONTAL"); parent.appendChild(s); s.layoutGrow = 1; return s; }

// ---------- instances ----------
async function comp(id, variant) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error("Missing node " + id);
  if (n.type !== "COMPONENT_SET") return n;
  if (!variant) return n.defaultVariant;
  const c = n.children.find(ch => Object.entries(variant).every(([k, v]) => ch.name.split(", ").includes(`${k}=${v}`)));
  if (!c) throw new Error(`Variant not found in ${n.name}: ${JSON.stringify(variant)}`);
  return c;
}
function setP(i, props) {
  const cp = i.componentProperties; const o = {};
  for (const [k, v] of Object.entries(props)) { const key = Object.keys(cp).find(x => x === k || x.split("#")[0] === k); if (key) o[key] = v; }
  if (Object.keys(o).length) i.setProperties(o);
  return i;
}
async function I(id, props = {}, variant) { const c = await comp(id, variant); return setP(c.createInstance(), props); }
// Composite components (created by 01-ds-composites.js) are resolved by exact name on the DS page.
let _ds = null; const _byName = {};
async function byName(name) {
  if (_byName[name]) return _byName[name];
  if (!_ds) { _ds = await figma.getNodeByIdAsync(ID.page.ds); await _ds.loadAsync(); }
  const n = _ds.findOne(x => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name && x.parent?.type !== "COMPONENT_SET");
  if (!n) throw new Error("Component not found: " + name);
  _byName[name] = n.id; return n.id;
}
async function IN(name, props = {}, variant) { return I(await byName(name), props, variant); }
// Change an exposed nested instance (e.g. "Estado" badge, "Acción" button) inside an instance.
function nested(inst, childName, props = {}, newName) {
  const ch = inst.findOne(n => n.type === "INSTANCE" && n.name === childName);
  if (!ch) return null; setP(ch, props); if (newName) ch.name = newName; return ch;
}
async function icon(name, s = 20, tok = "text/primary") {
  const c = await figma.getNodeByIdAsync(ID.icon[name]); if (!c) throw new Error("Missing icon " + name);
  const i = c.createInstance(); i.resize(s, s);
  i.findAll(x => "strokes" in x && x.strokes.length).forEach(x => x.strokes = fill(tok)); return i;
}
async function btn(label, style = "Primary", o = {}) {
  const b = await I(ID.c.button, { Label: label, "Show icon": o.icon ?? (style === "Primary" || style === "Clinical") }, { Style: style, State: o.state || "Default" });
  if (o.go) b.name = "go:" + o.go; else if (o.overlay) b.name = "overlay:" + o.overlay; else if (o.back) b.name = "back";
  return b;
}
async function badge(status) { return I(ID.c.status, {}, { Status: status }); }
async function link(label, go, tok = "text/brand") {
  const r = F("HORIZONTAL", { gap: 6, align: "CENTER", name: go ? "go:" + go : "link" });
  add(r, T(label, "Label/M", tok), await icon("arrow-right", 16, tok)); return r;
}
async function iconBtn(name, tok = "text/secondary", o = {}) {
  const b = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: 44, h: 44, r: 10, ...(o.bg ? { bg: o.bg } : {}), ...(o.stroke ? { stroke: o.stroke } : {}) });
  b.name = o.go ? "go:" + o.go : (o.name || "icon-button/" + name); add(b, await icon(name, 20, tok)); return b;
}
async function chip(label, active = false, tok) {
  const c = F("HORIZONTAL", { gap: 6, p: [6, 12], r: 999, align: "CENTER", bg: active ? "bg/brand-soft" : "bg/surface", stroke: active ? "border/brand" : "border/default" });
  if (active) c.appendChild(await icon("check", 14, "text/brand"));
  c.appendChild(T(label, "Label/S", active ? "text/brand" : (tok || "text/secondary"))); return c;
}
function avatar(initials, s = 40, bg = "bg/learn-accent") {
  const a = F("HORIZONTAL", { justify: "CENTER", align: "CENTER", w: s, h: s, r: 999, bg, name: "Avatar" });
  a.appendChild(T(initials, s >= 48 ? "Label/L" : "Label/S")); return a;
}
// Demo intraoral illustration (never a real patient photo).
function demoPhoto(w, h, o = {}) {
  const f = figma.createFrame(); f.name = "Ilustración intraoral demo"; f.resize(w, h); f.cornerRadius = o.r ?? 12; f.clipsContent = true;
  f.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.62, g: 0.33, b: 0.36, a: 1 } }, { position: 1, color: { r: 0.42, g: 0.18, b: 0.22, a: 1 } }] }];
  const gum = figma.createEllipse(); gum.resize(w * 0.86, h * 0.62); gum.x = w * 0.07; gum.y = h * 0.2; gum.fills = hexFill("#D98C8C"); f.appendChild(gum);
  const n = 8, tw = (w * 0.7) / n;
  for (let i = 0; i < n; i++) { const t = figma.createRectangle(); const hh = h * (0.26 + (i === 3 || i === 4 ? 0.04 : 0)); t.resize(tw - 4, hh); t.x = w * 0.15 + i * tw; t.y = h * 0.3; t.topLeftRadius = 6; t.topRightRadius = 6; t.bottomLeftRadius = 10; t.bottomRightRadius = 10; t.fills = hexFill("#FBF7EE"); f.appendChild(t); }
  if (o.blur) for (const c of f.children) c.effects = [{ type: "LAYER_BLUR", radius: 8, visible: true }];
  const tag = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface" }); tag.appendChild(T("Ilustración de demostración", "Caption", "text/secondary")); f.appendChild(tag); tag.x = 10; tag.y = h - 30;
  return f;
}
// Region overlay (absolute) for detections.
function region(parent, x, y, w, h, label, tok = "status/info") {
  const r = figma.createRectangle(); r.name = "Región · " + label; r.resize(w, h); r.x = x; r.y = y; r.cornerRadius = 10; r.fills = []; r.strokes = fill(tok); r.strokeWeight = 2.5; r.dashPattern = [6, 4]; parent.appendChild(r);
  const l = F("HORIZONTAL", { p: [3, 8], r: 6, bg: "bg/surface", name: "Etiqueta región" }); l.appendChild(T(label, "Label/S", tok)); parent.appendChild(l); l.x = x; l.y = Math.max(4, y - 28);
  return r;
}

// ---------- odontogram ----------
// states: { "54": "Observación", "61": "Ausente", ... }; selected: "54"
const PRIMARY_UP = ["55","54","53","52","51","61","62","63","64","65"];
const PRIMARY_DN = ["85","84","83","82","81","71","72","73","74","75"];
const MIXED_UP = ["16","55","54","53","12","11","21","22","63","64","65","26"];
const MIXED_DN = ["46","85","84","83","42","41","31","32","73","74","75","36"];
async function legend(parent, items = ["Sana", "Observación", "Revisada", "En erupción", "Ausente", "Exfoliada"]) {
  const row = F("HORIZONTAL", { gap: 16, wrap: true, name: "Leyenda" }); parent.appendChild(row); row.layoutSizingHorizontal = "FILL";
  const lbl = { "Sana": "Sin observaciones", "Observación": "Observación preliminar", "Revisada": "Revisada por profesional", "En erupción": "En erupción", "Ausente": "Ausente", "Exfoliada": "Exfoliada (recambio)" };
  for (const s of items) { const it = F("HORIZONTAL", { gap: 8, align: "CENTER" }); const t = await I(ID.c.tooth, { FDI: "" }, { State: s }); t.rescale(0.5); add(it, t, T(lbl[s] || s, "Caption", "text/secondary")); row.appendChild(it); }
  return row;
}

// ---------- page / screens ----------
async function usePage(id) { const p = await figma.getNodeByIdAsync(id); if (!p || p.type !== "PAGE") throw new Error("page " + id); await figma.setCurrentPageAsync(p); return p; }
function section(name, x, y) {
  let s = figma.currentPage.children.find(n => n.type === "SECTION" && n.name === name);
  if (!s) { s = figma.createSection(); s.name = name; s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 1200); }
  return s;
}
function fitSection(sec) { let mx = 0, my = 0; for (const c of sec.children) { mx = Math.max(mx, c.x + c.width); my = Math.max(my, c.y + c.height); } sec.resizeWithoutConstraints(mx + 120, my + 120); }
// Screen frame: auto-layout root. h=null → hugs content (scrollable page).
function screen(sec, name, w, h, x, y, o = {}) {
  const old = sec.children.find(n => n.name === name); if (old) old.remove();
  const f = F(o.dir || "VERTICAL", { name, bg: o.bg || "bg/canvas", gap: o.gap ?? 0, p: o.p });
  size(f, w, h); f.clipsContent = true; sec.appendChild(f); f.x = x; f.y = y; created.push(f.id); return f;
}
// Section label sticker for each prompt area.
function sticker(sec, title, note, x = 0, y = -120) {
  const old = sec.children.find(n => n.name === "Sticker · " + title); if (old) old.remove();
  const s = F("VERTICAL", { name: "Sticker · " + title, gap: 6, p: [16, 20], r: 12, bg: "bg/surface", stroke: "border/default" });
  add(s, T(title, "Heading/H3")); if (note) s.appendChild(Tw(note, "Body/S", "text/secondary", 760));
  sec.appendChild(s); s.x = x + 80; s.y = 60; return s;
}

// ---------- shells ----------
const FAMILY_NAV = [["Inicio","home","A04 · Mi panel"],["Evaluaciones","clipboard","A05 · Nueva evaluación"],["Odontograma","tooth","A11 · Odontograma"],["Teleconsultas","video","C01 · Directorio"],["Aprender","book","D01 · Espacio infantil"],["Privacidad","shield",null]];
const CLINICAL_NAV = [["Hoy","grid","B02 · Hoy"],["Agenda","calendar","B07 · Agenda"],["Pacientes","users","B08 · Pacientes autorizados"],["Revisiones IA","clipboard","B03 · Revisiones pendientes"],["Solicitudes","message",null],["Mi plan","user","B12 · Mi plan profesional"]];
async function navItem(theme, label, ic, active, go) {
  const n = await I(ID.c.sidebarItem, { Label: label }, { Theme: theme, State: active ? "Active" : "Default" });
  const sw = n.componentProperties; const key = Object.keys(sw).find(k => k.startsWith("Icon"));
  if (key) n.setProperties({ [key]: ID.icon[ic] });
  n.name = go && !active ? "go:" + go : "nav/" + label; return n;
}
async function familyShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL" });
  const side = F("VERTICAL", { name: "Sidebar familia", gap: 8, p: [28, 16], bg: "bg/surface", w: 264 }); f.appendChild(side); fillH(side);
  side.strokes = fill("border/default"); side.strokeWeight = 0; side.strokeRightWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.rescale(0.85); const lw = F("HORIZONTAL", { p: [0, 8, 20, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const ch = await I(ID.c.childChip, {}, { State: "Selected" }); ch.name = "Selector de niño"; side.appendChild(ch);
  const sp = F("VERTICAL", { h: 12 }); side.appendChild(sp);
  for (const [l, ic, go] of FAMILY_NAV) side.appendChild(await navItem("Family", l, ic, l === active, go));
  spacer(side);
  const note = F("VERTICAL", { gap: 4, p: 14, r: 12, bg: "bg/brand-faint" }); side.appendChild(note); fillW(note);
  P(note, "Prototipo demostrativo", "Label/S", "text/brand"); P(note, "Datos ficticios. La IA ofrece observaciones preliminares, no diagnósticos.", "Caption", "text/secondary");
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("CQ", 36, "bg/brand-soft")); const uc = F("VERTICAL"); add(uc, T("Carla Quispe", "Label/M"), T("Tutora", "Caption", "text/secondary")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 28, p: [32, 48, 48, 48] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 16 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 4 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H1")); if (sub) tt.appendChild(T(sub, "Body/M", "text/secondary"));
  if (!o.noTopActions) add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Family", "overlay:OV · Denti Family");
  return { f, main, top };
}
async function clinicalShell(sec, name, x, y, active, title, sub, o = {}) {
  const f = screen(sec, name, 1440, o.h ?? 1024, x, y, { dir: "HORIZONTAL", bg: "bg/subtle" });
  const side = F("VERTICAL", { name: "Sidebar profesional", gap: 6, p: [28, 16], bg: "bg/clinical-nav", w: 248 }); f.appendChild(side); fillH(side);
  const lg = (await figma.getNodeByIdAsync(ID.logoInverse)).createInstance(); lg.rescale(0.8); const lw = F("HORIZONTAL", { p: [0, 8, 6, 8] }); lw.appendChild(lg); side.appendChild(lw);
  const tag = F("HORIZONTAL", { p: [2, 8, 18, 8] }); tag.appendChild(T("PORTAL PROFESIONAL", "Overline", "text/muted")); side.appendChild(tag);
  for (const [l, ic, go] of CLINICAL_NAV) side.appendChild(await navItem("Clinical", l, ic, l === active, go));
  spacer(side);
  const u = F("HORIZONTAL", { gap: 10, align: "CENTER", p: [12, 8] }); add(u, avatar("LR", 36, "bg/info-soft")); const uc = F("VERTICAL"); add(uc, T("Dra. Lucía Rojas", "Label/M", "text/inverse"), T("Odontopediatra · demo", "Caption", "text/muted")); u.appendChild(uc); side.appendChild(u);
  const main = F("VERTICAL", { name: "Contenido", gap: 20, p: [24, 32, 32, 32] }); f.appendChild(main); fillW(main); fillH(main);
  const top = F("HORIZONTAL", { name: "Encabezado", align: "CENTER", gap: 12 }); main.appendChild(top); fillW(top);
  const tt = F("VERTICAL", { gap: 2 }); top.appendChild(tt); tt.layoutGrow = 1;
  if (o.crumb) tt.appendChild(T(o.crumb, "Caption", "text/secondary"));
  tt.appendChild(T(title, "Heading/H2")); if (sub) tt.appendChild(T(sub, "Body/S", "text/secondary"));
  const s = await I(ID.c.search, { Placeholder: "Buscar paciente o evaluación" }); s.resize(320, 44); top.appendChild(s);
  add(top, await iconBtn("bell", "text/secondary", { stroke: "border/default", bg: "bg/surface", name: "Notificaciones" }));
  if (!o.noDenti) await dentiFab(f, "Clinical", "overlay:OV · Denti Clinical");
  return { f, main, top };
}
async function publicHeader(parent, active, o = {}) {
  const h = F("HORIZONTAL", { name: "Header público", align: "CENTER", gap: 32, p: [0, 80], bg: "bg/surface", h: 80 }); parent.appendChild(h); fillW(h);
  h.strokes = fill("border/default"); h.strokeWeight = 0; h.strokeBottomWeight = 1;
  const lg = (await figma.getNodeByIdAsync(ID.logo)).createInstance(); lg.name = "go:A01 · Landing"; h.appendChild(lg);
  spacer(h);
  for (const l of ["Cómo funciona", "Para odontólogos", "Teleconsultas", "Aprender", "Privacidad"]) h.appendChild(T(l, "Label/M", l === active ? "text/brand" : "text/secondary"));
  const g = F("HORIZONTAL", { gap: 10 }); h.appendChild(g);
  add(g, await btn("Ingresar", "Secondary", { go: o.loginGo || "B01 · Ingreso profesional" }), await btn("Crear cuenta", "Primary", { go: "A02 · Crear cuenta", icon: false }));
  return h;
}
async function mobileShell(sec, name, x, y, title, active, o = {}) {
  const f = screen(sec, name, 390, o.h ?? 844, x, y, { bg: o.bg || "bg/canvas" });
  const bar = F("HORIZONTAL", { name: "App bar", align: "CENTER", gap: 8, p: [12, 16], bg: o.barBg || "bg/surface", h: 64 }); f.appendChild(bar); fillW(bar);
  bar.strokes = fill("border/default"); bar.strokeWeight = 0; bar.strokeBottomWeight = 1;
  if (o.back) bar.appendChild(await iconBtn("arrow-left", "text/primary", { name: "back" }));
  const t = T(title, "Heading/H4", o.barText || "text/primary"); bar.appendChild(t); t.layoutGrow = 1;
  if (o.barRight) bar.appendChild(o.barRight); else bar.appendChild(await iconBtn("bell", "text/secondary", { name: "Notificaciones" }));
  const body = F("VERTICAL", { name: "Contenido", gap: 16, p: [20, 16] }); f.appendChild(body); fillW(body); fillH(body); body.clipsContent = true;
  if (o.tabs !== false) {
    const tabs = o.clinical ? [["Hoy","grid","M05 · Profesional — Hoy"],["Revisiones","clipboard",null],["Agenda","calendar",null],["Pacientes","users",null],["Más","menu",null]]
                            : [["Inicio","home","M01 · Mi panel"],["Evaluar","camera","M02 · Captura guiada"],["Dientes","tooth",null],["Citas","video","M04 · Directorio"],["Más","menu",null]];
    const tb = F("HORIZONTAL", { name: "Tab bar", justify: "SPACE_BETWEEN", p: [8, 12, 24, 12], bg: "bg/surface", h: 84 }); f.appendChild(tb); fillW(tb);
    tb.strokes = fill("border/default"); tb.strokeWeight = 0; tb.strokeTopWeight = 1;
    for (const [l, ic, go] of tabs) { const on = l === active; const it = F("VERTICAL", { gap: 4, align: "CENTER", p: [6, 0], w: 64, name: go && !on ? "go:" + go : "tab/" + l });
      add(it, await icon(ic, 22, on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary"), T(l, "Label/S", on ? (o.clinical ? "text/clinical" : "text/brand") : "text/secondary")); tb.appendChild(it); }
  }
  if (!o.noDenti) await dentiFab(f, o.clinical ? "Clinical" : "Family", o.clinical ? "overlay:OV · Denti Clinical" : "go:M06 · Denti (mobile)", { bottom: o.tabs === false ? 24 : 100, right: 16 });
  return { f, body, bar };
}
async function done(extra = {}) {
  let linked = 0, linkErrors = 0;
  for (const [kind, n, id] of _styleLinks) {
    if (n.removed) continue;
    try { if (kind === "text") await n.setTextStyleIdAsync(id); else await n.setEffectStyleIdAsync(id); linked++; } catch (e) { linkErrors++; }
  }
  return { created, count: created.length, stylesLinked: linked, styleLinkErrors: linkErrors, ...extra };
}
// ===== end lib =====

// ===== DentaIA Kids · dental anatomy module (concatenated after 00-lib.js) =====
// FDI (ISO 3950) data, an occlusal anatomical arch for families, a frontal "3D-style" view built from
// editable vectors, and a clinical 5-surface chart for professionals. All geometry is drawn here from
// simple parametric shapes (no third-party models or images). It is ILLUSTRATIVE, never a patient scan.

const DENT = {
  Temporal:   { up: ["55","54","53","52","51","61","62","63","64","65"], dn: ["85","84","83","82","81","71","72","73","74","75"], label: "Dentición temporal · 20 piezas" },
  Mixta:      { up: ["16","55","54","53","12","11","21","22","63","64","65","26"], dn: ["46","85","84","83","42","41","31","32","73","74","75","36"], label: "Dentición mixta · ejemplo a los 8 años" },
  Permanente: { up: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"], dn: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"], label: "Dentición permanente · hasta 32 piezas" }
};
const PRIM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer molar", 5: "Segundo molar" };
const PERM_NAMES = { 1: "Incisivo central", 2: "Incisivo lateral", 3: "Canino", 4: "Primer premolar", 5: "Segundo premolar", 6: "Primer molar", 7: "Segundo molar", 8: "Tercer molar" };
function toothInfo(fdi) {
  const q = +fdi[0], n = +fdi[1], prim = q >= 5, upper = [1, 2, 5, 6].includes(q), right = [1, 4, 5, 8].includes(q);
  const type = n <= 2 ? "incisor" : n === 3 ? "canine" : prim ? "molar" : n <= 5 ? "premolar" : "molar";
  const base = (prim ? PRIM_NAMES : PERM_NAMES)[n];
  return { fdi, q, n, prim, upper, right, type, name: `${base} ${upper ? "superior" : "inferior"} ${right ? "derecho" : "izquierdo"}`, kind: prim ? "temporal" : "permanente" };
}
// Relative mesio-distal widths (approximate proportions, illustrative).
function toothWidth(t) { return t.prim ? [0, 1.0, 0.8, 0.85, 1.05, 1.3][t.n] : [0, 1.0, 0.8, 0.9, 0.85, 0.85, 1.3, 1.2, 1.05][t.n] * (t.upper ? 1 : (t.n <= 2 ? 0.78 : 1)); }
const REF_INFO = {
  "54": "Erupción típica: 13–19 meses · recambio esperado: 9–11 años.",
  "16": "Primer molar permanente. Erupción típica: 6–7 años. No reemplaza a ningún diente de leche.",
  "36": "Primer molar permanente inferior. Erupción típica: 6–7 años.",
  "11": "Incisivo central permanente. Erupción típica: 7–8 años.",
  "51": "Incisivo central temporal. Erupción típica: 8–12 meses · recambio: 6–7 años."
};
const ENAMEL = [{ position: 0, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.86, g: 0.83, b: 0.78, a: 1 } }];
function enamelRadial() { return [{ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ENAMEL }]; }
function enamelLinear(depth = 0) {
  const d = Math.min(0.12, depth * 0.1);
  return [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: 0.86 - d, g: 0.83 - d, b: 0.78 - d, a: 1 } }, { position: 0.45, color: { r: 1, g: 0.995, b: 0.975, a: 1 } }, { position: 1, color: { r: 0.88 - d, g: 0.85 - d, b: 0.8 - d, a: 1 } }] }];
}
function gumFill() { return [{ type: "GRADIENT_LINEAR", gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0.95, g: 0.74, b: 0.73, a: 1 } }, { position: 1, color: { r: 0.88, g: 0.6, b: 0.6, a: 1 } }] }]; }

// --- occlusal outline paths (local px coords, box w×h) ---
function occlusalSvg(type, w, h) {
  const r = Math.min(w, h);
  let shape, groove = "";
  if (type === "molar") { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r * 0.38}"/>`; groove = `<path d="M${w * 0.5} ${h * 0.22}V${h * 0.78}M${w * 0.22} ${h * 0.5}H${w * 0.78}M${w * 0.3} ${h * 0.3}l${w * 0.08} ${h * 0.08}M${w * 0.7} ${h * 0.7}l-${w * 0.08} -${h * 0.08}"/>`; }
  else if (type === "premolar") { shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`; groove = `<path d="M${w * 0.25} ${h * 0.5}H${w * 0.75}"/>`; }
  else if (type === "canine") { shape = `<path d="M${w / 2} 1C${w * 0.95} ${h * 0.15} ${w - 1} ${h * 0.6} ${w / 2} ${h - 1}C1 ${h * 0.6} ${w * 0.05} ${h * 0.15} ${w / 2} 1Z"/>`; groove = `<path d="M${w * 0.5} ${h * 0.28}V${h * 0.7}"/>`; }
  else { shape = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h * 0.45}"/>`; groove = `<path d="M${w * 0.18} ${h * 0.4}H${w * 0.82}"/>`; }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1.2">${shape}</g><g fill="none" stroke="#D9D0C1" stroke-width="1.1" stroke-linecap="round">${groove}</g></svg>`;
}
// --- frontal (labial) outline paths ---
function frontalSvg(type, w, h, lower) {
  let d;
  if (type === "incisor") d = `M0 0H${w}V${h * 0.84}Q${w} ${h} ${w * 0.84} ${h}H${w * 0.16}Q0 ${h} 0 ${h * 0.84}Z`;
  else if (type === "canine") d = `M0 0H${w}V${h * 0.68}Q${w * 0.8} ${h * 0.86} ${w * 0.5} ${h}Q${w * 0.2} ${h * 0.86} 0 ${h * 0.68}Z`;
  else d = `M0 0H${w}V${h * 0.78}Q${w * 0.82} ${h} ${w * 0.62} ${h * 0.9}Q${w * 0.5} ${h * 0.84} ${w * 0.38} ${h * 0.9}Q${w * 0.18} ${h} 0 ${h * 0.78}Z`;
  const tr = lower ? ` transform="translate(0 ${h}) scale(1 -1)"` : "";
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path${tr} d="${d}" fill="#FBF8F2" stroke="#CFC6B6" stroke-width="1"/></svg>`;
}
function placeRotated(node, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = node.width, h = node.height;
  node.relativeTransform = [[c, -s, cx - (c * w / 2 - s * h / 2)], [s, c, cy - (s * w / 2 + c * h / 2)]];
}
function styleState(node, st, sel) {
  const vecs = node.findAll(n => n.type === "VECTOR" || n.type === "RECTANGLE" || n.type === "ELLIPSE");
  const body = vecs[0];
  if (!body) return;
  if (st === "Ausente" || st === "Exfoliada") { body.fills = []; body.strokes = fill("border/strong"); body.dashPattern = [4, 3]; vecs.slice(1).forEach(v => v.visible = false); }
  else body.fills = enamelRadial();
  if (st === "En erupción") node.opacity = 0.65;
  if (sel) { body.strokes = fill("action/primary"); body.strokeWeight = 3; body.fills = [{ type: "SOLID", color: { r: 0.87, g: 0.96, b: 0.95 } }]; }
}
function marker(parent, x, y, st) {
  if (st !== "Observación" && st !== "Revisada") return;
  const d = figma.createEllipse(); d.resize(10, 10); d.x = x - 5; d.y = y - 5; d.fills = fill(st === "Observación" ? "status/info" : "status/success"); d.strokes = hexFill("#FFFFFF"); d.strokeWeight = 2; d.name = "Marca · " + st; parent.appendChild(d);
}
function archPoints(cx, yFront, A, B, upper, N = 240) {
  const T = 1.32, pts = [];
  for (let i = 0; i <= N; i++) { const t = -T + 2 * T * i / N; pts.push([cx + A * Math.sin(t) / Math.sin(T), upper ? yFront + B * (1 - Math.cos(t)) / (1 - Math.cos(T)) : yFront - B * (1 - Math.cos(t)) / (1 - Math.cos(T))]); }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, total: L[L.length - 1] };
}
function pointAt(arch, s) { let i = arch.L.findIndex(v => v >= s); if (i <= 0) i = 1; const p0 = arch.pts[i - 1], p1 = arch.pts[i]; const k = (s - arch.L[i - 1]) / Math.max(1e-6, arch.L[i] - arch.L[i - 1]); return { x: p0[0] + (p1[0] - p0[0]) * k, y: p0[1] + (p1[1] - p0[1]) * k, ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI }; }

// Occlusal anatomical arch (simplified view for families; also the "Oclusal" 3D-viewer view).
// o: { name, links: {fdi: "go:Frame"|"overlay:..."}, labels: true, gum: true, caption }
async function anatomicArch(w, h, dentition = "Temporal", states = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Arcadas · ${dentition}`; f.resize(w, h); f.fills = []; f.clipsContent = false;
  const half = async (list, upper) => {
    const yFront = upper ? h * 0.07 : h * 0.93, A = w * 0.36, B = h * 0.33;
    const arch = archPoints(w / 2, yFront, A, B, upper);
    const infos = list.map(toothInfo), sizes = infos.map(toothWidth), gap = 0.06, S = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    const u = arch.total * 0.94 / S; let s = arch.total * 0.03;
    if (o.gum !== false) {
      const d = arch.pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
      const g = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="none" stroke="#F3C4C1" stroke-width="${u * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = 0; g.y = 0;
    }
    for (let i = 0; i < infos.length; i++) {
      const t = infos[i], tw = sizes[i] * u, th = tw * (t.type === "molar" ? 0.92 : t.type === "incisor" ? 0.58 : t.type === "canine" ? 0.9 : 0.78);
      const p = pointAt(arch, s + tw / 2); s += tw + gap * u;
      const st = t.fdi === selected ? null : states[t.fdi];
      const node = figma.createNodeFromSvg(occlusalSvg(t.type, Math.max(6, tw - 1), Math.max(5, th)));
      node.name = (o.links && o.links[t.fdi]) || `Pieza ${t.fdi} · ${t.name}`; f.appendChild(node);
      styleState(node, st, t.fdi === selected); if (st === "En erupción") node.rescale(0.82);
      placeRotated(node, p.x, p.y, p.ang);
      marker(f, p.x, p.y, st);
      if (o.labels !== false) {
        const nx = -Math.sin(p.ang * Math.PI / 180), ny = Math.cos(p.ang * Math.PI / 180); const dir = upper ? -1 : 1; const off = th / 2 + 13;
        const lb = T(t.fdi, "Label/S", t.fdi === selected ? "text/brand" : "text/secondary"); f.appendChild(lb); lb.x = p.x + nx * off * dir - lb.width / 2; lb.y = p.y + ny * off * dir - lb.height / 2;
      }
    }
  };
  await half(D.up, true); await half(D.dn, false);
  const mid = figma.createLine(); mid.resize(h * 0.86, 0); mid.rotation = -90; mid.x = w / 2; mid.y = h * 0.93; mid.strokes = fill("border/default"); mid.dashPattern = [4, 4]; mid.name = "Línea media"; f.appendChild(mid);
  const cap = T(o.caption || D.label, "Caption", "text/secondary"); f.appendChild(cap); cap.x = w / 2 - cap.width / 2; cap.y = h / 2 - 8;
  return f;
}
// Backwards-compatible odontogram(): previous screens now get the anatomical arch.
async function odontogram(w, h, states = {}, selected, o = {}) {
  const dent = o.up === MIXED_UP ? "Mixta" : (o.dentition || "Temporal");
  const links = o.goTooth && selected ? { [selected]: "go:" + o.goTooth } : undefined;
  return anatomicArch(w, h, dent, states, selected, { name: o.name || "Odontograma", links, caption: o.label });
}

// Frontal 3D-style view (vector illustration with shading; interaction is simulated with variants).
async function frontal3D(w, h, dentition = "Temporal", selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const f = figma.createFrame(); f.name = o.name || `Vista frontal · ${dentition}`; f.resize(w, h); f.clipsContent = true; f.fills = [];
  const cx = w / 2, R = w * 0.4, upLine = h * 0.43, dnLine = h * 0.6;
  const row = async (list, upper) => {
    const infos = list.map(toothInfo); const sizes = infos.map(toothWidth); const S = sizes.reduce((a, b) => a + b, 0);
    let acc = 0; const items = infos.map((t, i) => { const mid = (acc + sizes[i] / 2) / S; acc += sizes[i]; const th = (mid - 0.5) * 2 * 1.25; return { t, th, sz: sizes[i] }; });
    items.sort((a, b) => Math.abs(b.th) - Math.abs(a.th));
    const unit = (R * 2.3) / S;
    for (const it of items) {
      const vis = Math.cos(it.th); if (vis < 0.18) continue;
      const tw = it.sz * unit * vis * 1.02, base = it.t.type === "incisor" ? (it.t.n === 1 ? 0.2 : 0.17) : it.t.type === "canine" ? 0.19 : it.t.type === "premolar" ? 0.15 : 0.13;
      const th = h * base * (it.t.prim ? 0.82 : 1) * (upper ? 1 : 0.88) * (0.75 + 0.25 * vis);
      const x = cx + R * Math.sin(it.th) - tw / 2, lift = (1 - vis) * h * 0.05;
      const node = figma.createNodeFromSvg(frontalSvg(it.t.type, Math.max(4, tw), th, !upper));
      const sel = it.t.fdi === selected; node.name = (o.links && o.links[it.t.fdi]) || `Pieza ${it.t.fdi} · ${it.t.name}`;
      f.appendChild(node); node.x = x; node.y = upper ? upLine - 4 + lift : dnLine - th + 4 - lift;
      const v = node.findOne(n => n.type === "VECTOR"); if (v) { v.fills = enamelLinear(1 - vis); if (sel) { v.strokes = fill("action/primary"); v.strokeWeight = 3; } }
      if (o.states && o.states[it.t.fdi] === "Exfoliada") node.opacity = 0.15;
      if (o.states && o.states[it.t.fdi] === "En erupción") { node.rescale(0.8); node.y += upper ? -th * 0.25 : th * 0.25; }
    }
  };
  await row(D.up, true); await row(D.dn, false);
  const gum = (y, hh, upper) => { const g = figma.createNodeFromSvg(`<svg width="${w * 0.9}" height="${hh}" viewBox="0 0 ${w * 0.9} ${hh}" xmlns="http://www.w3.org/2000/svg"><path d="${upper ? `M0 ${hh * 0.2}Q${w * 0.45} -${hh * 0.25} ${w * 0.9} ${hh * 0.2}V${hh * 0.7}Q${w * 0.45} ${hh * 1.15} 0 ${hh * 0.7}Z` : `M0 ${hh * 0.3}Q${w * 0.45} -${hh * 0.15} ${w * 0.9} ${hh * 0.3}V${hh * 0.8}Q${w * 0.45} ${hh * 1.25} 0 ${hh * 0.8}Z`}" fill="#F0B9B6"/></svg>`); g.name = upper ? "Encía superior (ilustrativa)" : "Encía inferior (ilustrativa)"; f.appendChild(g); g.x = w * 0.05; g.y = y; const p = g.findOne(n => n.type === "VECTOR"); if (p) p.fills = gumFill(); return g; };
  gum(upLine - h * 0.2, h * 0.22, true); gum(dnLine - h * 0.01, h * 0.24, false);
  if (selected && o.pin !== false) { const pin = F("HORIZONTAL", { gap: 6, p: [5, 10], r: 8, bg: "bg/surface", align: "CENTER", name: "Etiqueta pieza" }); fx(pin, "Elevation/2 Raised"); add(pin, await icon("tooth", 14, "text/brand"), T(selected, "Label/S")); f.appendChild(pin); pin.x = w * 0.16; pin.y = h * 0.14; }
  return f;
}

// Clinical FDI chart with 5 surfaces per tooth (O/I, M, D, V, P/L) — professional view.
// marks: { "54": { surfaces: ["O","V"], tok: "status/info" } }
function surfaceGlyph(s = 30, marks = []) {
  const m = s * 0.3, M = s - m;
  const P = { V: `M0 0H${s}L${M} ${m}H${m}Z`, L: `M0 ${s}H${s}L${M} ${M}H${m}Z`, M: `M0 0V${s}L${m} ${M}V${m}Z`, D: `M${s} 0V${s}L${M} ${M}V${m}Z`, O: `M${m} ${m}H${M}V${M}H${m}Z` };
  const paths = Object.entries(P).map(([k, d]) => `<path d="${d}" fill="${marks.includes(k) ? "#275FA4" : "#FFFFFF"}" stroke="#9FB3C8" stroke-width="1"/>`).join("");
  return figma.createNodeFromSvg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`);
}
async function clinicalChart(dentition = "Temporal", marks = {}, selected, o = {}) {
  const D = DENT[dentition] || DENT.Temporal;
  const wrap = F("VERTICAL", { gap: 10, name: o.name || `Ficha clínica FDI · ${dentition}` });
  const rowOf = async (list, upper) => {
    const r = F("HORIZONTAL", { gap: 4, align: "CENTER" });
    for (let i = 0; i < list.length; i++) {
      const fdi = list[i], mk = marks[fdi] || {}, sel = fdi === selected;
      const c = F("VERTICAL", { gap: 4, p: [6, 4], r: 8, align: "CENTER", w: 46, bg: sel ? "bg/info-soft" : "bg/surface", stroke: sel ? "border/focus" : "border/default", sw: sel ? 2 : 1, name: (o.links && o.links[fdi]) || "Pieza " + fdi });
      const num = T(fdi, "Data/Mono", mk.absent ? "text/secondary" : "text/primary");
      const g = surfaceGlyph(30, mk.surfaces || []); g.name = "Superficies";
      if (mk.absent) g.opacity = 0.25;
      if (upper) add(c, num, g); else add(c, g, num);
      r.appendChild(c);
      if (i === list.length / 2 - 1) { const sp = F("VERTICAL", { w: 14, h: 10 }); r.appendChild(sp); }
    }
    return r;
  };
  wrap.appendChild(await rowOf(D.up, true));
  const mid = F("HORIZONTAL", { gap: 8, align: "CENTER" }); add(mid, T("Superior ↑", "Caption", "text/secondary"), T("·", "Caption", "text/secondary"), T("Inferior ↓", "Caption", "text/secondary")); wrap.appendChild(mid);
  wrap.appendChild(await rowOf(D.dn, false));
  const lg = F("HORIZONTAL", { gap: 12, align: "CENTER" }); const gl = surfaceGlyph(18, ["O"]); add(lg, gl, T("Superficie marcada · O oclusal/incisal · M mesial · D distal · V vestibular · P/L palatino/lingual", "Caption", "text/secondary")); wrap.appendChild(lg);
  return wrap;
}

// Floating Denti button (absolute, bottom-right). Tolerant: skipped if the DS component is missing.
async function dentiFab(frame, role, link, o = {}) {
  try {
    const fab = await IN("Denti FAB", {}, { Role: role, State: o.state || "Cerrado" });
    frame.appendChild(fab); fab.layoutPositioning = "ABSOLUTE";
    const vh = o.viewportH || frame.height; fab.x = frame.width - fab.width - (o.right ?? 28); fab.y = vh - fab.height - (o.bottom ?? 28);
    fab.constraints = { horizontal: "MAX", vertical: "MAX" }; fab.name = link;
    if (o.fixed) frame.numberOfFixedChildren = 1;
    return fab;
  } catch (e) { return null; }
}
// ===== end dental module =====

// 40 · Brief page: 17 · Handoff & Specifications board.
await usePage(ID.page.brief);
const old = figma.currentPage.children.find(c => c.name === "17 · Handoff & Specifications"); if (old) old.remove();
const b = F("VERTICAL", { name: "17 · Handoff & Specifications", gap: 40, p: 80, bg: "bg/surface", w: 3300 }); b.x = 0; b.y = 4600; created.push(b.id);
add(b, T("17 · HANDOFF", "Overline", "text/brand"), T("Especificación para Next.js · React · TypeScript", "Display/L"));
const grid = F("HORIZONTAL", { gap: 24, wrap: true }); b.appendChild(grid); fillW(grid);
const block = (title, items, w = 1030) => { const c = card({ gap: 10, w }); grid.appendChild(c); c.appendChild(T(title, "Heading/H3")); for (const it of items) P(c, it, it.startsWith("  ") ? "Data/Mono" : "Body/S", "text/primary"); return c; };
block("Tokens → CSS", ["Cada variable tiene code syntax WEB: var(--bg-canvas), var(--action-primary), var(--status-warning)…", "Primitives ocultas; los componentes solo consumen Semantic.", "  :root { --bg-canvas:#F4F8FC; --text-primary:#102A43; --action-primary:#087F8C; --border-default:#DCE6EC; }", "Espaciado base 4 px (space/4…120). Radios: sm 8 · md 12 · lg 20 · pill 999.", "Tipografía: Figtree (UI), Fraunces Italic (acento), Nunito (solo /aprender). next/font/google, display: swap."]);
block("Rutas sugeridas (App Router)", ["  (public)/  ·  /como-funciona  ·  /directorio/[id]  ·  /privacidad", "  (auth)/registro  ·  /registro/nino  ·  /ingresar  ·  /profesional/ingresar", "  (familia)/panel  ·  /evaluaciones/nueva  ·  /evaluaciones/[id]  ·  /odontograma/[nino]  ·  /teleconsultas/*  ·  /privacidad", "  (aprender)/aprender  ·  /aprender/cepillado   (layout propio, salida protegida)", "  (profesional)/hoy  ·  /agenda  ·  /pacientes/[id]  ·  /revisiones/[id]  ·  /solicitudes", "  (organizacion)/equipo  ·  /consultorios  ·  /roles", "Reutiliza los grupos existentes (paciente) y (odontologo) del repositorio."]);
block("Componentes → React", ["Button, Input, Checkbox, Tab, Alert, Toast, StatusBadge, Stepper → components/ui", "Tooth, Odontogram (SVG + roving tabindex), PhotoSlot, CaptureViewport → features/odontograma, features/scan", "EvaluationCard, AppointmentCard, ProfessionalCard, PermissionDialog, EmptyState, SummaryTile → features/*", "ActivityCard, Denti → features/aprender", "Las props de Figma (Label, Title, Status…) coinciden con las props de React propuestas."]);
block("Responsive y accesibilidad", ["Breakpoints: 390 · 768 · 1024 · 1440. Sidebar → tab bar inferior bajo 768.", "Objetivo WCAG 2.2 AA: contraste calculado: text/primary 14.6:1, text/secondary 6.0:1, text/brand 7.0:1, blanco sobre action/primary 4.75:1; text/muted (2.2:1) solo para deshabilitado o sobre fondos oscuros (7.5:1), foco doble visible, objetivos ≥44 px.", "Estados siempre con texto + icono. prefers-reduced-motion desactiva animaciones de Learn y 3D.", "Odontograma: cada pieza es un botón con aria-label “Pieza 54, primer molar superior derecho, observación preliminar”.", "Visor 3D con alternativa 2D equivalente; controles operables con teclado."]);
block("Inventario de assets y licencias", ["Iconos (43): trazados propios DentaIA Kids, estilo lineal 24 px. Sin dependencias de terceros.", "Logo y Denti: vectores propios derivados de la marca DentaIA.", "Ilustraciones intraorales: formas vectoriales propias; no son fotografías de pacientes.", "Fuentes: Figtree, Fraunces, Nunito — SIL Open Font License 1.1.", "No se usaron imágenes de stock ni modelos 3D externos."]);
block("Diferencias respecto a DentaIA original", ["Foco en odontopediatría: tutor + perfiles infantiles.", "Hero sin fotografía de stock; odontograma como ilustración.", "Tipografía propia en lugar de la del sistema.", "Portal profesional con navegación oscura y revisión de IA.", "Nuevos módulos: Scan guiado, odontograma FDI, 3D ilustrativo, teleconsulta completa, Learn, organización.", "Planes Premium fuera del recorrido principal."]);
block("Pendiente / siguientes iteraciones", ["Componentes: Select, Drawer, Breadcrumbs dedicado, Calendar semanal/mensual, Table con orden y paginación, Uploader, Image viewer con zoom, Top navigation como componente.", "Agenda profesional (día/semana/mes) y disponibilidad.", "Perfiles infantiles: edición y permisos; Privacidad (consentimientos y revocación) como pantallas.", "Variantes hover/focus de tarjetas y prototipo de componentes interactivos.", "Modo oscuro y alto contraste (el plan Starter limita a 1 modo por colección)."]);
block("Riesgos y limitaciones de herramientas", ["Plan Starter: máximo 3 páginas y límite de llamadas MCP; las 18 páginas del brief son secciones.", "El binding de algunos tokens renderizó negro en Sidebar Item; se usan hex equivalentes documentados.", "Figma no simula cámara, IA ni videollamada: se representan con estados y transiciones.", "El 3D es una ilustración 2.5D, no un modelo interactivo real.", "Nombre del archivo: renombrar manualmente a “DentaIA Kids — UX/UI Master Design”."]);
block("Visor dental 3D (implementación)", ["En Figma es una simulación con variantes (Dentition × View) e interacciones Change to; no hay 3D real.", "Código: Three.js + React Three Fiber (@react-three/fiber, @react-three/drei: OrbitControls, Html para etiquetas).", "Modelo: geometría propia o con licencia verificada (CC0/comercial). No usar modelos de referencia de terceros como asset final.", "Piezas como mallas con userData { fdi, tipo, dentición } → selección por raycast, foco por teclado y lista accesible alternativa.", "Etiqueta permanente: ‘Modelo ilustrativo’. La reconstrucción personalizada es investigación (P2)."]);
block("Planes Free / Premium", ["Familias: DentaIA Kids Free · Premium. Odontólogos: DentaIA Professional Free · Premium.", "Precio Premium: ‘Por definir’ (validación financiera). Teleconsultas con tarifa propia del profesional.", "Feature flags por plan (p. ej. plan: 'free' | 'premium' en el perfil, verificado en servidor y en RLS de Supabase).", "Nunca dependen del plan: avisos de seguridad, consentimientos, verificación COP, registro clínico y odontograma manual.", "Mensajes Premium no bloqueantes (componente Premium Hint), máximo uno por pantalla."]);
block("Denti multirrol", ["Roles: Kids (supervisado), Family, Clinical. Componentes Denti FAB y Denti Panel (6 estados).", "Sin motor conectado: respuestas de demostración etiquetadas. En producción, el backend filtra por rol y permisos.", "Reglas fijas: no diagnostica, no prescribe, no modifica expedientes; ofrece la acción segura (teleconsulta, revisión).", "Premium: contexto autorizado (familias) y Denti Clinical avanzado; los avisos de seguridad son iguales en todos los planes."]);
const nh = card({ gap: 10, w: 2084 }); grid.appendChild(nh); nh.appendChild(T("Evaluación UX/UI (heurísticas de Nielsen)", "Heading/H3"));
for (const [h, e] of [["Visibilidad del estado", "Badges de estado en evaluaciones, revisiones y citas; ‘Paso X de N’ en flujos."], ["Coincidencia con el mundo real", "Lenguaje de familia (‘muela’, ‘diente de leche’) y clínico (FDI, superficies) según el portal."], ["Control y libertad", "Atrás/Salir en cada paso, cancelar solicitud, revocar permisos, deshacer en toasts."], ["Consistencia", "Un sistema de componentes y tokens compartido; portales diferenciados por densidad y color de navegación."], ["Prevención de errores", "Control de calidad de fotos antes de enviar; horarios ocupados bloqueados; confirmación en acciones destructivas."], ["Reconocer antes que recordar", "Selector de niño persistente, leyenda del odontograma visible, resumen lateral en formularios."], ["Flexibilidad", "Atajos de teclado en revisión clínica; subir desde galería como alternativa a la cámara."], ["Diseño minimalista", "Panel con 1 ‘siguiente paso’ en lugar de gráficos de relleno."], ["Recuperarse de errores", "Mensajes que explican qué pasó y cómo seguir (cámara, conexión, no evaluable)."], ["Ayuda", "Indicaciones contextuales cortas en captura y FAQ en la landing."]]) { const r = F("HORIZONTAL", { gap: 16 }); nh.appendChild(r); fillW(r); const x = T(h, "Label/M"); r.appendChild(x); x.resize(260, x.height); P(r, e, "Body/S", "text/secondary"); }
return done();

} };

async function runStep(id) {
  const s = STEPS[id];
  figma.notify("Construyendo: " + s.label + "…", { timeout: 4000 });
  const r = await s.run();
  return r;
}
(async () => {
  const cmd = figma.command || "all";
  const ids = cmd === "all" ? Object.keys(STEPS) : [cmd];
  const log = [];
  for (const id of ids) {
    try { const r = await runStep(id); log.push("✓ " + STEPS[id].label + (r && r.summary ? " · " + r.summary : r && r.count != null ? " (" + r.count + " frames)" : "")); }
    catch (e) { log.push("✗ " + STEPS[id].label + ": " + (e && e.message ? e.message : e)); console.error(e); figma.closePlugin("Error en " + STEPS[id].label + ": " + (e && e.message ? e.message : e)); return; }
  }
  console.log(log.join("\n"));
  figma.closePlugin(ids.length > 1 ? "Listo: " + ids.length + " pasos completados" : log[0]);
})();
