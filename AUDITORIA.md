# Informe de auditoría · O&C Developer Assistant v0.2.0 → v0.2.1

Base: paquete plano `oc-assistant_v0.2.0_plano.zip` (11 archivos, íntegro; incluía los dos iconos).
Método: lectura completa del código, reproducción de cada hallazgo contra v0.2.0 sin modificar (Chromium 158 de escritorio + Node 22), corrección, y prueba que falla si se retira la corrección (ver `PRUEBAS.md`).

Leyenda de estado en v0.2.0:
- **Reproducido**: el defecto se observó ejecutando el código.
- **Parcial**: una variante se reproduce, otra ya estaba cubierta.
- **No reproducido**: el código ya lo manejaba, o no se pudo provocar; se indica si se corrigió por revisión.

## A. Seguridad y gestión de archivos

| # | Hallazgo (informe) | v0.2.0 | Evidencia | Corrección en 0.2.1 | Prueba |
|---|---|---|---|---|---|
| A1 | Nombres especiales `__proto__`, `constructor`, `prototype` | **Reproducido** (`__proto__`) | `commit` con un archivo `__proto__` lo perdía en silencio (solo quedaba el otro archivo). Un ZIP con `__proto__` en el manifiesto cambiaba el prototipo del objeto de archivos. `constructor` y `prototype` funcionaban, sin riesgo. | `__proto__` se rechaza como segmento de ruta. `constructor`, `prototype`, `toString`… se aceptan y se manejan con objetos sin prototipo. | 5 filas del autodiagnóstico |
| A2 | Sobrescrituras silenciosas por duplicados | **Reproducido** | `commit({A.txt, a.txt})` se aceptaba, pero la versión ya no se podía exportar a ZIP (el lector rechaza nombres que difieren solo en mayúsculas). Además `app.js` reemplazaba archivos existentes sin avisar. | `commit` y el manifiesto rechazan colisiones de mayúsculas/minúsculas y Unicode (NFC/NFD). Nueva `mergeFiles`: rechaza nombres repetidos en la selección, informa de añadidos/reemplazados/sin cambios, pide confirmar reemplazos y no crea versión si no hay cambios. | 4 filas + prueba de interfaz |
| A3 | Estructuras seguras para árboles | **Parcial** | `{}` literales en `commit`, `read` y `verifyZip`. | `Object.create(null)` en `commit`, `read`, `verifyZip`, `mergeFiles`, `unzip`. Los árboles guardados en IndexedDB vuelven como objetos normales; solo se recorren con `Object.keys`/`own`, nunca por acceso directo a claves no verificadas. | filas de A1 |
| A4 | Restauración debe pertenecer al proyecto | **Reproducido** | `restore(P, versiónDeQ)` copiaba el contenido de otro proyecto a P. Versión inexistente: `TypeError` sin mensaje útil. | Se valida existencia y `pid` antes de escribir. Se lee y verifica todo (destino y versión actual) antes de crear el punto de restauración. | 3 filas |
| A5 | Vincular copias verificadas a su proyecto y versión | **Reproducido** | Tras restaurar #1 (→ #4 con el mismo contenido), verificar la copia de #4 la registraba como #1 y mantenía el aviso "no hay copia de la actual (#4)". | El manifiesto incluye `pid` y `sid`. `confirmBackup` elige por `sid`, luego por `n`, luego la más reciente con ese contenido. El estado de copias se calcula por contenido. Copias de v0.2.0 (sin `sid`) siguen valiendo. | 3 filas + prueba con ZIP real de v0.2.0 |

## B. Sistema ZIP

