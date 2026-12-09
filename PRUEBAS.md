> **ARCHIVO HISTÓRICO — O&C DEVELOPER ASSISTANT.** Este documento pertenece al expediente anterior de O&C Developer Assistant y describe su versión/candidata v0.3.0, no el estado actual de Raptor Engine. Se conserva sin reescribir sus resultados. No usar sus pruebas como evidencia de capacidades de RE. Para el estado de RE consultar `docs/reports/CONSOLIDACION_RE_V0.3.0_2026-12-08.md`, `docs/reports/ACTUALIZACION_EVIDENCIAS_PERFIL_RE_2026-12-08.md` y `docs/REGISTRO_EVALUATIVO_MISIONES_RE.md`.

---

# Informe de pruebas · O&C Developer Assistant v0.2.1 y v0.3.0

## Quién hizo qué (estado vigente)

Los resultados de cada entorno se mantienen separados; no se atribuyen al teléfono pruebas realizadas en escritorio.

| Grupo | v0.2.1 (`main`) | v0.3.0 (`candidate/v0.3.0-clean`) |
|---|---|---|
| **Pruebas comunicadas por la persona responsable en Chrome Android** | Autodiagnóstico 69/69; persistencia, protección de almacenamiento, ZIP físico y funcionamiento sin conexión confirmados en el Samsung Galaxy A05. | Autodiagnóstico **75/75**, 0 fallidas, 0 avisos y 0 no comprobadas; protección de almacenamiento concedida; persistencia entre sesiones; ZIP descargado, seleccionado y verificado; flujo concreto de importación/guardado sin conexión. El modelo exacto del teléfono no quedó confirmado por el agente de usuario. |
| **Pruebas aisladas adicionales** | No aplican a esta entrega. | Concurrencia real entre dos pestañas: 20 versiones consecutivas, únicas y sin huecos. Recuperación ante interrupciones simuladas: 16/16 comprobaciones superadas. |
| **Pruebas automatizadas de escritorio** | Claude y revisión anterior; sus resultados se conservan como historial. | Chromium aislado: autodiagnóstico variable según perfil (73/75 o 74/75); flujos de interfaz, comparación, importación, restauración, aislamiento, ZIP y Service Worker. No sustituye las pruebas Android. |

**Estado vigente:** las pruebas Android y las pruebas aisladas enumeradas en la sección «Actualización de cierre documental» al final de este archivo son las referencias para la candidata actual. Los recuentos anteriores de Chromium corresponden a ejecuciones y perfiles distintos; no deben mezclarse con el resultado Android 75/75.

**Límites conocidos:** no se probó llenar físicamente el almacenamiento ni apagar el teléfono en mitad de una escritura. Las interrupciones se simularon de forma controlada. Tampoco se midió el rendimiento con proyectos muy grandes o cientos de versiones. Git y sincronización remota no están implementados.

**Producción:** `main` y GitHub Pages siguen en v0.2.1. La candidata no está fusionada ni publicada; cualquier despliegue requiere autorización explícita.

Claude no tiene acceso al teléfono; los resultados comunicados por la persona responsable se registran como tales, sin atribuirlos a una verificación independiente de Claude.

## Entorno realmente utilizado

| | |
|---|---|
| Navegador | Chromium 158.0.8127.88 (HeadlessChrome), Linux x86_64, controlado con Playwright 1.63 |
| Node | v22.23.5 |
| Servidor | servidor estático propio en `http://localhost` (contexto seguro: el service worker funciona). **No** se probó con HTTPS real ni en GitHub Pages. |
| Estructura | también en una subruta `/oc-developer-assistant/` con un "juego" vecino en `/oxido-y-ceniza/`, imitando GitHub Pages |
| Vista móvil | emulación de 360×800 con pantalla táctil (solo diseño; no es un dispositivo real) |

## Pruebas ejecutadas por Claude en escritorio (v0.2.1)

### 1. Referencia: v0.2.0 sin modificar
Autodiagnóstico original en Chromium: **30/31**. La única falla es "Almacenamiento persistente concedido" (esperable en un navegador sin instalar). Es decir, v0.2.0 pasaba su propia batería, pero esa batería no detectaba los defectos de `AUDITORIA.md`.

