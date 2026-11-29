# DentaIA Kids · PR 01

## Auditoría inicial

- Rama `feat/kids-design-system`, base `4b6902a`; `origin` apunta a `angijarap-rgb/DentaIA-Kids`. No se editó DentaIA original.
- El repositorio heredado usa Next.js 15, React 19, TypeScript y CSS global más CSS Modules. Las rutas App Router ya distinguen público, paciente, odontólogo, administración y desarrollo. La navegación y los shells actuales se pueden reutilizar como estructura, pero su identidad y contenido necesitan refactor por experiencia Kids.
- `src/components/PortalShell.tsx`, `PublicShell.tsx`, navegación y utilidades de accesibilidad son candidatos a reutilización. Hero, planes, formularios y paneles heredados requieren rediseño; no se eliminaron en este PR.
- Supabase Auth, Storage y PostgreSQL, Stripe Checkout, el servicio Railway/FastAPI y el asistente opcional siguen acoplados a rutas y componentes heredados. El catálogo Kids no importa esos servicios ni exige credenciales. La integración independiente queda para PR posteriores.
- `.github/workflows/devsecops.yml` cubre CI, pruebas, seguridad y backend. `ci.yml`, `tests.yml`, `security.yml`, `backend-ia.yml` y `delivery.yml` son manuales o auxiliares. No se añadió un pipeline redundante. El job lint existente ahora ejecuta ESLint mediante `npm run lint`.
- La referencia local `docs/design/figma-reference/` estaba sin seguimiento al iniciar; se respetó como trabajo ajeno. Contiene un registro de IDs, scripts y un plugin local. El usuario confirmó que el diseño completo ya se construyó en Figma; el estado del archivo local puede estar desactualizado. La consulta del lienzo por MCP falló por límite mensual del plan Starter. No había exportaciones visuales de Figma en `docs/design/figma-reference/`, así que no se verificó la fidelidad píxel a píxel con el lienzo.

## Decisiones de diseño

Los tokens están en `src/design-system/tokens.css` y los componentes en `src/design-system/components.tsx` y `components.css`. Los colores base, coral corregido, escala de 4 px y radios 8/12/20/999 provienen del handoff local. Los valores de interacción adicionales reutilizan el CSS heredado hasta poder leer las variables exactas del archivo Figma. Solo se añadieron dependencias de desarrollo para lint.

Figtree, Fraunces y Nunito se sirven localmente como WOFF2 variables (normal e itálica). Se extrajeron de los paquetes `@fontsource-variable/{figtree,fraunces,nunito}` versión 5.3.0; cada familia conserva su `OFL.txt` en `public/fonts/`. El navegador cargó las tres fuentes en la prueba E2E del catálogo. No hay dependencias de fuentes en tiempo de ejecución.

ESLint 10 y `typescript-eslint` 8 usan la configuración `eslint.config.mjs`. El script lint cubre la nueva capa Kids y su prueba E2E; el código heredado queda fuera de este incremento. Las reglas recomendadas se aplican solo a los archivos Kids: aplicarlas a todo el código heredado causó errores preexistentes en el build. El pipeline existente ejecuta el script sin añadir jobs ni desactivar la comprobación de Next.

## Componentes

Button, IconButton, Input, Textarea, Select, Checkbox, Radio, Switch, Card, Badge, Alert, Dialog, Tabs, Tooltip, Avatar, Progress, Skeleton, EmptyState y Navigation. Se usan controles nativos con etiquetas, estados de error, foco visible y tamaño táctil mínimo de 44 px. `Dialog` usa el elemento nativo `dialog`; `Tabs` permite navegación con flechas.

## Arquitectura y ejecución

La capa `src/design-system/` se puede consumir desde las futuras experiencias pública, autenticación, familia, infantil y profesional. Las variantes Free/Premium se compondrán sobre esos controles sin introducir lógica de pagos aquí. El catálogo está en `/desarrollo/design-system` y responde 404 cuando `NODE_ENV` no es `development`.

