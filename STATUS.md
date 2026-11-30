# STATUS.md — DentaIA Kids

Actualizado: 2026-11-30 (America/Lima)

## Código y dependencias

- Rama local: `feat/kids-family-learn-completion`; base local previo a la publicación: `46111d5`.
- Se conservan `2f75be6` y `46111d5` (quality gate ML en el pipeline DevSecOps unificado).
- PR #6: integrado en `main`; expediente profesional de demostración con paciente, evaluaciones, observaciones, odontograma, citas, plan y Denti Clinical.
- PR #3: abierto como borrador. Auth, datos y permisos reales siguen pendientes de integración; no se tocaron sus ramas.
- Cambios locales recuperados: directorio familiar, citas, cuenta, plan, documentos, Denti Family, actividades Learn y Denti Kids. Se completaron filtro por radio, selección del profesional al pedir cita, alimentos y cuestionario interactivos, identidad Pro según modo de suscripción, estilos del directorio y pruebas E2E.
- Todas las pantallas Kids aquí son prototipos con datos sintéticos en memoria. No hay proveedor, COP, citas, IA ni resultados clínicos reales.

## Verificaciones locales

- TypeScript: pasó.
- ESLint: pasó tras retirar variables sin uso.
- Vitest: 134/134, 23 archivos.
- Build de producción: pasó con los ajustes finales.
- Playwright: 55/55 en suite completa final; incluye directorio, radio, citas, Learn y navegación.
- Auditoría npm: sin resultado; registro npm inaccesible desde este entorno.
- Gitleaks: sin resultado; binario ausente localmente.
- Pipeline DevSecOps y autenticación ML entre repositorios: sin ejecución sobre este SHA; el conector de GitHub no mostró runs para `46111d5`. No se atribuye aprobación.
- Postdespliegue ML: pendiente de Railway y `ML_API_URL`.

## Revisión y publicación

- Capturas locales en `output/playwright/`: expediente, directorio, mapa, Learn y los tres asistentes. Sin desbordamiento horizontal observado en las rutas inspeccionadas.
- Servidor de revisión: `http://127.0.0.1:3001` (verificar al abrir).
- Publicación de la rama y Draft PR autorizados por el usuario el 2026-11-30. Verificar Actions en el SHA remoto. No fusionar a `main` ni desplegar.
