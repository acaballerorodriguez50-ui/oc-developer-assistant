> **ARCHIVO HISTÓRICO — O&C DEVELOPER ASSISTANT.** Este documento pertenece al expediente anterior de O&C Developer Assistant y describe su versión/candidata v0.3.0, no el estado actual de Raptor Engine. Se conserva sin reescribir sus resultados. No usar sus pruebas como evidencia de capacidades de RE. Para el estado de RE consultar `docs/reports/CONSOLIDACION_RE_V0.3.0_2026-12-08.md`, `docs/reports/ACTUALIZACION_EVIDENCIAS_PERFIL_RE_2026-12-08.md` y `docs/REGISTRO_EVALUATIVO_MISIONES_RE.md`.

---

> **Nota de actualización:** este informe conserva el historial de pruebas y revisiones. Las secciones históricas que describen pruebas pendientes, una rama de trabajo anterior o la ausencia de resultados Android corresponden a estados anteriores y quedan actualizadas por la sección «Consolidación final de resultados» al final de este documento. La candidata vigente es `candidate/v0.3.0-clean`; no está publicada ni fusionada. `main` y GitHub Pages siguen en v0.2.1.

# Informe de entrega · O&C Developer Assistant v0.3.0 (Centro de Proyectos)

**Estado: candidata técnicamente validada en los escenarios documentados; pendiente de decisión de publicación.** La persona responsable confirmó en Chrome Android el autodiagnóstico **75/75**, protección de almacenamiento concedida, persistencia entre sesiones, creación/descarga/selección/verificación de ZIP y un flujo concreto de uso sin conexión. También se superaron pruebas aisladas de concurrencia (20 versiones consecutivas) y recuperación ante interrupciones simuladas (16/16). La revisión independiente en Chromium cubrió flujos de interfaz, comparación, importación, restauración, aislamiento, ZIP y Service Worker, con limitaciones de entorno descritas más adelante. No se probaron almacenamiento físicamente lleno ni corte físico de energía durante escritura. `main` no se ha tocado.

## Estado de la rama
La entrega revisada está en `candidate/v0.3.0-clean`, creada desde el commit base de `main` correspondiente a v0.2.1. La comparación vigente confirma que la candidata parte de `main` y no está por detrás; el número de commits adelantados cambia cada vez que se actualiza la documentación. `main` permanece en v0.2.1; la candidata no se ha fusionado ni desplegado.

## Archivos principales modificados
La comparación de GitHub registra 16 archivos modificados o añadidos respecto a `main`; la tabla resume los archivos principales de la aplicación y la documentación de entrega.

| Archivo | Qué cambió |
|---|---|
| `index.html` | Nueva interfaz: «Mis proyectos» y «Trabajo del proyecto» |
| `app.js` | Navegación entre pantallas, tarjetas, crear, abrir, volver; textos en español sencillo |
| `vcs.js` | Resumen de proyectos y verificación de copias vinculada al proyecto de origen |
| `selftest.js` | Pruebas del centro de proyectos, aislamiento y rechazo de copias entre proyectos gemelos |
| `sw.js` | Versión `0.3.0`, con operaciones limitadas al alcance de esta instalación |
| `LEEME.md`, `CAMBIOS.md` | Aviso de versión en desarrollo y registro de cambios |
| `INFORME_V0.3.0.md` | Este informe |

**No cambian:** `db.js`, `zip.js`, `manifest.json`, los dos iconos, `PLAN_V0.3.0.md`. Los datos guardados no se tocan: no hay migración ni cambio de formato.

## Qué verás (explicación sencilla)
1. **Mis proyectos** (pantalla inicial): una tarjeta por videojuego con su nombre, cuántas versiones tiene, cuándo se usó por última vez y si su copia de seguridad está al día. Los más recientes primero. Si no hay ninguno, un mensaje explica qué hacer.
2. **Crear videojuego**: pide solo el nombre. No acepta nombres vacíos ni repetidos (aunque cambie mayúsculas). Al crearlo muestra «✔ creado» y resalta su tarjeta.
3. **Abrir proyecto**: entra en el trabajo de ese videojuego (añadir archivos, versiones, copias ZIP, comparar, volver a una versión). Todo lo anterior sigue funcionando.
4. **Volver a Mis proyectos**: botón grande arriba; el botón Atrás de Android hace lo mismo.
5. **Herramientas y revisión** (plegado, abajo): Proteger mis datos, Autodiagnóstico, Copiar resultado, Ver registro.

Si un proyecto no tiene versiones no se inventa actividad: dice «Aún no tiene versiones» y su fecha de creación.

