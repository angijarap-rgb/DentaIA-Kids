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
