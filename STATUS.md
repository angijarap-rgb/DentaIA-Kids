# STATUS.md — DentaIA Kids

Actualizado: 2026-11-30 (America/Lima) — rama feat/kids-final-integration

## Código y dependencias

- **Rama activa**: `feat/kids-final-integration`; creada desde `origin/feat/kids-fullstack`.
- **PR #8** (Draft): `feat/kids-final-integration` → `feat/kids-fullstack` — https://github.com/angijarap-rgb/DentaIA-Kids/pull/8
- PR #7: fusionado en `main`; directorio geográfico, Learn interactivo, identidad Pro.
- PR #6: fusionado en `main`; expediente profesional con 5 pestañas.
- PR #3 (Draft, Angie): `feat/kids-fullstack`; auth real PKCE, perfiles, capturas, permisos, expedientes. Base del PR #8.
- Railway ML desplegado en SHA `730ee998`. Variables de entorno requeridas: `DENTAIA_KIDS_ML_URL`, `DENTAIA_KIDS_ML_API_KEY`.
- Supabase Kids: ref `axsflvlmihrplpzrhqjj`. Variables: `NEXT_PUBLIC_KIDS_SUPABASE_URL`, `NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY`.

## Verificaciones locales

- TypeScript: ✅ 0 errores (tsc --noEmit).
- ESLint: ✅ sin errores.
- Vitest: ✅ 157/157 tests pasaron (18 tests proxy ML: auth×2, imagen×4, autorización×5, consentimiento×3, fail-closed×3, sin-credenciales×1).
- Build de producción: ✅ `next build` completó — 34/34 páginas estáticas, sin error icon.svg.
- Playwright E2E (3 tests de kids-family): ✅ 3/3 — renombrar `.env.local` a `.env.local.bak` antes de ejecutar `npx playwright test`.
- Playwright screenshots QA: spec reproducible en `e2e/public/kids-qa-visual.spec.ts`; evidencias previas en `output/playwright/final-qa/screens/` (35 PNG, 26–247 KB). Revisión visual definitiva pendiente sobre el producto integrado.
- Postdespliegue ML: pendiente de configurar DENTAIA_KIDS_ML_URL y DENTAIA_KIDS_ML_API_KEY en Vercel Preview.

## Migraciones SQL (NO aplicadas al remoto)

Archivos en orden de ejecución. Revisar con Angie antes de aplicar al proyecto Supabase Kids (`axsflvlmihrplpzrhqjj`):

| # | Archivo | Qué cambia |
|---|---------|------------|
| 1 | `supabase/migrations/20261129170000_kids_family_profiles.sql` | Esquema `kids_private`, tabla `kids_family_profiles`, RLS. |
| 2 | `supabase/migrations/20261129171000_kids_professional_care.sql` | Tablas `kids_professional_access`, `kids_captures`, `kids_tooth_history`; bucket Storage; RPCs `kids_set_professional_access`, `kids_submit_capture`, `kids_review_capture`. |
| 3 | `supabase/migrations/20261130072201_kids_capture_consent.sql` | Columnas de consentimiento en `kids_captures`; RPC `kids_submit_capture_with_consent`. |
| 4 | `supabase/migrations/20261130100000_kids_complete_registration.sql` | Tabla `kids_professional_registrations` (NOT NULL: display_name, specialty, cop_number; consentimiento registrado); helpers privados `can_register_professional`, `is_kids_admin` (consultan auth.users directo); RPCs `kids_register_professional`, `kids_admin_review_professional`, `kids_professional_registration_status`; índice parcial COP único para aprobados; RLS solo lectura propia; pruebas DO $$ ASSERT. |
| 5 | `supabase/migrations/20261130110000_kids_family_registration.sql` | **NUEVA** — Tabla `kids_guardian_profiles` (NOT NULL: display_name, guardian_consent, terms_consent con timestamps; onboarding_completed_at); RPCs `kids_save_guardian_profile` (upsert idempotente), `kids_complete_family_onboarding` (guard: requiere ≥1 menor), `kids_family_onboarding_status`; RLS solo lectura propia; pruebas DO $$ ASSERT. |