### 2. Reproducción de hallazgos contra v0.2.0 (`probe.js`, `probe2.js`, `probe3.js`, `overlap.mjs`)
Resultado por hallazgo en `AUDITORIA.md`. Resumen de los 24 puntos del informe: **19 se reprodujeron** (completa o parcialmente), **3 no se reprodujeron** porque el código ya los cubría (B4, B6, C3), **1 se corrigió por revisión sin poder probarlo** (C2, conexión bloqueada) y **1 es una ampliación**, no un defecto (D4).

### 3. Autodiagnóstico de v0.2.1 en Chromium
**69 comprobaciones: 67 superadas, 0 fallidas, 1 aviso, 1 no comprobada.**
- El aviso es el almacenamiento persistente (el navegador de pruebas no lo concede).
- La no comprobada es la persistencia tras cerrar y reabrir: el propio autodiagnóstico detecta que la marca es de esta sesión y no la da por buena.
- Se repitió el autodiagnóstico en estructura de subruta tipo GitHub Pages: mismo resultado, incluida la fila del service worker (`oc-dev-0.2.1: 10 archivos`).

Grupos de pruebas (resumen): arranque y algoritmos con vectores conocidos · versiones, diff, concurrencia, estable inmutable · nombres especiales, colisiones, `mergeFiles`, límite de archivos · restauración (incluida a otro proyecto, inexistente, fallida) · atomicidad con fallos inyectados · recuperación de operaciones · transacción que se cierra pronto · protección de borrado · migración v1→v2 · integridad (contenido y árbol) · ZIP (13 alteraciones estructurales, manifiestos, duplicados, rutas, compatibilidad v0.1.1 sintética, v0.2.0 sin `sid`, Unicode) · copias (generada → descargada → verificada, otro proyecto, contenido repetido) · service worker · limpieza de bases temporales.

### 4. Pruebas de mutación (`mut.js`): ¿detectan las pruebas el fallo?
Se retiró una a una cada corrección importante y se comprobó que el autodiagnóstico (o la sonda correspondiente) lo detecta: **15 de 15 detectadas** — restauración a otro proyecto, colisiones, superposición ZIP, CRC local, descriptor de datos, cierre temprano de transacción, borrado sin salvaguarda, vinculación de copias (2 variantes), hash del manifiesto, `__proto__`, restauración fallida, `recover` con operación ajena, falso positivo de persistencia y caché global del service worker.

### 5. Actualización real v0.2.0 → v0.2.1 (`upgrade.js`)
En el mismo origen y perfil: datos creados con el código de v0.2.0 (proyecto "Óxido y Ceniza", 2 versiones, una estable, una copia verificada) → despliegue de 0.2.1 → aviso "Hay una actualización lista" → "Actualizar ahora".
- Una sola recarga; caché `oc-dev-2` sustituida por `oc-dev-0.2.1`.
- Proyecto, versiones, estable, estado de copia verificada, contenido y nombres con acentos: **intactos**.
- ZIP real generado por v0.2.0: verificado e importable en 0.2.1.
- ZIP nuevo de 0.2.1: aceptado por el código de v0.2.0.

### 6. Interfaz de punta a punta (`ui.js`, vista 360×800)
Nuevo proyecto → añadir archivos → colisión de mayúsculas (rechazada con mensaje) → `__proto__` (rechazado) → reemplazo con confirmación → archivo idéntico (sin versión nueva) → reemplazo cancelado → descargar copia ZIP → verificar copia guardada → restaurar → importar ZIP real de v0.2.0 → importar ZIP manipulado (rechazado) → registro. Sin errores de página ni desbordamiento horizontal.

### 7. Service worker
- Sin conexión (red cortada con la app ya instalada): recarga correcta y archivos servidos desde la caché propia.
- Cachés de otra app del mismo dominio: conservadas.
- Instalación fallida (archivo ausente del precaché): primera instalación → aviso claro, app usable, sin caché a medias; actualización → sigue la versión anterior.
- Primera visita: 1 navegación (antes 2).

