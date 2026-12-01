# FRONTEND_STATUS.md — DentaIA Kids

Actualizado: 2026-11-30 · rama `feat/kids-final-integration`

Este documento distingue el estado real de cada módulo frontend para facilitar la coordinación con Angie (backend) y el equipo ML.

---

## Leyenda

| Estado | Descripción |
|--------|-------------|
| ✅ Implementado y probado | UI completa + integración real Supabase + E2E aprobado |
| 🔗 Implementado con integración real | UI completa + lectura/escritura real en Supabase, sin E2E dedicado |
| 🏗 Implementado pendiente de backend | UI completa + contrato TypeScript definido + servicio/adaptador preparado; datos reales no disponibles |
| 🧪 Implementado con pruebas simuladas | UI completa + integración verificada con fixtures aislados (page.route) |
| 🔒 Bloqueado | Requiere decisión o trabajo externo antes de poder continuar |
| ❌ No implementado | Pantalla/módulo ausente |

---

## Autenticación y onboarding

| Módulo | Estado | Ruta | Notas |
|--------|--------|------|-------|
| Registro familiar (3 pasos) | ✅ | `/familia?modo=registro` | Supabase signUp PKCE; pendingConfirm; paso 1→2→3 |
| Confirmación de correo | ✅ | `/familia` | Pantalla dedicada con instrucciones |
| Inicio de sesión familiar | ✅ | `/familia` | signInWithPassword, getUser() |
| Recuperación de contraseña | 🔗 | `/familia` | resetPasswordForEmail implementado; sin E2E |
| Guard onboarding familiar | 🔗 | `/familia` | `kids_family_onboarding_status()` RPC; degradación elegante si migración ausente |
| Perfil de responsable (kids_guardian_profiles) | 🔗 | `/familia` | `kids_save_guardian_profile()` RPC; migración #5 pendiente de aplicar |
| Registro profesional (COP) | ✅ | `/profesional/kids?modo=registro` | Supabase signUp + `kids_register_professional()` RPC |
| Estado pendiente profesional | ✅ | `/profesional/kids` | Consulta `kids_professional_registration_status()` desde DB |
| Estado rechazado profesional | ✅ | `/profesional/kids` | Lee `app_metadata.kids_role` via getUser() |
| Estado aprobado profesional | ✅ | `/profesional/kids` | Redirige a ProfessionalPortalConnected |
| Cierre de sesión (ambos portales) | ✅ | Ambas rutas | signOut scope local |

---

## Portal familiar (FamilyPortalConnected + FamilyPreview)

| Vista | Estado | Conexión real |
|-------|--------|---------------|
| Dashboard (panel) | 🔗 | Perfil activo desde Supabase |
| Mis hijos (perfiles) | 🔗 | `kids_family_profiles` SELECT + INSERT |
| Evaluaciones (captura) | ✅ | CaptureReview: Storage upload + `kids_submit_capture_with_consent()` |
| Historial (historial) | 🔗 | CareRecord: `kids_tooth_history` SELECT |
| Resultado (resultado) | 🏗 | Vista demo; pendiente de conectar resultados ML desde DB |
| Odontograma 2D/3D | 🏗 | Visualización demo; pendiente de leer estados reales por pieza |
| Privacidad/permisos | ✅ | ShareAccess: `kids_set_professional_access()` RPC |
| Directorio (directorio) | 🏗 | Datos demo hardcoded en `demoFamily.directory`; pendiente tabla profesionales aprobados |
| Citas | 🏗 | UI completa; sin tabla de citas en DB |
| Mi plan | 🏗 | UI completa; suscripción hardcodeada como `{ plan: "pro", mode: "academic_preview" }` |
| Mi cuenta | 🏗 | UI básica; sin escritura de perfil de responsable desde esta vista |
| Documentos | 🏗 | UI estática con lista de documentos legales; sin descarga real |
| Estados (UI demo) | ✅ | Demo interna; no requiere backend |
| DentaIA Learn (enlace) | ✅ | Navega a `/kids/demo?destino=espacio-infantil` |
| Denti Family (chat) | 🏗 | Placeholder UI; sin integración LLM activa |
| Navegación móvil | ✅ | Responsive implementado con menú "Más" |

---

## Portal profesional (ProfessionalPortalConnected + ProfessionalPreview)

| Vista | Estado | Conexión real |
|-------|--------|---------------|
| Dashboard | 🔗 | Pacientes autorizados via RLS en `kids_family_profiles` |
| Pacientes (lista) | 🔗 | `kids_family_profiles` + `kids_captures` via RLS |
| Expediente (expediente) | 🔗 | CareRecord profesional: `kids_tooth_history` SELECT/INSERT |
| Evaluaciones (bandeja) | 🔗 | `kids_captures` filtradas por patient_id |
| Revisión ML (revision) | 🔗 | `kids_review_capture()` RPC; nota de revisión persistida |
| Visualización ML (MLReviewScreen) | 🏗 | Muestra demoMLResult; pendiente de conectar resultados reales del proxy |
| Odontograma 2D (dental viewer) | 🏗 | DentalViewer cargado; estados de piezas hardcodeados demo |
| Odontograma 3D | 🏗 | DentalViewer cargado; representación ilustrativa sin datos reales |
| Historial clínico | 🔗 | CareRecord: lee `kids_tooth_history` real via RLS |
| Agenda | 🏗 | UI completa FullAgendaScreen; sin tabla de citas |
| Denti Clinical | 🏗 | DentiChat placeholder; muestra aviso de "sin integración activa" |
| Mi cuenta (AccountScreen) | 🏗 | UI completa; sin escritura de perfil profesional desde esta vista |
| Cierre de sesión | ✅ | signOut scope local |

