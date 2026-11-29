# Familia Kids · handoff de frontend

Estado: vista de presentación implementada en `feat/kids-family-frontend`, basada en `main` (`a8d1b19`). PR #3 `feat/kids-fullstack` abierto, HEAD `19800129`; sus contratos se revisaron en modo lectura. No se han copiado ni modificado sus módulos. `/kids/familia-preview` funciona con datos sintéticos en memoria y sin resultados clínicos.

## Matriz de pantallas

| Pantalla Figma / ruta prevista / componente | Entrada → salida | Acciones y validaciones | Estados UI | Contrato PR #3 | Integración pendiente y aceptación |
| --- | --- | --- | --- | --- | --- |
| A02 · registro / `/familia?modo=registro` / `FamilyPortal` | correo, contraseña, tutela y consentimiento → sesión pendiente | correo válido, contraseña, aceptación explícita | carga, error, correo enviado | `auth.signUp`, `canUseFamilyPortal` | Añadir tutela y política visibles; confirmar correo y continuar a onboarding sin credenciales en modo demo. |
| Login y recuperación / `/familia` / `FamilyPortal` | credenciales → sesión o aviso | inicio, cierre y recuperación con correo válido | carga, error, sesión expirada | `signInWithPassword`, `signOut`, `getUser`; no recuperación | Recuperación y rutas claras; no activar Auth remoto en demo. |
| A03 · onboarding / ruta familiar por definir tras integración / `FamilyWorkspace` | alias, fecha de nacimiento, observaciones opcionales → perfil | límites de edad, alias, consentimiento | vacío, error, éxito | `kids_family_profiles` guarda `alias`, `age_group`; no fecha ni observaciones | Acordar extensión de contrato antes de persistir nuevos campos; demo tipada permite completar flujo. |
| A04 / F01 / F02 · panel / `/familia` / `FamilyWorkspace` | perfiles, capturas, revisiones → resumen accionable | seleccionar niño, nueva evaluación, resultado, odontograma, Learn | sin perfiles, sin evaluaciones, carga, error | `kids_family_profiles`, `kids_captures`, `kids_tooth_history` | Separar Free/Premium visualmente sin simular suscripciones activas; accesos navegables y responsive. |
| Perfil infantil / `/familia` / `FamilyWorkspace` | alias y grupo de edad → perfil seleccionado | crear, editar y seleccionar; alias 2–40 caracteres | vacío, guardando, error, confirmado | creación y selección; no edición | Añadir edición tras contrato acordado; demo usa perfiles ficticios. |
| A05–A07 / M02 · captura / `/familia` / `CaptureReview` | perfil, tres archivos → borrador local | consentimiento separado, frontal/laterales, cámara o galería; JPG/PNG/WebP, 1 B–8 MB | permiso denegado, navegador incompatible, archivo inválido, error de lectura | `captureViews`, `validateCaptureFile`, `CaptureSlot`; Storage privado | Convertir en pasos guiados; conservar consentimiento y validaciones; demo sin carga remota. |
| A08–A09 · revisión/envío / `/familia` / `CaptureReview` | tres vistas revisadas → captura enviada o demo | repetir, quitar, confirmar guardado | incompleto, procesando, conexión interrumpida, éxito | `storeTestCapture`, RPC `kids_submit_capture`; mock recibe nombres de vistas | No mostrar resultado clínico inventado; en demo confirmar solo recepción de vistas. |
| Historial de capturas / `/familia` / `CareRecord` | capturas del perfil → lista/detalle | abrir fotos, actualizar | carga, vacío, error, revisión pendiente | `kids_captures`, bucket `kids-qa-captures` | Presentar fechas, progreso y detalle en pantalla familiar; no usar fotos reales en demo. |
| A10 · resultado / ruta familiar por definir / componente nuevo | captura y revisión → explicación legible | ir al odontograma, solicitar profesional | pendiente, revisado, error, sin datos | `kids_captures.reviewed_at`, `review_note`; mock `findings: []` | Solo mostrar observaciones existentes del profesional; sin diagnóstico ni porcentajes simulados. |
| A11–A13 · odontograma / `/familia` / `CareRecord` | piezas FDI e historial → pieza seleccionada | alternar temporal/permanente, abrir historial | carga, sin registros, error | `kids_tooth_history`; 2D por arcadas | Mejorar dibujo 2D y detalle sin cambiar escritura profesional; registrar autor/fecha cuando contrato lo entregue. |
| A12 · 3D ilustrativo / ruta familiar por definir / visor existente | dentición representativa → pieza resaltada | rotar, acercar, seleccionar | WebGL no disponible, carga | `DentalViewer` existe en PR #3; no unido a `CareRecord` | Conectar selección de pieza al visor solo tras integrar PR #3; marcar vista ilustrativa. |
| Compartir/revocar / `/familia` / `ShareAccess` | perfil y profesional → permiso actualizado | confirmar consentimiento, validar UUID, revocar | vacío, carga, error, confirmado | `kids_professional_access`, RPC `kids_set_professional_access` | Mejorar identificación visual sin alterar autorización; revocación efectiva depende del servicio Kids. |
| Navegación / `/familia`, `/kids/learn` / `WorkspaceNav` | sección activa → destino | panel, evaluaciones, odontograma, permisos, Learn | activo, móvil | `WorkspaceNav`; Learn en Draft PR #4 | Enlazar Learn cuando se integre; navegación móvil accesible. |