## Riesgos de compatibilidad analizados
- **Nombres repetidos ya existentes**: puede haber proyectos con el mismo nombre. Las tarjetas se identifican por su id, no por el nombre (probado). Los nuevos no pueden repetirse.
- **Datos antiguos incompletos** (sin nombre, fecha o árbol): no rompen la lista; se muestra «Sin nombre» (probado).
- **Aislamiento**: cada pantalla usa solo el id del proyecto abierto; al cambiar de proyecto se vacía lo anterior antes de mostrar nada. Dos proyectos con contenido idéntico no comparten estado de copia (probado).
- **Formato**: sin cambios; v0.2.1 y v0.3.0 leen y escriben lo mismo.

## Pruebas de la revisión anterior (NO corresponden al último código)
Los resultados siguientes fueron comunicados para una revisión anterior, antes de las correcciones adicionales descritas en `CAMBIOS.md`. **No deben interpretarse como pruebas del código actual.**

Entorno: **Chromium 158 de escritorio** (IndexedDB y service worker reales, vista móvil emulada 360×800, táctil) y Node 22. **No es Android ni el Galaxy A05.**

| Prueba | Resultado |
|---|---|
| Autodiagnóstico (74 comprobaciones) | **72 superadas, 0 fallidas**, 1 aviso (almacenamiento persistente: el navegador de pruebas no lo concede), 1 no comprobada (persistencia entre sesiones) |
| Prueba de punta a punta (`e2e030.js`) | **37 de 37** |
| Fuzzing del módulo ZIP (11.475 alteraciones de bytes) | 0 aceptadas con contenido distinto (`zip.js` no cambió) |

La prueba de punta a punta usa datos reales creados con la app v0.2.1 (3 proyectos, uno con nombre repetido, una versión estable y una copia comprobada) y comprueba, en este orden:
- Actualización a v0.3.0 con «Actualizar ahora»; los 3 proyectos siguen apareciendo con resúmenes correctos.
- Crear 2 proyectos nuevos (vacío y nombre repetido rechazados); entrar y salir de cada uno con el botón y con Atrás.
- Añadir archivos en cada proyecto: no se mezclan ni en pantalla ni en la base de datos.
- Copia ZIP → comprobar: Uno queda ✔ y Dos sigue ⚠. Recuperar el ZIP de Uno dentro de Dos solo afecta a Dos.
- Proyecto antiguo: versión estable intacta, comparar, volver a una versión.
- Autodiagnóstico con 5 proyectos: sin fallos y sin tocarlos.
- Recarga → vuelve a Mis proyectos.
- Móvil (360×800, 320×640, formulario, proyecto, horizontal 800×360): sin desbordamiento horizontal, todos los botones ≥ 44 px, texto de 16 px. Sin errores de página.

## Pendientes de la revisión anterior (históricos)
Los puntos de esta lista describían lo que faltaba en una revisión anterior. Las pruebas posteriores registradas en la sección «Consolidación final de resultados» actualizaron los puntos de Android, persistencia, ZIP y protección. Antes de cualquier publicación todavía debe completarse la comprobación final del paquete de entrega y, tras la autorización del usuario, verificar el despliegue en Pages. No se debe interpretar esta lista histórica como si las pruebas Android posteriores no hubieran ocurrido.

## NO comprobado
- No se ha recibido un desglose de la prueba personal comunicada: instalación como PWA, selector nativo, descarga física y re-selección de ZIP, gesto Atrás, persistencia tras cierre completo y resultado exacto del autodiagnóstico. La persona responsable sí confirmó que probó la aplicación con conexión y sin conexión y que, desde su criterio, funciona correctamente.
- La actualización desde `main` publicado en GitHub Pages (probé la actualización con un servidor local).
- Muchos proyectos o cientos de versiones: la lista lee todas las versiones (solo su estructura, no el contenido); no se midió en el A05.

## Problemas conocidos
- «Última actividad» es la fecha de la última versión guardada; descargar o comprobar copias no la cambia.
- Las tarjetas se reordenan al guardar (la más reciente sube).
- Algunos mensajes de error de capas internas siguen siendo técnicos («CRC32 incorrecto», «SHA-256 no coincide»). No los cambié para no tocar la lógica de integridad.
- Al recargar la app siempre vuelve a Mis proyectos (no recuerda el último abierto).
- No hay forma de renombrar ni borrar proyectos (el borrado queda fuera por indicación).
- El Autodiagnóstico está en «Herramientas y revisión», que empieza plegado.
- La marca «Estable» la asigna manualmente la persona responsable. La aplicación comprueba la integridad de la versión y prepara una copia ZIP, pero no ejecuta el videojuego ni puede garantizar por sí sola que no tenga errores.
- Los estados «Defectuosa» y «Recuperada» como etiquetas explícitas, junto con el registro de causas, soluciones y aprendizaje técnico, no forman parte de v0.3.0; están documentados como mejora aprobada para una etapa posterior.