### Consultas de verificación (post-aplicación)

```sql
-- Verificar RLS habilitado y sin privilegios anon
select tablename, rowsecurity
  from pg_tables where tablename = 'kids_professional_registrations';

select grantee, privilege_type
  from information_schema.table_privileges
  where table_name = 'kids_professional_registrations';

-- Verificar RPCs creadas
select routine_name from information_schema.routines
  where routine_schema = 'public'
    and routine_name in ('kids_register_professional', 'kids_professional_registration_status');
```

## Cambios de esta sesión

### Registro familiar multi-paso
- `src/features/kids/family/FamilyPortal.tsx` — Flujo de onboarding en 3 pasos con indicador visual:
  1. Crear cuenta (formulario existente + indicador de paso 1)
  2. Confirmar correo (pantalla dedicada con instrucciones, paso 2)
  3. Agregar al menos un perfil de menor (manejado por `FamilyPreview` existente, paso 3)
- Pantalla de confirmación pendiente: muestra el email registrado, instrucciones claras y botón "Ir a iniciar sesión".
- Resume el onboarding incompleto: tras confirmar correo e iniciar sesión, si no hay perfiles, `FamilyPreview` abre el modo onboarding automáticamente.
- Sin datos sensibles de menores en localStorage ni metadatos públicos Auth.

### Registro profesional con estados de verificación (desde PostgreSQL)
- `src/features/kids/family/FamilyPortal.tsx` — Al hacer login, sincroniza el registro a la DB y consulta el estado desde `kids_professional_registration_status()` RPC (no de raw_user_meta_data):
  - **pending**: muestra pantalla "Verificación COP en curso" (paso 2 del indicador).
  - **rejected** (`app_metadata.kids_role = 'professional_rejected'` via `auth.getUser()`): muestra aviso de no aprobación.
  - **approved** (`app_metadata.kids_role = 'professional'` via `auth.getUser()`): abre `ProfessionalPortalConnected`.
- `kids_register_professional()` RPC persiste datos de `user_metadata` en SQL al primer login con correo confirmado; `kids_admin_review_professional()` actualiza tabla y `raw_app_meta_data`.
- Nunca se autoasignan privilegios profesionales; `professional_review_required` siempre `true`.

### Onboarding familiar con guard explícito
- `src/features/kids/family/FamilyPortalConnected.tsx` — Al login: sincroniza perfil de responsable vía `kids_save_guardian_profile()` RPC (upsert idempotente). Consulta `kids_family_onboarding_status()` para verificar que exista al menos un menor.
- **Guard explícito**: si `has_minor_profiles = false`, el portal bloquea el acceso y muestra vista de creación de primer perfil (no depende del comportamiento visual de FamilyPreview).
- Al crear el primer perfil, llama `kids_complete_family_onboarding()` y desbloquea el portal.
- Degradación elegante: si las migraciones no están aplicadas, el guard no bloquea.

### Seguridad del proxy ML
- `src/app/api/kids/analyze/route.ts` — Correcciones:
  - Autenticación requerida: valida el token Bearer con `supabase.auth.getUser()` antes de procesar.
  - Límite de tamaño: imagen ≤ 8 MB (error 413 si se supera).
  - Validación MIME: solo `image/jpeg`, `image/png`, `image/webp` (error 415 si no cumple).
  - Autorización de perfil: si se pasa `profile_id`, verifica que el usuario sea propietario vía RLS.
  - Sanitización de errores: errores upstream del servicio ML no se exponen al cliente (siempre 502 genérico).

