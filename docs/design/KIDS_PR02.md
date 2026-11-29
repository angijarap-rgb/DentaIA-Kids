# DentaIA Kids · PR 02 · Landing pública

## Alcance

La ruta `/` presenta la landing Kids diseñada para familias, niños y profesionales. Conserva los tokens, las fuentes locales Figtree, Fraunces y Nunito y los controles de foco del PR 01. El resto de las rutas públicas heredadas conserva su shell; la landing muestra su propio header y footer para no alterar esas experiencias fuera de alcance.

El header enlaza las secciones de la landing. Los CTA de autenticación, portales, Denti y Premium abren `/kids/demo?destino=…`, una página que identifica expresamente las experiencias futuras como demostración. No se importa ni llama a Supabase, Railway, Stripe o al backend ML desde estas rutas. El modelo dental y las ilustraciones usan geometría y SVG/CSS originales del repositorio; no se incorporaron fotografías ni modelos de terceros.

## Referencia y fidelidad visual

Se inspeccionó la exportación local `docs/design/figma-reference/exports/04 · Landing & Public Pages.png`. Contiene la landing v2 a la izquierda y la v1 archivada a la derecha. El archivo `landing-desktop.png` nombrado en el encargo no está presente. Se leyeron `10-landing.js`, `00-lib.js`, `00b-dental.js`, `03-ds-3d-denti-plans.js`, `18-mobile.js` y `30-prototype.js`. Las capturas reales del frontend están en `docs/design/evidence/kids-landing-{desktop,tablet,mobile}.png` (1440, 768 y 390 px). No se modificó la exportación fuente.

La composición, jerarquía, paleta, tipografías, tarjetas de experiencias, denticiones, pasos, Denti, planes, privacidad y footer siguen la landing v2. Diferencias pendientes de revisión visual: el visor usa geometría 3D real y procedimental donde Figma muestra vectores con variantes; las arcadas pequeñas y la ilustración de fotografía son recreaciones CSS; el panel de Denti es una tarjeta y acceso demostrativo; los portales y el registro aún no existen. La exportación es un tablero compuesto, por lo que no permite una comparación automática píxel a píxel de una sola pantalla. No se atribuye una inspección visual directa al MCP de Figma.

## Visor dental

`src/features/kids/DentalViewer.tsx` utiliza Three.js 0.181.2, cámara, iluminación, geometría propia, OrbitControls y raycasting. Permite dentición temporal, mixta y permanente; selección por toque/clic o selector FDI; rotación con arrastre, zoom táctil/rueda/botones y restablecimiento. Se carga de forma diferida y ofrece listado FDI cuando WebGL no está disponible. El ejemplo mixto sustituye incisivos temporales por permanentes e incluye los primeros molares permanentes sin duplicar posiciones. Siempre se rotula como ilustración educativa; no representa un paciente, diagnóstico ni resultado de IA. `@types/three` 0.181.0 se usa solo en desarrollo.

## Validación

Comandos: `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`. El script `npm run lint` incluye los archivos Kids nuevos y el shell modificado. Las pruebas nuevas cubren datos FDI, navegación/CTA, menú móvil, planes, Denti, visor, alternativa sin WebGL, ausencia de llamadas externas y ancho de 1440, 768, 390 y 320 px. Se conservan las pruebas y el pipeline DevSecOps existentes.

## Próximos PR

PR 03: autenticación y onboarding Kids con servicios propios. PR 04: portal familiar, autorizaciones y datos infantiles. Después: espacio infantil, portal profesional, odontograma integrado y validación clínica del modelo visual. Hasta entonces, la landing no procesa datos reales ni cobra planes.