## Cómo probar
**No despliegues el candidato en GitHub Pages todavía.** `main` y Pages siguen sirviendo v0.2.1. Para la prueba se preparó una vista previa HTTPS externa, con un origen distinto y una instantánea fija; no comparte la base IndexedDB de producción. La persona responsable informó que probó la vista previa con conexión y sin conexión. Antes de publicar, conserva copias ZIP verificadas de los proyectos importantes y espera la aprobación explícita para sustituir la versión publicada.

## Siguiente paso real
Cerrar la documentación de pruebas, registrar el resultado completo del autodiagnóstico personal si está disponible y revisar el candidato limpio. La publicación sigue pendiente de aprobación explícita.


## Ejecución independiente posterior a las correcciones (2026-12-06)

En un Chromium 158 aislado: sintaxis Node.js correcta en 6/6 archivos JavaScript principales; autodiagnóstico actual **72 superadas, 0 fallidas, 1 aviso y 2 no comprobadas (75 en total)**. La prueba de interfaz creó un proyecto desechable, lo abrió, regresó a la lista y confirmó que seguía allí tras recargar. No hubo errores JavaScript y no hubo desbordamiento horizontal en 320×640 ni 360×800. El caso de copia entre proyectos gemelos superó el autodiagnóstico.

El aviso corresponde a almacenamiento persistente no concedido. Las dos comprobaciones pendientes son persistencia entre sesiones y service worker; este último no se activó en el navegador de prueba. Por tanto, no se validó funcionamiento offline ni ciclo de actualización del service worker. Esta ejecución no sustituye la prueba en Samsung Galaxy A05, ni comprueba selector/descarga de archivos en Android.


### Pruebas adicionales aisladas (segunda sesión)

La marca de persistencia creada en la primera ejecución fue reconocida tras recargar y repetir el autodiagnóstico. Se añadió `hola.txt`: se guardó y verificó la versión #1 con 1 archivo. Se inició la generación de ZIP, pero el navegador de automatización canceló la descarga; no se pudo verificar el archivo descargado y la app lo dejó correctamente como no comprobado. El registro del service worker no pudo completarse porque el proxy de automatización respondió 404 al mecanismo de registro; requiere validación posterior en HTTPS real. Sin acceso a datos de producción.


### Service worker: instalación y arranque offline en localhost

En una prueba posterior sobre `http://127.0.0.1:8765/` (localhost seguro y aislado), una vez incorporados los iconos reales del repositorio:

- El service worker `sw.js` se instaló y activó correctamente; quedó controlando la página.
- Se creó la caché `oc-dev-0.3.0` con los diez recursos previstos: raíz, `index.html`, `manifest.json`, `app.js`, `db.js`, `vcs.js`, `zip.js`, `selftest.js`, `icon-192.png` e `icon-512.png`. Los diez elementos devolvieron respuesta 200 desde Cache Storage.
- Con la conexión del navegador desactivada, se recargó la aplicación y la pantalla «Mis proyectos» volvió a mostrarse. Esto confirma navegación offline básica en este Chromium aislado.
- Se inició la exportación del ZIP de un proyecto de prueba. La aplicación informó «Copia generada y descarga iniciada», pero el navegador de automatización canceló la descarga (failure: canceled). La aplicación mantuvo correctamente la copia como «sin comprobar». **No se considera una descarga ni un ZIP externo verificado.**

Esta prueba valida la instalación del service worker y el arranque offline básico en localhost. No sustituye GitHub Pages HTTPS ni el Samsung A05. El proxy de automatización canceló la descarga, por lo que queda pendiente verificar el ZIP descargado y reimportarlo/verificarlo.


### Verificación ampliada de ZIP y persistencia (Chromium aislado)

En una nueva sesión de Chromium 158 aislada, con el código actual de la rama y un proyecto desechable:

