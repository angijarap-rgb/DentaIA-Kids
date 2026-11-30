# STATUS.md — DentaIA Kids · Estado del proyecto

Última actualización: 2026-11-29

## Ramas y PRs

| Rama | PR | Estado | Responsable |
|---|---|---|---|
| `feat/kids-design-system` | #1 | Integrado en main | Frontend |
| `feat/kids-landing` | #2 | Integrado en main | Frontend |
| `feat/kids-learn` | #4 | Integrado en main | Frontend |
| `feat/kids-family-frontend` | #5 | Integrado en main | Frontend |
| `feat/kids-fullstack` | #3 (DRAFT) | ABIERTO — pendiente | Angie |
| `feat/kids-professional-frontend` | pendiente | En progreso | Frontend |

## Rama activa

`feat/kids-professional-frontend` — creada desde main actualizado (SHA base: `5a0512d`).

## Estado por módulo

| Módulo | Estado |
|---|---|
| Design System | ✅ integrado |
| Landing + visor 3D | ✅ integrado |
| DentaIA Learn | ✅ integrado |
| Family Preview | ✅ 10 pantallas; `/kids/familia-preview` |
| Portal profesional | ✅ 17 pantallas; `/kids/profesional-preview` — Expediente integrado como núcleo clínico · aprobación visual otorgada |
| Auth / Supabase real | ⏳ pendiente PR #3 (Angie) |
| Captura guiada (cámara) | ⏳ pendiente contrato ML |
| Resultados clínicos reales | ⏳ pendiente contrato ML v2.0 |
| Odontograma 2D conectado | ⏳ pendiente integración |
| Directorio / Teleconsulta | 🔲 no iniciado |
| Planes y suscripción | 🔲 no iniciado |

## Archivos clave del portal profesional

- `src/features/kids/professional-preview/model.ts` — tipos, fixtures ML, callbacks (`ProfView` incluye `"cuenta"`)
- `src/features/kids/professional-preview/ProfessionalPreview.tsx` — enrutador principal + pantallas inline
- `src/features/kids/professional-preview/screens/MLReviewScreen.tsx` — visor ML de 7 módulos (fixture sintético)
- `src/features/kids/professional-preview/screens/FullAgendaScreen.tsx` — agenda día/semana/mes
- `src/features/kids/professional-preview/screens/AccountScreen.tsx` — perfil/plan/documentos
- `src/features/kids/professional-preview/DentiChat.tsx` — widget flotante Denti Clinical
- `src/features/kids/professional-preview/professional-preview.css` — estilos responsive
- `src/features/kids/professional-preview/professional-model.test.ts` — 9 pruebas unitarias
- `src/app/(kids-demo)/kids/profesional-preview/page.tsx` — ruta noindex
- `docs/design/KIDS_PROFESSIONAL_HANDOFF.md` — handoff

## Dependencias externas

- **PR #3** (Angie): Auth, `kids_family_profiles`, `kids_captures`, `kids_tooth_history`, `kids_professional_access`. Estado: DRAFT abierto.
- **ML Lab**: contrato v2.0 en preparación. No disponible.
- **Tabla `kids_appointments`**: no confirmada en PR #3; documentada en handoff.

## Bloqueos

1. Integración real con Supabase: pendiente merge PR #3.
2. Verificación COP real: requiere webhook o proceso admin — no implementado.
3. Visor de fotografías reales: requiere bucket `kids-qa-captures` del PR #3.
4. Resultados ML: pendiente contrato definitivo.

## Asistentes conversacionales — Requisito obligatorio MVP

Tres asistentes diferenciados por rol. **Ninguno está integrado todavía.** La arquitectura de IA será compartida; los contextos, permisos e historial son independientes por rol. Coordinar con Angie antes de iniciar integración.

| Asistente | Rol | Portal | Estado |
|---|---|---|---|
| **Denti Clinical** | Profesional dental verificado | Portal profesional | 🔲 Placeholder implementado |
| **Denti Family** | Tutores / familia | Portal familiar | 🔲 Pendiente placeholder |
| **Denti Kids** | Niños (lenguaje adaptado) | Portal infantil (Learn) | 🔲 Pendiente placeholder |

**Restricciones de diseño:**
- Sin endpoints ML inventados, respuestas clínicas ni proveedores ficticios.
- Sin cruce de contextos entre roles.
- Historial y políticas de acceso diferenciados por rol.
- Infraestructura compartida — no duplicar servicio conversacional en cada portal.
- Dependencia de PR #3 (Auth, perfiles, permisos RLS) antes de cualquier integración real.

## Estado de pruebas (portal profesional)

