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