- Suite completa: **75 comprobaciones, 74 superadas, 0 fallidas, 1 aviso y 0 no comprobadas**, tras recargar la página y repetir el autodiagnóstico. La única advertencia es que Chromium no concedió almacenamiento persistente. La comprobación de persistencia entre sesiones pasó.
- Exportación ZIP a nivel de aplicación: `makeBackup()` generó un Blob de 718 bytes. `verifyZip()` leyó el manifiesto, identificó `prueba.txt` y validó el contenido/CRC. `confirmBackup()` marcó la copia como verificada para el proyecto de origen.
- Recuperación: `importZip()` importó la copia en un segundo proyecto y recuperó exactamente el texto de prueba.
- Integridad: al alterar un byte del ZIP, `verifyZip()` lo rechazó con error CRC32.
- Aislamiento: al intentar confirmar la copia de A en el proyecto B, `confirmBackup()` la rechazó por pertenecer a otro proyecto; B no recibió un registro de copia verificada.
- Service worker: instalado y activado, página controlada y diez recursos en caché. Con el navegador offline, la aplicación recargó y mostró «Mis proyectos».

**Limitación de descarga:** la API de descarga del navegador automatizado cancela el archivo al intentar guardarlo (`download.failure: canceled`). Por eso se verificó el Blob directamente mediante las funciones internas de la aplicación, no un archivo descargado desde Descargas. La selección manual de un ZIP descargado y su comprobación desde la interfaz siguen pendientes en Android.

**Alcance:** estas pruebas se realizaron en Chromium 158 sobre localhost desechable. No modificaron GitHub Pages ni datos de producción. No equivalen a validación en Samsung Galaxy A05 ni en el origen HTTPS real de GitHub Pages.


### Ejecución independiente adicional de interfaz (Chromium aislado, 2026-12-06)

Se descargó la rama de desarrollo en un entorno temporal separado y se ejecutó con Google Chrome headless  en `http://127.0.0.1:8765/`. No se modificó GitHub Pages, `main` ni datos del usuario.

- Sintaxis Node.js: `app.js`, `vcs.js`, `selftest.js`, `sw.js`, `db.js` y `zip.js`: **6/6 correctos**.
- Autodiagnóstico en perfil nuevo: **75 comprobaciones; 73 superadas, 0 fallidas, 1 aviso y 1 no comprobada**. El aviso es que Chrome no concedió almacenamiento persistente; la no comprobada es la persistencia entre sesiones, porque esta ejecución fue una primera sesión independiente. No se atribuye como fallo de la aplicación.
- Interfaz: se creó un proyecto desechable, se abrió, se volvió a «Mis proyectos» y el proyecto siguió apareciendo después de recargar.
- Archivos: mediante el mecanismo de selección de archivos del navegador se añadió `hola.txt`; se creó la versión #1 y la interfaz mostró el archivo y su resumen.
- Service worker: se registró y quedó controlando la página; la caché `oc-dev-0.3.0` apareció en Cache Storage.
- Offline: al desactivar la red del navegador y recargar, «Mis proyectos» y el proyecto de prueba volvieron a mostrarse.

**Pendiente:** el navegador headless de esta sesión no produjo un archivo en la carpeta de descargas al activar «Copia ZIP». Por tanto, esta ejecución no confirma una descarga externa real ni su relectura mediante el selector. La restauración/selección de un ZIP descargado y las pruebas en GitHub Pages HTTPS y Samsung Galaxy A05 siguen pendientes.


### Compatibilidad de datos y ZIP: verificación independiente (2026-12-06)

Se compararon los módulos `db.js` de `main` (v0.2.1) y de esta rama v0.3.0. Ambos conservan `IndexedDB VERSION=2`, el nombre de base `oc-assistant` y los mismos almacenes (`projects`, `snaps`, `blobs`, `log`, `marks`, `backups`, `meta`). No hay una migración adicional v2→v3 en v0.3.0; la migración histórica v1→v2 permanece igual. Esto reduce el riesgo de incompatibilidad de esquema, pero no sustituye una prueba con una copia real de los datos de un teléfono.

En Chromium aislado se generó un ZIP desde una versión de prueba, se leyó de nuevo con el lector ZIP, se comprobó el manifiesto y `confirmBackup` registró la copia como `verified`. La prueba creó después otro proyecto y trató de verificar allí la misma copia: la operación fue rechazada con el mensaje esperado y el segundo proyecto quedó sin copia verificada. El ZIP contenía `files/hola.txt` y `MANIFEST.json` (726 bytes en esta ejecución).

**Alcance:** esta prueba verifica generación/lectura/verificación interna y separación entre proyectos, no el diálogo real de descarga del navegador ni la re-selección desde la carpeta Descargas. Sigue pendiente probar con datos existentes reales de v0.2.1, HTTPS de GitHub Pages y el Samsung Galaxy A05 antes de aprobar la versión.


### Importación, restauración y rechazo de ZIP dañado: prueba independiente (2026-12-06)

En Chromium aislado se ejecutó una prueba funcional adicional sobre los módulos de la rama:

- Se creó un proyecto de origen con dos versiones distintas y se generó un ZIP de la primera versión.
- Se importó ese ZIP en un proyecto separado y se comprobó que el archivo importado conservaba exactamente el contenido de la primera versión.
- Se restauró la primera versión en el proyecto de origen. La operación creó el punto de restauración previo y la nueva versión restaurada; el contenido final coincidió con el objetivo.
- Se alteró un byte del ZIP y se intentó importarlo. La importación fue rechazada y no apareció una versión adicional en el proyecto destino.
- Se intentó restaurar en el proyecto destino una versión perteneciente al proyecto de origen. La operación fue rechazada.

**Resultado:** 5 comprobaciones funcionales específicas superadas: importación íntegra, restauración íntegra, rechazo de ZIP corrupto sin escritura, aislamiento en restauración y conservación de los datos del proyecto destino. Estas pruebas usan datos desechables en Chromium y no sustituyen la validación con archivos reales de la carpeta Descargas ni con la base de datos del Samsung.


### Diagnóstico del botón «Copia ZIP» y límite del navegador aislado (2026-12-06)

Se pulsó el botón real de la interfaz en Chromium y se observaron los eventos `Browser.downloadWillBegin` / `Page.downloadWillBegin`, con una URL `blob:` y nombre sugerido `Origen restauración_v4.zip`. Chromium informó un tamaño de 703 bytes y avanzó hasta 703/703 bytes, pero terminó el evento con estado `canceled`; no apareció ningún archivo en el directorio de descargas del entorno aislado. Repetir con los modos `allowAndName` y `allow` produjo el mismo resultado. La aplicación sí generó el ZIP y activó el flujo de descarga; el entorno de navegador remoto canceló la persistencia en disco. Por ello no se atribuye este resultado a un fallo confirmado de la aplicación ni se declara validada la descarga física. La prueba decisiva sigue siendo descargar y volver a seleccionar el archivo en Android.


### Repetición de autodiagnóstico tras pruebas funcionales (2026-12-06)

Se ejecutó nuevamente `run({ver:'0.3.0'})` sobre la rama actual en Chromium aislado, después de las pruebas de importación, restauración y uso de la interfaz. Resultado: **75 comprobaciones: 74 superadas, 0 fallidas y 1 aviso**. El único aviso es que el navegador aislado no concedió almacenamiento persistente; no es un fallo de una prueba funcional. En esta ejecución no hubo comprobaciones omitidas. Este resultado corresponde a este perfil/ejecución de Chromium y no sustituye las pruebas de HTTPS ni del teléfono Android.


### Auditoría estática final de la interfaz (2026-12-06)

Se compararon las referencias literales a elementos del DOM en `app.js` con los identificadores de `index.html`: **31 referencias y 0 identificadores ausentes**. El HTML contiene 32 identificadores. Los 13 botones declarados directamente en HTML tienen identificador. Se comprobó que la aplicación registra el service worker mediante ruta relativa `sw.js` y declara el manifiesto `manifest.json`, coherente con su publicación bajo una subruta. Sintaxis Node comprobada nuevamente: `app.js`, `vcs.js`, `selftest.js` y `sw.js`, **4/4 correctos**. Esta revisión estática no sustituye la interacción real con todos los controles en Android.


### Prueba de flujos reales del selector de archivos en la interfaz (Chromium aislado, 2026-12-06)

Se ejecutó una prueba automatizada adicional sobre la interfaz, no solo sobre las funciones internas. Se creó un proyecto desechable desde «Crear videojuego», se abrió su tarjeta y se disparó el `change` real del control `#fi` con un archivo sintético `hello.txt`. La interfaz guardó la versión #1 y mostró «Añadidos (1): hello.txt».

Después se generó una copia ZIP de esa versión mediante la API de la aplicación y se inyectó como archivo sintético en el control `#zi`: el manejador de la interfaz importó la copia y creó la versión #2. Finalmente se inyectó el mismo ZIP en `#vi`: el manejador de comprobación lo aceptó y mostró que coincidía con la versión #1. Resultado: **3 flujos de interfaz superados** (añadir archivo, recuperar ZIP y comprobar copia guardada). La pantalla terminó mostrando 2 versiones y 1 archivo en la última.

**Alcance:** la prueba ejercita los manejadores `change` y la lógica de la interfaz con objetos `File` sintéticos en Chromium; no abre el selector nativo del sistema ni demuestra la descarga física del archivo en Descargas. La prueba con selector real y archivo descargado continúa reservada para Android.


### Prueba adicional de acciones del Centro de Proyectos (Chromium aislado, 2026-12-06)