## Contratos que se conservan

- Perfiles: `{ id, alias, age_group }`; rangos definidos en `model.ts`. La fecha de nacimiento, observaciones y edición no están en el contrato actual.
- Capturas: `front`, `right`, `left`; tipos `image/jpeg`, `image/png`, `image/webp`; máximo 8 MiB por vista. `KidsMockResponse` tiene `source: "mock"`, `status: "simulated"` y `findings: []`.
- Persistencia QA: `storeTestCapture` crea `kids_captures`, sube al bucket privado `kids-qa-captures` y llama `kids_submit_capture`. El frontend demo deberá usar un adaptador en memoria y jamás esa operación.
- Acceso profesional: `kids_set_professional_access(profile, professional, enabled)`; el UUID valida formato, no identidad visible. El contrato de permisos y la revocación no se replicarán en el frontend.
- Historial: `kids_captures` y `kids_tooth_history`; escritura de revisión y odontograma solo profesional. El familiar tiene vista de lectura.

## Dependencias y límites

PR #3 aún no está integrado en `main`; integrar en `/familia` requiere conservar sus servicios y autorización. PR #4 Learn está publicado, pendiente de integración; la navegación provisional usa `/kids/demo?destino=espacio-infantil` para evitar un enlace roto y deberá apuntar a `/kids/learn` al incorporarlo a `main`. Las exportaciones locales y scripts `11-auth`, `12-family`, `13-scan-results`, `14-odontogram`, `18-mobile`, `19-states`, `22-portals-plans-denti` y `30-prototype` son la referencia visual; el cotejo con el lienzo vivo de Figma no está verificado.

## Componentes de presentación y conexión para Angie

`src/features/kids/family-preview/model.ts` define `FamilySnapshot`, `FamilyProfileView`, `CaptureViewModel`, `ToothEntryView`, `ProfessionalAccessView` y `FamilyActions`. `demoFamily` usa alias ficticios. Los callbacks son una interfaz propuesta para adaptación, no implementaciones del backend. `FamilyPreview.tsx` contiene las pantallas y mantiene el estado solo en memoria; refrescar borra los cambios. La ruta de preview tiene `noindex`.

| Componente de presentación | Entrada actual | Salida/callback para conectar tras integrar PR #3 |
| --- | --- | --- |
| `AccessScreen` | correo, contraseña, tutela y aceptación | `onRegister`, `onLogin`, `onRecover`; mantener verificación de sesión y rol de `FamilyPortal`. El modo demo no envía correos. |
| `ProfileForm`, `ProfilesScreen` | `FamilyProfileView[]`, selección | `onCreateProfile`, `onUpdateProfile`; `alias` y `ageGroup` ya tienen contrato. Para `birthDate` y `notes`, acordar extensión antes de guardar. |
| `Dashboard` | `FamilySnapshot`, perfil activo | navegación y selección; derivar capturas y estado desde `kids_captures`, sin inferir diagnóstico. |
| `CaptureScreen` | perfil, archivos `front/right/left`, consentimientos separados | `onSubmitCapture`; reutilizar `validateCaptureFile` y `storeTestCapture` del PR #3 tras la integración. El preview solo valida y muestra `ObjectURL` locales, que revoca al desmontar. El consentimiento de análisis queda sin efecto hasta existir contrato explícito. |
| `HistoryScreen`, `ResultScreen` | `CaptureViewModel[]` | lectura de `kids_captures`; la nota y revisión se muestran solo si vienen del profesional, jamás del mock. Las fotos reales requieren descarga autorizada. |
| `OdontogramScreen` | `ToothEntryView[]`, FDI y dentición | lectura de `kids_tooth_history`; mantener escritura profesional en `CareRecord`. El visor `DentalViewer` existente se reutiliza como ilustración y aún no sincroniza selección con la lista 2D. |
| `PermissionsScreen` | `ProfessionalAccessView[]`, perfil seleccionado | `onSetProfessionalAccess`; conservar RPC `kids_set_professional_access`. El UUID del preview solo valida formato y no identifica al profesional real. |
| `StatesScreen` | `UiStatus` | sustituir estados manuales por carga, vacío y errores reales del adaptador. |

La referencia Figma muestra un flujo de resultados preliminares. El preview presenta solo el estado de recepción/revisión porque no hay inferencia clínica integrada. La ilustración de captura y el odontograma 2D son representaciones de UI; no son fotografías ni registros dentales de un paciente.

## Validación local

- `npm run lint` y `npm run typecheck`: correctos.
- `npm run test`: 123/123 unitarias.
- `npm run test:e2e`: 45/45 en la suite pública aislada; 10 casos nuevos cubren navegación, formularios, captura, permisos, menú móvil y ancho de panel.
- `npm run build`: correcto, con avisos no bloqueantes de caché CSS y del plugin ESLint de Next ya presentes en la configuración base.
- Comprobación adicional de desbordamiento: 10 pantallas × 320, 390 y 768 px = 30 vistas, sin desbordamiento horizontal.
- Gitleaks 8.30.1 sobre los cuatro caminos nuevos: sin hallazgos. `.env.local` se apartó temporalmente durante E2E/build y se restauró; no se leyó su contenido.
- `/kids/familia-preview` respondió HTTP 200 en localhost:3000. La aprobación visual del alcance de Familia fue recibida antes de la publicación.