| # | Hallazgo | v0.2.0 | Evidencia | Corrección | Prueba |
|---|---|---|---|---|---|
| B1 | Validar cabeceras locales y centrales | **Reproducido** | CRC de la cabecera local distinto del central: aceptado. Indicadores de cabecera local: no comprobados. | Se comparan indicadores, método, CRC, tamaños y nombre local/central. | 4 filas |
| B2 | Indicadores, métodos, tamaños y CRC | **Reproducido** | Indicador de descriptor de datos (bit 3) en el directorio central: aceptado. | Solo se admite el indicador UTF-8 (0x800). ZIP64, cifrado y descriptor se rechazan con mensaje propio. Comentario final coherente con la longitud real. | 4 filas + fuzzing |
| B3 | Entradas superpuestas y desplazamientos | **Reproducido** (variante con campo extra) | Un ZIP con una entrada dentro del campo extra de otra se aceptaba (`a,b`). El caso simple (mismo desplazamiento) ya fallaba por nombres distintos. Entrada del directorio central fuera de su rango: ya rechazada, ahora con comprobación explícita. | Ordenación de rangos y rechazo de solapes. | 2 filas |
| B4 | Límites de archivos y tamaños | **No reproducido** | Límites de 2000 archivos / 50 MB por archivo / 100 MB ya existían. | Se añade rechazo de ZIP64 y de tamaños 0xFFFFFFFF; se prueban los límites. | fuzz de límites (Node) |
| B5 | Validar manifiestos | **Reproducido** | `th` del manifiesto se sobrescribía sin comparar: un `th` falso se aceptaba. `n` sin validar. | Se compara `th` con el recalculado y se valida `n` (solo formato v2; v1 de v0.1.1 se recalcula). Comprobación de tipo de hash y colisiones de nombres. | 3 filas |
| B6 | Compatibilidad con copias anteriores | **No reproducido** | — | Se verificó con un ZIP real generado por v0.2.0 y en sentido inverso (v0.2.0 acepta copias de 0.2.1). **No se pudo probar con un ZIP real de v0.1.1** (no estaba en el paquete): solo con uno fabricado según su formato. | upgrade.js |

## C. Base de datos

| # | Hallazgo | v0.2.0 | Evidencia | Corrección | Prueba |
|---|---|---|---|---|---|
| C1 | Atomicidad de transacciones | **Parcial** | La transacción de versión+contador ya era atómica. Pero `tx` devolvía `undefined` sin error si la función esperaba algo ajeno a IndexedDB y la transacción se cerraba antes. | Error visible. Se añade una prueba de fallo en mitad de la transacción (sin versión ni contador a medias). Los blobs se escriben en una transacción previa: un fallo puede dejar blobs huérfanos (inofensivos, direccionados por hash). | 2 filas |
| C2 | Conexiones bloqueadas | **No reproducido** (corregido por revisión) | Requiere dos pestañas con versiones distintas. Por lectura: una apertura rechazada por "bloqueada" podía acabar abriéndose después y dejar una conexión viva; una excepción síncrona de `indexedDB.open` quedaba cacheada para siempre. | Espera de 5 s antes de fallar; una conexión tardía se cierra; la promesa fallida se descarta; reintento ante `InvalidStateError`. | **sin prueba** (limitación) |
| C3 | Migraciones y conservación de datos | **No reproducido** | — | Código sin cambios. Se añade prueba que crea una base v1 real, la migra y comprueba datos, lectura verificada y numeración posterior. Además, migración real v0.2.0 → 0.2.1 con datos de usuario. | 1 fila + upgrade.js |
| C4 | Evitar operaciones incompletas | **Reproducido** | `restore` dejaba el diario en "start" si fallaba (luego se informaba como "interrumpida") y creaba el punto de restauración antes de validar el destino. | Diario con estado "fallida". `drop()` ya no puede borrar bases que no sean temporales (antes borraba la base activa, también la real). | 3 filas |
| C5 | Recuperación tras interrupciones | **Parcial** | `recover` marcaba como interrumpida cualquier operación en curso, incluida una viva en otra pestaña. | Solo marca las de otra sesión con más de 30 s. | 2 filas |

## D. Autodiagnóstico

