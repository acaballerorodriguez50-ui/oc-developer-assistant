# Auditoría inicial de medición — Eficiencia de Raptor Engine v0.3.1

**Fecha:** 8 de diciembre de 2026  
**Rama:** `work/evolution-profile-methodology`.  
**Base documental:** commit `3967cdf383a128914b22c91e8296e99ee0182d84`.  
**Alcance:** inspección de mecanismos existentes, evidencia de CI disponible y diseño de tareas de referencia. No se han aplicado optimizaciones.

## 1. Dictamen

**No existe todavía una medición general del rendimiento de RE ni instrumentación por operación.** La auditoría encontró marcas temporales para registrar fechas de creación, historial y operaciones, pero no un sistema que mida cuánto tarda cada tarea.

Por tanto, no hay evidencia suficiente para decidir que el analizador, VCS, ZIP, Learning Engine o interfaz sea actualmente el principal cuello de botella. No se debe añadir caché, paralelismo ni planificación automática antes de medir tareas comparables.

## 2. Componentes inspeccionados

| Componente | Trabajo relevante | Evidencia actual sobre duración |
|---|---|---|
| `app.js` | Importación local, lectura de snapshot, análisis, vista de archivos y guardado | Usa `File.arrayBuffer()` y operaciones secuenciales; no mide duración por operación |
| `analyzer.js` | Recorre archivos, clasifica y analiza texto hasta 1 MiB por archivo | No registra tiempo de análisis |
| `vcs.js` | Hashes, commit, lectura y verificación de blobs, restauración | Usa `Date.now()` para marcas de tiempo; no cronometra commit/read |
| `zip.js` | Creación, lectura, CRC y copias de contenido | No registra duración; `unzip()` recibe el ZIP completo |
| `db.js` | Transacciones IndexedDB | No mide duración de transacciones |
| Learning Engine | Recuperación y ranking de lecciones | No registra tiempo por consulta |
| `package.json` | Scripts `check` y `test` | No tiene comando de benchmark |
| GitHub Actions | Sintaxis y suite automatizada | El runner de Node registra duración agregada de la suite y de subpruebas |

Los usos de `Date.now()` encontrados corresponden principalmente a marcas de creación, historial, logs, copias y recuperación; no son mediciones de rendimiento.

## 3. Evidencia de CI que sí existe

Dos ejecuciones recientes de la misma suite, con 101 pruebas, muestran:

| Ejecución | Commit | Resultado | Duración reportada por Node |
|---|---|---:|---:|
| #467 | `3967cdf` | 101/101 | 489,34 ms |
| #469 | `fcba327` | 101/101 | 548,63 ms |

Ambas usaron el workflow de GitHub Actions con Node 22. La duración indicada es la del proceso de pruebas automatizadas, no la duración completa del workflow ni el tiempo que tarda RE en realizar una tarea real.

**No se calcula una mejora o regresión del 12 % entre estas ejecuciones.** Solo hay una observación por ejecución, cambió el commit y el entorno de CI puede variar. Son referencias de contexto, no un baseline de rendimiento del producto.

Ejecución #467: `48137165848`.  
Ejecución #469: `48139138715`.

## 4. Tareas de referencia propuestas

Se propone comenzar con seis tareas reproducibles. Cada tarea utilizará datos sintéticos fijos, identificados por una fixture versionada, y comprobará el mismo resultado antes y después de cualquier optimización.

| ID | Tarea | Operación existente | Resultado que debe conservarse |
|---|---|---|---|
| EFF-01 | Analizar un conjunto fijo de archivos | `analyzeSnapshot()` | Mismos archivos, clasificación, señales y limitaciones |
| EFF-02 | Guardar y volver a leer una instantánea | `commit()` + `read()` | Mismo árbol, contenidos y hashes |
| EFF-03 | Crear y volver a validar un ZIP | `zip()` + `unzip()` / validación existente | Mismos archivos, bytes y CRC válidos |
| EFF-04 | Preparar un cambio controlado | `preparePatch()` | Mismo diff, rutas y comprobaciones |
| EFF-05 | Recuperar lecciones de un conjunto fijo | `findRelevantLessons()` | Mismo conjunto y orden esperado de resultados |
| EFF-06 | Combinar una selección de archivos | `mergeFiles()` | Mismos añadidos, reemplazados, sin cambios y errores |

