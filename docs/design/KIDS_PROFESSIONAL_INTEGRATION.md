# Compatibilidad del portal profesional con Supabase Kids

Revisión de PR #3 (`1980012`) sobre `main` (`a6e2d21`), que ya incluye el PR #6 (`5d3f6df`). La vista `/kids/profesional-preview` sigue usando los datos sintéticos definidos en el handoff. El flujo existente de Supabase se puede probar en `/profesional/kids`.

| Contrato del PR #6 | Servicio del PR #3 | Decisión de integración |
| --- | --- | --- |
| Pacientes autorizados | `kids_family_profiles` devuelve `id`, `alias` y `age_group`. RLS filtra los perfiles según `kids_professional_access`. | Usar el identificador del perfil como `patientId`. Dentición y tutor no están disponibles en esa consulta. No deducir dentición de la edad. |
| Evaluaciones | `kids_captures.profile_id` identifica el perfil. Solo se muestran capturas con `submitted_at`. `reviewed_at` distingue pendiente de revisada. | Adaptar fecha, estado, nota y perfil. El estado de corrección y el resultado ML requieren un contrato adicional. Leer las tres imágenes del bucket privado con la sesión del profesional. |
| Permisos | `kids_set_professional_access` gestiona permisos por perfil. Las políticas de base de datos y Storage aplican el acceso profesional vigente. | Usar el permiso otorgado por Familia. Verificar que el profesional pierda acceso a consultas y nuevas descargas tras revocarlo. |
| Revisión profesional | `kids_review_capture(capture, note)` acepta una nota general. Registra autor en `reviewed_by` y fecha en `reviewed_at`. | Conectar la nota mediante la RPC. El arreglo de notas de `onSubmitReview` requiere un contrato acordado antes de persistirlo como una sola operación. |
| Odontograma e historial | `kids_tooth_history` guarda entradas por perfil y pieza. El autor se guarda en `professional_id`. | Reutilizar el historial. No existe columna de evaluación, severidad ni nombre del autor. Acordar esos campos si el expediente debe mostrarlos. |
| Acceso y verificación | Supabase Auth autentica al usuario y el portal exige `app_metadata.kids_role = professional`. | Reutilizar el login. El registro y la verificación COP requieren un flujo administrado con aprobación. |
| Agenda y funciones complementarias | El PR #3 no define `kids_appointments` ni un perfil profesional Kids con estado de verificación. | Agenda, plan Pro, documentos, Denti Clinical y revisión ML necesitan sus propios contratos antes de activar persistencia. |

## Criterio para el primer flujo conectado

Con dos cuentas de prueba y recursos sintéticos, compartir un perfil desde Familia, abrir una captura como profesional, guardar una nota y comprobar que se conserva al recargar. Revocar el permiso y comprobar que nuevas lecturas y descargas queden bloqueadas. Conservar el contrato ML del laboratorio y separar ese trabajo de la conexión de pacientes y evaluaciones.
