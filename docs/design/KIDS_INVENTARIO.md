# DentaIA Kids · Inventario y entrega full-stack

Base de la entrega: `angijarap-rgb/DentaIA-Kids`, `main` en [`42fec5c`](https://github.com/angijarap-rgb/DentaIA-Kids/commit/42fec5c5d79482188c65d3cc02c85c79d5a66267). Ese commit incorpora el [PR #1 del sistema de diseño](https://github.com/angijarap-rgb/DentaIA-Kids/pull/1). El inventario se puede reproducir con `git show --stat 42fec5c` y `git ls-tree -r --name-only 42fec5c -- src docs/design supabase`.

## Pantallas y módulos

| Flujo | Evidencia y estado |
| --- | --- |
| Público heredado | `/`, `/directorio`, `/privacidad`, `/analisis/demo`. La demo de análisis sigue etiquetada como tal. |
| Acceso heredado | [Cuenta](../../src/features/cuenta/Cuenta.tsx), [roles de DentaIA](../../src/features/autorizacion/roles.ts), [identidad en servidor](../../src/lib/supabase/server.ts). `/cuenta` sigue atendiendo a paciente, odontólogo y superusuario heredados. |
| Sistema de diseño Kids | [Componentes](../../src/design-system/components.tsx), [tokens](../../src/design-system/tokens.css) y [evidencias del PR #1](evidence/). `/desarrollo/design-system` y `/desarrollo/kids-preview` son vistas de desarrollo. |
| Familia Kids · A02–A08 | [`/familia`](../../src/app/familia/page.tsx). Registro, inicio y cierre de sesión, correo confirmado, creación y consulta de perfiles por cuenta, selección de perfil, captura y consentimiento separado para guardar o compartir. |
| Captura y resultado · A05–A10 | [Captura](../../src/features/kids/family/CaptureReview.tsx) y [Storage](../../src/features/kids/family/capture-storage.ts). Tres vistas, cámara móvil o galería, JPG/PNG/WebP de hasta 8 MB por archivo, vista previa y guardado explícito en un bucket privado. Las fotos son de prueba. El mock de IA está identificado y solo recibe nombres de vistas, sin imágenes ni hallazgos. |
| Portal odontológico · B01–B06 | [`/profesional/kids`](../../src/app/profesional/kids/page.tsx). Un profesional habilitado ve perfiles compartidos, lee las fotos publicadas y registra una nota de revisión. La familia otorga o revoca acceso por perfil. |
| Odontograma e historial · A11, A13 y B05 | [Expediente Kids](../../src/features/kids/professional/CareRecord.tsx). FDI 2D temporal y permanente por arcadas, historial por pieza, revisión manual con autor y fecha, e historial de capturas. La familia consulta y el profesional autorizado registra. |
| Integraciones heredadas | `/panel`, `/fotografias`, `/profesional`, `/api/clinical`, [FastAPI](../../services/dental-vision/) y [contrato de visión anterior](../../src/features/premium-vision/contract.ts). Son compartimentos heredados. Las rutas Kids no llaman sus datos, Stripe, OpenAI ni el backend de IA. |

## Referencias de Figma

El ZIP «DentaIA Kids - UXUI Master Design(1)» y el directorio [figma-reference](figma-reference/) coinciden en 24 de 25 archivos con contenido tras normalizar saltos de línea. La diferencia está en `figma-state.json`, en los campos de identificación del archivo de Figma. Se conservó la forma publicada en Git y se verificó localmente que [code.js](figma-reference/figma-plugin/code.js) tiene sintaxis válida. El [manifest](figma-reference/figma-plugin/manifest.json) define el constructor de Figma y declara acceso de red deshabilitado.

Se revisaron las referencias de [registro](figma-reference/figma-scripts/11-auth.js), [portal familiar y captura](figma-reference/figma-scripts/12-family.js), [revisión de fotos](figma-reference/figma-scripts/13-scan-results.js), [odontograma](figma-reference/figma-scripts/14-odontogram.js) y [revisión odontológica](figma-reference/figma-scripts/16-dentist.js). La web implementa el recorrido funcional con el sistema de diseño Kids. El ZIP contiene scripts de generación y prototipo. Queda pendiente cotejar detalles visuales con el lienzo vivo.

Teleconsultas, agenda, Learn, organización, suscripciones con cobro e inferencia real están fuera del alcance full-stack acordado para esta entrega. Las vistas Figma correspondientes siguen como referencia.

## Activar el entorno QA independiente

1. En el **proyecto Supabase de Kids**, verifica la referencia en el Dashboard y habilita el proveedor Email y la confirmación de correo. Autoriza `http://localhost:3000/familia` en la lista de redirecciones para desarrollo. El repositorio solo contiene el identificador de configuración **local** heredado. La sesión de trabajo carece de acceso al Dashboard y no verifica qué proyecto remoto existe ni sus ajustes.
2. Usa en `.env.local` la URL y **clave publicable** del proyecto Kids. La ruta valida la configuración y rechaza que coincida con la URL heredada si esa variable también está presente.

   ```dotenv
   NEXT_PUBLIC_KIDS_SUPABASE_URL=https://REFERENCIA_KIDS.supabase.co
   NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REEMPLAZAR
   ```

3. Aplica en ese proyecto, en orden y con su mecanismo de migraciones, [perfiles](../../supabase/migrations/20261129170000_kids_family_profiles.sql) y [acceso, historial y Storage](../../supabase/migrations/20261129171000_kids_professional_care.sql). Este flujo usa solo esas dos migraciones. El entorno de pruebas puede comenzar sin datos ni migraciones heredadas. El bucket `kids-qa-captures` queda privado con RLS.
4. Crea dos cuentas de correo de prueba bajo control del equipo. Confírmalas. En la cuenta profesional, establece `app_metadata.kids_role` en `professional` mediante [Supabase Auth Admin](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid) desde un entorno de administración del proyecto Kids. La clave de administración queda en ese entorno. El registro público concede únicamente acceso familiar al confirmarse el correo.
5. Ejecuta `npm ci` y `npm run dev`. Abre [familia](http://localhost:3000/familia) y [odontología](http://localhost:3000/profesional/kids) en sesiones separadas. Crea un perfil con alias ficticio, guarda tres imágenes sintéticas y comparte el perfil usando el código que muestra el portal profesional. Revisa la captura, registra una pieza y vuelve a la familia para consultar el historial. Revoca el acceso y comprueba que ya no se puedan abrir los datos desde una nueva consulta profesional.

La captura con cámara sigue el selector nativo de cada dispositivo. La prueba de navegador utiliza selección de archivos sintéticos. Antes de admitir datos clínicos, quedan pendientes pruebas con un teléfono y el entorno Supabase real, validación de retención y borrado de borradores, y el manejo de metadatos y archivos ajenos al piloto. La UI descarga las imágenes con la sesión autorizada y revoca las URL temporales del navegador. La revocación impide nuevas lecturas autorizadas. Una copia ya descargada sigue bajo control de quien la obtuvo.

## Pruebas y flujo de PR

- `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` y `npm run test:e2e`. El runner de Playwright usa un checkout sin `.env.local` y evita contactar servicios reales. La prueba de dos portales usa Auth, REST y Storage interceptados.
- El [pipeline](../../.github/workflows/devsecops.yml) ejecuta las [pruebas RLS de perfiles](../../supabase/tests/kids_family_profiles_rls.sql) y de [revisión, Storage y revocación](../../supabase/tests/kids_professional_care_rls.sql) en PostgreSQL temporal. La prueba local usa PGlite con el mismo SQL y una fixture de roles y catálogos de Auth/Storage. La prueba no sustituye un recorrido con servicios Supabase reales.
- La rama de entrega `feat/kids-fullstack` reúne los módulos full-stack en un solo PR sobre `main`. El siguiente PR es la integración ML, después de acordar con la responsable el esquema, los errores, la autenticación y la versión del contrato. El mock interno sigue funcionando sin esa integración.
- Habilita en `main` los checks del pipeline antes de integrar. Los checks de GitHub Actions se ejecutarán sobre el PR una vez que la rama se suba. El entorno Vercel queda pendiente de configuración y de validación con el proyecto Kids.

## Actualización visual con las exportaciones

Se revisaron las diez mesas de trabajo de `img para denta kids.zip`. Las referencias de portada, autenticación, familia y odontología se aplicaron a los recorridos funcionales. Se conservó la portada con visor 3D del PR #2 y se conectaron sus botones a las rutas reales. El recorte de la ilustración dental de la mesa 04 se [exportó en WebP](../../public/kids/modelo-dental.webp) y se muestra en la guía de captura y como alternativa si el dispositivo no tiene WebGL. Los formularios toman el diseño en dos columnas y los paneles incorporan navegación a sus secciones operativas, con una versión adaptable para pantallas pequeñas. El visor redibuja cuando cambia el modelo, la vista o el tamaño. Seleccionar una pieza actualiza su material sin reconstruir el lienzo.

Las mesas completas se usan como referencia de diseño. Las pantallas de DentaIA Learn, teleconsulta, organización y planes Kids corresponden a otros alcances. La actualización visual conserva el esquema y las variables de Supabase del flujo QA.
