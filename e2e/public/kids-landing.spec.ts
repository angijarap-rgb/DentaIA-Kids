import { expect, test } from "playwright/test";

test("landing Kids, navegación y CTA de demostración aisladas", async ({ page }) => {
  const external: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api/") || !["127.0.0.1", "localhost"].includes(url.hostname)) external.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Cuidamos sus sonrisas mientras crecen/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Planes" })).toHaveAttribute("href", "#planes");
  await expect(page.getByRole("link", { name: "Comenzar gratis" }).first()).toHaveAttribute("href", "/familia?modo=registro");
  await expect(page.getByRole("link", { name: "Soy odontólogo" }).first()).toHaveAttribute("href", "/profesional/kids");
  await page.getByRole("link", { name: "Explorar el espacio infantil" }).click();
  await expect(page).toHaveURL(/\/kids\/demo\?destino=espacio-infantil/);
  expect(external).toEqual([]);
});

test("menú móvil y secciones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator('[aria-controls="kids-main-nav"]');
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Aprender" }).click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page).toHaveURL(/#aprender$/);
});

test("visor 3D, denticiones y selección de piezas FDI", async ({ page }) => {
  await page.goto("/");
  const viewer = page.getByRole("region", { name: "Visor dental 3D ilustrativo" });
  await expect(viewer.getByRole("button", { name: "Mixta" })).toHaveAttribute("aria-pressed", "true");
  await viewer.getByRole("button", { name: "Temporal" }).click();
  await expect(viewer.getByRole("button", { name: "Temporal" })).toHaveAttribute("aria-pressed", "true");
  await viewer.getByRole("button", { name: "Mixta" }).click();
  await expect(viewer.getByRole("button", { name: "Mixta" })).toHaveAttribute("aria-pressed", "true");
  await expect(viewer.getByText(/Pieza 16:/)).toBeVisible();
  await viewer.getByLabel("Pieza FDI").selectOption("11");
  await expect(viewer.getByText(/Pieza 11:/)).toBeVisible();
  await viewer.getByRole("button", { name: "Acercar" }).click();
  await viewer.getByRole("button", { name: "Alejar" }).click();
  await viewer.getByRole("button", { name: "Rotar" }).click();
  const canvas = viewer.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas 3D no disponible");
  await page.mouse.move(bounds.x + bounds.width * .4, bounds.y + bounds.height * .5);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .7, bounds.y + bounds.height * .5, { steps: 8 });
  await page.mouse.up();
  await canvas.hover();
  await page.mouse.wheel(0, -180);
  await viewer.getByRole("button", { name: "Restablecer" }).click();
  await viewer.getByRole("button", { name: "Permanente" }).click();
  await expect(viewer.getByText(/Pieza 36:/)).toBeVisible();
  await expect(viewer.locator("canvas")).toBeVisible();
});

test("alternativa accesible sin WebGL conserva la exploración FDI", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");
  const viewer = page.getByRole("region", { name: "Visor dental 3D ilustrativo" });
  await expect(viewer.getByText("Vista 3D no disponible en este dispositivo")).toBeVisible();
  await expect(viewer.getByRole("img", { name: /Ilustración frontal/ })).toBeVisible();
  await viewer.getByRole("button", { name: "Mixta" }).click();
  await viewer.getByLabel("Pieza FDI").selectOption("11");
  await expect(viewer.getByText(/Pieza 11:/)).toBeVisible();
});

test("planes, Denti y preguntas accesibles", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Para odontólogos" }).click();
  await expect(page.getByRole("tab", { name: "Para odontólogos" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "Professional Premium" })).toBeVisible();
  await page.getByRole("button", { name: "Abrir Denti" }).click();
  await expect(page.getByRole("dialog", { name: "Denti educativo" })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar Denti" }).last().click();
  await page.getByText("¿El modelo 3D es la boca de mi hijo?").click();
  await expect(page.getByText("Es una ilustración educativa sin datos clínicos.")).toBeVisible();
});

for (const width of [1440, 768, 390, 320]) {
  test(`sin desbordamiento horizontal a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