ARP queda separado: sus tiempos de red dependen del proveedor y de la conectividad; no se mezclarán con las mediciones locales de CI.

Antes de fijar cantidades y tamaños de las fixtures se revisarán los límites de cada operación y el coste en memoria. No se utilizarán proyectos personales reales ni datos privados.

## 5. Protocolo de medición propuesto

1. Fijar código, Node, sistema de CI y fixtures.
2. Ejecutar una fase de calentamiento cuando aplique.
3. Repetir cada tarea varias veces con la misma entrada.
4. Registrar duración individual y mediana; conservar también variación y fallos.
5. Registrar resultado, cobertura, archivos/bytes procesados y condiciones.
6. Separar tiempo de procesamiento, espera externa y trabajo humano cuando se puedan medir; declarar los demás como no disponibles.
7. Repetir el conjunto completo para detectar variabilidad.
8. No establecer umbrales de velocidad que puedan ocultar fallos funcionales.

El benchmark será informativo y no debe fallar solo porque una ejecución sea más lenta en un runner compartido. Las pruebas funcionales seguirán siendo las que decidan corrección.

## 6. Qué no se hará todavía

- No se añadirá caché antes de demostrar trabajo repetido y auditar claves de invalidación.
- No se introducirá paralelismo ni Web Workers antes de identificar tareas independientes y medir coste de memoria.
- No se construirá un planificador ni un motor adaptativo.
- No se añadirá una base de datos o módulo de telemetría.
- No se asignará un índice global de eficiencia.
- No se utilizará el tiempo de CI como sustituto del rendimiento en Galaxy A05.

## 7. Estado de la misión de medición

El benchmark inicial de las seis operaciones ya está implementado en `tests/efficiency-benchmark.test.js` y ejecutado en GitHub Actions #478. La primera repetición mostró variación considerable cuando cada muestra medía una sola operación. Por eso se cambió el arnés para cronometrar diez operaciones por muestra y calcular el tiempo medio por operación. Esta modificación pasó CI #485 con 107/107 pruebas.

La siguiente tarea es repetir varias veces el mismo commit con el arnés mejorado y registrar variabilidad. Después se decidirá si hace falta una medición física de navegador para alguna operación.

**No se ha aplicado ninguna optimización.** La misión sigue siendo establecer una referencia reproducible antes de cambiar el comportamiento de RE.


## 8. Primera ejecución del benchmark de referencia

Se añadió `tests/efficiency-benchmark.test.js` con seis pruebas informativas, sin umbrales de rendimiento que puedan hacer fallar una tarea correcta solo por variación del runner. Cada tarea realiza un calentamiento y varias mediciones con `performance.now()`; registra mediana, mínimo, máximo, muestras, fixture y entorno.

GitHub Actions #478:
- Run: `48140243178`.
- Commit medido: `6aa406b2994501622b351f5b13e25536e32d13c3`.
- Entorno: Node `v22.23.5`, Linux x64.
- Suite completa: 107/107 pruebas, 0 fallidas, 0 omitidas.
- Duración total de la suite: 518,11 ms.

Resultados de la primera muestra:

| ID | Fixture | Mediana | Rango observado |
|---|---|---:|---:|
| EFF-01 | 32 archivos JS × 2 KiB; análisis | 1,176 ms | 0,985–3,492 ms |
| EFF-02 | 24 archivos JS × 4 KiB; commit + lectura verificada | 10,745 ms | 6,337–24,821 ms |
| EFF-03 | 24 archivos JS × 4 KiB; ZIP + ida y vuelta | 2,715 ms | 1,859–4,295 ms |
| EFF-04 | 24 archivos JS × 2 KiB; preparar un cambio | 0,136 ms | 0,110–0,280 ms |
| EFF-05 | 50 lecciones; 10 relevantes y 40 distractoras | 0,766 ms | 0,731–3,977 ms |
| EFF-06 | 20 archivos base; 5 sin cambios, 10 reemplazos y 5 añadidos | 0,947 ms | 0,874–2,290 ms |