### 8. Módulo ZIP en Node (`fuzz.mjs`)
Cada byte de una copia válida (1275 bytes) alterado con 9 máscaras distintas: **11.475 mutaciones; 10.675 rechazadas; 800 aceptadas sin cambiar el contenido** (campos sin efecto: versiones, fecha, atributos); **0 aceptadas con contenido distinto**. Todos los truncados y los datos añadidos al final se rechazan. Límites (50 MB por archivo, ZIP64, demasiados archivos, tamaño mayor que el archivo) y ZIP con compresión de otro programa: rechazados con mensaje claro.

## NO comprobado por Claude (escritorio)
Estos puntos Claude no los pudo probar. Los que la persona responsable confirmó en su teléfono para v0.2.1 se marcan «[teléfono: confirmado por la persona responsable]»; el resto sigue sin probar. Para v0.3.0, la persona responsable ya comunicó una prueba general con conexión y sin conexión. No se recibió detalle suficiente para atribuir resultados a cada operación individual ni para sustituir la batería completa de pruebas.

- Instalación como PWA en Chrome Android. Concesión del almacenamiento persistente [teléfono: confirmado por la persona responsable, v0.2.1].
- Rendimiento en el Galaxy A05 con proyectos grandes (SHA-256, ZIP, diff) y memoria disponible: no medido. El autodiagnóstico de 69 comprobaciones sí se superó en el teléfono [confirmado por la persona responsable].
- Selector de archivos de Android (múltiples archivos, `accept` de ZIP) y carpeta/nombre de las descargas. Descarga y verificación de un ZIP [teléfono: confirmado, v0.2.1]; el resto del selector, no detallado.
- Publicación en GitHub Pages: Claude no la verificó (HTTPS, tiempos, URL). Que v0.2.1 funcione en el teléfono implica que está publicada, pero Claude no lo comprobó.
- Modo avión real y cierre completo de la app. Persistencia entre sesiones y funcionamiento sin conexión [teléfono: confirmados, v0.2.1].
- Dos pestañas/ventanas a la vez; conexión de base de datos bloqueada.
- Almacenamiento lleno real; apagado en mitad de una escritura (solo se prueba la lógica con fallos inyectados).
- Copias ZIP reales de v0.1.1 (solo un ZIP fabricado según su formato).
- Que los archivos cacheados coincidan con los de GitHub tras una publicación.

## Advertencias que se mantienen
- Todo se guarda en el navegador del teléfono: borrar los datos del sitio o desinstalar puede perder las versiones. Mantén copias ZIP verificadas fuera de Chrome.
- Rutas distintas de un mismo `usuario.github.io` comparten IndexedDB y la caché: un repositorio de pruebas bajo el mismo dominio **no** es un entorno aislado.
- Lo no cubierto por ninguna prueba: dos pestañas a la vez, almacenamiento lleno real, apagado en mitad de una escritura, muchos proyectos o cientos de versiones.

## Cómo repetir las pruebas
Las herramientas están en `herramientas_de_prueba_v0.2.1.zip`: requieren Node y Playwright con Chromium (no se ejecutan en Android). Los scripts tienen rutas de la sesión de trabajo y hay que ajustarlas.


## Ejecución independiente posterior a las correcciones (2026-12-06)

Se descargó el código actual de `work/v0.3.0-project-center` y se ejecutó en un navegador Chromium 158 aislado, servido desde un origen de prueba desechable. No se accedió a la instalación del usuario, a sus datos ni a GitHub Pages de producción.

- Comprobación de sintaxis Node.js: `app.js`, `vcs.js`, `selftest.js`, `sw.js`, `db.js` y `zip.js`: **6/6 correctos**.
- Autodiagnóstico actual: **75 comprobaciones; 72 superadas, 0 fallidas, 1 aviso y 2 no comprobadas**. El aviso es que el navegador de prueba no concedió almacenamiento persistente. Las dos no comprobadas son persistencia entre sesiones (se crea la marca para una segunda ejecución) y service worker (el entorno de prueba no lo activó). No se deben contar como aprobadas.
- La prueba incluye la nueva protección contra verificar una copia de un proyecto gemelo en otro proyecto; superó el caso.
- Prueba manual de interfaz: crear proyecto, mostrar su tarjeta, abrirlo, volver a «Mis proyectos» y recargar. El proyecto de prueba permaneció listado después de recargar. No se observaron errores JavaScript de página.
- Vista adaptable: 320×640 y 360×800 sin desbordamiento horizontal; también se inspeccionó 800×360.

