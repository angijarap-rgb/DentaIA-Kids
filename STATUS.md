# STATUS.md — DentaIA Kids

Actualizado: 2026-11-30 (America/Lima) — rama feat/kids-final-integration, SHA b4bf621

## Código y dependencias

- **Rama activa**: `feat/kids-final-integration` en SHA `b4bf621`; creada desde `origin/feat/kids-fullstack` en SHA `5f5dd14`.
- **PR #8** (Draft): `feat/kids-final-integration` → `feat/kids-fullstack` — https://github.com/angijarap-rgb/DentaIA-Kids/pull/8
- PR #7: fusionado en `main`; directorio geográfico, Learn interactivo, identidad Pro.
- PR #6: fusionado en `main`; expediente profesional con 5 pestañas.
- PR #3 (Draft, Angie): `feat/kids-fullstack`; auth real PKCE, perfiles, capturas, permisos, expedientes. Base del PR #8.
- Railway ML desplegado en SHA `730ee998`. Variables de entorno requeridas: `DENTAIA_KIDS_ML_URL`, `DENTAIA_KIDS_ML_API_KEY`.
- Supabase Kids: ref `axsflvlmihrplpzrhqjj`. Variables: `NEXT_PUBLIC_KIDS_SUPABASE_URL`, `NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY`.

## Verificaciones locales

- TypeScript: pasó (sin errores en rama `feat/kids-final-integration`).
- ESLint: pasó (src/app/api/kids añadido al scope kidsFiles).
- Build de producción: pasó; /api/kids/analyze y /api/kids/health generadas como rutas dinámicas.
- Vitest y Playwright: no ejecutados sobre esta rama (pendiente de CI en GitHub Actions).
- Postdespliegue ML: pendiente de configurar DENTAIA_KIDS_ML_URL y DENTAIA_KIDS_ML_API_KEY en Vercel Preview.

## Revisión y publicación

- PR #8 Draft publicado: https://github.com/angijarap-rgb/DentaIA-Kids/pull/8
- Verificar GitHub Actions sobre SHA `b4bf621`.
- Para habilitar Vercel Preview: configurar las 4 variables de entorno listadas arriba (Supabase + ML).
- **No fusionar a `main` ni desplegar a producción sin aprobación.**

## Bloqueos pendientes

- Vitest y Playwright no se ejecutaron sobre esta rama (pendiente de CI remoto o sesión de revisión local).
- Variables Vercel Preview no configuradas: requiere acceso al panel de Vercel y los valores de Railway y Supabase Kids.
- `professional_review_required` siempre `true` en el proxy; hallazgos ML son exploratoria, no diagnóstico.