- typecheck: ✅ sin errores (tsc --noEmit)
- ESLint: ✅ 0 warnings ni errores
- Unitarias (vitest): ✅ 134/134 passed (23 archivos) — `pool: "vmForks"` requerido en vitest.config.ts (bug Vitest 5.1.0/Windows threads pool)
- Build producción: ✅ `/kids/profesional-preview` 25.1 kB — sin errores
- Auditoría dependencias: ✅ 0 vulnerabilidades
- Playwright E2E: pendiente configuración (requiere servidor local activo)
- Servidor local: `http://localhost:3001/kids/profesional-preview`
- QA visual: ✅ capturas a 1440/1024/768/390/320px inspeccionadas + expediente a 1440/390 — aprobación visual otorgada

## Cambios del bloque P0

| Pantalla / componente | Descripción |
|---|---|
| Dashboard | Saludo corregido ("Hola, Dra. Carmen"), espaciado alerta 24px, avatar/badge fix |
| MLReviewScreen | Visor fotográfico 4 slots, capas Piezas/Hallazgos, overlay SVG, tabs revisión 4 pestañas |
| FullAgendaScreen | Calendario día/semana/mes, solicitudes pendientes, modality badge |
| DentiChat | Widget flotante persistent, 3 estados (open/minimized/closed), sugerencias, sin respuestas clínicas |
| AccountScreen | Perfil/Plan/Documentos, sin COP self-verify, sin precios inventados |
| UX cleanup | Eliminadas referencias dev de pantallas visibles. Estados y Ver acceso retirados del nav final |
| Badges pacientes | Contador circular 24×24px; placeholder vacío para alineación constante |
| Denti minimizado | max-height:none → header sin recorte; launcher 80px sobre mobile nav |
| Documentos | 7 borradores legales con columnas alineadas; visor expandible; sin afirmar cumplimiento |
| model.ts | ML types + demoMLResult fixture sintético, Lucas P. corregido (Mixta/6–8 años), +3 citas, appointmentModality |

## Deuda técnica no bloqueante

Sin entradas pendientes. Las ocurrencias `border-accent-on-rounded` de `family-preview.css:3` fueron corregidas (`.family-current` → `box-shadow` ring).

## Cambios del bloque P0 — Plan profesional y suscripción

| Componente | Descripción |
|---|---|
| model.ts | `ProfSubscriptionPlan` ("free"\|"pro"), `ProfSubscriptionMode`, `ProfSubscription` — tipos tipados de suscripción |
| ProfessionalProfile | Campo `subscription: ProfSubscription` — estado único de plan para toda la UI |
| demoProf | `subscription: { plan: "pro", mode: "academic_preview" }` — fixture de desarrollo activo |
| AccountScreen / PlanTab | Reescrita completamente: tarjeta DentaIA Pro con gradiente teal, lista de funcionalidades (✓ activa / ⏳ pendiente), aviso de integración, tabla de diferenciación de conceptos |
| Experiencia Free | Vista completa del Plan Free con funcionalidades disponibles vs no disponibles; toggle de desarrollo |
| CSS .prof-plan-card | Corregido: `display:grid` → `display:flex` para evitar deformación de badges |
| CSS nuevos | `.prof-plan-pro-card`, `.prof-plan-pro-header`, `.prof-plan-pro-badge`, `.prof-plan-pro-body`, `.prof-plan-feature-list`, `.prof-plan-concept-row` |
| Sin cobros inventados | No se incluyen precios, fechas de renovación ni integraciones de pago ficticias |
| Cobertura menores | Aclarado en tabla de conceptos: menores heredan cobertura del tutor, no contratan planes |

## Cambios del bloque P0 — Expediente

| Componente | Descripción |
|---|---|
| RecordScreen | Encabezado persistente de paciente (alias, edad, dentición, estado de autorización, pendientes). 5 pestañas: Resumen, Evaluaciones, Observaciones, Odontograma, Citas |
| Resumen tab | Datos del paciente + tutor, limitaciones ML obligatorias, alerta de acceso controlado |
| Evaluaciones tab | Botón "Revisar con ML →" para pendientes; contexto pId+eId preservado |
| Citas tab | Solicitudes de agenda filtradas por paciente con tipo, horario, estado |
| Flujo revisión | markReviewed/requestCorrection → `go("expediente")` (antes: evaluaciones) |
| Revisión buttons | "← Bandeja" → "← Expediente" en RevisionScreen + MLReviewScreen |
| MLReviewScreen | Botón volver cambia a `go("expediente")` |
| CSS | `.prof-patient-header` responsive para header persistente |
| Contratos ML | Leídos: FRONTEND_HANDOFF.md, README.md, example_response.json — 7 módulos verificados |

## Próximo bloque sugerido

Integrar portales con la integración fullstack una vez disponible. Luego: Directorio y teleconsulta, o Planes y suscripción.