**Alcance y límites:** es una ejecución independiente en navegador de escritorio, no una prueba Android. El service worker no quedó activo en este entorno, por lo que no se validó su instalación/actualización ni el modo sin conexión. La persistencia entre sesiones requiere una segunda ejecución y no se declara comprobada. Aún faltan pruebas reales en Samsung Galaxy A05, instalación PWA, selector de archivos, descargas y verificación de ZIP descargado en el teléfono.


### Continuación de pruebas aisladas (segunda sesión)

- Se recargó la aplicación y se repitió el autodiagnóstico. La marca creada en la ejecución anterior fue reconocida como perteneciente a una sesión anterior: **persistencia entre recargas/sesiones del contexto de prueba comprobada**.
- Se añadió un archivo `hola.txt` al proyecto desechable. La app guardó la versión #1, verificó el contenido y mostró el resumen correcto (1 versión, 1 archivo).
- Se inició la generación de `Proyecto de prueba aislado_v1.zip`; la app indicó que la copia se generó y que la descarga había comenzado. El navegador automatizado canceló la descarga al finalizar el evento, por lo que **no se pudo verificar un archivo ZIP descargado real**. El estado de copia permaneció correctamente como no comprobado.
- Intento de registrar `sw.js`: el navegador de automatización devolvió HTTP 404 al flujo interno de registro, aunque la ruta del archivo respondía 200 a una petición fetch ordinaria. Es una limitación del servidor/proxy de pruebas; no permite concluir que el service worker de la app falle. Instalación, activación y funcionamiento offline quedan pendientes en un servidor HTTPS real.
- No se usaron datos reales ni se tocó la instalación de producción.


### Service worker y arranque sin conexión: prueba localhost completada

En una prueba posterior sobre `http://127.0.0.1:8765/` (localhost seguro y aislado), una vez incorporados los iconos reales del repositorio:

- El service worker `sw.js` se instaló y activó correctamente; quedó controlando la página.
- Se creó la caché `oc-dev-0.3.0` con los diez recursos previstos: raíz, `index.html`, `manifest.json`, `app.js`, `db.js`, `vcs.js`, `zip.js`, `selftest.js`, `icon-192.png` e `icon-512.png`. Los diez elementos devolvieron respuesta 200 desde Cache Storage.
- Con la conexión del navegador desactivada, se recargó la aplicación y la pantalla «Mis proyectos» volvió a mostrarse. Esto confirma navegación offline básica en este Chromium aislado.
- Se inició la exportación del ZIP de un proyecto de prueba. La aplicación informó «Copia generada y descarga iniciada», pero el navegador de automatización canceló la descarga (failure: canceled). La aplicación mantuvo correctamente la copia como «sin comprobar». **No se considera una descarga ni un ZIP externo verificado.**

Esta prueba valida la instalación del service worker y el arranque offline básico en localhost. No sustituye GitHub Pages HTTPS ni el Samsung A05. El proxy de automatización canceló la descarga, por lo que queda pendiente verificar el ZIP descargado y reimportarlo/verificarlo.


### Verificación ampliada de ZIP, recuperación y persistencia (Chromium aislado)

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

Esta comprobación valida el camino técnico de vista previa en Chromium de escritorio, no en Android. La prueba en Samsung sigue pendiente y se hará en una sola sesión guiada, incluyendo protección de almacenamiento, ZIP descargado y re-seleccionado, restauración y modo avión. No se ha publicado ni desplegado v0.3.0 en producción.


### Confirmación de prueba personal en línea y sin conexión (2026-12-06)

La persona responsable informa que probó la versión de desarrollo mediante la vista previa, tanto con conexión como sin conexión, y que desde su criterio la aplicación funciona correctamente. Esta confirmación se registra como prueba práctica cualitativa realizada por la persona responsable; no se dispone en el chat de una salida completa del autodiagnóstico ni de un desglose de cada operación realizada. Por ello, no se atribuyen resultados numéricos ni se consideran automáticamente comprobadas la descarga física y re-selección de ZIP, la persistencia tras cerrar completamente Chrome, la concesión de almacenamiento persistente o todas las funciones individuales. La vista previa utiliza exactamente los mismos ocho archivos principales que la rama actual (index.html, app.js, vcs.js, selftest.js, sw.js, db.js, zip.js y manifest.json). La versión estable de `main` y GitHub Pages no se modificaron.