---

## ML (proxy y visualización)

| Componente | Estado | Notas |
|------------|--------|-------|
| Proxy `/api/kids/analyze` | 🔗 | Auth, MIME, tamaño, perfil autorizado, sanitización de errores |
| Visualización resultados en captura | 🏗 | CaptureReview muestra imágenes; pendiente de conectar inferencia real |
| Visualización en odontograma | 🏗 | Pendiente de conectar candidatos FDI reales |
| DentaLesionSeg | 🔒 | Deshabilitado por licencia del dataset pendiente de verificación |
| Variables ML en Vercel Preview | 🔒 | DENTAIA_KIDS_ML_URL y DENTAIA_KIDS_ML_API_KEY no configuradas aún |

---

## DentaIA Learn

| Componente | Estado | Notas |
|------------|--------|-------|
| Pantalla principal (home) | ✅ | LearnExperience.tsx — actividades visibles |
| Temporizador de cepillado (2 min) | ✅ | Funcional; countdown + vibración |
| Lección interactiva | ✅ | LearnExperience pantalla "lesson" |
| Explorador dental | ✅ | Piezas FDI clicables |
| Clasificador de alimentos | ✅ | Pantalla "food" |
| Cuestionario | ✅ | Pantalla "quiz" con puntaje |
| Insignias / progreso | ✅ | Calculado localmente; no persistido |
| Persistencia de progreso | 🏗 | Sin tabla de progreso en DB; estado local solo |
| Denti Kids (asistente infantil) | ✅ | Implementado en `LearnExperience.tsx` como `DentiKids` — botón `.denti-kids-launcher` |
| Acceso supervisado por padre | 🏗 | Navegación desde portal familiar; sin confirmación parental explícita en Learn |

---

## Módulos no implementados (P1)

| Módulo | Prioridad | Bloqueo |
|--------|-----------|---------|
| Teleconsultas (solicitud + estado) | P1 | Sin tabla ni proveedor de video configurado |
| Directorio con profesionales reales | P1 | Tabla `kids_professional_registrations` no aplicada al remoto |
| Citas (tabla y flujo completo) | P1 | Sin tabla de citas en DB |
| Subscripciones y entitlements reales | P1 | Sin tabla de suscripciones; plan hardcodeado |
| Denti Family / Clinical / Kids (LLM) | P1 | Sin proveedor LLM configurado; placeholder activo |
| Progreso Learn persistido | P1 | Sin tabla de progreso en DB |
| Visualización de resultados ML en odontograma | P1 | Sin persistencia de resultados ML en DB |
| Configuración (preferencias usuario) | P2 | Sin tabla de configuración |
| Solicitud de eliminación de datos | P2 | Sin endpoint ni proceso definido |

---

## DevSecOps

| Control | Estado |
|---------|--------|
| TypeScript (`tsc --noEmit`) | ✅ 0 errores |
| ESLint | ✅ sin errores |
| Vitest | ✅ 157/157 tests pasaron (18 proxy ML: fail-closed, consentimiento, auth, imagen) |
| Build de producción (`next build`) | ✅ 34/34 páginas generadas |
| Playwright E2E kids-family | ✅ 3/3 (requiere `.env.local` ausente) |
| Playwright QA visual (spec reproducible) | `e2e/public/kids-qa-visual.spec.ts` — pendiente ronda definitiva sobre integrado |
| Playwright E2E (3 tests kids-family) | ✅ 3/3 — renombrar `.env.local` para ejecutar |
| npm audit | Pendiente |
| Variables ML en Vercel | 🔒 Pendiente de configurar |
| Comparación de planes (4 planes) | ✅ Tabla interactiva Family Free/Pro + Prof Free/Pro |

---

## Archivos clave que Angie deberá conectar o actualizar

| Archivo | Acción requerida |
|---------|-----------------|
| `src/features/kids/family/FamilyPortalConnected.tsx` | Conectar `kids_family_onboarding_status()` una vez aplicada migración #5 |
| `src/features/kids/family/FamilyPortal.tsx` | Verificar `kids_professional_registration_status()` una vez aplicada migración #4 |
| `src/features/kids/family/CaptureReview.tsx` | Conectar resultados ML (almacenar y mostrar respuesta del proxy) |
| `src/features/kids/professional/ProfessionalPortalConnected.tsx` | Extender con tabla de citas y teleconsultas |
| `src/features/kids/professional-preview/screens/MLReviewScreen.tsx` | Conectar con resultados ML reales desde DB |
| `src/lib/supabase/database.types.ts` | Actualizar con tablas pendientes (citas, suscripciones, progreso) |
| `src/app/api/kids/analyze/route.ts` | Habilitar cuando Railway esté configurado en Vercel Preview |
