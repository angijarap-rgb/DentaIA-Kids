# DentaIA Kids · Constructor (plugin de desarrollo para Figma)

Este plugin construye en tu archivo **DentaIA Kids** todo lo preparado: componentes compuestos, brief, auditoría, sitemap, unas 40 pantallas, 21 estados, conexiones del prototipo y handoff.
Corre dentro de tu app de Figma, así que **no usa el cupo de llamadas del conector**.

> Solo funciona en el archivo `DentaIA Kids` (figma.com/design/EPdo9IhnuBZQ1dcdO5nF93), porque usa los IDs de los componentes que ya existen ahí.

## Instalar (una sola vez)

1. Abre la **app de escritorio de Figma** (los plugins de desarrollo no se pueden importar desde el navegador). Descárgala en figma.com/downloads si no la tienes.
2. Abre el archivo **DentaIA Kids**.
3. Menú principal → **Plugins → Development → Import plugin from manifest…**
4. Elige el archivo `manifest.json` de esta carpeta (`DentaIA Kids - UXUI Master Design\figma-plugin\manifest.json`).

## Ejecutar

Menú → **Plugins → Development → DentaIA Kids · Constructor** y elige:

- **01 · Design System: componentes compuestos**: ejecútalo primero, solo, y revisa la página 🎨 Design System.
- Después, **Construir todo (pasos 01–14)** o los pasos uno por uno, en orden. El paso **13 · Conectar prototipo** va después de todas las pantallas.

Cada paso tarda entre unos segundos y un minuto. Al terminar, Figma muestra un mensaje abajo: "Listo…" o "Error en…".

## Si aparece un error

- Copia el mensaje que muestra Figma (o ábrelo en **Plugins → Development → Show/Hide console**) y pásamelo: corrijo el guion y regeneras el plugin.
- Puedes repetir cualquier paso: borra y vuelve a crear solo sus propios frames, sin duplicar.

## Actualización (Free/Premium, landing 3D, visor 3D, Denti)

Ejecuta **Construir todo**. Son 17 pasos y pueden tardar unos minutos. Reconstruye las pantallas generadas por el plugin, ahora con Denti flotante y la arcada anatómica FDI, y agrega:
- **01b · Design System:** Dental 3D Viewer (interactivo con variantes), Denti FAB, Denti Panel (Kids/Family/Clinical × 6 estados), Plan Tag, Plan Card y Premium Hint.
- **03 · Landing v2:** la anterior queda como "A01 · Landing (v1 archivada)".
- **12b · Planes:** P01–P06 (comparadores, selección y confirmación demostrativa).
- **12c · Portales:** F01–F06 (familia Free/Premium), B07–B12 (odontólogo), overlays de Denti, M06 y M07.

⚠️ Si editaste a mano alguna pantalla generada (por ejemplo "A04 · Mi panel"), esos cambios se reemplazan al reconstruirla. Duplica antes los frames que quieras conservar.

## Ver el prototipo

En la página **📱 Producto · Pantallas y Prototipos**, panel derecho → pestaña **Prototype** → **Flows**. Hay 10 puntos de inicio: Familia Free, Familia Premium, Odontólogo Free, Odontólogo Premium, Conversión de plan, Teleconsulta, Educación con Denti Kids, Desarrollo dental (visor 3D), Mobile familia y Mobile profesional. Pulsa ▶ en cualquiera.

## Regenerar el plugin tras cambios

```powershell
node "figma-scripts\build-plugin.mjs"
```

Luego, en Figma, vuelve a ejecutar el comando (no hace falta importarlo de nuevo).