### Migraciones y tipos
- `supabase/migrations/20261130100000_kids_complete_registration.sql` — reescritura completa: patrón auth.users directo, NOT NULL en campos críticos, `kids_admin_review_professional`, `is_kids_admin`.
- `supabase/migrations/20261130110000_kids_family_registration.sql` — nueva: `kids_guardian_profiles`, RPCs de onboarding, guard de al menos un menor.
- `src/lib/supabase/database.types.ts` — tipos actualizados: `kids_guardian_profiles`, `kids_professional_registrations` (NOT NULL en display_name/specialty/cop_number), 4 nuevos RPCs.
- `src/features/kids/family/family.module.css` — estilos `.steps`, `.stepItem`, `.stepActive`, `.stepDone`, `.stepBadge`, `.stepArrow` para el indicador de pasos.

## Pruebas aprobadas localmente

| Test | Requiere migración remota | Estado |
|------|--------------------------|--------|
| TypeScript `--noEmit` | No | ✅ 0 errores |
| ESLint | No | ✅ sin errores |
| Vitest | No | ✅ 139/139 |
| Build producción (`next build`) | No | ✅ 34/34 páginas |
| Playwright screenshots 21 pantallas | No | ✅ 21/21 — 32–248 KB por imagen |
| Playwright E2E kids-family (3 tests) | No | ✅ 3/3 — requiere renombrar `.env.local` |
| Flujo registro multi-paso (UI) | No (sólo visual) | Listo para validación visual |
| Verificación estados profesional (pending/rejected) | Parcial | Listo para validación visual |
| Registro profesional en tabla kids_professional_registrations | **Sí** (migración #4) | Pendiente aplicar SQL |
| Guard onboarding familiar (≥1 menor) | **Sí** (migración #5) | Implementado; degradación elegante si migración no aplicada |
| Perfil de responsable persistido en SQL | **Sí** (migración #5) | Sincronización automática al login |
| Proxy ML con autenticación, límite y validación MIME | No | ✅ Implementado |

## Revisión y publicación

- PR #8 Draft: https://github.com/angijarap-rgb/DentaIA-Kids/pull/8
- Verificar GitHub Actions sobre el SHA actual.
- Para habilitar Vercel Preview: configurar las 4 variables de entorno (Supabase + ML).
- **No fusionar a `main` ni desplegar a producción sin aprobación.**
- **No aplicar las migraciones SQL al remoto sin revisión previa.**

## URLs locales para validación visual

Servidor corriendo en http://localhost:3000:
- http://localhost:3000/familia — Portal familiar (login + multi-step register)
- http://localhost:3000/familia?modo=registro — Registro familiar (Step 1 directo)
- http://localhost:3000/profesional/kids — Portal profesional (login + estados de verificación)

## Documentación creada esta sesión

- `docs/FRONTEND_STATUS.md` — Estado detallado de cada módulo frontend (implementado/conectado/pendiente/bloqueado/no implementado).
- `docs/BACKEND_HANDOFF.md` — Handoff técnico completo para Angie: tablas propuestas, RPCs, RLS, contratos TypeScript, orden de implementación, dependencias y bloqueos.

## Bloqueos pendientes

- Playwright necesita `.env.local` ausente: renombrar a `.env.local.bak` antes de ejecutar `npx playwright test`.
- Variables Vercel Preview no configuradas: requiere acceso al panel de Vercel y los valores de Railway y Supabase Kids.
- `professional_review_required` siempre `true` en el proxy; hallazgos ML son exploratoria, no diagnóstico.
- Tabla `kids_professional_registrations` aún no creada en Supabase remoto (migración #4 pendiente).
- Tabla `kids_guardian_profiles` aún no creada en Supabase remoto (migración #5 pendiente).
- Ambas migraciones requieren revisión por Angie antes de aplicar al proyecto Kids (`axsflvlmihrplpzrhqjj`).
- Resultados ML no se persisten en DB (proxy devuelve respuesta al cliente pero no llama a RPC de persistencia).
- Tabla de citas, suscripciones, progreso Learn y teleconsultas no existen en DB (propuestas en BACKEND_HANDOFF.md).