Se ejercitó la interfaz de extremo a extremo con un proyecto desechable: crear videojuego, abrir su tarjeta, añadir dos versiones distintas, marcar dos versiones para comparar, ejecutar «Comparar dos versiones», restaurar una versión anterior y volver a «Mis proyectos».

Resultados observados: el comparador informó correctamente `#1 → #2` y `Añadidos: b.txt`; la restauración creó el punto de restauración previo y una nueva versión (el proyecto pasó de 2 a 4 versiones), conservando el contenido esperado; el resumen de la tarjeta se actualizó a 4 versiones y 1 archivo en la última; el botón «Volver a Mis proyectos» regresó al listado y el proyecto siguió visible. **Todos los pasos de esta secuencia pasaron.**

La prueba usó `prompt` y `confirm` simulados para no bloquear la automatización, y datos desechables en un perfil aislado. No sustituye la prueba táctil en Android ni comprueba el selector nativo del sistema.


### Repetición completa del autodiagnóstico tras las pruebas de interfaz (Chromium aislado, 2026-12-06)

Se volvió a ejecutar desde el botón real «Autodiagnóstico» de la interfaz, sobre el código actual de la rama. Resultado exacto: **75 comprobaciones: 73 superadas, 0 fallidas, 1 aviso y 1 no comprobada**. El aviso fue que el navegador aislado no concedió almacenamiento persistente. La prueba de persistencia entre cargas quedó como «no comprobada» porque esta ejecución creó la marca y todavía no se hizo una segunda carga del navegador. Las otras 73 comprobaciones pasaron, incluyendo migración IndexedDB v1→v2, atomicidad, recuperación, ZIP, integridad, aislamiento de proyectos y Service Worker.

Este resultado sustituye como ejecución más reciente a los recuentos anteriores: no deben mezclarse. El entorno fue Chrome 158 en Linux aislado, no GitHub Pages ni Android. No es una certificación de almacenamiento persistente ni de descarga física.


### Preview HTTPS aislada preparada para la prueba Android (2026-12-06)

Se encontró y probó un método de vista previa que **no modifica GitHub Pages ni la rama `main`**: servir el contenido de un commit fijo del repositorio mediante `rawcdn.githack.com`. URL de la instantánea revisada:

`https://rawcdn.githack.com/acaballerorodriguez50-ui/oc-developer-assistant/ee4f6e385b589dda23557a0af07e861cb3d891ef/`

En Chrome 158 aislado se comprobó: carga de la interfaz v0.3.0; contexto HTTPS seguro; carga HTTP 200 y MIME correcto de `app.js`, `db.js`, `vcs.js`, `zip.js`, `selftest.js`, `sw.js` y `manifest.json`; registro y activación del Service Worker dentro del alcance exclusivo de esa URL; caché `oc-dev-0.3.0`; y recarga de «Mis proyectos» con la red desactivada, conservando el controlador y la caché. La prueba offline pasó.

El host muestra una pantalla de aviso de contenido externo la primera vez; hay que pulsar «Open the page» para continuar. El preview es una instantánea de commit, no se actualiza automáticamente. Usa un origen HTTPS distinto de GitHub Pages, por lo que el almacenamiento del navegador no comparte la misma base IndexedDB que la versión estable de producción. Aun así, para la primera prueba se deben crear solo proyectos desechables y **no introducir datos reales**. El proveedor es un servicio externo de terceros, no GitHub Pages.

Esta comprobación valida el camino técnico de vista previa en Chromium de escritorio, no en Android. Después, la persona responsable informó que probó la vista previa con conexión y sin conexión y que, según su criterio, la aplicación funciona correctamente. No se recibió el detalle de cada operación ni el resultado completo del autodiagnóstico, por lo que esos puntos no se atribuyen como comprobados individualmente. No se ha publicado ni desplegado v0.3.0 en producción.


### Prueba personal de la persona responsable (2026-12-06)

La persona responsable informa que probó la vista previa de v0.3.0 con conexión y sin conexión y que, según su criterio, la aplicación funciona correctamente. Esta es una confirmación práctica importante, pero no se recibió un resultado completo del autodiagnóstico ni una lista detallada de las operaciones realizadas. El informe no atribuye números de pruebas ni declara verificadas operaciones específicas que no se hayan descrito individualmente. La instantánea probada contiene los mismos ocho archivos principales que la rama actual. La validación automatizada, la revisión de código y la confirmación personal se mantienen diferenciadas. v0.3.0 continúa sin publicarse; `main` y GitHub Pages permanecen en v0.2.1.


