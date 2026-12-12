# Integración de Asistente de Código en Raptor Engine

**Fecha:** 2026-12-12  
**Rama de trabajo:** `work/raptor-claude-assistant-integration-2026-12-12`  
**Base:** fase de coordinación RaptorCore, commit `a9ebaab9897ff2b58a7fae175efdfcc67b35f844`  
**Estado:** inspección y contrato de integración; todavía no se ha incorporado ni modificado la interfaz de Claude.

## 1. Objetivo y límites

Integrar la aplicación existente `Asistente de Codigo3.html` dentro de Raptor Engine, conservando su interfaz aprobada como referencia visual y sustituyendo sus dependencias de Claude por la inteligencia coordinada de Raptor Engine.

No crear una segunda aplicación, editor, memoria, historial, sistema de copias ni almacenamiento persistente. Raptor Engine conserva la propiedad de los proyectos y de todos los datos.

No rediseñar la interfaz aprobada ni cambiar su distribución o navegación sin autorización. Los servicios existentes de RE se reutilizan detrás de esa interfaz.

## 2. Código real de la aplicación Claude inspeccionada

Archivo de origen: `Asistente de Codigo3.html` (Library del usuario).

Funciones encontradas:
- Acciones de IA: Programar, Analizar, Reparar y Explicar.
- Selector de lenguaje y nivel de IA.
- Editor de varios archivos con pestañas; añadir, renombrar, quitar, abrir y guardar archivos.
- Contexto multarchivo: archivo actual y fragmentos de otros archivos (hasta 6000 caracteres por archivo).
- Revisión local básica de paréntesis/llaves y uso opcional de Acorn desde CDN.
- Prueba de HTML/CSS/JS ensamblados en un `iframe sandbox="allow-scripts"`, con captura de errores y consola.
- Respuesta de IA con propuesta de código, diff rojo/verde, Aceptar y Rechazar.
- Historial local de hasta 20 versiones del archivo activo.
- Lecciones locales por lenguaje, hasta 40.
- Copia JSON con `files`, `cur`, `hist` y `lessons`; la importación suma archivos, historial y lecciones.
- Guardado automático de proyecto/archivo mediante `localStorage`.

Dependencias externas encontradas:
- `claude.use("sample")`: modelo/servicio de IA del entorno Claude.
- `claude.use("downloads")`: descarga de archivos.
- `localStorage`: proyecto, historial y lecciones.
- Acorn desde jsDelivr CDN.

La aplicación no contiene un modelo propio. `claude.use("sample")` es una dependencia del entorno anfitrión; no existe como API dentro de Raptor Engine.

## 3. Servicios equivalentes ya existentes en RE

| Función de Claude | Servicio único de RE | Decisión |
|---|---|---|
| Archivos y pestañas multarchivo | `assistant-editor.js` + `vcs.js` | Reutilizar el editor y su estado; no crear otro almacén de archivos. |
| Guardar proyecto y versiones | `vcs.js` / `V.commit()` | Cada guardado confirmado crea una versión inmutable. |
| Historial y restauración | `vcs.js` | Usar versiones reales de RE. No mantener `hist` paralelo. |
| Lecciones | `learning.js` | Una sola memoria, con procedencia y estados. |
| Copias y restauración | Sistema ZIP de `vcs.js` | No duplicar con una segunda copia JSON permanente. |
| Programar/Analizar/Reparar/Explicar con IA | `raptor-core.js` | Todas las solicitudes deben pasar por RaptorCore; sin `claude.use` ni fetch directo desde la interfaz. |
| Propuestas y diff | `patch.js` + flujo de cambios de `app.js` | La respuesta es no confiable; preparar, revisar y aceptar explícitamente. |
| Diagnóstico local | `analyzer.js` | Reutilizar el analizador existente; no presentarlo como un modelo lingüístico. |
| Descargas | mecanismo de descarga de RE y copias ZIP | No depender de `claude.use("downloads")`. |

### Editor actual de RE

`assistant-editor.js` ya carga la última instantánea, mantiene una copia de trabajo en memoria, gestiona pestañas multarchivo y guarda mediante `V.commit(projectId, files, message, 'dev', baseVersionId)`. Comprueba la cabeza esperada y verifica el contenido guardado.

Por tanto, la interfaz de Claude no debe introducir un segundo objeto persistente `files`. La futura capa visual debe leer y actualizar el mismo búfer de trabajo de este editor.

