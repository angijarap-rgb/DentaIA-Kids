/**
 * DentaIA Kids — QA visual reproducible (no corre en CI por defecto)
 * Para ejecutar: npx playwright test e2e/public/kids-qa-visual.spec.ts --config=e2e/playwright.config.ts
 * Genera evidencias en output/playwright/closing-qa/screens/
 * Ninguna ruta aquí contacta servicios reales.
 */
import { test } from "playwright/test";
import path from "path";
import fs from "fs";

const BASE = "http://localhost:3000";
const OUT = path.resolve(__dirname, "../../output/playwright/closing-qa/screens");

test.beforeAll(() => { fs.mkdirSync(OUT, { recursive: true }); });

type Page = import("playwright/test").Page;

async function goTo(page: Page, url: string, waitMs = 1800) {
  await page.goto(BASE + url);
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(waitMs);
}

async function snap(page: Page, name: string) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
}

async function clickButton(page: Page, label: RegExp | string, timeout = 4000) {
  await page.locator("button").filter({ hasText: label }).first().click({ timeout }).catch(() => {});
  await page.waitForTimeout(400);
}

async function clickNav(page: Page, label: RegExp) {
  await page.locator("nav button").filter({ hasText: label }).first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(600);
}

// ─── Autenticación — formularios reales ─────────────────────────────────────

test.describe("registro y acceso", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("R01 — registro familiar", async ({ page }) => {
    await goTo(page, "/familia?modo=registro");
    await snap(page, "R01-registro-familiar-desktop");
  });

  test("R02 — login familiar", async ({ page }) => {
    await goTo(page, "/familia");
    await snap(page, "R02-login-familiar-desktop");
  });

  test("R03 — registro profesional", async ({ page }) => {
    await goTo(page, "/profesional/kids?modo=registro");
    await snap(page, "R03-registro-profesional-desktop");
  });

  test("R04 — login profesional", async ({ page }) => {
    await goTo(page, "/profesional/kids");
    await snap(page, "R04-login-profesional-desktop");
  });
});

// ─── Portal familiar — demo ─────────────────────────────────────────────────