### Autodiagnóstico en Android comunicado por la persona responsable (2026-12-06, 16:34 UTC)

La persona responsable compartió la salida completa de una ejecución de O&C Dev v0.3.0 en Chrome 158 para Android 10 (agente de usuario Android 10; dispositivo móvil). Resultado: **73 superadas, 0 fallidas, 1 aviso y 1 no comprobada (75 en total)**. El Service Worker estaba activo, la caché `oc-dev-0.3.0` contenía 10 archivos y la aplicación no estaba instalada como PWA. IndexedDB, SHA-256, CRC32, operaciones de proyectos/versiones, restauración, aislamiento, migración, integridad, ZIP, protección de rutas, pruebas de concurrencia dentro de una pestaña y flujos de Mis proyectos superaron sus comprobaciones.

El aviso fue que Chrome no concedió almacenamiento persistente. La comprobación pendiente fue persistencia después de cerrar y reabrir completamente la aplicación; el propio autodiagnóstico pidió cerrar la app, abrirla y repetir la prueba. Por tanto, el resultado 73/75 **no demuestra todavía persistencia entre sesiones**. El autodiagnóstico tampoco cubrió escrituras simultáneas desde dos pestañas, almacenamiento lleno real, apagado físico durante escritura, comparación de caché con GitHub Pages ni sincronización remota/Git (no implementados). El informe también recuerda que el modo avión debe probarse reabriendo la app sin conexión; la persona responsable había informado previamente que probó la vista previa en línea y fuera de línea.

### Registro manual de versiones y restauración comunicado por la persona responsable

La persona responsable compartió el siguiente flujo de diario de Óxido y Ceniza: selección de dos proyectos (Golpe de Titanes y Óxido y Ceniza); creación de la versión #1 como desarrollo; verificación de una copia; marcado de la versión #1 como estable; creación de la versión #2 como punto de restauración previo; y creación de la versión #3 como restaurada desde #1. Esto confirma el registro del flujo de versiones y restauración. No constituye por sí solo una prueba de ejecución del videojuego ni certifica que el contenido de #1 sea funcionalmente estable.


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


## Addendum · auditoría final y corrección de estado de copias (2026-12-06)

Se revisaron estáticamente los módulos de interfaz, versiones, almacenamiento, ZIP, service worker y la documentación de la rama `candidate/v0.3.0-clean`. No se identificó en esta pasada un defecto crítico adicional en el código inspeccionado. Se detectó una presentación ambigua en las tarjetas de «Mis proyectos»: el resumen podía decir «Copia de seguridad comprobada» sin indicar que la copia correspondía a una versión anterior.

**Corrección aplicada en `app.js`:**
- Sin copia verificada: «Sin copia de seguridad comprobada».
- Copia hasta la versión más reciente: indica expresamente el número de esa versión.
- Copia anterior: muestra hasta qué versión llega y hasta cuál llega el proyecto.
- Si se activa el umbral de aviso de `needsBackup` (cinco versiones de diferencia o más de siete días con cambios posteriores), muestra «Falta una copia al día».

**Documentación corregida:** `LEEME.md`, `INSTRUCCIONES.md` y `CAMBIOS.md` ahora identifican la rama candidata real, distinguen la v0.2.1 publicada de la v0.3.0 no publicada y reflejan las pruebas Android y aisladas comunicadas. También se explica la limitación de ZIP antiguos sin `pid`/`sid`: pueden verificarse por coincidencia de contenido en el proyecto elegido, pero no prueban su procedencia original.

**Comprobación visual posterior:** la persona responsable abrió la vista previa de la candidata corregida en su teléfono, entró en «Mis proyectos» y confirmó que los nuevos mensajes de estado de las copias funcionan correctamente. Resultado: **comprobación visual superada**. Esta confirmación valida la presentación observada, pero no equivale a una nueva ejecución automatizada de toda la batería ni a repetir el autodiagnóstico Android.

**Producción:** `main` y GitHub Pages permanecen en v0.2.1. No se fusionó ni publicó la candidata.


