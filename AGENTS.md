# AGENTS.md — DentaIA Kids · Reglas permanentes de ingeniería

## Responsabilidades de este repo

Frontend Next.js / React / TypeScript: UX/UI, Design System, navegación, responsive, accesibilidad, odontograma 2D/3D, portal familiar/infantil/odontológico, directorio, teleconsultas, Learn, Denti Kids y planes.

**Angie** gestiona Supabase, Auth, PostgreSQL, RLS, Storage y permisos (rama `feat/kids-fullstack`, PR #3). No sobrescribir ni duplicar su backend.

**Laboratorio ML** es un repositorio independiente. No modificar endpoints, esquemas ni credenciales ML. Usar solo contratos publicados y esperar specs definitivas.

## Git

- Una rama por bloque funcional. Commits coherentes y trazables.
- No hacer force push. No deshabilitar pruebas para verde CI.
- No fusionar PRs automáticamente. Verificar pipeline remoto tras cada push.
- Para cambios visuales, solicitar aprobación antes del commit.

## Implementación

- Conservar todo el trabajo existente; reutilizar componentes, tipos y servicios.
- Priorizar recorridos funcionales completos. No crear módulos duplicados.
- Coherencia con Figma (refs en `docs/design/figma-reference/`).
- Usar datos sintéticos en demos. Nunca presentar resultados simulados como inferencia real.
- Mantener revisión profesional obligatoria y separación de roles.
- No exponer secretos ni datos clínicos.

## Calidad

Antes de publicar: lint → typecheck → unitarias → E2E → build → seguridad.

No reinstalar dependencias sin causa. No generar docs redundantes.

## Contratos vigentes (familia)

- Perfiles: `{ id, alias, age_group }` — sin fecha ni observaciones hasta acordar extensión.
- Capturas: vistas `front | right | left`; `image/jpeg | image/png | image/webp`; máx 8 MiB/vista.
- `storeTestCapture` / `kids_submit_capture` solo para QA backend. Frontend demo usa adaptador en memoria.
- Acceso profesional: `kids_set_professional_access(profile, professional, enabled)`.
- Historial: `kids_captures` y `kids_tooth_history`; escritura solo profesional.
