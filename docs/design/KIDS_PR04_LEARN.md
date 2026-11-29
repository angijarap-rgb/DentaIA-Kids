# DentaIA Kids · Learn (siguiente PR independiente)

## Alcance

Rama local `feat/kids-learn` sobre `main` (`a8d1b19`, PR #2 integrado). El PR #3 de Angie (`feat/kids-fullstack`, `19800129`) está abierto y cubre `/familia`, `/profesional/kids`, captura, permisos, expediente, Supabase y cambios del visor/landing. Este bloque usa únicamente `/kids/learn`, `src/features/kids/learn/` y el destino provisional de `/kids/demo`; no modifica sus módulos.

La referencia es `docs/design/figma-reference/exports/09 · DentaIA Learn.png` y `figma-scripts/17-learn-admin.js`, pantallas D01–D03. Se usa Nunito, amarillo/coral, Denti original en SVG y los tokens del PR #1. La experiencia incluye tablero de cuatro actividades, temporizador de cepillado con pausa y progreso, lección de cinco pasos sobre recambio dental, explorador FDI temporal y estado de actividad completada con insignias. La salida infantil exige una pulsación sostenida y ofrece además un enlace accesible para salir.

El perfil «Sofía» está tipado `source: "demo"`. El progreso existe solo en memoria de la pestaña y se rotula como demostración. Las insignias celebran práctica educativa, nunca ausencia de enfermedad. Learn no usa credenciales, API, persistencia ni resultados clínicos. El enlace existente `/kids/demo?destino=espacio-infantil` redirige a `/kids/learn` sin tocar la landing que Angie edita. La conexión con la sesión y el perfil familiar quedará para después de integrar su PR.

## Verificación visual y diferencias

La exportación de Figma muestra tres estados de escritorio en un tablero. Capturas locales: `docs/design/evidence/kids-learn-desktop.png` y `kids-learn-mobile.png`. La composición de tarjetas y el temporizador siguen D01–D03. Las tarjetas de Learn muestran progreso real de la sesión en lugar de los «3 de 5 días» ficticios del tablero; no se simula una semana persistida. El SVG de Denti es una recreación propia. No se afirma una comparación píxel a píxel con el lienzo de Figma.

## Pruebas locales

`npm run lint`, `npm run typecheck`, `npm run test` (125/125), `npm run test:e2e -- --workers=1` (43/43) y `npm run build`: correctos. El escaneo Gitleaks 8.30.1 de los archivos de este bloque no encontró secretos. Playwright ejecutó una instancia aislada sin `.env.local` ni acceso a servicios externos; el archivo local se apartó temporalmente sin leerlo y se restauró al terminar. El build mantiene avisos autoprefixer de CSS heredado de panel/rutinas/solicitudes.

## Pendiente de integración

Tras el PR #3: enlazar Learn desde el portal familiar usando el perfil autorizado y sustituir la redirección provisional; decidir almacenamiento y consentimiento del progreso con el equipo. Learn debe seguir funcionando sin backend durante esta etapa.
