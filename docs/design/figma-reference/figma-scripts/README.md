# Guiones de Figma · DentaIA Kids

Guiones preparados sin usar Figma para construir el resto del archivo con pocas llamadas a la herramienta `use_figma`.
Cada llamada envía **`00-lib.js` + un guion**. Todos caben en el límite de 50 000 caracteres por llamada (el mayor ronda los 40 000).

Archivo destino: `EPdo9IhnuBZQ1dcdO5nF93` (los IDs de nodos están en `../figma-state.json`).

## Orden de ejecución (≈16 llamadas en total)

| # | Guion | Página | Qué construye |
|---|-------|--------|---------------|
| 0 | (diagnóstico corto) | Design System | Confirmar que el límite se reinició |
| 1 | `01-ds-composites.js` | 🎨 Design System | Arreglo de Sidebar Item, contraste de coral y lila, 7 componentes compuestos |
| 2 | `02-brief.js` | 📘 Brief | Portada y brief, auditoría, sitemap, user flows |
| 3 | `10-landing.js` | 📱 Producto | A01 Landing (1440) |
| 4 | `11-auth.js` | 📱 Producto | A02 Crear cuenta · A03 Registrar niño · B01 Ingreso profesional |
| 5 | `12-family.js` | 📱 Producto | A04 Mi panel · A05 Nueva evaluación · A06 Preparación · A07 Captura |
| 6 | `13-scan-results.js` | 📱 Producto | A08 Revisar fotos · A09 Procesando · A10 Resultado preliminar |
| 7 | `14-odontogram.js` | 📱 Producto | A11 Odontograma · A12 Vista 3D ilustrativa · A13 Pieza e historial |
| 8 | `15-teleconsult.js` | 📱 Producto | C01–C07 Directorio → informe |
| 9 | `16-dentist.js` | 📱 Producto | B02 Hoy · B03 Revisiones · B04 Revisión clínica · B05 Odontograma profesional · B06 Recomendación |
| 10 | `17-learn-admin.js` | 📱 Producto | D01–D03 DentaIA Learn · O01 Organización |
| 11 | `18-mobile.js` | 📱 Producto | M01–M05 (390) · T01 (768) |
| 12 | `19-states.js` | 📱 Producto | E01–E21 estados alternativos + overlay de permisos |
| 13 | `30-prototype.js` | 📱 Producto | Conexiones del prototipo y 7 puntos de inicio de flujo |
| 14 | `40-handoff.js` | 📘 Brief | Handoff: tokens, rutas Next.js, componentes, accesibilidad, licencias, heurísticas |
| 15–16 | capturas de verificación | — | Revisar visualmente y corregir lo que haga falta |

`01` debe ejecutarse antes que las pantallas (crea los componentes compuestos que usan). `30` va después de todas las pantallas.

## Convenciones

- Los frames de pantalla se llaman `A01 · …`, `B02 · …`, etc. Esos nombres exactos se usan para conectar el prototipo.
- Un nodo llamado `go:<Frame>` navega a ese frame; `overlay:<Frame>` abre un overlay; `back` vuelve atrás.
- Cada guion borra y vuelve a crear solo sus propios frames (por nombre exacto dentro de su sección), así que se puede repetir sin duplicar.

## Verificación hecha sin Figma

- `node --check` de cada guion combinado con la librería: todos correctos.
- Ejecución contra una simulación de la API de Figma (tokens, estilos, variantes y componentes con los nombres reales): los 14 guiones terminan sin errores.
- Contrastes WCAG calculados: text/primary 14.6:1, text/secondary 6.0:1, text/brand 7.0:1, blanco sobre action/primary 4.75:1. Coral y lila se oscurecen en `01` para pasar 4.5:1; `text/muted` queda solo para elementos deshabilitados o sobre fondo oscuro.

La simulación no reproduce reglas de diseño de Figma (tamaños de auto-layout, overrides en instancias). Pueden aparecer errores puntuales en la ejecución real; se corrigen con un reintento del guion afectado.
