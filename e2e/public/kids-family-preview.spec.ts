import { expect, test } from "playwright/test";

const route = "/kids/familia-preview";

test("panel familiar navega entre perfiles, historial, odontograma y permisos sin llamadas externas", async ({ page }) => {
  const external: string[] = [];
  page.on("request", request => { const url = new URL(request.url()); if (url.pathname.startsWith("/api/") || !["127.0.0.1", "localhost"].includes(url.hostname)) external.push(request.url()); });
  await page.goto(route);
  await expect(page.getByRole("heading", { name: "Hola, Carla" })).toBeVisible();
  await page.getByRole("group", { name: "Seleccionar perfil infantil" }).getByRole("button", { name: /Mateo/ }).click();
  await expect(page.getByText("Esto es lo más importante sobre Mateo hoy.")).toBeVisible();
  await page.getByRole("navigation", { name: "Familia" }).getByRole("button", { name: "Mis hijos" }).click();
  await expect(page.getByRole("heading", { name: "Cada sonrisa tiene su espacio" })).toBeVisible();
  await page.getByRole("button", { name: "Editar" }).first().click();
  await page.getByRole("textbox", { name: "Nombre o apodo" }).fill("Sofi demo");
  await page.getByRole("button", { name: /Guardar y continuar/ }).click();
  await expect(page.getByRole("heading", { name: "Sofi demo" })).toBeVisible();
  await page.getByRole("navigation", { name: "Familia" }).getByRole("button", { name: /Odontograma/ }).click();
  await expect(page.getByRole("heading", { name: /Odontograma de/ })).toBeVisible();
  await page.getByRole("button", { name: /Pieza 54/ }).click();
  await expect(page.getByRole("heading", { name: "Pieza 54" })).toBeVisible();
  await page.getByRole("button", { name: "3D ilustrativo" }).click();
  await expect(page.getByRole("region", { name: "Visor dental 3D ilustrativo" })).toBeVisible();
  await expect(page.getByLabel("Pieza FDI")).toHaveValue("54");
  await page.getByLabel("Pieza FDI").selectOption("55");
  await expect(page.getByRole("heading", { name: "Pieza 55", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Superior", exact: true }).click();
  await expect(page.getByRole("button", { name: "Superior", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Solo dientes", exact: true }).click();
  await page.getByRole("navigation", { name: "Familia" }).getByRole("button", { name: /Privacidad/ }).click();
  await expect(page.getByRole("heading", { name: /Acceso a la información/ })).toBeVisible();
  expect(external).toEqual([]);
});

test("registro, recuperación y onboarding funcionan como demostración", async ({ page }) => {
  await page.goto(`${route}#acceso`);
  await expect(page.getByRole("heading", { name: "Crea tu cuenta de tutor" })).toBeVisible();
  await page.getByRole("textbox", { name: "Nombre y apellido" }).fill("Carla Demo");
  await page.getByRole("textbox", { name: "Correo electrónico" }).fill("carla@example.test");
  await page.getByLabel("Contraseña").fill("clave-segura-demo");
  await page.getByRole("checkbox", { name: /Soy madre/ }).check();
  await page.getByRole("checkbox", { name: /Acepto los términos/ }).check();
  await page.getByRole("button", { name: /Crear cuenta/ }).click();
  await expect(page.getByRole("heading", { name: "Registra a tu hijo o hija" })).toBeVisible();
  await page.getByRole("textbox", { name: "Nombre o apodo" }).fill("Luna demo");
  await page.getByRole("combobox", { name: "Rango de edad" }).selectOption("6–8 años");
  await page.getByRole("button", { name: /Guardar y continuar/ }).click();
  await expect(page.getByRole("heading", { name: "Hola, Carla" })).toBeVisible();
  await expect(page.getByText("Luna demo").first()).toBeVisible();
});

test("captura guiada valida archivos, revisa tres vistas y registra solo metadatos demo", async ({ page }) => {
  await page.goto(`${route}#captura`);
  await page.getByRole("checkbox", { name: /Guardar fotografías/ }).check();
  await page.getByRole("button", { name: /Continuar/ }).click();
  await page.getByRole("button", { name: /Continuar a fotos/ }).click();
  await expect(page.getByRole("heading", { name: "Captura guiada" })).toBeVisible();
  for (const [index, name] of ["Frontal", "Lateral derecha", "Lateral izquierda"].entries()) {
    await page.getByRole("button", { name: name, exact: true }).click();
    await page.locator('label:has-text("Subir desde galería") input').setInputFiles({ name: `${index}.png`, mimeType: "image/png", buffer: Buffer.from("synthetic-image") });
  }
  await page.getByRole("button", { name: /Revisar 3 de 3 fotos/ }).click();
  await expect(page.getByText("Sin análisis clínico")).toBeVisible();
  await page.getByRole("button", { name: /Guardar demo/ }).click();
  await expect(page.getByRole("heading", { name: "Las tres vistas están listas" })).toBeVisible();
  await page.getByRole("button", { name: "Ver historial" }).click();
  await expect(page.getByRole("heading", { name: "Historial de Sofía" })).toBeVisible();
});

test("permisos y estados alternativos son reversibles sin servicios", async ({ page }) => {
  await page.goto(`${route}#permisos`);
  await expect(page.getByText("Dra. Lucía Rojas")).toBeVisible();
  await page.getByRole("button", { name: "Revocar acceso" }).click();
  await expect(page.getByText("No has compartido este perfil.")).toBeVisible();
  await page.goto(`${route}#estados`);
  await page.getByRole("button", { name: "Error", exact: true }).click();
  await expect(page.locator(".family-status").getByRole("alert")).toContainText("No pudimos cargar esta vista");
  await page.getByRole("button", { name: "Reintentar" }).click();
  await expect(page.getByRole("heading", { name: "Comprueba los estados del flujo" })).toBeVisible();
});

test("menú móvil deja accesibles privacidad, historial y acceso", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  const more = page.getByRole("navigation", { name: "Navegación familiar móvil" }).getByRole("button", { name: "Más opciones" });
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Privacidad y permisos" }).click();
  await expect(page.getByRole("heading", { name: /Acceso a la información/ })).toBeVisible();
  await more.click();
  await page.getByRole("button", { name: "Acceso y onboarding" }).click();
  await expect(page.getByRole("heading", { name: "Crea tu cuenta de tutor" })).toBeVisible();
});

test("Aprender abre Learn tras integrar PR #4", async ({ page }) => {
  await page.goto(route);
  await page.getByRole("navigation", { name: "Familia" }).getByRole("link", { name: /Aprender/ }).click();
  await expect(page).toHaveURL(/\/kids\/learn$/);
  await expect(page.getByRole("heading", { name: "¡Hola! Soy Denti." })).toBeVisible();
});

test("directorio filtra por radio y conserva el profesional al solicitar cita", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: -12.1219, longitude: -77.0297 });
  await page.goto(`${route}#directorio`);
  await page.getByRole("button", { name: /Usar mi ubicación/ }).click();
  await page.getByRole("combobox", { name: "Radio de búsqueda" }).selectOption("5");
  await expect(page.getByRole("heading", { name: "Dra. Lucía Rojas" })).toBeVisible();
  await page.getByRole("tab", { name: /Mapa/ }).click();
  await expect(page.getByRole("region", { name: /Mapa de distritos/ })).toBeVisible();
  await page.getByRole("tab", { name: /Lista/ }).click();
  await page.getByRole("button", { name: "Cita", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: /Solicitar cita/ })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Profesional" })).toHaveValue("dir-001");
});

for (const width of [1440, 768, 390, 320]) {
  test(`familia sin desbordamiento horizontal a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await expect(page.getByRole("heading", { name: "Hola, Carla" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
