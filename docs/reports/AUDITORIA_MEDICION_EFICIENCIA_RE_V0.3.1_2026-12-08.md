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

## 7. Próxima misión acotada

La siguiente tarea es preparar el benchmark reproducible de las seis operaciones anteriores, comenzando por las que tengan fixtures y contratos más simples. Se ejecutará en CI y se conservarán las mediciones por tarea. Después se decidirá si hace falta una medición física de navegador para alguna operación.

**No se ha aplicado ninguna optimización.** La misión actual es establecer una referencia que permita justificar una mejora futura, no hacer RE más complejo por anticipado.