---

## Actualización de cierre documental (2026-12-06)

Esta sección consolida los resultados posteriores a las entradas históricas anteriores. Cuando una sección previa diga que una prueba está pendiente, debe leerse como el estado que existía en la fecha de esa ejecución; los resultados siguientes son los más recientes y la sustituyen para el estado actual del candidato.

### Estado actual de validación de v0.3.0

- **Autodiagnóstico en Chrome Android:** 75 superadas, 0 fallidas, 0 avisos y 0 no comprobadas, después de conceder la protección de almacenamiento y repetir la prueba tras cerrar completamente Chrome y abrir la aplicación de nuevo.
- **Persistencia entre sesiones:** confirmada en Chrome Android.
- **Protección de almacenamiento:** concedida por Chrome.
- **ZIP físico:** creación, descarga al teléfono, selección desde O&C y comprobación de integridad confirmadas correctamente en dos ocasiones.
- **Funcionamiento sin conexión:** el usuario activó el modo avión, abrió los datos de Óxido y Ceniza y añadió su ZIP; O&C informó que la versión #4 quedó guardada y comprobada. Esto valida ese flujo concreto, no la ejecución del videojuego ni todos los recursos posibles.
- **Concurrencia real entre dos pestañas:** prueba aislada superada; 20 versiones consecutivas, números únicos y secuencia completa 1–20. La base temporal se eliminó al terminar.
- **Recuperación ante interrupciones simuladas:** prueba aislada superada; los fallos simulados no dejaron bloques parciales ni versiones incompletas, la versión anterior permaneció legible y el reintento creó la versión #2. La base temporal se eliminó al terminar. No equivale a cortar físicamente la energía del teléfono.
- **Interfaz:** el usuario confirmó que la presentación corregida del estado de copias en las tarjetas funciona.
- **Comparación con producción:** GitHub Pages y `main` continúan sirviendo v0.2.1. Siete archivos publicados fueron comparados byte por byte con `main` y coincidieron. No se inspeccionó directamente la caché interna del teléfono.

### Límites que siguen sin comprobarse

- Almacenamiento realmente lleno.
- Apagado físico del teléfono en mitad de una escritura.
- Coincidencia byte por byte de todos los recursos almacenados en la caché interna del teléfono con los recursos publicados.
- Rendimiento con proyectos muy grandes o cientos de versiones en el Galaxy A05.
- La prueba de Android de v0.3.0 se registró como Chrome Android; el User-Agent no confirmó el modelo exacto del teléfono. No atribuir automáticamente esos resultados al Galaxy A05.
- Git y sincronización remota no están implementados.

### Separación de versiones

La candidata `candidate/v0.3.0-clean` está revisada y probada en los escenarios enumerados, pero **no está publicada ni fusionada**. `main` y GitHub Pages permanecen en v0.2.1. No desplegar, fusionar ni sustituir producción sin autorización explícita del usuario.


## Validación de integridad de instantáneas — 7 de diciembre de 2026

- **GitHub Actions, ejecución 65:** comprobación de sintaxis JavaScript superada y batería Node superada: 24 pruebas, 0 fallidas.
- **Cambio revisado:** `read` ahora rechaza metadatos de versión incoherentes, árboles no válidos, rutas peligrosas, colisiones y huellas mal formadas antes de leer los blobs.
- **Pendiente en navegador Android:** ejecutar el autodiagnóstico actualizado, que ahora incluye pruebas de huella inválida y ruta peligrosa en el árbol de una instantánea.
- **No comprobado:** recuperación con un blob realmente ausente mediante manipulación directa de IndexedDB, almacenamiento lleno real y apagado físico durante escritura.


## Contador de versiones inconsistente

- **Prueba incorporada al autodiagnóstico:** un contador de versiones que no sea un entero válido debe bloquear el guardado sin añadir una versión ni modificar el historial.
- **Estado:** pendiente de ejecutar en Chrome Android. La comprobación CI cubre sintaxis y pruebas Node, no IndexedDB del navegador.


## Aviso de fallo al revisar operaciones interrumpidas

