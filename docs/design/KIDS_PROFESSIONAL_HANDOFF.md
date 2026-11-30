# Portal Profesional Kids · Handoff de frontend

Estado: vista de presentación implementada en `feat/kids-professional-frontend`. Ruta provisional `/kids/profesional-preview`. Datos completamente sintéticos en memoria, sin conexión a servicios externos.

**Cierre del bloque P0 — 2026-11-29.** Aprobación visual otorgada. Quality gates: TypeScript ✅ · ESLint ✅ · Vitest 134/134 ✅ · Build prod ✅ · npm audit 0 vulns ✅.

## Pantallas implementadas

| Vista | Ruta hash | Componente | Estado UI |
|---|---|---|---|
| Acceso y registro | `#acceso` | `AccessScreen` | login, registro, envío |
| Verificación COP | `#verificacion` | `VerificationScreen` | pending, verified, rejected |
| Dashboard | `#dashboard` | `DashboardScreen` | resumen, bandeja, pacientes |
| Pacientes autorizados | `#pacientes` | `PatientsScreen` | lista, vacío |
| Expediente | `#expediente` | `RecordScreen` | 5 tabs: Resumen, Evaluaciones, Observaciones, Odontograma, Citas — núcleo del flujo clínico |
| Bandeja evaluaciones | `#evaluaciones` | `EvaluationsScreen` | pendientes, revisadas |
| Revisión profesional | `#revision` | `RevisionScreen` | visor fotos, formulario notas |
| Odontograma 2D/3D | `#odontograma` | `OdontogramScreen` | 2D interactivo, 3D ilustrativo |
| Historial de notas | `#historial` | `HistoryScreen` | listado, filtro por paciente |
| Agenda y solicitudes | `#agenda` | `AgendaScreen` | pendientes, confirmadas |
| Estados alternativos | `#estados` | `StatesScreen` | loading, error, vacío |

## Tipos y contratos

Todos los tipos están en `src/features/kids/professional-preview/model.ts`.

| Tipo | Uso |
|---|---|
| `ProfessionalProfile` | id, name, specialty, copNumber, institution, verificationStatus, **subscription** |
| `ProfSubscription` | plan ("free"\|"pro"), mode ("academic_preview"\|"active"\|"inactive") — estado único de plan |
| `PatientRecord` | id, alias, ageGroup, dentition, sharedBy, lastCaptureDate, pendingReviews |
| `EvaluationItem` | id, patientId, patientAlias, date, status, viewCount, note |
| `ClinicalNoteEntry` | id, evaluationId, patientId, tooth, finding, severity, note, date, author |
| `AppointmentRequest` | id, patientId, type, requestedDate, status, guardian |
| `ProfessionalSnapshot` | agregado de todos los anteriores |
| `ProfessionalActions` | callbacks a conectar con servicios del PR #3 |

## Callbacks para Angie (PR #3)

| Callback | Descripción | Contrato esperado |
|---|---|---|
| `onLogin(email, password)` | Autenticación profesional con Supabase Auth | `auth.signInWithPassword` |
| `onRegister(email, password, copNumber)` | Registro con verificación manual COP | `auth.signUp` + `professionals` upsert |
| `onSubmitReview(evalId, notes[])` | Guardar revisión y notas clínicas | `kids_captures` update + `kids_tooth_history` insert |
| `onConfirmAppointment(appointmentId)` | Confirmar solicitud de agenda | tabla `kids_appointments` (definir) |

## Tablas PR #3 necesarias o a crear

| Tabla / columna | Estado |
|---|---|
| `kids_family_profiles` | ✅ existe en PR #3 |
| `kids_captures` (+ `reviewed_at`, `review_note`, `reviewed_by`) | ✅ existe; `reviewed_by` a verificar |
| `kids_tooth_history` (+ `reviewed_by_professional`) | ✅ existe; campo `author` a acordar |
| `kids_professional_access` | ✅ existe en PR #3 |
| `professionals` (id, cop_number, verification_status, specialty) | ⚠️ confirmar existencia |
| `kids_appointments` (id, patient_id, professional_id, type, date, status) | 🔲 no confirmada |

## Fixtures sintéticas

`demoProf` en `model.ts` contiene:
- 1 profesional con verificación **pendiente** (COP 12345, Dra. Carmen Valdivia, **plan: pro / academic_preview**)
- 3 pacientes: Sofía M. (6–8a, Mixta), Lucas P. (6–8a, Mixta), Valentina R. (9–12a, Permanente)
- 4 evaluaciones (2 pendientes, 1 revisada, 1 requires_correction)
- 2 notas clínicas de observación preventiva
- 5 solicitudes de agenda (tipos: primera visita, seguimiento, urgencia)
- fixture ML: `demoMLResult` — resultado parcial sintético, `professional_review_required: true`, limitaciones ML siempre visibles

## Restricciones de diseño

- **Sin diagnósticos automáticos**: el formulario de revisión acepta solo texto libre del profesional.
- **Sin verificación COP real**: el estado `verified` no se activa en la demo.
- **Sin fotografías reales**: el visor muestra marcadores de posición.
- **Sin análisis ML**: no se invocan endpoints del laboratorio.
- **Escritura solo en memoria**: ningún dato sale del navegador.

## Conexión con PR #3 tras integración

1. Crear adaptador `src/features/kids/professional-preview/services.ts` que implemente `ProfessionalActions`.
2. Conectar `onLogin` / `onRegister` a `supabase.auth`.
3. Conectar `onSubmitReview` a `kids_captures` + `kids_tooth_history` con RLS del profesional.
4. Conectar acceso a pacientes a `kids_professional_access` JOIN `kids_family_profiles`.
5. Cambiar la ruta provisional `/kids/profesional-preview` por la ruta definitiva del portal.

## Contrato ML (docs/ml-contract/)

Los contratos oficiales del laboratorio ML están en `docs/ml-contract/`. Puntos críticos:
- `professional_review_required: true` **siempre** — nunca omitir la revisión profesional.
- DentaLesionSeg deshabilitado (licencia de dataset no verificada).
- No confirmar FDI automáticamente desde ML — siempre requerir revisión.
- Mostrar `analysis_limitations` en cada resultado.
- 7 módulos: DentaToothSeg, DentaQuality, DentaDetect, DentaDepth, DentaFDI Kids, DentaGrowth (DentaLesionSeg: deshabilitado).

## Suscripción profesional

| Plan | Modo | Acceso |
|---|---|---|
| `pro` | `academic_preview` | Demo — sin cobros reales. Todas las funciones activas del plan. |
| `pro` | `active` | Producción — requiere integración de pagos (Stripe). |
| `free` | `active` | Plan base — 5 pacientes, sin visor ML avanzado. |

Los menores (pacientes Kids) no contratan planes; heredan la cobertura del tutor.

## Dependencias no resueltas

- Tabla `kids_appointments` no confirmada en PR #3.
- Campo `reviewed_by` en `kids_captures` a verificar.
- Formato del bucket de fotografías para el visor (`kids-qa-captures`).
- Contrato de verificación COP (webhook o verificación manual por admin).
- Integración Stripe para activar plan Pro real (pantalla de plan preparada pero upgrade deshabilitado).
- Teleconsulta, visor fotográfico ML, Denti Clinical, exportación PDF: pendientes de integración (marcados como ⏳ en la UI).