## 4. Límite real de la IA de Raptor Engine

RaptorCore es un coordinador, no un LLM local entrenado:
- Coordina tareas y razonamiento local determinista.
- Tiene rutas para DeepSeek, Claude y OpenAI, con selección simple/avanzada, consentimiento de un solo uso, vista previa y cancelación.
- El transporte externo no está conectado en la aplicación actual: `externalReady === false`.
- No se han conectado proveedores ni se han transmitido datos.

Consecuencia: no se puede prometer generación, reparación o explicación lingüística completa hasta que exista una pasarela segura y autorizada. El razonamiento local y el analizador sí pueden seguir funcionando offline, pero no sustituyen un LLM.

No se crearán capacidades ficticias ni se presentará el analizador estático como si fuera IA generativa.

## 4.1 Primer adaptador implementado en esta rama

- `assistant-editor.js` expone `getState()`, `getFile(path)` y `getCurrentFile()`. La interfaz puede consultar metadatos del búfer y leer únicamente los archivos que el usuario seleccione; no se crea un almacén paralelo.
- `assistant-ai.js` traduce las cuatro acciones (Programar, Analizar, Reparar y Explicar) al contrato de RaptorCore. No usa `claude.use`, no hace `fetch`, no persiste archivos y no aplica respuestas.
- La preparación exige proyecto y versión guardada, y bloquea borradores sin guardar o versiones obsoletas.
- El código no se incluye por defecto. Si el usuario lo selecciona, el adaptador permite como máximo dos archivos. RaptorCore limita cada uno a 3000 caracteres y el total a 6000, redacta patrones de secretos y los muestra en la vista previa exacta.
- La ruta de proveedores se puede pasar al adaptador; reutiliza la selección simple/avanzada ya implementada en RaptorCore.
- `assistant-ai.js` se añadió al Service Worker (caché r11), al build de Pages y al artefacto del workflow de Pages. No se publicó nada.
- Esta etapa es solo el puente de preparación. La interfaz Claude aún no está conectada a estos métodos y el transporte externo continúa deshabilitado.

## 5. Contrato de integración

1. La interfaz de Claude se conserva como base visual.
2. Su editor y pestañas se conectan al búfer único de `assistant-editor.js`.
3. Las operaciones IA llaman a RaptorCore, nunca directamente a proveedores.
4. El contexto de código queda excluido por defecto. Cuando una operación necesite código, el usuario selecciona explícitamente qué archivo(s) incluir y revisa la vista previa exacta antes de autorizar.
5. La ruta simple permite un solo proveedor, sin fallback; la avanzada permite respaldos explícitos y ordenados.
6. La consulta externa no recibe herramientas para leer, escribir, ejecutar ni navegar por el proyecto.
7. La respuesta del modelo se valida como dato no confiable. Para cambios se convierte en una propuesta estructurada que pasa por `preparePatch`.
8. Aceptar una propuesta no equivale a guardar automáticamente. El guardado final sigue siendo una acción explícita del usuario y lo realiza VCS.
9. Las lecciones generadas/importadas empiezan como experimentales; nunca se marcan verificadas sin evidencia real.
10. La función de prueba de código no se incorpora hasta auditar y endurecer el aislamiento del iframe.

## 6. Riesgos y decisiones pendientes

### Contexto de código
La aplicación Claude enviaba automáticamente el archivo actual y fragmentos de otros archivos. RE excluye código por defecto. Se necesita una selección visible y limitada, redacción de secretos, límites de tamaño y una vista previa fiel. No se debe reutilizar automáticamente el contexto multarchivo anterior.

### Prueba de código
El iframe original usa sandbox sin `allow-same-origin`, lo que limita el acceso al origen de RE, pero el atributo por sí solo no demuestra que las peticiones de red estén bloqueadas. Antes de incorporarlo se requiere CSP/restricción de red, pruebas de aislamiento y revisión de mensajes. No importar `runJS` ni ejecutar código generado en el contexto principal de RE.

### Dependencia Acorn
El HTML original carga Acorn desde CDN. Para mantener funcionamiento offline, no depender de ese CDN. Reutilizar el analizador local existente o incluir una dependencia local solo si se demuestra necesaria y se prueba su caché.

