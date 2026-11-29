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

## Rama activa

`feat/kids-family-frontend` — mergeada con main + Learn (SHA: `2b054a0`).

## Estado por módulo

| Módulo | Estado |
|---|---|
| Design System | ✅ integrado |
| Landing + visor 3D | ✅ integrado |
| DentaIA Learn | ✅ integrado |
| Family Preview (presentación) | ✅ pantallas con datos sintéticos; `/kids/familia-preview` |
| Auth / Supabase real | ⏳ pendiente PR #3 (Angie) |
| Captura guiada (cámara) | ⏳ pendiente integración ML contract |
| Resultados clínicos reales | ⏳ pendiente contrato ML v2.0 final |
| Odontograma 2D conectado | ⏳ pendiente PR #3 |
| Directorio / Teleconsulta | 🔲 no iniciado |
| Planes y suscripción | 🔲 no iniciado |
| Portal odontológico | 🔲 no iniciado |

## Archivos clave de familia

- `src/features/kids/family-preview/model.ts` — contratos y tipos de presentación
- `src/features/kids/family-preview/FamilyPreview.tsx` — componentes de pantalla
- `docs/design/KIDS_FAMILY_HANDOFF.md` — matriz de pantallas y contratos pendientes

## Dependencias externas

- **PR #3** (Angie): Supabase Auth, `kids_family_profiles`, `kids_captures`, `kids_tooth_history`, `kids_professional_access`, Storage bucket `kids-qa-captures`. Estado: DRAFT abierto.
- **ML Lab**: contrato v2.0, 5 modelos neuronales, FastAPI + Docker en preparación. No disponible aún.

## Bloqueos

1. Integración real con Supabase bloqueada hasta merge de PR #3.
2. Resultados clínicos reales bloqueados hasta contrato ML definitivo.
3. Captura con cámara (MediaPipe) no conectada al flujo familiar.

## Próximo bloque sugerido

Mejorar fidelidad visual del Portal Familiar (`FamilyPreview.tsx`) con referencias Figma, y preparar navegación entre pantallas lista para conectar con PR #3 sin romper la demo actual.
