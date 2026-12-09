# Registro de cambios

## v0.3.0 — Centro de Proyectos (candidata en revisión; no publicada)

Cambia la pantalla inicial; no cambia el formato de datos (IndexedDB v2), `db.js`, `zip.js`, el manifiesto ni los iconos.

- **index.html / app.js**: nueva pantalla «Mis proyectos» (tarjetas con nombre, nº de versiones, última actividad y estado de la copia de seguridad), botón «Crear videojuego», botón «Abrir proyecto» en cada tarjeta, pantalla de trabajo del proyecto y botón «Volver a Mis proyectos» (también funciona el botón Atrás de Android). Interfaz en español sencillo, oscura, con botones grandes. El desplegable de proyectos desaparece como navegación principal. Autodiagnóstico, registro y «Proteger mis datos» pasan a «Herramientas y revisión».
- **vcs.js**: resumen de proyectos con `summaries()` y verificación de copias vinculada al proyecto de origen; una copia moderna con `pid` distinto se rechaza antes de registrar nada.
- **selftest.js**: pruebas del centro de proyectos, protección del estado de copias y rechazo de verificaciones cruzadas entre proyectos con contenido idéntico. La batería actual ejecutada en Android reportó 75/75 superadas.
- **sw.js**: versión `0.3.0`; URLs y solicitudes limitadas al alcance de esta instalación, sin consultar cachés ajenas.
- No se implementa borrado de proyectos, Git, sincronización ni IA.
- **Tarjetas de «Mis proyectos»**: muestran hasta qué versión llega la copia comprobada. Si hay cambios posteriores, se indica expresamente la versión actual y que falta una copia al día; ya no se presenta una copia antigua como si cubriera el estado actual.

## v0.2.1 — estabilización (2026-12-05)

Sin funciones nuevas ni eliminadas. Misma arquitectura, mismos 10 archivos de aplicación, sin dependencias. Los datos de v0.2.0 se conservan. **Validada por la persona responsable en su Samsung Galaxy A05** (ver `PRUEBAS.md`).

### vcs.js
- `commit`: rechaza nombres que solo difieren en mayúsculas/minúsculas o Unicode; valida que el contenido sean bytes y el tipo de versión; usa objetos sin prototipo.
- `restore`: comprueba que la versión existe y pertenece al proyecto; lee y verifica destino y versión actual antes de escribir nada; identificador de diario único; si falla, el diario queda como `failed` con el motivo.
- `recover`: solo marca como interrumpidas las operaciones de otra sesión con más de 30 s.
- `verifyZip`: compara el hash del árbol del manifiesto (formato v2), valida `n`, el tipo de hash y las colisiones de nombres; objetos sin prototipo.
- `makeBackup`: el manifiesto incluye `pid` y `sid`; mensaje claro si la versión tiene nombres que colisionan.
- `confirmBackup`: vincula la copia por `sid`, luego `n`, luego la más reciente con ese contenido.
- `backupStatus`: una versión está cubierta si existe una copia verificada de su mismo contenido.
- **Nuevo** `mergeFiles`: combina archivos nuevos con la última versión, informando de añadidos, reemplazados y sin cambios.

### zip.js
- `checkPath` rechaza el segmento `__proto__`, el carácter 0x7F y sustitutos Unicode sueltos.
- Nuevos `nul` (objeto sin prototipo), `keyOf` y `checkCollisions`.
- `unzip`: comentario final coherente; rechazo de ZIP64; solo indicador UTF-8; indicadores, CRC, tamaños y nombre de la cabecera local frente a la central; entrada del directorio central dentro de su rango; rechazo de entradas superpuestas.
- `zip`: fecha DOS válida; error claro si se superan los límites de ZIP sin ZIP64.

### db.js
- `tx`: si la transacción se cierra antes de terminar la función, devuelve error (antes un resultado vacío); reintento único ante `InvalidStateError`.
- `open`: una apertura bloqueada espera 5 s y, si se abre tarde, cierra la conexión; la promesa fallida no queda cacheada; cierre anómalo detectado.
- `drop`/`dropTemp`: solo bases con prefijo `oc-selftest-`; esperan al borrado real.
- Nuevos exports: `TEMP`, `VERSION`, `dbName`, `dropTemp`. `close` devuelve una promesa.

