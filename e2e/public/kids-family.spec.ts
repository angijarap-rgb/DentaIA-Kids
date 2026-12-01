import { expect, test } from "playwright/test";
import fixtures from "../isolation/fixtures.json";

const pixel = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNecAAAAASUVORK5CYII=", "base64");
const user = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "family@example.invalid",
  aud: "authenticated",
  email_confirmed_at: "2026-11-29T16:00:00Z",
  app_metadata: {},
  user_metadata: {},
};

test("el acceso desde portada abre el formulario de registro familiar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Comenzar gratis" }).first().click();
  await expect(page).toHaveURL(/\/familia\?modo=registro$/);
  await expect(page.getByRole("heading", { name: "Crea tu cuenta familiar" })).toBeVisible();
});

for (const failure of ["estado", "finalización"] as const) {
  test(`registro familiar permanece cerrado si falla la RPC de ${failure}`, async ({ page }) => {
    await page.route(`${fixtures.kidsSupabaseUrl}/**`, route => {
      const path = new URL(route.request().url()).pathname;
      const headers = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, x-supabase-api-version" };
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      if (path === "/auth/v1/token") return route.fulfill({ headers, json: { user, access_token: "synthetic.access.token", refresh_token: "synthetic-refresh", expires_in: 3600, token_type: "bearer" } });
      if (path === "/auth/v1/user") return route.fulfill({ headers, json: user });
      if (path === "/rest/v1/kids_family_profiles") return route.fulfill({ headers, json: [{ id: "77777777-7777-4777-8777-777777777777", alias: "Menor de prueba", age_group: "6–8 años" }] });
      if (path === "/rest/v1/rpc/kids_family_onboarding_status" && failure === "finalización") {
        return route.fulfill({ headers, json: [{ has_guardian_profile: true, has_minor_profiles: true, onboarding_completed_at: null }] });
      }
      if (path === "/rest/v1/rpc/kids_family_onboarding_status" || path === "/rest/v1/rpc/kids_complete_family_onboarding") {
        return route.fulfill({ status: 500, headers, json: { code: "P0001", message: "RPC unavailable" } });
      }
      return route.abort();
    });
    await page.goto("/familia");
    await page.getByLabel("Correo electrónico").fill(user.email);
    await page.getByLabel("Contraseña").fill("synthetic-password");
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "No pudimos" })).toContainText(failure === "estado" ? "No pudimos comprobar tu registro" : "No pudimos completar tu registro");
    await expect(page.getByRole("navigation", { name: "Familia" })).toHaveCount(0);
    await expect(page.getByText("Menor de prueba")).toHaveCount(0);
  });
}