EFF-01 a EFF-04 y EFF-06 usaron cinco muestras después del calentamiento; EFF-05 usó siete. EFF-03 generó un ZIP de 100.726 bytes a partir de 98.304 bytes de contenido, coherente con el formato sin compresión y sus cabeceras.

### Interpretación limitada

- EFF-02 mostró la mediana más alta y la mayor dispersión de esta ejecución. Es una señal para repetir y estudiar, no una prueba de que VCS sea el cuello de botella en el teléfono.
- Los valores son tiempos de operaciones internas en Node/Linux x64 con fixtures sintéticas. No representan el rendimiento de Firefox/Chrome Android.
- Una sola ejecución no establece una mejora ni una regresión.
- El tiempo agregado de 518,11 ms corresponde a toda la suite; no debe confundirse con la duración de una misión.
- No se modificó lógica de producción para acelerar estas operaciones.

Se repitió la ejecución #478 y se observó variabilidad. Como respuesta, se amplió el tiempo cronometrado por muestra a diez operaciones. El arnés mejorado pasó CI #485; su primera ejecución y repetición adicional se documentarán por separado. Antes de escoger una optimización se requieren varias ejecuciones comparables y, si el cambio afecta al navegador, una comprobación física separada.


## 9. Repetición del mismo commit: variabilidad detectada

Se repitió el mismo job de CI #478 sin cambiar el código ni las fixtures. La segunda ejecución también pasó 107/107 pruebas, pero los tiempos cambiaron:

| ID | Mediana primera ejecución | Mediana repetición |
|---|---:|---:|
| EFF-01 | 1,176 ms | 1,789 ms |
| EFF-02 | 10,745 ms | 19,062 ms |
| EFF-03 | 2,715 ms | 3,828 ms |
| EFF-04 | 0,136 ms | 1,082 ms |
| EFF-05 | 0,766 ms | 1,029 ms |
| EFF-06 | 0,947 ms | 1,649 ms |

Duración total de suite: 518,11 ms en la primera ejecución y 680,57 ms en la repetición. Ambas usaron Node v22.23.5 en Linux x64 y 107 pruebas superadas.

La diferencia demuestra que las muestras actuales son demasiado cortas para tratar sus medianas como baseline estable, especialmente en operaciones submilisegundo. No se interpreta como regresión: el commit, las fixtures y la lógica eran los mismos; el entorno compartido introduce variación.

### Ajuste decidido para el benchmark

Antes de utilizar los números para escoger una optimización, el arnés se ampliará para ejecutar varias operaciones dentro de cada muestra cronometrada y reportar el tiempo medio por operación, manteniendo los mismos datos y aserciones. Se conservarán los valores anteriores como primera observación histórica, pero no se usarán para afirmar velocidad relativa ni para elegir un cuello de botella.


## 10. Tres ejecuciones con el arnés mejorado