### selftest.js
- 31 → 69 comprobaciones, 4 estados (✔ ✘ ⚠ ○).
- Persistencia: solo cuenta si la marca es de otra carga de la app.
- Nuevas: algoritmos con vectores, nombres especiales, colisiones, `mergeFiles`, restauración (otro proyecto, inexistente, fallida), atomicidad a mitad de transacción, recuperación sin tocar operaciones ajenas, cierre temprano de transacción, protección de borrado, migración v1→v2, 13 alteraciones de ZIP, manifiestos, copias (otro proyecto, contenido repetido, formato v0.2.0), Unicode, service worker (activo, versión y caché completa), limpieza de bases temporales.
- Se limpian restos de ejecuciones anteriores (`oc-selftest-*`).

### sw.js
- Versión `0.2.1`; caché `oc-dev-0.2.1`.
- Solo usa su caché (`caches.open(C).match`).
- Borra cachés antiguas solo si todo su contenido está en su alcance; no toca las de otras apps.
- Instalación fallida: borra la caché a medias.
- Responde a `INFO` (versión, caché, archivos) para el autodiagnóstico.

### app.js
- Añadir archivos: usa `mergeFiles`, informa y pide confirmar reemplazos; "Sin cambios" no crea versión.
- Los selectores de archivo se reinician siempre (también tras un error).
- Autodiagnóstico con 4 estados y resumen por tipo.
- Service worker: sin recarga en la primera visita; recarga tras actualizar solo cuando no hay operación en curso; búsqueda de actualizaciones al abrir, al volver a primer plano y al recuperar conexión; aviso distinto para primera instalación fallida.
- Descarga: nombre saneado y enlace vigente 60 s.

### index.html · LEEME.md
- Título v0.2.1; el selector de ZIP admite también los tipos MIME habituales en Android.
- `LEEME.md` actualizado. Nuevos `AUDITORIA.md`, `PRUEBAS.md`, `CAMBIOS.md`, `INSTRUCCIONES.md`.

### Sin cambios
`manifest.json`, `icon-192.png`, `icon-512.png` (los originales).

## v0.2.0
Ver `LEEME.md` de la versión anterior: BD v2 con migración, instantáneas inmutables, copias en 3 estados, ZIP con validación, autodiagnóstico de 31 pruebas, service worker con caché `oc-dev-2`.


## Revisión correctiva adicional de v0.3.0 (2026-12-06)

Aplicada en la rama candidata `candidate/v0.3.0-clean`, sin modificar `main`:
- `vcs.js`: `confirmBackup` rechaza copias modernas cuyo `pid` no corresponde al proyecto destino antes de escribir el registro. Los ZIP antiguos sin `pid` mantienen la compatibilidad por coincidencia de contenido.
- `selftest.js`: encabezado actualizado a v0.3.0 y nueva prueba de dos proyectos con contenido idéntico: el cruce debe rechazarse sin dejar una copia verificada en el proyecto equivocado.
- `sw.js`: restringe caché, solicitudes y limpieza al alcance registrado de esta instalación; usa coincidencia exacta de solicitudes.
- `app.js`: navegación protegida ante errores y mensajes diferenciados para protección concedida, denegada, no disponible o con error; se evita solicitarla silenciosamente al crear cada proyecto.
- Estas correcciones se probaron posteriormente en Chromium y en Chrome Android. Los resultados y sus límites están documentados en `PRUEBAS.md`.


## Integración de propuestas seguras de cambios — Raptor Engine

- Se añadió una interfaz para elegir un archivo de texto, indicar un fragmento exacto y proponer su sustitución.
- Raptor prepara la modificación con `preparePatch`, valida la versión base y la huella SHA-256, y muestra el diff antes de guardar.
- La propuesta no escribe en IndexedDB. Solo al pulsar «Aceptar y guardar como nueva versión» se crea una versión nueva e inmutable mediante `V.commit`.
- Si se rechaza, se cancela o la versión base cambió, no se guarda la propuesta.
- Se comprueba la nueva versión después del guardado. La versión anterior permanece en el historial.
- Se añadieron pruebas al autodiagnóstico del navegador para verificar que preparar no modifica el original y que se rechazan huellas desactualizadas.
- La interfaz actual es una herramienta de edición guiada por fragmentos exactos; todavía no genera propuestas por sí sola ni está conectada a un proveedor de IA.
- Caché offline actualizada a `oc-dev-0.3.0-r10`.


## Refuerzo de integridad tras auditoría de DeepSeek