### Migración de datos
La copia antigua tiene formato `{app:"asistente-codigo", v:1, files, cur, hist, lessons}`.
- Los archivos actuales pueden importarse como una primera versión de un proyecto RE.
- Las entradas de `hist` son versiones de un único archivo y no instantáneas completas del proyecto. No deben convertirse en versiones RE ficticias.
- Las lecciones antiguas solo tienen texto y lenguaje; si se importan, deben quedar experimentales, de confianza baja y con procedencia `import`.
- No sobrescribir proyectos existentes ni descartar la copia de origen.
- Antes de decidir cómo archivar el historial antiguo, inspeccionar el formato actual de copia RE y acordar una migración que preserve la información sin crear un segundo historial activo.

### Guardado automático
El guardado automático de Claude usaba localStorage. No debe replicarse con otro almacén. Si se conserva, será un borrador temporal del mismo proyecto dentro de IndexedDB/meta, con vínculo a la versión base, invalidación al cambiar la cabeza y limpieza tras guardar/descartar. Esto requiere pruebas específicas antes de activarlo.

## 7. Archivos de RE que previsiblemente intervienen

- `index.html`: incorporar la estructura de la interfaz aprobada en el panel/editor existente, sin crear otra PWA.
- `assistant-editor.js`: exponer una API segura de lectura/actualización del búfer único y, si se aprueba, borradores temporales.
- `app.js`: inyectar RaptorCore en el editor y coordinar navegación, proyecto activo y flujo de cambios.
- `raptor-core.js`: admitir contexto de código explícitamente seleccionado, limitado y visible; conservar las rutas y consentimientos existentes.
- `patch.js`: reutilizar la preparación de propuestas; ampliar solo si una necesidad concreta lo exige.
- `learning.js`: importar lecciones antiguas como experimentales, con procedencia.
- `sw.js` y `scripts/build-pages.mjs`: solo si se añaden recursos locales; actualizar caché/build de forma coherente.
- `tests/`: pruebas de contrato, privacidad, migración, editor, propuestas y aislamiento.

No se modificará la carcasa PWA, VCS ni el esquema de almacenamiento sin una necesidad demostrada.

## 8. Plan incremental

**Etapa 1 — Adaptador del editor (sin IA externa):**
- Conectar la vista aprobada al editor y búfer únicos de RE.
- Eliminar dependencias de `localStorage` para archivos/historial/lecciones.
- Conservar CRUD de archivos y guardado VCS.
- Pruebas de multarchivo, cambios no guardados, conflicto de cabeza y persistencia.

**Etapa 2 — Acciones locales y propuestas:**
- Conectar Analizar con el analizador local y las propuestas existentes.
- Conectar el diff y aceptación al flujo `preparePatch` / VCS.
- Explicar claramente qué es análisis estático y qué es razonamiento local.

**Etapa 3 — Puerta de contexto externo:**
- Añadir selección explícita de código, límites, redacción, vista previa y consentimiento.
- Reutilizar rutas simples/avanzadas ya implementadas.
- Mantener el envío bloqueado mientras `externalReady=false`.
- Pruebas de exclusión, redacción, límites, invalidación y cancelación.

**Etapa 4 — Proveedores:**
- Fuera de este bloque mientras Cloudflare/Access y el transporte seguro no estén autorizados y disponibles.
- No guardar claves en el navegador, IndexedDB, Service Worker ni copias.

**Etapa 5 — Prueba aislada y migración:**
- Auditar CSP/iframe antes de incorporar «Probar».
- Implementar importación de copia antigua sin pérdida, sin sobrescritura y sin inventar versiones históricas.

## 9. Puerta de seguridad y aceptación

No se habilitará envío externo ni ejecución de código mientras falte la infraestructura segura correspondiente. No se aplicarán cambios del modelo automáticamente. No se borrarán datos de la aplicación antigua. No se tocará `main`, no se fusionará ni se publicará durante esta integración.

Pruebas mínimas antes de cerrar:
- editor multarchivo y guardado con cabeza esperada;
- rechazo de cambios obsoletos;
- propuestas ambiguas, rutas inválidas, binarios y respuesta malformada no escriben;
- contexto de código vacío por defecto y solo incluye archivos seleccionados;
- preview exacta, consentimiento de un solo uso e invalidación al cambiar contexto/ruta;
- migración de copia antigua: archivos íntegros, lecciones experimentales, historial antiguo no convertido en versiones falsas;
- aislamiento del iframe probado antes de habilitar la prueba;
- `npm run check`, `npm test` y build Pages sin publicar.

**Regla de alcance:** cada etapa resuelve una necesidad concreta y se valida antes de pasar a la siguiente.
