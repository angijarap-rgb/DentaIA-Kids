// Builds ../figma-plugin (manifest.json + code.js) from 00-lib.js + step scripts.
// Each menu command runs lib + one step; "Construir todo" runs every step in order.
// Usage: node build-plugin.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "figma-plugin");
fs.mkdirSync(out, { recursive: true });
const lib = fs.readFileSync(path.join(here, "00-lib.js"), "utf8") + "\n" + fs.readFileSync(path.join(here, "00b-dental.js"), "utf8");
const STEPS = [
  ["s01", "01 · Design System: componentes compuestos", "01-ds-composites.js"],
  ["s03", "01b · Design System: visor 3D, Denti y planes", "03-ds-3d-denti-plans.js"],
  ["s02", "02 · Brief, auditoría, sitemap y flujos", "02-brief.js"],
  ["s10", "03 · Landing", "10-landing.js"],
  ["s11", "04 · Registro y acceso", "11-auth.js"],
  ["s12", "05 · Portal familiar y captura", "12-family.js"],
  ["s13", "06 · Revisión de fotos y resultado", "13-scan-results.js"],
  ["s14", "07 · Odontograma y 3D", "14-odontogram.js"],
  ["s15", "08 · Directorio y teleconsulta", "15-teleconsult.js"],
  ["s16", "09 · Portal odontológico y revisión clínica", "16-dentist.js"],
  ["s17", "10 · DentaIA Learn y organización", "17-learn-admin.js"],
  ["s18", "11 · Mobile y tablet", "18-mobile.js"],
  ["s19", "12 · Estados alternativos", "19-states.js"],
  ["s21", "12b · Planes y suscripción", "21-plans.js"],
  ["s22", "12c · Portales Free/Premium y Denti", "22-portals-plans-denti.js"],
  ["s30", "13 · Conectar prototipo", "30-prototype.js"],
  ["s40", "14 · Handoff", "40-handoff.js"]
];
let code = `// DentaIA Kids · plugin de construcción (generado por build-plugin.mjs). No editar a mano.\n`;
code += `const STEPS = {};\n`;
for (const [id, label, file] of STEPS) {
  const body = fs.readFileSync(path.join(here, file), "utf8");
  code += `\nSTEPS[${JSON.stringify(id)}] = { label: ${JSON.stringify(label)}, run: async function () {\n${lib}\n${body}\n} };\n`;
}
code += `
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
  console.log(log.join("\\n"));
  figma.closePlugin(ids.length > 1 ? "Listo: " + ids.length + " pasos completados" : log[0]);
})();
`;
fs.writeFileSync(path.join(out, "code.js"), code);
const manifest = {
  name: "DentaIA Kids · Constructor",
  id: "dentaia-kids-constructor-local",
  api: "1.0.0",
  main: "code.js",
  editorType: ["figma"],
  documentAccess: "dynamic-page",
  networkAccess: { allowedDomains: ["none"] },
  menu: [{ name: "Construir todo", command: "all" }, { separator: true }, ...STEPS.map(([id, label]) => ({ name: label, command: id }))]
};
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("Plugin generado en", out, "·", (code.length / 1024).toFixed(0), "KB");