- `V.commit` acepta ahora una versión base esperada opcional. Comprueba el identificador de cabeza dentro de la misma transacción IndexedDB que crea la nueva versión; si otra pestaña avanzó el proyecto, aborta sin escribir.
- La aceptación de parches usa esa comprobación atómica, además de la comprobación previa de interfaz.
- La restauración protege tanto el punto de restauración previo como la creación de la versión restaurada con comprobaciones de cabeza encadenadas. Si aparece una escritura concurrente, la restauración aborta en lugar de sobrescribirla.
- `preparePatch` cuenta coincidencias solapadas avanzando de un carácter en un carácter; rechaza el fragmento si aparece más de una vez, incluso solapado.
- El botón Rechazar ya no afirma que canceló un cambio cuando hay una operación en curso.
- La apertura de proyectos se serializa con las operaciones protegidas; la carga del selector de archivos comprueba proyecto y generación después de cada lectura asíncrona.
- La verificación posterior compara el hash del árbol guardado con el árbol exacto de los archivos aprobados.
- Nuevas pruebas: coincidencias solapadas, operaciones secuenciales, conservación de archivos no modificados y dos commits concurrentes con la misma cabeza (solo uno debe prosperar).
- Caché offline actualizada a `oc-dev-0.3.0-r11`.
- La revisión de `db.tx` no encontró evidencia de que se esperen tareas externas dentro de las transacciones de escritura: las esperas internas son solicitudes IndexedDB y el autodiagnóstico ya incluye una prueba de transacción que se cierra antes de tiempo. Se mantiene la prueba en navegador como comprobación necesaria.
- Las rutas de parche corresponden a archivos ya existentes en el árbol verificado; `commit` valida colisiones de nombres mediante `checkCollisions`. No se encontró una vía para introducir un nombre alternativo Unicode o separador Windows a través de este editor.


## Claridad y recuperación ante una restauración incompleta

- **Problema real:** una restauración se compone de dos guardados seguros: primero conserva el estado actual y después crea la versión restaurada. Si el segundo guardado falla, el punto de protección ya puede existir aunque la restauración no haya terminado.
- **Cambio:** el diario registra el identificador y número del punto de protección. El error explica que la restauración no se completó, indica la versión donde quedó protegido el estado anterior y permite continuar desde ella.
- **Prueba añadida al autodiagnóstico:** provoca un fallo en la segunda fase y comprueba que el punto de protección permanece íntegro, que el diario lo identifica y que el mensaje no afirma falsamente que la restauración terminó.
- **Límite:** esto no convierte las dos fases en una sola transacción. Evita pérdida silenciosa y confusión, pero una restauración interrumpida puede dejar una versión adicional de tipo «restore» en el historial.


## Protección de importaciones y añadido de archivos frente a concurrencia

- **Problema real:** al verificar un ZIP o preparar la combinación de archivos hay operaciones asíncronas. Otra pestaña puede guardar una versión nueva durante ese intervalo. Sin una comprobación final, la importación o combinación podría partir de datos antiguos y dejar fuera cambios recientes.
- **Importación ZIP:** captura la versión base antes de verificar el archivo y exige que siga siendo la versión actual al guardar. Si cambió, no crea una versión y pide revisar de nuevo.
- **Añadir archivos:** la interfaz pasa a la operación de guardado la versión exacta que leyó al preparar la combinación. El control compare-and-swap ya existente rechaza la escritura si otra pestaña avanzó el proyecto.
- **Pruebas:** dos pruebas del autodiagnóstico simulan guardados paralelos y comprueban que la importación y la combinación se rechazan sin sobrescribir ni perder la versión más reciente.
- **Límite:** el rechazo protege la integridad; no combina automáticamente los dos trabajos. El usuario debe volver a revisar y repetir la operación sobre la versión actual.


## Portabilidad de rutas entre sistemas