test.describe("portal familiar demo", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("F01 — panel principal", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await snap(page, "F01-familia-panel-desktop");
  });

  test("F02 — pantalla acceso y onboarding", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await page.locator(".family-sidebar-bottom button").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "F02-familia-acceso-desktop");
  });

  test("F03 — perfiles", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /mis hijos/i);
    await snap(page, "F03-familia-perfiles-desktop");
  });

  test("F04 — evaluaciones (captura guiada)", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /evaluaciones/i);
    await snap(page, "F04-familia-captura-desktop");
  });

  test("F05 — historial", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /historial/i);
    await snap(page, "F05-familia-historial-desktop");
  });

  test("F06 — resultado ML (pantalla resultado)", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /historial/i);
    await page.waitForTimeout(400);
    // Navegar a resultado directamente
    await page.locator("nav button").filter({ hasText: /panel|dashboard/i }).first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(300);
    // Desde el panel hay un link "Ver estado →" si existe captura
    await clickButton(page, /ver estado/i);
    await snap(page, "F06-familia-resultado-desktop");
  });

  test("F07 — odontograma 2D", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /odontograma/i);
    await snap(page, "F07-familia-odontograma2d-desktop");
  });

  test("F08 — odontograma 3D", async ({ page }) => {
    test.setTimeout(30000);
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /odontograma/i);
    await page.locator("button").filter({ hasText: /3D/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(3000);
    await snap(page, "F08-familia-odontograma3d-desktop");
  });

  test("F09 — directorio profesional", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /directorio/i);
    await snap(page, "F09-familia-directorio-desktop");
  });

  test("F10 — citas y teleconsultas", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /citas/i);
    await snap(page, "F10-familia-citas-desktop");
  });

  test("F11 — privacidad y permisos", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /privacidad/i);
    await snap(page, "F11-familia-permisos-desktop");
  });

  test("F12 — documentos legales", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /documentos/i);
    await snap(page, "F12-familia-documentos-desktop");
  });

  test("F13 — plan Pro activo", async ({ page }) => {
    test.setTimeout(35000);
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /mi cuenta/i);
    await page.locator('button[role="tab"]').filter({ hasText: /mi plan/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await snap(page, "F13-familia-plan-pro-desktop");
  });

  test("F14 — vista experiencia Free", async ({ page }) => {
    test.setTimeout(35000);
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /mi cuenta/i);
    await page.locator('button[role="tab"]').filter({ hasText: /mi plan/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await page.locator("button").filter({ hasText: /experiencia free/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await snap(page, "F14-familia-plan-free-desktop");
  });

  test("F15 — comparación 4 planes", async ({ page }) => {
    test.setTimeout(35000);
    await goTo(page, "/kids/familia-preview");
    await clickNav(page, /mi cuenta/i);
    await page.locator('button[role="tab"]').filter({ hasText: /mi plan/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await page.locator("button").filter({ hasText: /comparar/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "F15-familia-plan-comparacion-desktop");
  });

  test("F16 — Denti Family abierto", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await page.locator(".denti-family-launcher").click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(600);
    await snap(page, "F16-familia-denti-family-desktop");
  });
});

// ─── Portal profesional — demo ───────────────────────────────────────────────

test.describe("portal profesional demo", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("P01 — estado pendiente (registro enviado)", async ({ page }) => {
    await goTo(page, "/kids/profesional-preview");
    // Cambiar a modo registro y enviar formulario → muestra "Verificación pendiente"
    await page.locator("button").filter({ hasText: /registrarme como profesional/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(300);
    await page.locator('input[name="name"]').fill("Dra. Carmen Valdivia", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="specialty"]').fill("Odontopediatría", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="cop"]').fill("12345", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="email"]').fill("demo@dentaia.com", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="password"]').fill("Demo123456!", { timeout: 3000 }).catch(() => {});
    await page.locator('input[type="checkbox"]').first().check({ timeout: 3000 }).catch(() => {});
    await page.locator('button[type="submit"]').first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await snap(page, "P01-profesional-pendiente-desktop");
  });

  test("P02 — estado verificado y dashboard", async ({ page }) => {
    test.setTimeout(30000);
    await goTo(page, "/kids/profesional-preview");
    await page.locator('input[name="email"]').fill("demo@dentaia.com", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="password"]').fill("Demo123456!", { timeout: 3000 }).catch(() => {});
    await page.locator('button[type="submit"]').first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.locator("button").filter({ hasText: /explorar/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(600);
    await snap(page, "P02-profesional-dashboard-desktop");
  });

  test("P03 — Denti Clinical abierto", async ({ page }) => {
    test.setTimeout(30000);
    await goTo(page, "/kids/profesional-preview");
    await page.locator('input[name="email"]').fill("demo@dentaia.com", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="password"]').fill("Demo123456!", { timeout: 3000 }).catch(() => {});
    await page.locator('button[type="submit"]').first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.locator("button").filter({ hasText: /explorar/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(600);
    await page.locator(".prof-denti-launcher").click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "P03-profesional-denti-clinical-desktop");
  });

  test("P04 — plan profesional Free", async ({ page }) => {
    test.setTimeout(35000);
    await goTo(page, "/kids/profesional-preview");
    await page.locator('input[name="email"]').fill("demo@dentaia.com", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="password"]').fill("Demo123456!", { timeout: 3000 }).catch(() => {});
    await page.locator('button[type="submit"]').first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.locator("button").filter({ hasText: /explorar/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator("nav button").filter({ hasText: /cuenta/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator('button[role="tab"]').filter({ hasText: /mi plan/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await snap(page, "P04-profesional-plan-desktop");
  });

  test("P05 — plan profesional Pro (vista Pro)", async ({ page }) => {
    test.setTimeout(35000);
    await goTo(page, "/kids/profesional-preview");
    await page.locator('input[name="email"]').fill("demo@dentaia.com", { timeout: 3000 }).catch(() => {});
    await page.locator('input[name="password"]').fill("Demo123456!", { timeout: 3000 }).catch(() => {});
    await page.locator('button[type="submit"]').first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.locator("button").filter({ hasText: /explorar/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator("nav button").filter({ hasText: /cuenta/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator('button[role="tab"]').filter({ hasText: /mi plan/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await page.locator("button").filter({ hasText: /ver.*pro/i }).first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(400);
    await snap(page, "P05-profesional-plan-pro-desktop");
  });
});

// ─── DentaIA Learn ───────────────────────────────────────────────────────────

test.describe("learn", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("L01 — Learn home", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await snap(page, "L01-learn-home-desktop");
  });

  test("L02 — temporizador de cepillado", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await clickButton(page, /empezar misión/i);
    await page.waitForTimeout(400);
    await snap(page, "L02-learn-timer-desktop");
  });

  test("L03 — explorador dental FDI (pieza seleccionada)", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await page.locator(".learn-activity").filter({ hasText: /dientes/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(600);
    // Clic en un diente del explorador FDI
    await page.locator("[data-fdi], .fdi-tooth, .learn-tooth-btn").first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "L03-learn-explorador-fdi-desktop");
  });

  test("L04 — clasificador de alimentos", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await page.locator(".learn-activity").filter({ hasText: /alimentos/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "L04-learn-alimentos-desktop");
  });

  test("L05 — cuestionario dental", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await page.locator(".learn-activity").filter({ hasText: /sab/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "L05-learn-quiz-desktop");
  });

  test("L06 — Denti Kids widget abierto", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await page.locator(".denti-kids-launcher").click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await snap(page, "L06-learn-denti-kids-desktop");
  });
});

// ─── Vistas móviles ──────────────────────────────────────────────────────────

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("M01 — landing mobile", async ({ page }) => {
    await goTo(page, "/");
    await snap(page, "M01-landing-mobile");
  });

  test("M02 — registro familiar mobile", async ({ page }) => {
    await goTo(page, "/familia?modo=registro");
    await snap(page, "M02-registro-familiar-mobile");
  });

  test("M03 — portal familiar panel mobile", async ({ page }) => {
    await goTo(page, "/kids/familia-preview");
    await snap(page, "M03-familia-panel-mobile");
  });

  test("M04 — Learn home mobile", async ({ page }) => {
    await goTo(page, "/kids/learn");
    await snap(page, "M04-learn-mobile");
  });

  test("M05 — comparación planes mobile (scroll hasta columnas profesionales)", async ({ page }) => {
    test.setTimeout(35000);
    await goTo(page, "/kids/familia-preview");
    await page.locator(".family-mobile-nav button[aria-label='Más opciones']").first().click({ timeout: 5000 }).catch(async () => {
      await page.locator(".family-mobile-nav button").last().click({ timeout: 3000 }).catch(() => {});
    });
    await page.waitForTimeout(400);
    await page.locator(".family-mobile-more button").filter({ hasText: /cuenta/i }).first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator('button[role="tab"]').filter({ hasText: /mi plan/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    await page.locator("button").filter({ hasText: /comparar/i }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(600);
    // Desplazar horizontalmente hasta columnas profesionales
    const table = page.locator(".plan-comparison-table, [class*='plan-comparison'], [class*='comparison']").first();
    await table.evaluate(el => { el.scrollLeft = el.scrollWidth; }).catch(() => {});
    await page.waitForTimeout(400);
    await snap(page, "M05-plan-comparacion-prof-mobile");
  });
});