`src/features/kids/demo-data.ts` define datos sintéticos tipados con `source: "demo"`. `/desarrollo/kids-preview` muestra una vista navegable de Familia, Niños, Profesionales y Planes con etiquetas explícitas de demostración. No importa clientes de Supabase, Stripe ni servicios ML; su prueba E2E verifica que no solicita `/api/`. Esta vista es un punto de revisión de la arquitectura frontend, no un portal clínico ni una suscripción funcional. También está restringida a desarrollo.

```bash
npm ci
npm run dev
npm run typecheck
node scripts/ci/lint.mjs
npm run test
npm run build
npm run test:e2e
```

## Limitaciones y siguientes PR

1. Leer visualmente el archivo Figma y exportar/confirmar variables semánticas, sombras, estados, breakpoints y fuentes cuando vuelva el acceso MCP; revisar los componentes contra capturas reales.
2. Rediseñar navegación y experiencia pública Kids, seguida de autenticación y portal familiar.
3. Diseñar la experiencia infantil y profesional sobre componentes compartidos.
4. Separar e integrar una instancia nueva de Supabase y servicios propios, con pruebas de extremo a extremo y sin contactar los servicios heredados.

No hay datos clínicos ni personales en el catálogo. Ningún ejemplo representa un diagnóstico o resultado real.

## Validación local de este PR

- `npm ci --offline --no-audit --no-fund --cache .npm-cache`: correcto con el lockfile actualizado. La primera instalación dentro del sandbox falló por `EACCES` al registro de npm; se descargaron dependencias con permiso y la instalación final se reprodujo desde la caché. Node es 22.16.0; el npm disponible es 10.9.2, distinto del 11.4.1 indicado en el encargo.
- `npm run typecheck`: correcto. Una ejecución simultánea con Playwright falló de forma transitoria porque Next regeneraba `.next/types`; se repitió después y pasó.
- `npm run test`: 20 archivos y 120 pruebas correctas.
- `npm run build`: correcto tras acotar ESLint. Persisten advertencias autoprefixer en CSS heredado de panel, rutinas y solicitudes.
- `npm run lint`: ESLint real correcto para la nueva capa Kids.
- `node --test e2e/isolation/isolation.test.cjs`: 1/1 correcto. Suite E2E completa final: 26/26 correctas. La prueba del catálogo comprueba 390 y 1280 px, diálogo, pestañas y carga de las tres fuentes. La prueba de la vista mock verifica navegación, etiqueta demo, ancho móvil y ausencia de solicitudes API. Capturas del catálogo en `docs/design/evidence/`.
- Servidor de producción: `/desarrollo/design-system` y `/desarrollo/kids-preview` responden HTTP 404. No se contactaron servicios reales.

La verificación visual contra el lienzo Figma sigue pendiente por la cuota MCP y la ausencia de exportaciones de Figma en la carpeta local. Para revisar en desarrollo: `http://localhost:3000/desarrollo/design-system` (componentes y tokens) y `http://localhost:3000/desarrollo/kids-preview` (navegación con datos sintéticos). Las capturas `docs/design/evidence/kids-preview-mobile.png` y `kids-preview-desktop.png` documentan la segunda ruta.

**Punto de control:** el usuario aprobó visualmente la fundación del Design System para PR 01 el 29 de noviembre de 2026, aclarando que el catálogo interno no representa la estética final del producto. Esa aprobación precede a los commits, el push y el Draft PR. El backend heredado sigue fuera del alcance; solo las nuevas vistas Kids usan los mocks tipados de este incremento.

El pipeline heredado intentó observar un estado de Vercel en el PR Kids y recibió GitHub API 403. Para PRs de este repositorio, `scripts/ci/deployment.mjs` registra explícitamente que la publicación no aplica en esta fase y no consulta proveedores; el comportamiento de observación existente permanece para otros repositorios y eventos. Esta decisión no acredita despliegue ni disponibilidad de Vercel/Railway.
