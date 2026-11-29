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