| # | Hallazgo | v0.2.0 | Evidencia | Corrección | Prueba |
|---|---|---|---|---|---|
| D1 | Falsos positivos | **Reproducido** | Ejecutarlo dos veces en la misma sesión daba "✔ Persistencia tras cerrar y reabrir la app". También: umbral fijo `>=10` en "datos siguen". | La marca guarda el identificador de la carga de la app; solo cuenta si es de otra. Comparación exacta antes/después. | mutación |
| D2 | Comprobación de persistencia | **Reproducido** | Ver D1. | Ver D1. | idem |
| D3 | Eliminación de bases temporales | **Parcial** | La base se eliminaba, pero `drop` daba por bueno un borrado "bloqueado". Nunca se comprobaba. | Se espera el borrado, se comprueba con `indexedDB.databases()` y se limpian restos de ejecuciones anteriores. | 1 fila |
| D4 | Pruebas de seguridad e integridad adicionales | — | 31 pruebas en v0.2.0. | 69 filas (ver `PRUEBAS.md`). | — |
| D5 | Separar superadas, fallidas y no comprobadas | **Parcial** | Solo ✔/✘; el almacenamiento persistente no concedido se mostraba como fallo. | 4 estados: ✔ superada · ✘ fallida · ⚠ aviso · ○ no comprobada. | — |

## E. Service worker

| # | Hallazgo | v0.2.0 | Evidencia | Corrección | Prueba |
|---|---|---|---|---|---|
| E1 | Consultar solo la caché propia | **Reproducido** | `caches.match` global: tras quitar `app.js` de la caché propia, el SW sirvió el de otra caché (`// AJENO`). | `caches.open(C).match(...)`. | mutación + sonda |
| E2 | Evitar archivos antiguos o de otras apps | **Reproducido** | En estructura tipo GitHub Pages (`/oc-developer-assistant/` + `/oxido-y-ceniza/` en el mismo dominio), la v0.2.0 borró las cachés `oc-v1` y `oc-dev-juego` de la app vecina. | Solo se borra una caché antigua si todo su contenido está dentro del alcance de esta app. Las del juego se conservan; la propia `oc-v2` se borra. | sonda |
| E3 | Mejorar actualizaciones y recuperación ante fallos | **Reproducido** | La primera visita recargaba la página (2 navegaciones). El aviso de instalación fallida era engañoso en la primera visita. Sin comprobación periódica de actualizaciones. | Recarga solo tras actualizar y nunca durante una operación. `reg.update()` al abrir, al volver a primer plano y al recuperar conexión. Instalación fallida: se borra la caché a medias y el aviso distingue ambos casos. | sondas |

## Hallazgos adicionales (no estaban en el informe)

- Los selectores de archivo no se reiniciaban tras un error: volver a elegir el mismo archivo no disparaba nada.
- La descarga ZIP se liberaba a los 9 s (riesgo con archivos grandes); el nombre del archivo no se saneaba.
- Los ZIP escritos tenían fecha DOS 0 (inválida). Ahora 1980-01-01.
- `selftest` cuenta con un `INFO` del service worker para confirmar que la versión activa es la de la app y que la caché está completa.

## Decisiones que cambian comportamiento (para tu revisión)

1. **No se puede guardar un archivo llamado exactamente `__proto__`** (ni una carpeta con ese nombre). `constructor` y similares sí.
2. **No se pueden guardar dos archivos que difieran solo en mayúsculas.** Si una versión antigua ya los contiene, se puede leer y restaurar, pero no exportar a ZIP (el error lo explica).
3. **Reemplazar un archivo existente pide confirmación.** La versión anterior sigue en el historial.

Ninguna función existente se eliminó. Los datos de v0.2.0 se conservan (comprobado).

## Riesgos que permanecen

- No validado en Android real (ver `PRUEBAS.md`).
- C2 (conexión bloqueada) corregido por revisión, sin prueba.
- Formato v0.1.1 solo probado con ZIP fabricado.
- Dos pestañas simultáneas: no probado.