- **Cambio:** la aplicación ya no oculta silenciosamente un error al revisar el diario de recuperación durante el arranque; muestra un aviso y no intenta reparar automáticamente.
- **Estado:** revisión estática realizada. Falta comprobar el mensaje y que la pantalla principal siga accesible en Chrome Android cuando IndexedDB rechaza la lectura del diario.


## Pruebas de registros de copias e historial — 7 de diciembre de 2026

- **Añadida al autodiagnóstico:** copia verificada válida, registro con número que no coincide con la instantánea y registro huérfano que apunta a una versión inexistente. Se comprueba que los registros incorrectos no conceden cobertura y activan el contador de advertencias.
- **Añadida al autodiagnóstico:** instantánea con huella inválida. Se comprueba que no aumenta el recuento de versiones válidas y que queda reflejada como registro inválido.
- **Revisión estática:** `backupStatus`, `confirmBackup`, `makeBackup`, `summaries` y los mensajes de la interfaz revisados.
- **Estado de ejecución:** las nuevas pruebas están incorporadas al autodiagnóstico del navegador, pero todavía no se han ejecutado en Chrome Android. La CI de Node no ejecuta IndexedDB ni estas pruebas de navegador.
- **Límite:** un registro local coherente no prueba que el archivo externo continúe guardado. La confirmación original sí comprueba el ZIP seleccionado en ese momento.


## Comprobación de visualización de historiales incompletos

- **Revisión estática:** el historial ya no ejecuta `Object.keys` sobre un árbol inexistente o nulo y usa etiquetas de reserva para número, fecha y descripción.
- **Prueba de navegador pendiente:** abrir en Chrome Android un proyecto de prueba con una instantánea antigua sin árbol y otra con árbol inválido; confirmar que la pantalla se abre, muestra la advertencia y las acciones que requieren contenido rechazan la operación sin escribir cambios.


## Prueba de identificador de proyecto inválido

- **Añadida al autodiagnóstico:** se introduce un proyecto temporal con clave numérica y se comprueba que el resumen lo marca como inválido. La interfaz deshabilita su apertura.
- **Estado:** incorporada al autodiagnóstico de navegador; pendiente de ejecución en Chrome Android.


## Pruebas unitarias del validador de instantáneas

- Archivo: `tests/vcs-metadata.test.js`.
- **Ocho casos** prueban el validador directamente con Node, sin navegador ni datos reales.
- La ejecución de CI de la nueva versión debe confirmar el recuento total actualizado. Las pruebas de IndexedDB y de la interfaz siguen requiriendo el autodiagnóstico del navegador.


### Resultado CI — ejecución 98

- Commit probado: `89bf1bead5f346d924aa5cd243a3f9ab557d4e76`.
- Comprobación de sintaxis JavaScript: superada.
- Pruebas automatizadas Node: **32 superadas, 0 fallidas**.
- Las ocho pruebas nuevas del validador de instantáneas se ejecutaron correctamente.
- Esta CI no sustituye las pruebas de IndexedDB, interfaz y Service Worker en Chrome Android.


## Revisión de carga del historial

- **Revisión:** la validación de instantáneas dejó de usar `Promise.all` para calcular todas las huellas de árbol a la vez; ahora procesa una por una. El máximo de fechas de respaldo se calcula con reducción incremental.
- **Pendiente:** medir tiempo y consumo en Galaxy A05 con un proyecto grande; CI no representa el rendimiento del teléfono.


## Prueba de versiones huérfanas entre proyectos

- **Añadida al autodiagnóstico:** se crea una instantánea cuyo ID parece pertenecer al proyecto A, pero cuyo campo `pid` apunta a un proyecto inexistente. El resumen de A debe contarla como inválida, no como versión válida.
- **Estado:** incorporada; pendiente de ejecución en Chrome Android.


### Prueba de copia con proyecto incorrecto

El caso de copia huérfana ahora altera también el campo `pid`, manteniendo una referencia `sid` del proyecto original. Se comprueba que el registro se detecta como inválido y no afecta la cobertura verificada.


### Resultado CI — ejecución 112

- Comprobación de sintaxis: superada.
- Pruebas automatizadas Node: **32 superadas, 0 fallidas**.
- Incluye el cambio de detección de instantáneas y copias huérfanas entre proyectos.
- El autodiagnóstico de navegador con IndexedDB todavía requiere ejecución en Chrome Android.
