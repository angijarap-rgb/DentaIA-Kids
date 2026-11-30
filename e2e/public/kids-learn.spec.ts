import { expect, test } from "playwright/test";

test("Learn: misiones, temporizador, pausa y recompensa de práctica", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api/") || !["127.0.0.1", "localhost"].includes(url.hostname)) requests.push(request.url());
  });
  await page.goto("/kids/learn");
  await expect(page.getByText(/perfil ficticio/)).toBeVisible();
  await page.getByRole("button", { name: "¡Empezar misión!" }).click();
  await expect(page.getByRole("timer")).toHaveText("2:00");
  await page.getByRole("button", { name: "Pausar" }).click();
  const paused = await page.getByRole("timer").textContent();
  await page.waitForTimeout(1200);
  await expect(page.getByRole("timer")).toHaveText(paused ?? "");
  await page.getByRole("button", { name: "Reanudar" }).click();
  await page.getByRole("button", { name: "¡Terminé!" }).click();
  await expect(page.getByRole("heading", { name: "¡Lo lograste!" })).toBeVisible();
  await expect(page.getByText(/Insignia de práctica: Muelas brillantes/)).toBeVisible();
  await page.getByRole("button", { name: "Volver a mis actividades" }).click();
  await expect(page.getByText("1 de 6 actividades exploradas en esta sesión.")).toBeVisible();
  expect(requests).toEqual([]);
});

test("Learn: lección y explorador FDI navegables", async ({ page }) => {
  await page.goto("/kids/learn");
  await page.getByRole("button", { name: /¿Por qué se caen los dientes?/ }).click();
  await expect(page.getByText("Paso 1 de 5")).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Siguiente paso" }).click();
  await expect(page.getByText("Paso 5 de 5")).toBeVisible();
  await page.getByRole("button", { name: "Terminar actividad" }).click();
  await page.getByRole("button", { name: "Volver a mis actividades" }).click();
  await page.getByRole("button", { name: /Conoce tus dientes/ }).click();
  await expect(page.getByRole("group", { name: "Piezas dentales" }).getByRole("button", { name: "36" })).toHaveCount(0);
  await page.getByRole("group", { name: "Piezas dentales" }).getByRole("button", { name: "55" }).click();
  await expect(page.getByRole("heading", { name: "Pieza 55" })).toBeVisible();
});

test("Learn: alimentos y cuestionario completan el progreso", async ({ page }) => {
  await page.goto("/kids/learn");
  await page.getByRole("button", { name: /¿Qué comen tus dientes?/ }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole("button", { name: "Más a menudo" }).click();
    await page.getByRole("button", { name: i === 9 ? "Terminar actividad" : "Siguiente alimento" }).click();
  }
  await page.getByRole("button", { name: "Volver a mis actividades" }).click();
  await page.getByRole("button", { name: /¿Cuánto sabes?/ }).click();
  for (let i = 0; i < 5; i++) {
    await page.locator(".learn-interactive-options button").first().click();
    await page.getByRole("button", { name: i === 4 ? "Ver mi progreso" : "Siguiente pregunta" }).click();
  }
  await expect(page.getByText("2 de 6 actividades exploradas.")).toBeVisible();
});

test("enlace público al espacio infantil abre Learn sin servicios", async ({ page }) => {
  await page.goto("/kids/demo?destino=espacio-infantil");
  await expect(page).toHaveURL(/\/kids\/learn$/);
  await expect(page.getByRole("heading", { name: "¡Hola! Soy Denti." })).toBeVisible();
});

test("salida infantil requiere mantener presionado y conserva una alternativa accesible", async ({ page }) => {
  await page.goto("/kids/learn");
  const exit = page.getByRole("button", { name: "Mantén presionado para volver con un adulto" });
  await exit.click();
  await expect(page).toHaveURL(/\/kids\/learn$/);
  await expect(page.getByRole("link", { name: "Salir de la demostración" })).toHaveAttribute("href", "/");
  const bounds = await exit.boundingBox();
  if (!bounds) throw new Error("Control de salida no visible");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect(page).toHaveURL("/");
  await page.mouse.up();
});

for (const width of [1440, 768, 390, 320]) {
  test(`Learn sin desbordamiento a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/kids/learn");
    await expect(page.getByRole("heading", { name: "¡Hola! Soy Denti." })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });
}