- **Problema real:** ciertos nombres aceptados en Android/Linux no se pueden crear o extraer correctamente en Windows (por ejemplo `CON.txt`, `NUL`, nombres con `:`, `?` o terminados en punto/espacio).
- **Cambio:** `checkPath` rechaza segmentos con caracteres reservados por Windows, puntos/espacios finales y nombres de dispositivo reservados (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`, incluidas variantes Unicode superscritas).
- **Compatibilidad:** se mantienen nombres habituales, subcarpetas, acentos y emoji. La regla se aplica tanto al guardar archivos como al importar ZIP.
- **Pruebas:** se añadieron pruebas automatizadas para nombres reservados, rutas anidadas, caracteres prohibidos y nombres Unicode portables.
- **Límite:** no se ha probado la extracción con todas las versiones de Windows, Android ni gestores ZIP externos; la validación reduce incompatibilidades conocidas, no garantiza compatibilidad universal.


## Vistas coherentes después de guardar o restaurar

- **Problema real:** el explorador y el análisis podían permanecer visibles después de crear una versión nueva dentro del mismo proyecto. Sus resultados correspondían a la versión anterior y podían confundirse con el estado actual.
- **Cambio:** cada actualización de la pantalla de trabajo oculta y limpia el explorador y el análisis antes de volver a mostrar el resumen del proyecto.
- **Alcance:** no borra ni modifica archivos guardados; solo descarta vistas temporales que deben volver a consultarse sobre la versión actual.
- **Verificación pendiente:** confirmar este comportamiento en Chrome Android al añadir archivos, restaurar una versión y volver a abrir el explorador y el análisis.


## Recuperación ZIP: fijar la versión al iniciar la operación

- **Riesgo detectado:** la interfaz esperaba a que el navegador leyera el archivo ZIP antes de capturar la versión actual del proyecto. Si otra pestaña guardaba durante esa lectura, la importación podía tomar esa versión nueva como base y reemplazarla sin detectar que el proyecto había cambiado desde que se inició la recuperación.
- **Cambio:** la interfaz captura ahora el identificador de la última versión antes de leer los bytes del ZIP y lo entrega a `importZip`. La comprobación compare-and-swap dentro de la transacción impide confirmar la importación si otra pestaña guardó entretanto.
- **Resultado esperado:** ante una modificación concurrente, la importación se rechaza íntegramente y el usuario debe revisar el proyecto y repetirla. No se combina automáticamente ni se sobrescribe el trabajo nuevo.
- **Verificación pendiente:** la función tiene prueba automatizada de rechazo con una base obsoleta; falta repetir el flujo completo desde la interfaz en Chrome Android y comprobar el mensaje mostrado.


## Mensaje claro ante conflictos entre pestañas

- **Problema real:** la protección compare-and-swap rechazaba correctamente una operación basada en una versión antigua, pero la interfaz mostraba el error técnico sin explicar qué debía hacer la persona.
- **Cambio:** los controles protegidos traducen ese conflicto a un mensaje sencillo: otra pestaña guardó cambios, no se sobrescribió nada y hay que revisar la versión reciente antes de repetir.
- **Alcance:** solo cambia la explicación del error; no modifica el mecanismo de protección ni reintenta automáticamente una operación rechazada.

- **Ajuste adicional de portabilidad:** también se rechazan `CONIN$` y `CONOUT$`, nombres especiales de consola de Windows. Se añadieron a la batería automatizada.


## Validación estructural de instantáneas antes de leer o restaurar

- **Riesgo detectado:** la lectura verificaba el hash del árbol y los bytes de cada archivo, pero dependía de que la estructura del árbol ya tuviera forma válida. Una instantánea dañada podía contener metadatos inconsistentes, una ruta no portable o una huella que no tuviera formato SHA-256.
- **Cambio:** antes de acceder a los blobs, `read` valida la relación entre identificador, proyecto y número de versión; exige un árbol de archivos de tipo objeto, no vacío y dentro del límite; valida cada ruta, las colisiones de nombres y el formato de cada huella; y después conserva las comprobaciones de hash del árbol y de los bytes.
- **Protección:** como `restore` lee y verifica tanto la versión elegida como la versión actual antes de escribir, una instantánea con estructura inválida se rechaza antes de iniciar la restauración.
- **Pruebas añadidas al autodiagnóstico del navegador:** huella inválida y ruta peligrosa dentro de una instantánea. Estas pruebas están incorporadas, pero todavía no se han ejecutado en el teléfono.
- **Caché:** actualizada a `oc-dev-0.3.0-r20`.


## Protección ante contadores de versiones dañados

- **Riesgo detectado:** el guardado confiaba en el contador `seq` del proyecto. Si ese dato estuviera alterado, no fuera un entero seguro o quedara por debajo de una versión ya existente, el sistema podía intentar generar un número de versión incorrecto.
- **Cambio:** dentro de la misma transacción que guarda el contenido, ahora comprueba que el proyecto exista y que su identificador coincida; calcula el mayor número de versión existente; si el contador falta, usa ese máximo histórico, pero si el contador está dañado o es inferior al historial, detiene el guardado.
- **Protección:** no corrige ni sobrescribe automáticamente un contador sospechoso. Conserva el historial y solicita intervención en lugar de adivinar.
- **Prueba añadida:** altera de forma controlada el contador de un proyecto temporal, verifica que el guardado se rechaza y que la única versión original permanece intacta; restaura después el registro temporal.
- **Caché:** actualizada a `oc-dev-0.3.0-r21`.


## Aviso visible si no se puede revisar el registro de operaciones interrumpidas

- **Problema detectado:** al iniciar, un fallo al consultar o actualizar el registro de operaciones interrumpidas se ignoraba silenciosamente.
- **Cambio:** la aplicación informa ahora que no pudo comprobar ese registro y aclara que no realizó una reparación automática. La apertura de la pantalla principal continúa para permitir consultar el estado y el registro.
- **Alcance:** no cambia los datos ni intenta reparar una operación cuyo estado no pudo verificarse.
- **Caché:** actualizada a `oc-dev-0.3.0-r22`.


## Validación de registros de copias e historial — 7 de diciembre de 2026

- **Problema:** el estado de copias confiaba demasiado en los registros IndexedDB que decían `verified`. Un registro alterado podía aparentar cubrir una versión aunque su número, referencia o huella no coincidieran con una instantánea real.
- **Cambio:** `backupStatus` ahora comprueba la estructura del registro, su identificador y digest, proyecto, número, huella, tamaño y fecha. Una copia verificada solo cuenta si apunta a una instantánea válida del mismo proyecto y coincide en número y hash del árbol. Los registros incoherentes se ignoran y se contabilizan para mostrar una advertencia.
- **Confirmación:** `confirmBackup` exige que el proyecto exista y solo vincula la copia con instantáneas cuya estructura y huella de árbol sean válidas. La generación de ZIP también rechaza proyectos inexistentes o con identificador incoherente.
- **Resúmenes:** `summaries` ya no cuenta instantáneas con metadatos, rutas o huellas incoherentes como versiones válidas. Conserva la compatibilidad de registros antiguos sin árbol, pero los excluye de la cobertura de copias. La interfaz muestra advertencias cuando detecta registros inválidos.
- **Caché:** actualizada a `oc-dev-0.3.0-r23`.
- **Alcance:** estas comprobaciones detectan incoherencias accidentales en los metadatos locales; no son una firma criptográfica contra alguien que manipule deliberadamente todos los campos de IndexedDB. Tampoco demuestran que el archivo ZIP siga físicamente en Descargas después de haber sido comprobado.


## Robustez adicional al mostrar historiales incompletos

- **Problema:** un registro antiguo o dañado sin árbol de archivos podía hacer fallar la pantalla de historial al intentar contar sus archivos.
- **Cambio:** las filas del historial ahora toleran números, fechas, descripciones y árboles ausentes o inválidos; muestran valores prudentes y no intentan presentar un contenido inexistente como disponible.
- **Caché:** actualizada a `oc-dev-0.3.0-r24`.


## Protección de proyectos con identificador dañado

- **Cambio:** los resúmenes identifican proyectos cuyo ID no es una cadena válida. La tarjeta informa del problema y desactiva la apertura para evitar operar sobre un proyecto ambiguo. No elimina ni repara el registro.
- **Caché:** actualizada a `oc-dev-0.3.0-r25`.


## Pruebas unitarias del validador de instantáneas

- Se expuso el validador interno de metadatos para probarlo de forma aislada sin abrir IndexedDB.
- Se añadieron ocho pruebas Node: instantánea válida, ID incoherente, proyecto incorrecto, huella de archivo inválida, ruta peligrosa, colisión por mayúsculas, huella de árbol incorrecta y compatibilidad de registros antiguos sin árbol.
- **Caché:** actualizada a `oc-dev-0.3.0-r26`.


## Ajuste de carga para dispositivos móviles

- **Cambio:** la validación de instantáneas en resúmenes y estado de copias se realiza secuencialmente, evitando lanzar al mismo tiempo operaciones criptográficas para todo el historial. El cálculo de la fecha de cobertura usa una reducción incremental en lugar de expandir listas grandes como argumentos.
- **Motivo:** reducir picos de trabajo y memoria en móviles de recursos limitados, manteniendo las mismas comprobaciones.
- **Caché:** actualizada a `oc-dev-0.3.0-r27`.


## Detección de versiones huérfanas entre proyectos

- **Problema:** una instantánea podía tener un ID con el prefijo de un proyecto, pero el campo `pid` apuntar a otro proyecto o a uno inexistente. Al agrupar solo por `pid`, el registro quedaba invisible en el resumen del proyecto al que su ID parecía pertenecer.
- **Cambio:** los resúmenes consideran tanto el campo `pid` como el prefijo del ID de la versión. Si discrepan, el validador la marca como incoherente para los proyectos implicados; no la cuenta como versión válida ni modifica datos.
- **Caché:** actualizada a `oc-dev-0.3.0-r28`.


### Referencias de copia con proyecto incorrecto

El recuento de registros de copia también busca referencias por el prefijo del identificador de versión. Si el campo `pid` fue alterado pero `sid` o `id` todavía señalan al proyecto original, el registro se cuenta como incoherente en vez de desaparecer silenciosamente del diagnóstico.
- **Caché:** actualizada a `oc-dev-0.3.0-r29`.