## Preparación de candidato limpio (2026-12-06)

Se creó la rama `candidate/v0.3.0-clean` desde `main` (base `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`) para preparar una entrega sin los ZIP de trabajo, capturas ni scripts temporales de pruebas que existen en la rama de desarrollo. Se trasladaron los archivos de aplicación revisados y la documentación necesaria. La comparación con `main` muestra que la rama candidata no está detrás y contiene un conjunto limpio de **15 archivos modificados o añadidos**; los archivos de producción de `main` no se han modificado. Esta rama es solo candidata: no se ha fusionado, no se ha desplegado y GitHub Pages sigue sirviendo v0.2.1. La publicación requiere aprobación explícita.


### Resultado completo del autodiagnóstico Android (2026-12-06)

La persona responsable aportó la salida de Chrome 158 para Android 10: **73 superadas, 0 fallidas, 1 aviso y 1 no comprobada, de 75**. El Service Worker estaba activo y la caché `oc-dev-0.3.0` contenía 10 archivos. IndexedDB, SHA-256/CRC32, protección de rutas, transacciones, restauración, aislamiento de proyectos, migración v1→v2, integridad de snapshots, validación ZIP, verificación de copias y resumen de Mis proyectos pasaron. El aviso fue que el navegador no concedió almacenamiento persistente. La única comprobación no completada fue persistencia después de cerrar y reabrir completamente la app; se creó una marca para repetir el autodiagnóstico tras el reinicio. Por ello, no se declara todavía superada esa prueba.

La persona responsable también compartió un diario de uso de Óxido y Ceniza: versión #1 de desarrollo, copia verificada, #1 marcada estable, #2 creada como punto previo a restaurar y #3 restaurada desde #1. El registro confirma el flujo de historial y restauración, pero no sustituye pruebas funcionales del videojuego.


## Actualización de validación y comparación de producción (2026-12-06)

Esta sección actualiza los estados anteriores de las pruebas de v0.3.0. Los resultados históricos de ejecuciones previas se conservan, pero no deben confundirse con los resultados más recientes.

### Pruebas adicionales realizadas por la persona responsable en Chrome para Android

- **Persistencia y protección:** después de conceder a Chrome la protección del almacenamiento, el autodiagnóstico informó **75 superadas, 0 fallidas, 0 avisos y 0 no comprobadas**. Se confirmó el cierre completo y reapertura de Chrome.
- **Funcionamiento sin conexión:** con el teléfono sin conexión, se añadió el ZIP de datos de Óxido y Ceniza al proyecto y la aplicación informó que guardó y comprobó la versión #4. Esto demuestra ese flujo de importación/guardado durante la sesión offline; no demuestra que el videojuego se ejecute desde la aplicación.
- **Copia ZIP física:** la persona responsable confirmó en dos ocasiones la creación, descarga, selección desde el teléfono y verificación correcta del ZIP.
- **Concurrencia real entre dos pestañas:** el banco aislado PRUEBA_DOS_PESTANAS.html, en la rama de pruebas derivada del candidato, encontró 20 versiones con números 1–20, todos únicos y sin huecos. Resultado: **superada**. La base temporal se eliminó al terminar.
- **Recuperación ante interrupciones simuladas:** el banco aislado PRUEBA_RECUPERACION_INTERRUPCIONES.html confirmó 16 comprobaciones: detección de fallos simulados, ausencia de bloques parciales, ausencia de versiones incompletas, contador sin avance parcial, conservación de la versión anterior, reintento correcto y recuperación de una marca antigua sin alterar una marca reciente. Resultado: **16/16 superadas**. La base temporal se eliminó al terminar.

**Límites que permanecen:** no se probó llenar realmente el almacenamiento ni apagar físicamente el teléfono durante una escritura. Los fallos fueron inyectados de forma controlada y la recuperación de sesión se simuló con marcas temporales. Los resultados corresponden a la prueba en Chrome Android y no certifican todos los modelos de teléfono o navegadores.

### Comparación directa entre GitHub Pages, main y el candidato

El 6 de diciembre de 2026 se consultaron los archivos publicados en la URL de GitHub Pages, con respuesta HTTP 200, y se comparó su contenido exacto con los archivos de la rama main.

| Archivo publicado | Coincide exactamente con main |
|---|---|
| app.js | Sí |
| vcs.js | Sí |
| selftest.js | Sí |
| db.js | Sí |
| zip.js | Sí |
| manifest.json | Sí |
| sw.js | Sí |

Los siete archivos anteriores coincidieron byte por byte. La página publicada muestra el encabezado **O&C Developer Assistant v0.2.1** y app.js/sw.js declaran VER='0.2.1'. Por tanto, GitHub Pages está sirviendo la versión estable de main, no v0.3.0.