test("una familia inicia sesión, guarda un perfil y revisa tres imágenes locales", async ({ page }) => {
  const profiles: { id: string; alias: string; age_group: string }[] = [];
  const requests: string[] = [];
  let guardianRegistered = false;
  let onboardingCompleted = false;
  await page.route(`${fixtures.kidsSupabaseUrl}/**`, async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, x-supabase-api-version",
    };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    requests.push(`${method} ${path}`);
    if (path === "/auth/v1/token") {
      return route.fulfill({ headers, json: { user, access_token: "synthetic.access.token", refresh_token: "synthetic-refresh", expires_in: 3600, token_type: "bearer" } });
    }
    if (path === "/auth/v1/user") return route.fulfill({ headers, json: user });
    if (path === "/auth/v1/logout") return route.fulfill({ status: 204, headers });
    if (path === "/rest/v1/rpc/kids_family_onboarding_status") {
      return route.fulfill({ headers, json: [{ has_guardian_profile: guardianRegistered, has_minor_profiles: profiles.length > 0, onboarding_completed_at: onboardingCompleted ? "2026-11-29T16:00:00Z" : null }] });
    }
    if (path === "/rest/v1/rpc/kids_save_guardian_profile") {
      const args = request.postDataJSON();
      expect(args).toEqual({ p_display_name: "Responsable de prueba", p_guardian_consent: true, p_terms_consent: true, p_consent_version: "1.0" });
      guardianRegistered = true;
      return route.fulfill({ status: 204, headers });
    }
    if (path === "/rest/v1/rpc/kids_complete_family_onboarding") {
      expect(guardianRegistered && profiles.length > 0).toBe(true);
      onboardingCompleted = true;
      return route.fulfill({ status: 204, headers });
    }
    if (path === "/rest/v1/kids_family_profiles") {
      if (method === "GET") return route.fulfill({ headers, json: profiles });
      expect(request.postDataJSON()).toEqual({ alias: "Perfil de prueba", age_group: "6–8 años", guardian_relationship: "madre" });
      const profile = { id: "profile-1", ...request.postDataJSON() };
      profiles.push(profile);
      return route.fulfill({ status: 201, headers, json: profile });
    }
    return route.abort();
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/familia");
  await expect(page.getByRole("heading", { name: "Inicia sesión" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Perfiles infantiles" })).toHaveCount(0);
  await page.getByLabel("Correo electrónico").fill(user.email);
  await page.getByLabel("Contraseña").fill("synthetic-password");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await page.getByLabel("Nombre completo").fill("Responsable de prueba");
  await page.getByRole("checkbox", { name: /Declaro ser mayor de edad/ }).check();
  await page.getByRole("checkbox", { name: /Acepto los términos/ }).check();
  await page.getByRole("button", { name: "Confirmar y continuar" }).click();
  await page.getByLabel("Alias del perfil").fill("Perfil de prueba");
  await page.getByLabel("Rango de edad").selectOption("6–8 años");
  await page.getByLabel("Parentesco").selectOption("madre");
  await page.getByRole("button", { name: "Agregar perfil" }).click();
  await expect(page.getByRole("button", { name: "Inicio", exact: true })).toHaveAttribute("aria-current", "page");

  await page.reload();
  await expect(page.getByText("Perfil de prueba").last()).toBeVisible();
  await page.getByRole("button", { name: "Evaluaciones" }).click();
  await page.getByRole("checkbox", { name: "Confirmo que usaré solo imágenes de prueba que no muestran pacientes." }).check();
  await page.getByLabel("Subir desde galería · Frontal").setInputFiles({
    name: "corrupt.png", mimeType: "image/png", buffer: Buffer.from("not a valid image"),
  });
  await expect(page.getByText("No pudimos abrir esta imagen.")).toBeVisible();
  for (const label of ["Frontal", "Lateral derecha", "Lateral izquierda"]) {
    await page.getByLabel(`Subir desde galería · ${label}`).setInputFiles({
      name: "synthetic.png", mimeType: "image/png", buffer: pixel,
    });
  }
  await expect(page.getByText("3 de 3 imágenes listas para revisar.")).toBeVisible();
  await page.getByRole("button", { name: "Revisión local (sin envío)" }).click();
  await expect(page.getByText("Revisión local · sin inferencia")).toBeVisible();
  await page.getByRole("button", { name: "Quitar foto · Frontal" }).click();
  await expect(page.getByRole("button", { name: "Revisión local (sin envío)" })).toBeDisabled();
  expect(requests.filter(request => request.startsWith("POST") && !request.endsWith("/rpc/kids_family_onboarding_status"))).toEqual([
    "POST /auth/v1/token", "POST /rest/v1/rpc/kids_save_guardian_profile",
    "POST /rest/v1/kids_family_profiles", "POST /rest/v1/rpc/kids_complete_family_onboarding",
  ]);
  expect(requests.filter(request => request === "POST /rest/v1/rpc/kids_family_onboarding_status").length).toBeGreaterThanOrEqual(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Inicia sesión" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Perfiles infantiles" })).toHaveCount(0);
});

test("familia comparte una captura sintética, odontología la revisa y la familia revoca el acceso", async ({ browser, baseURL }) => {
  test.setTimeout(60_000);
  const professional = { ...user, id: "33333333-3333-4333-8333-333333333333", app_metadata: { kids_role: "professional" } };
  const profile = { id: "77777777-7777-4777-8777-777777777777", alias: "Perfil sintético", age_group: "6–8 años" };
  const timestamp = "2026-11-29T16:00:00Z";
  const uploads = new Set<string>();
  const entries: Record<string, unknown>[] = [];
  let shared = false;
  let capture: { id: string; profile_id: string; submitted_at?: string; reviewed_at?: string; review_note?: string } | undefined;

  async function openPortal(account: typeof user, isProfessional: boolean) {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();
    await page.route(`${fixtures.kidsSupabaseUrl}/**`, async route => {
      const request = route.request();
      const method = request.method();
      const path = new URL(request.url()).pathname;
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, x-supabase-api-version, x-upsert, cache-control",
      };
      if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
      const send = (json: unknown, status = 200) => route.fulfill({ status, headers, json });
      if (path === "/auth/v1/token") {
        return send({ user: account, access_token: "synthetic.access.token", refresh_token: "synthetic-refresh", expires_in: 3600, token_type: "bearer" });
      }
      if (path === "/auth/v1/user") return send(account);
      if (path.endsWith("/rpc/kids_family_onboarding_status") && !isProfessional) {
        return send([{ has_guardian_profile: true, has_minor_profiles: true, onboarding_completed_at: timestamp }]);
      }
      const allowed = !isProfessional || shared;
      if (path.endsWith("/kids_family_profiles")) return send(allowed ? [profile] : []);
      if (path.endsWith("/kids_professional_access")) return send(shared ? [{ professional_id: professional.id }] : []);
      if (path.endsWith("/rpc/kids_set_professional_access")) {
        const args = request.postDataJSON();
        expect(args.profile).toBe(profile.id);
        expect(args.professional).toBe(professional.id);
        shared = args.enabled;
        return route.fulfill({ status: 204, headers });
      }
      if (path.endsWith("/kids_captures")) {
        if (method === "GET") return send(allowed && capture?.submitted_at ? [capture] : []);
        capture = request.postDataJSON();
        return route.fulfill({ status: 201, headers });
      }
      if (path.startsWith("/storage/v1/object/")) {
        const file = path.split("/").at(-1) ?? "";
        if (method === "POST") { uploads.add(file); return send({ Key: file }); }
        if (method === "GET" && allowed && uploads.has(file)) {
          return route.fulfill({ headers, contentType: "image/png", body: pixel });
        }
      }
      if (path.endsWith("/rpc/kids_submit_capture_with_consent") && capture) {
        expect(request.postDataJSON()).toEqual({ capture: capture.id, storage_consent: true });
        expect(uploads.size).toBe(3);
        capture.submitted_at = timestamp;
        return route.fulfill({ status: 204, headers });
      }
      if (path.endsWith("/rpc/kids_review_capture") && capture && allowed) {
        capture.reviewed_at = timestamp;
        capture.review_note = request.postDataJSON().note;
        return route.fulfill({ status: 204, headers });
      }
      if (path.endsWith("/kids_tooth_history")) {
        if (method === "GET") return send(allowed ? entries : []);
        entries.unshift({ ...request.postDataJSON(), id: entries.length + 1, created_at: timestamp });
        return route.fulfill({ status: 201, headers });
      }
      return route.abort();
    });
    await page.goto(isProfessional ? "/profesional/kids" : "/familia");
    await page.getByLabel("Correo electrónico").fill(account.email);
    await page.getByLabel("Contraseña").fill("synthetic-password");
    await page.getByRole("button", { name: "Ingresar" }).click();
    return { page, context };
  }

  const familyPortal = await openPortal(user, false);
  const dentistPortal = await openPortal(professional, true);
  try {
    const family = familyPortal.page;
    const dentist = dentistPortal.page;
    await expect(family.getByRole("button", { name: "Inicio", exact: true })).toHaveAttribute("aria-current", "page");
    await family.getByRole("button", { name: "Evaluaciones", exact: true }).click();
    await expect(dentist.getByText("Sin pacientes autorizados")).toBeVisible();
    await family.getByRole("checkbox", { name: /Confirmo que usaré/ }).check();
    for (const label of ["Frontal", "Lateral derecha", "Lateral izquierda"]) {
      await family.getByLabel(`Subir desde galería · ${label}`).setInputFiles({
        name: "synthetic.png", mimeType: "image/png", buffer: pixel,
      });
    }
    await expect(family.getByText("3 de 3 imágenes listas")).toBeVisible();
    await expect(family.getByRole("button", { name: "Guardar captura de prueba" })).toBeDisabled();
    await family.getByRole("checkbox", { name: /Autorizo guardar/ }).check();
    await family.getByRole("button", { name: "Guardar captura de prueba" }).click();
    await expect(family.getByText("Captura guardada", { exact: true })).toBeVisible();
    await family.getByRole("button", { name: "Privacidad" }).click();
    await family.getByLabel("Código profesional").fill(professional.id);
    await family.getByRole("checkbox", { name: /Autorizo al odontólogo/ }).check();
    await family.getByRole("button", { name: "Compartir perfil" }).click();
    await expect(family.getByText("Acceso concedido.")).toBeVisible();
    await dentist.getByRole("button", { name: "Actualizar accesos" }).click();
    await dentist.getByRole("button", { name: "Pacientes", exact: true }).click();
    await dentist.getByRole("button", { name: "Ver expediente" }).click();
    await dentist.getByRole("button", { name: /2026/ }).click();
    await expect(dentist.getByAltText("Fotografía de prueba · Frontal")).toBeVisible();
    await dentist.getByLabel("Nota de revisión de prueba").fill("Revisión sintética");
    await dentist.getByRole("button", { name: "Completar revisión" }).click();
    await expect(dentist.getByText("Revisión guardada.")).toBeVisible();
    await dentist.getByRole("button", { name: /Pieza 54:/ }).click();
    await dentist.getByLabel("Estado de la pieza").selectOption("reviewed");
    await dentist.getByLabel("Nota por pieza de prueba").fill("Registro sintético de la pieza");
    await dentist.getByRole("button", { name: "Registrar en odontograma" }).click();
    await expect(dentist.getByText("Registro de pieza guardado.")).toBeVisible();
    await family.getByRole("button", { name: "Historial" }).click();
    await family.getByRole("button", { name: "Actualizar historial" }).click();
    await family.getByRole("button", { name: /2026/ }).click();
    await expect(family.getByText("Revisión profesional de prueba: Revisión sintética")).toBeVisible();
    await family.getByRole("button", { name: /Pieza 54:/ }).click();
    await expect(family.getByText("Registro sintético de la pieza")).toBeVisible();
    await family.getByRole("button", { name: "Privacidad" }).click();
    await family.getByRole("button", { name: "Revocar acceso" }).click();
    await expect(family.getByText("Acceso revocado.")).toBeVisible();
    await dentist.getByRole("button", { name: "Actualizar accesos" }).click();
    await expect(dentist.getByText("Sin pacientes autorizados")).toBeVisible();
    await expect(dentist.getByRole("heading", { name: "Odontograma 2D" })).toHaveCount(0);
    await expect(dentist.getByText("Registro sintético de la pieza")).toHaveCount(0);
    await expect(dentist.getByText("Revisión sintética")).toHaveCount(0);
    await dentist.getByRole("button", { name: "Odontograma" }).click();
    await expect(dentist.getByText("Sin pacientes autorizados")).toBeVisible();
    await expect(dentist.getByText("Registro sintético de la pieza")).toHaveCount(0);
  } finally {
    await Promise.all([familyPortal.context.close(), dentistPortal.context.close()]);
  }
});
