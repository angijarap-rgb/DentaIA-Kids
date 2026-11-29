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
