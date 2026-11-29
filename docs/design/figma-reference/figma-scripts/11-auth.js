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
