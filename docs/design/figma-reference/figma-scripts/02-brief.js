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
