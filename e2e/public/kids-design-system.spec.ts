import { expect, test } from "playwright/test";

test("catálogo Kids: controles, teclado y diseño móvil sin servicios", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto("/desarrollo/design-system");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Fundación visual" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cargando" })).toBeDisabled();
  await expect(page.getByRole("textbox", { name: "Correo" })).toHaveAttribute("aria-invalid", "true");
  await page.getByRole("button", { name: "Abrir diálogo" }).click();
  await expect(page.getByRole("dialog", { name: "Ejemplo de diálogo" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Ejemplo de diálogo" })).not.toBeVisible();
  await page.getByRole("tab", { name: "Familia" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Profesional" })).toHaveAttribute("aria-selected", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await page.evaluate(async () => { await document.fonts.ready; return ["Figtree", "Fraunces", "Nunito"].map(name => [...document.fonts].some(font => font.family === name && font.status === "loaded")); })).toEqual([true, true, true]);
  await page.getByRole("heading", { name: "Fundación visual" }).click();
  await page.screenshot({ path: testInfo.outputPath("kids-mobile.png"), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole("heading", { name: "Controles" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("kids-desktop.png"), fullPage: true });
});
