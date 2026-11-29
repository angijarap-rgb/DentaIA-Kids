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
