# BACKEND_HANDOFF.md — DentaIA Kids

Documento técnico para **Angie** (backend/Supabase). Detalla el estado actual del frontend, los contratos esperados y las operaciones backend necesarias para completar el MVP.

Actualizado: 2026-11-30 · rama `feat/kids-final-integration` · SHA `6bdb47b`

---

## 1. Resumen de arquitectura actual

```
Next.js 15 (Vercel)
├── /familia          → FamilyPortal.tsx → FamilyPortalConnected.tsx → FamilyPreview.tsx
├── /profesional/kids → FamilyPortal.tsx (professional=true) → ProfessionalPortalConnected.tsx → ProfessionalPreview.tsx
├── /api/kids/analyze → route.ts (proxy ML server-side)
└── /kids/demo        → LearnExperience.tsx
```

- **Auth**: Supabase Auth PKCE (`flowType: "pkce"`, `storageKey` por portal)
- **DB**: Supabase PostgreSQL — proyecto `axsflvlmihrplpzrhqjj`
- **Storage**: bucket privado `kids-captures` (configurado en migración #2)
- **ML**: Railway — proxy server-side en `/api/kids/analyze`

---

## 2. Estado de módulos frontend

Ver `docs/FRONTEND_STATUS.md` para el detalle completo.

**Resumen**: autenticación, onboarding familiar y profesional, captura de imágenes, compartición de acceso y visualización de historial están conectados a Supabase real. Directorio, citas, teleconsultas, suscripciones y asistentes Denti están implementados visualmente con datos demo.

---

## 3. Rutas implementadas

| Ruta | Componente raíz | Autenticación |
|------|----------------|---------------|
| `/familia` | `FamilyPortal` | Supabase Auth PKCE |
| `/familia?modo=registro` | `FamilyPortal` (registerInitially) | Supabase Auth PKCE |
| `/profesional/kids` | `FamilyPortal` (professional=true) | Supabase Auth PKCE |
| `/profesional/kids?modo=registro` | `FamilyPortal` (professional+register) | Supabase Auth PKCE |
| `/api/kids/analyze` | route.ts | Bearer token validado server-side |
| `/kids/demo` | LearnExperience | Sin autenticación |
| `/kids/familia-preview` | FamilyPreview (demo) | Sin autenticación |
| `/kids/profesional-preview` | ProfessionalPreview (demo) | Sin autenticación |

---

## 4. Tablas existentes que se reutilizan

| Tabla | Schema | Uso actual |
|-------|--------|------------|
| `kids_family_profiles` | public | Perfiles de menores; SELECT/INSERT por familia; SELECT via RLS por profesional autorizado |
| `kids_captures` | public | Capturas intraorales; SELECT/INSERT por familia; SELECT/UPDATE via RLS por profesional |
| `kids_professional_access` | public | Control de acceso profesional por perfil |
| `kids_tooth_history` | public | Historial odontológico por pieza; INSERT por profesional; SELECT por familia/profesional |
| `kids_professional_registrations` | public | Registro profesional con estado COP (**migración #4, pendiente de aplicar**) |
| `kids_guardian_profiles` | public | Perfil de responsable familiar (**migración #5, pendiente de aplicar**) |

---

## 5. Entidades adicionales propuestas (nuevas)

Estas tablas NO existen aún. Se proponen para completar el MVP.

### 5a. `kids_appointments` — Citas

```sql
CREATE TABLE kids_appointments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    uuid REFERENCES kids_family_profiles(id) ON DELETE CASCADE,
  professional_id uuid,  -- referencia a user aprobado
  type          text NOT NULL CHECK (type IN ('first_visit', 'teleconsult', 'emergency')),
  modality      text NOT NULL CHECK (modality IN ('presencial', 'teleconsulta')),
  requested_date date NOT NULL,
  requested_time time,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  note          text,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);
-- RLS: familia puede ver/crear sus citas; profesional puede ver/actualizar las suyas
```

**Contrato TypeScript** (`src/features/kids/family-preview/model.ts`): `FamilyAppointment` ya definido.

### 5b. `kids_ml_results` — Resultados ML

```sql
CREATE TABLE kids_ml_results (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  capture_id    uuid REFERENCES kids_captures(id) ON DELETE CASCADE,
  profile_id    uuid REFERENCES kids_family_profiles(id) ON DELETE CASCADE,
  model_version text,
  analysis_mode text,
  raw_response  jsonb NOT NULL,  -- respuesta completa del proxy ML
  quality_score numeric(4,3),
  fdi_candidates jsonb,  -- array de candidatos FDI
  reviewed_at   timestamptz,
  reviewed_by   uuid,  -- professional_id que confirmó
  created_at    timestamptz DEFAULT now()
);
-- RLS: familia puede ver sus propios; profesional autorizado puede ver y actualizar reviewed_at
```

### 5c. `kids_subscriptions` — Suscripciones

```sql
CREATE TABLE kids_subscriptions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  plan        text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  mode        text NOT NULL DEFAULT 'academic_preview' CHECK (mode IN ('academic_preview', 'active', 'inactive')),
  active_since timestamptz,
  expires_at  timestamptz,
  created_at  timestamptz DEFAULT now()
);
-- RLS: usuario puede leer su propia suscripción; solo admin puede escribir
```

**Nota**: El frontend actualmente hardcodea `{ plan: "pro", mode: "academic_preview" }` en `FamilyPortalConnected.tsx:148`. Cuando exista esta tabla, reemplazar con SELECT.

### 5d. `kids_learn_progress` — Progreso en Learn

```sql
CREATE TABLE kids_learn_progress (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  uuid REFERENCES kids_family_profiles(id) ON DELETE CASCADE,
  activity_id text NOT NULL,  -- e.g. "muelas", "incisivos", "quiz"
  completed_at timestamptz DEFAULT now(),
  score       integer,
  UNIQUE (profile_id, activity_id)
);
-- RLS: familia puede leer/escribir el progreso de sus propios perfiles
```

### 5e. `kids_teleconsults` — Teleconsultas

```sql
CREATE TABLE kids_teleconsults (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id  uuid REFERENCES kids_appointments(id),
  profile_id      uuid REFERENCES kids_family_profiles(id) ON DELETE CASCADE,
  professional_id uuid,
  provider        text,  -- nombre del proveedor de video (ej. "daily.co")
  session_url     text,  -- URL de la sala (nunca NEXT_PUBLIC)
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  consent_given   boolean NOT NULL DEFAULT false,
  created_at      timestamptz DEFAULT now()
);
```

---

## 6. RPCs requeridas

### Ya implementadas (en migraciones pendientes de aplicar)

| RPC | Firma | Archivo |
|-----|-------|---------|
| `kids_save_guardian_profile` | `(p_display_name, p_guardian_consent, p_terms_consent, p_consent_version)` | migración #5 |
| `kids_complete_family_onboarding` | `()` | migración #5 |
| `kids_family_onboarding_status` | `()` → `{has_guardian_profile, has_minor_profiles, onboarding_completed_at}` | migración #5 |
| `kids_register_professional` | `(p_display_name, p_specialty, p_cop_number, p_institution?, p_cop_accuracy_consent)` | migración #4 |
| `kids_professional_registration_status` | `()` → `[{status}]` | migración #4 |
| `kids_admin_review_professional` | `(p_registration_id, p_decision, p_note?)` | migración #4 |

### Existentes en DB (migraciones anteriores)

| RPC | Uso |
|-----|-----|
| `kids_set_professional_access` | `ShareAccess.tsx` — habilitar/revocar acceso |
| `kids_submit_capture_with_consent` | `CaptureReview.tsx` — marcar captura enviada |
| `kids_review_capture` | `ProfessionalPortalConnected.tsx` — marcar revisión profesional |

### Propuestas (nuevas)

| RPC | Firma propuesta | Propósito |
|-----|----------------|-----------|
| `kids_request_appointment` | `(p_profile_id, p_professional_id?, p_type, p_modality, p_date, p_time?)` → `uuid` | Crear cita |
| `kids_cancel_appointment` | `(p_appointment_id)` | Cancelar cita |
| `kids_save_ml_result` | `(p_capture_id, p_raw_response jsonb)` | Persistir resultado ML (llamado desde proxy server-side) |
| `kids_get_subscription` | `()` → `{plan, mode, active_since}` | Leer suscripción del usuario actual |
| `kids_save_learn_progress` | `(p_profile_id, p_activity_id, p_score?)` | Guardar progreso Learn |

---

## 7. Reglas de autorización por rol

| Operación | Familia | Profesional aprobado | Admin |
|-----------|---------|---------------------|-------|
| Leer sus propios perfiles | ✅ | ❌ (solo perfiles compartidos) | ✅ |
| Crear perfil de menor | ✅ | ❌ | ✅ |
| Leer capturas propias | ✅ | ❌ | ✅ |
| Leer capturas autorizadas | ❌ | ✅ (via kids_professional_access) | ✅ |
| Subir imagen al Storage | ✅ | ❌ | ✅ |
| Leer imagen (Storage) | ✅ (propia) | ✅ (si acceso concedido) | ✅ |
| Marcar captura revisada | ❌ | ✅ | ✅ |
| Insertar historial de pieza | ❌ | ✅ | ✅ |
| Leer historial de pieza | ✅ (propia) | ✅ (si acceso concedido) | ✅ |
| Revocar acceso profesional | ✅ | ❌ | ✅ |
| Ver directorio (profesionales aprobados) | ✅ | ✅ | ✅ |
| Aprobar registro profesional | ❌ | ❌ | ✅ |

---

## 8. Políticas RLS necesarias

### `kids_appointments`
```sql
-- Familia: leer/crear sus propias citas
CREATE POLICY "family_own_appointments" ON kids_appointments
  FOR ALL TO authenticated
  USING (profile_id IN (SELECT id FROM kids_family_profiles WHERE guardian_id = auth.uid()))
  WITH CHECK (profile_id IN (SELECT id FROM kids_family_profiles WHERE guardian_id = auth.uid()));

-- Profesional: leer citas que le corresponden
CREATE POLICY "professional_own_appointments" ON kids_appointments
  FOR SELECT TO authenticated
  USING (professional_id = auth.uid() AND kids_private.is_professional());
```

### `kids_ml_results`
```sql
-- Familia: leer sus propios resultados ML
CREATE POLICY "family_ml_results" ON kids_ml_results
  FOR SELECT TO authenticated
  USING (profile_id IN (SELECT id FROM kids_family_profiles WHERE guardian_id = auth.uid()));

-- Profesional: leer + actualizar reviewed_at en perfiles autorizados
CREATE POLICY "professional_ml_results" ON kids_ml_results
  FOR ALL TO authenticated
  USING (kids_private.can_review_profile(profile_id));
```

### `kids_subscriptions`
```sql
-- Leer solo la propia suscripción
CREATE POLICY "own_subscription" ON kids_subscriptions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());
```

---

## 9. Storage privado

Bucket: `kids-captures`

| Operación | Política |
|-----------|---------|
| Subir imagen | Autenticado + owns_profile(profile_id del path) |
| Leer imagen | Autenticado + (owns_profile OR can_review_profile) |
| Eliminar imagen | Solo admin o guardian_id = auth.uid() |

Path naming convention: `{profile_id}/{capture_id}/{view}.webp`

---

## 10. Consentimientos y versionado

| Consentimiento | Tabla | Campo | Versión actual |
|----------------|-------|-------|----------------|
| Responsable familiar (guardian) | `kids_guardian_profiles` | `guardian_consent + guardian_consent_version` | 1.0 |
| Términos y condiciones | `kids_guardian_profiles` | `terms_consent + terms_consent_version` | 1.0 |
| Almacenamiento de capturas | `kids_captures` | `storage_consent` | — |
| Acceso profesional | `kids_professional_access` | timestamp | — |
| Declaración de veracidad COP | `kids_professional_registrations` | `cop_accuracy_consent` | 1.0 |

**Regla**: Ningún consentimiento debe ser auto-completado por el sistema ni leerse desde `user_metadata` para activar acceso clínico.

---

## 11. Registro familiar y onboarding

**Flujo actual implementado:**

1. `signUp` con `user_metadata.guardian_consent: true, terms_consent: true` (registro temporal hasta confirmar email)
2. Email confirmation → `signIn`
3. `kids_save_guardian_profile()` RPC — persiste en `kids_guardian_profiles` (migración #5)
4. `kids_family_onboarding_status()` RPC — comprueba si hay al menos 1 menor
5. INSERT en `kids_family_profiles` → `kids_complete_family_onboarding()` RPC
6. Portal familiar desbloqueado

**Dependencia**: migraciones #4 y #5 deben aplicarse al remoto `axsflvlmihrplpzrhqjj`.

---

## 12. Registro profesional y aprobación COP

**Flujo actual implementado:**

1. `signUp` con `user_metadata.kids_role_requested: "professional", cop_number, specialty`
2. Email confirmation → `signIn`
3. `kids_register_professional()` RPC — persiste en `kids_professional_registrations` (migración #4)
4. Estado = `pending`
5. Admin ejecuta `kids_admin_review_professional()` — actualiza `raw_app_meta_data.kids_role = "professional"` o `"professional_rejected"`
6. Siguiente login: `getUser()` lee `app_metadata.kids_role` → acceso o rechazo

**Dependencia**: migración #4 debe aplicarse al remoto.

---

## 13. Persistencia de resultados ML

**Estado actual**: El proxy `/api/kids/analyze` recibe la respuesta del servicio Railway pero NO la persiste en DB. Solo devuelve la respuesta al cliente.

**Propuesta para Angie:**

Después de recibir la respuesta del servicio ML en `route.ts`, llamar internamente a `kids_save_ml_result(capture_id, raw_response)` usando el service role key (server-side únicamente). El frontend luego puede leer los resultados desde `kids_ml_results`.

**Archivo a modificar**: `src/app/api/kids/analyze/route.ts` — agregar llamada a RPC con service_role (nunca exponer service_role al cliente).

---

## 14. Historial y revisión odontológica

**Tablas**: `kids_tooth_history` (existente), propuesta `kids_ml_results`

**Flujo de revisión**:
1. Familia sube captura → `kids_captures` + Storage
2. Familia comparte acceso → `kids_professional_access`
3. Profesional ve captura → revisa + llama `kids_review_capture()`
4. Profesional registra hallazgo → INSERT en `kids_tooth_history`
5. Familia puede leer historial via RLS

**Pendiente**: conectar candidatos FDI de ML con la vista del odontograma.

---

## 15. Directorio de profesionales

**Estado actual**: `demoFamily.directory` hardcodeado en `src/features/kids/family-preview/model.ts`.

**Para conectar**: Query a `kids_professional_registrations` WHERE `status = 'approved'` JOIN con datos de perfil. Requiere migración #4 aplicada.

**Contrato TypeScript** (`model.ts`):
```typescript
export type DirectoryEntry = {
  id: string; name: string; specialty: string; institution: string;
  district: string; modalities: ("presencial" | "teleconsulta")[];
  available: boolean; copVerified: boolean;
  coords: { lat: number; lng: number };
};
```

---

## 16. Citas y agenda

**Estado UI**: UI completa en `FamilyPreview` (vista "citas") y `ProfessionalPreview` (`FullAgendaScreen`).

**Pendiente de backend**:
- Tabla `kids_appointments` (propuesta en sección 5a)
- RPC `kids_request_appointment`
- RPC `kids_cancel_appointment`
- Política RLS para familia y profesional

---

## 17. Teleconsultas

**Estado UI**: UI de placeholder; sin proveedor de video configurado.

**Para completar**:
- Tabla `kids_teleconsults` (propuesta en sección 5e)
- Proveedor de video (ej. Daily.co, Whereby)
- RPC o webhook para crear sesión
- URL de sesión nunca expuesta en NEXT_PUBLIC

---

## 18. Progreso Learn

**Estado UI**: Calculado localmente; insignias y puntaje en memoria.

**Para conectar**:
- Tabla `kids_learn_progress` (propuesta en sección 5d)
- RPC `kids_save_learn_progress(p_profile_id, p_activity_id, p_score?)`
- Archivo a modificar: `src/features/kids/learn/LearnExperience.tsx`

---

## 19. Suscripciones y entitlements

**Estado actual**: Hardcodeado `{ plan: "pro", mode: "academic_preview" }` en `FamilyPortalConnected.tsx`.

**Para activar suscripciones reales**:
1. Crear tabla `kids_subscriptions`
2. RPC `kids_get_subscription()` → leer plan real
3. Reemplazar el hardcode en `FamilyPortalConnected.tsx:148`
4. Integrar con Stripe (ya existe `stripe` en package.json) si se activan pagos reales

**Regla**: NO activar Premium via localStorage, metadata o query params.

---

## 20. Asistentes Denti

| Asistente | Archivo | Estado |
|-----------|---------|--------|
| Denti Family | `src/features/kids/family-preview/DentiFamily.tsx` | Placeholder UI; muestra aviso de demo |
| Denti Clinical | `src/features/kids/professional-preview/DentiChat.tsx` | Placeholder UI; muestra aviso de demo |
| Denti Kids | No existe aún | Pendiente de implementar |

**Para integrar**: Se necesita un endpoint `/api/kids/denti` server-side con el proveedor LLM. No usar NEXT_PUBLIC para claves LLM. Denti no diagnostica ni prescribe.

---

## 21. Manejo de errores

| Patrón | Implementación actual |
|--------|----------------------|
| Auth error | `setAuthError` → Card con botón de reintento |
| Load error | `setLoadError` → Card con botón "Volver a cargar" |
| Registration error | `setRegistrationError` → Card con reintento |
| Form error | `setFormError` → Alert en el formulario |
| ML service not configured | 503 con mensaje genérico |
| ML auth error | 401 |
| Profile not found | 403 |
| Image too large | 413 |
| Wrong MIME type | 415 |
| ML upstream error | 502 (sanitizado) |

---

## 22. Pruebas de aceptación

| Feature | Criterio | Test |
|---------|---------|------|
| Registro familiar | Formulario 3 pasos → email pendiente → login → guard onboarding | Playwright `kids-family.spec.ts` test 1 |
| Captura + revisión profesional | Familia sube 3 fotos → profesional revisa → familia ve nota | Playwright `kids-family.spec.ts` test 3 |
| Revocación de acceso | Familia revoca → profesional no ve perfil | Playwright `kids-family.spec.ts` test 3 |
| Proxy ML | Auth + MIME + tamaño + profile check | Unit test requerido |
| Guard onboarding | Portal bloqueado si sin menores | Test de integración requerido (migración #5) |

---

## 23. Orden de implementación recomendado (para Angie)

**P0 — Desbloqueadores inmediatos**:
1. Aplicar migración #4 (`kids_professional_registrations`) al remoto `axsflvlmihrplpzrhqjj`
2. Aplicar migración #5 (`kids_guardian_profiles`) al remoto
3. Verificar `database.types.ts` está sincronizado con el schema remoto
4. Configurar variables en Vercel Preview: `NEXT_PUBLIC_KIDS_SUPABASE_URL`, `NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY`

**P1 — Backend para completar MVP**:
5. Crear tabla `kids_appointments` + RPCs + RLS
6. Crear tabla `kids_ml_results` + persitir desde proxy server-side
7. Crear tabla `kids_subscriptions` + RPC `kids_get_subscription`
8. Crear tabla `kids_learn_progress` + RPC `kids_save_learn_progress`
9. Habilitar directorio leyendo de `kids_professional_registrations`

**P2 — Cierre**:
10. Crear tabla `kids_teleconsults` + integración proveedor video
11. Integrar LLM para asistentes Denti (server-side únicamente)

---

## 24. Dependencias y bloqueos

| Bloqueo | Responsable | Acción requerida |
|---------|-------------|-----------------|
| Migraciones #4 y #5 no aplicadas al remoto | Angie | Revisar contenido, reconciliar discrepancias de versiones, aplicar |
| Variables ML no configuradas en Vercel | Ambos | Obtener URL Railway + API key; configurar en panel Vercel |
| `DentaLesionSeg` deshabilitado | ML Lab | Verificar licencia del dataset |
| Proveedor LLM no configurado | Equipo negocio | Decidir proveedor; implementar server-side |
| Teleconsultas sin proveedor de video | Equipo negocio | Decidir proveedor (Daily.co, Whereby, etc.) |
| Precios de planes no validados | Equipo negocio | Validar antes de activar cobros |
| Revisión legal de consentimientos | Legal | Revisar textos antes de producción |

---

## 25. Archivos frontend que Angie deberá conectar o actualizar

| Archivo | Acción |
|---------|--------|
| `src/lib/supabase/database.types.ts` | Regenerar con `supabase gen types` tras aplicar migraciones pendientes |
| `src/features/kids/family/FamilyPortalConnected.tsx` | Reemplazar plan hardcodeado por query a `kids_subscriptions` |
| `src/features/kids/family/CaptureReview.tsx` | Mostrar resultados ML desde `kids_ml_results` |
| `src/app/api/kids/analyze/route.ts` | Agregar llamada a `kids_save_ml_result()` tras respuesta exitosa ML |
| `src/features/kids/professional-preview/screens/MLReviewScreen.tsx` | Conectar con `kids_ml_results` en lugar de `demoMLResult` |
| `src/features/kids/learn/LearnExperience.tsx` | Llamar `kids_save_learn_progress()` al completar actividades |
| `src/features/kids/family-preview/model.ts` | Reemplazar `demoFamily.directory` con query real |

---

*Para dudas sobre el frontend, contactar al autor del PR #8.*
*No aplicar migraciones sin revisar el historial remoto vs. local (ver sección de discrepancias en STATUS.md).*
