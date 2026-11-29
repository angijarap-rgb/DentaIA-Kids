import { expect, test } from "playwright/test";

test("experiencias Kids usan únicamente datos sintéticos sin API", async ({ page }, testInfo) => {
  const apiRequests: string[] = [];
  page.on("request", request => { if (new URL(request.url()).pathname.startsWith("/api/")) apiRequests.push(request.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto("/desarrollo/kids-preview");
  expect(response?.status()).toBe(200);
  await expect(page.getByText("DEMOSTRACIÓN · DATOS SINTÉTICOS")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Perfil infantil A" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("kids-preview-mobile.png"), fullPage: true });
  await page.getByRole("tab", { name: "Niños" }).click();
  await expect(page.getByRole("heading", { name: "Aprender con Denti" })).toBeVisible();
  await page.getByRole("tab", { name: "Profesionales" }).click();
  await expect(page.getByText("Sin expedientes ni datos clínicos.").first()).toBeVisible();
  await page.getByRole("tab", { name: "Planes" }).click();
  await expect(page.getByText("Vista preliminar; no hay pagos ni suscripción activa")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("heading", { name: "Experiencias DentaIA Kids" }).click();
  await page.screenshot({ path: testInfo.outputPath("kids-preview-desktop.png"), fullPage: true });
  expect(apiRequests).toEqual([]);
});