Se ejecutó el mismo commit `d8e6e5e` tres veces (ejecución inicial y dos repeticiones del job #485). Cada prueba mide diez operaciones por muestra, después de un calentamiento. Las tres ejecuciones usaron Node v22.23.5, Linux x64, las mismas fixtures y el mismo código.

| ID | Mediana ejecución 1 | Repetición 1 | Repetición 2 | Rango entre medianas |
|---|---:|---:|---:|---:|
| EFF-01 | 1,798 ms | 1,753 ms | 1,318 ms | 1,318–1,798 ms |
| EFF-02 | 10,951 ms | 14,224 ms | 8,895 ms | 8,895–14,224 ms |
| EFF-03 | 2,288 ms | 1,913 ms | 1,502 ms | 1,502–2,288 ms |
| EFF-04 | 0,176 ms | 0,160 ms | 0,103 ms | 0,103–0,176 ms |
| EFF-05 | 0,787 ms | 0,812 ms | 0,629 ms | 0,629–0,812 ms |
| EFF-06 | 1,517 ms | 1,356 ms | 1,188 ms | 1,188–1,517 ms |

Las tres ejecuciones pasaron **107/107 pruebas**, con 0 fallos y 0 omitidas. Duración de suite reportada por Node: 1.204,51 ms; 1.257,47 ms; y 970,68 ms, respectivamente.

### Lectura de los resultados

- La ampliación a diez operaciones por muestra redujo el ruido de medición en tareas cortas, aunque los valores todavía cambian entre ejecuciones.
- EFF-02 (VCS commit + read) mantiene el tiempo más alto de las seis tareas y también la mayor variación absoluta. Merece una investigación más profunda, pero todavía no se puede llamar cuello de botella general ni justificar una optimización.
- EFF-01, EFF-03, EFF-04, EFF-05 y EFF-06 muestran rangos más estrechos, aunque siguen sujetos a variación del runner.
- No se debe comparar estas cifras con la primera versión del benchmark de una sola operación por muestra como si fueran una mejora: cambió el método de medición.
- No hay baseline de Android, ni memoria máxima, consumo energético, latencia de interfaz o tareas completas de usuario.

**Conclusión provisional:** el benchmark ya permite comparar operaciones sintéticas con mejor resolución. Antes de optimizar VCS, el siguiente paso correcto es inspeccionar el camino medido, separar commit y read en dos pruebas distintas y comprobar que la fixture representa el coste que interesa. Si se añade esa separación, deberá mantenerse la prueba combinada como referencia de extremo a extremo.


## 11. Separación de VCS: commit y lectura

Se añadieron dos pruebas para distinguir el coste de escritura y el de lectura, manteniendo EFF-02 como medida combinada de extremo a extremo:

- **EFF-02A:** solo `commit()`, sobre 24 archivos de 4 KiB. Se mide una secuencia de versiones del mismo proyecto, con hashes de contenido ya existentes después de la primera escritura.
- **EFF-02B:** solo `read()`, sobre una instantánea fija de 24 archivos de 4 KiB. Se comprueba el conjunto de rutas y los hashes de los contenidos leídos.

GitHub Actions #490:
- Run: `48141212011`.
- Commit: `36e032df3983f93029f22fa967d79d94432033b4`.
- Entorno: Node `v22.23.5`, Linux x64.
- Suite: **109/109 pruebas**, 0 fallidas, 0 omitidas.

Primera medición separada:

| ID | Operación | Mediana | Rango entre muestras |
|---|---|---:|---:|
| EFF-02A | commit aislado | 3,525 ms | 3,153–3,900 ms |
| EFF-02B | read aislado | 4,745 ms | 4,208–5,806 ms |
| EFF-02 | commit + read + comprobaciones adicionales | 14,193 ms | 7,935–24,235 ms |

Esta primera ejecución sugiere que la lectura verificada puede costar más que la escritura cuando los blobs ya existen, pero aún es una observación de CI y no un resultado estable. La medida combinada contiene comprobaciones adicionales y tuvo dispersión alta; no se debe esperar que sea exactamente la suma de las dos mediciones aisladas.

La ejecución #490 se repetirá sin cambios para comprobar variabilidad. No se cambiará `vcs.js` hasta tener varias observaciones y revisar el impacto real de cada fase.


### Repetición de EFF-02A/B

Se repitió el job #490 sin cambios. La segunda ejecución también pasó **109/109 pruebas**.

| ID | Primera mediana | Repetición | Rango observado |
|---|---:|---:|---:|
| EFF-02A commit aislado | 3,525 ms | 2,253 ms | 2,253–3,525 ms |
| EFF-02B read aislado | 4,745 ms | 3,554 ms | 3,554–4,745 ms |
| EFF-02 combinado | 14,193 ms | 10,282 ms | 10,282–14,193 ms |

En una tercera ejecución del mismo commit:
- EFF-02A: 2,005 ms.
- EFF-02B: 2,897 ms.
- EFF-02 combinado: 10,412 ms.
- Suite: 109/109, 0 fallos y 0 omitidas.

Las tres muestras aisladas sugieren que `read()` puede costar más que `commit()` cuando los blobs ya existen. Sin embargo, las medianas cambian entre ejecuciones y el commit aislado reutiliza los mismos contenidos después de la primera iteración. Por ello, no representa el coste de escribir blobs nuevos. La siguiente mejora del benchmark debe distinguir explícitamente:
1. commit que reutiliza blobs existentes;
2. commit que introduce contenidos nuevos;
3. lectura verificada de una instantánea fija.

No se modificará `vcs.js` hasta comparar esos escenarios y auditar la memoria y las transacciones que utilizan.


## 12. Diferenciar commit con blobs existentes y blobs nuevos

Se añadió **EFF-02C** para medir `commit()` cuando cada operación introduce contenidos distintos, en vez de reutilizar siempre los mismos hashes. Cada operación modifica cuatro bytes identificadores de los 24 archivos, manteniendo el tamaño de cada archivo.

GitHub Actions #494:
- Run: `48141592583`.
- Commit: `2cb08b9884bef43813a0762e1f51a7e4bb67ba50`.
- Entorno: Node `v22.23.5`, Linux x64.
- Suite: **110/110 pruebas**, 0 fallidas, 0 omitidas.

Primera muestra:

| ID | Escenario | Mediana |
|---|---|---:|
| EFF-02A | Commit; blobs ya existentes tras la primera operación | 3,132 ms |
| EFF-02C | Commit; contenidos nuevos en cada operación | 3,417 ms |
| EFF-02B | Lectura verificada de snapshot fija | 4,057 ms |
| EFF-02 | Commit + lectura + comprobaciones adicionales | 11,565 ms |

En esta ejecución, introducir blobs nuevos fue aproximadamente 9 % más lento que reutilizar los ya existentes; es una sola muestra y no permite una conclusión general. La lectura verificada aislada fue más costosa que el commit aislado en esta ejecución. El tiempo combinado incluye comprobaciones adicionales y no debe compararse como suma exacta.

Se repetirá el job para comprobar si el orden relativo se mantiene. No se ha modificado código de producción ni se ha añadido caché, paralelismo o planificación.


### Repetición de EFF-02A/B/C

Se repitió el job #494 sin cambios. La repetición también pasó **110/110 pruebas**.

| ID | Primera mediana | Repetición | Rango observado |
|---|---:|---:|---:|
| EFF-02A commit con blobs existentes | 3,132 ms | 3,288 ms | 3,132–3,288 ms |
| EFF-02C commit con blobs nuevos | 3,417 ms | 3,520 ms | 3,417–3,520 ms |
| EFF-02B lectura verificada | 4,057 ms | 4,687 ms | 4,057–4,687 ms |
| EFF-02 combinado | 11,565 ms | 10,006 ms | 10,006–11,565 ms |

Las dos ejecuciones mantienen el mismo orden relativo: la lectura verificada es más costosa que los commits aislados; el commit con blobs nuevos es algo más costoso que reutilizar blobs existentes. Las diferencias observadas son pequeñas en relación con la duración total de cada operación y no prueban que el mismo orden se mantenga en navegador Android o con proyectos mayores.

**Dictamen provisional de VCS:** no hay justificación todavía para optimizar. La medición ya separa las fases principales y permite formular preguntas concretas para una auditoría de implementación. El siguiente paso es revisar el coste de hashing, transacciones IndexedDB y verificaciones de bytes, sin alterar el comportamiento ni eliminar garantías de integridad.


## 13. Aislar el coste de SHA-256 y límite del entorno de pruebas

Se añadió **EFF-02D**: cálculo secuencial de SHA-256 para 24 archivos de 4 KiB, sin transacciones de base de datos.

GitHub Actions #499:
- Run: `48141880575`.
- Commit: `456851ac82d126c40bedf1b3a9bddad4450cd7fc`.
- Entorno: Node `v22.23.5`, Linux x64.
- Suite: **111/111 pruebas**, 0 fallidas, 0 omitidas.
- EFF-02D: mediana 1,040 ms por lote de 24 hashes.

Muestra VCS de la misma ejecución:
- EFF-02A, commit con blobs existentes: 3,068 ms.
- EFF-02C, commit con blobs nuevos: 3,796 ms.
- EFF-02B, lectura verificada: 3,971 ms.

El hash secuencial es una parte medible del coste, pero no se puede restar directamente del tiempo total para atribuir el resto a IndexedDB: las rutas contienen operaciones y verificaciones diferentes.

**Limitación importante:** estas pruebas importan `fake-indexeddb/auto`; la base de datos es simulada en Node. Por tanto, no miden latencia real de IndexedDB de Chrome/Firefox ni rendimiento del Galaxy A05. Las cifras permiten comparar el comportamiento de las funciones y el coste criptográfico en un entorno controlado, no decidir optimizaciones del almacenamiento móvil.

Antes de cambiar VCS, se necesita un benchmark de navegador real para separar el tiempo de hash, transacciones y verificación de bytes. Ese benchmark deberá ser acotado, no persistir datos del usuario y limpiar su base temporal al terminar.


### Repetición del benchmark de VCS y SHA-256

La ejecución #505, con el mismo código de benchmark, volvió a pasar **111/111 pruebas**. Sus mediciones aisladas fueron:

| ID | Ejecución #499 | Ejecución #505 |
|---|---:|---:|
| EFF-02A commit con blobs existentes | 3,068 ms | 2,712 ms |
| EFF-02C commit con blobs nuevos | 3,796 ms | 2,939 ms |
| EFF-02B lectura verificada | 3,971 ms | 3,107 ms |
| EFF-02D 24 hashes SHA-256 | 1,040 ms | 0,667 ms |

El orden relativo se mantiene (lectura y escritura con blobs nuevos cuestan más que reutilizar blobs existentes en estas muestras), pero las duraciones cambian entre ejecuciones. La variación refuerza que CI sirve para localizar qué fases investigar, no para predecir tiempos absolutos del teléfono.

## 14. Prueba de navegador real preparada

Se creó una página temporal aislada:
- `efficiency-poc.html`
- `efficiency-poc.js`

La página ejecuta en el navegador real:
1. commit con blobs ya existentes;
2. commit con contenidos nuevos;
3. lectura verificada;
4. SHA-256 secuencial.

Usa 24 archivos sintéticos de 4 KiB, cinco muestras de tres operaciones cada una y una base IndexedDB temporal con prefijo permitido `oc-selftest-`. Intenta eliminar cualquier base anterior de esa misma prueba al inicio y elimina la base temporal al terminar. No consulta ni modifica proyectos existentes. Si el usuario cierra la página inesperadamente, la próxima ejecución intenta limpiar la base temporal anterior.

La página no está integrada en la aplicación ni en el Service Worker. El código pasa la comprobación de sintaxis del workflow #505 y la suite completa pasa 111/111. **La prueba física en Android está pendiente.**

Enlace de prueba para abrir en Firefox Android:
`https://rawcdn.githack.com/acaballerorodriguez50-ui/oc-developer-assistant/8bb25c750bd2b67d74a7ccb1d98393cc21826bfc/efficiency-poc.html`

La URL exacta corresponde al commit que incluye la página, el módulo y la comprobación de sintaxis. El acceso a GitHack desde el teléfono aún debe confirmarse; si no abre, no se considerará prueba ejecutada.

**No se ha modificado lógica de producción, no se ha cambiado `main`, y no se ha integrado ni desplegado ninguna función experimental.**