La comparación de los archivos de aplicación del candidato con main confirma que index.html, app.js, vcs.js, selftest.js y sw.js son distintos en el candidato; db.js, zip.js y manifest.json conservan el mismo contenido. Esta diferencia es la esperada entre el Centro de Proyectos v0.3.0 y la versión estable v0.2.1.

**Conclusión de seguridad de publicación:** no se modificaron main, GitHub Pages ni los datos de producción durante estas pruebas. El candidato continúa sin fusionar ni publicar. La actualización de Pages y la sustitución de producción siguen requiriendo aprobación explícita de la persona responsable.


## Addendum de auditoría final · 2026-12-06

Se completó una revisión estática adicional de `index.html`, `app.js`, `vcs.js`, `db.js`, `zip.js`, `sw.js`, `selftest.js` y la documentación. Se corrigió la etiqueta de copias en las tarjetas del Centro de Proyectos para distinguir entre copia de la versión actual y copia de una versión anterior. Se actualizaron `LEEME.md`, `INSTRUCCIONES.md`, `CAMBIOS.md` y `PRUEBAS.md` para eliminar referencias obsoletas a la rama de trabajo y dejar clara la condición de candidata no publicada.

La revisión no encontró un fallo crítico nuevo en los fragmentos examinados. La persona responsable confirmó que la vista previa corregida funciona y que los nuevos mensajes de estado de las copias se muestran correctamente en «Mis proyectos»; la comprobación visual queda **superada**. No se afirma que la batería Android completa se haya repetido después de este cambio. Se mantiene la conclusión: candidato en revisión, no publicado; `main` y GitHub Pages siguen en v0.2.1.


---

## Consolidación final de resultados (2026-12-06)

Esta sección es la referencia más reciente para el estado del candidato. Las anotaciones anteriores se conservan como historial y no deben interpretarse como pendientes actuales cuando hayan sido superadas por las pruebas que aquí se enumeran.

### Pruebas confirmadas por la persona responsable en Chrome Android

- Autodiagnóstico: **75 superadas, 0 fallidas, 0 avisos y 0 no comprobadas**.
- Chrome concedió protección de almacenamiento.
- Persistencia confirmada después de cerrar Chrome completamente y abrir de nuevo la aplicación.
- ZIP creado, descargado al teléfono, seleccionado desde O&C y verificado correctamente en dos ocasiones.
- Con el teléfono en modo avión, se añadieron los datos de Óxido y Ceniza desde su ZIP y O&C confirmó que la versión #4 quedó guardada y comprobada.
- La presentación corregida de los estados de copias en las tarjetas fue abierta y confirmada visualmente por el usuario.

El registro de Chrome Android no confirmó el modelo exacto del dispositivo. Por ello, estos resultados no se atribuyen específicamente al Samsung Galaxy A05. La validación específica de ese modelo documentada en este repositorio corresponde a v0.2.1.

### Pruebas aisladas de resistencia

- **Concurrencia entre pestañas:** 20 versiones creadas concurrentemente, números únicos y secuencia completa 1–20; resultado SUPERADA. Se usó una base temporal aislada, posteriormente eliminada.
- **Interrupciones simuladas:** fallos detectados sin dejar bloques parciales ni versiones incompletas; versión anterior legible y reintento correcto creando la versión #2; resultado SUPERADA. La base temporal fue eliminada. No simula un corte físico real de energía.

### Comparación con producción

GitHub Pages continúa sirviendo v0.2.1. Siete recursos consultados de Pages coincidieron byte por byte con los correspondientes de `main`: `app.js`, `vcs.js`, `selftest.js`, `db.js`, `zip.js`, `manifest.json` y `sw.js`. Esta comparación no inspeccionó directamente la caché interna del teléfono.

### Límites restantes

No se ha probado llenar físicamente el almacenamiento ni apagar el teléfono en mitad de una escritura. Tampoco se midió rendimiento con proyectos grandes o cientos de versiones en el dispositivo. Git y sincronización remota no están implementados.

### Estado de entrega

La rama `candidate/v0.3.0-clean` contiene el candidato revisado y documentado. La comparación vigente con `main` indica que la candidata está por delante y **0 commits por detrás**. El número de commits adelantados cambia con cada actualización documental y debe consultarse directamente en GitHub. Esto no significa que esté publicada: no se ha fusionado con `main`, GitHub Pages no se ha actualizado y v0.2.1 sigue siendo producción. La publicación requiere aprobación explícita del usuario.
