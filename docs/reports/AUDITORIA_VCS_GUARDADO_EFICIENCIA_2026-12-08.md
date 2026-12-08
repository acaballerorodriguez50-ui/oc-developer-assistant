# Auditoría del guardado VCS y eficiencia — Raptor Engine

**Fecha:** 8 de diciembre de 2026  
**Rama de trabajo:** `work/evolution-profile-methodology`  
**Referencia de código inspeccionada:** `3c79b9651b5daa61a670b44fcd8d7d6081798a0f`  
**Alcance:** inspección estática de `vcs.js` y `db.js`, revisión de la prueba CAS disponible y análisis de la medición física de navegador aportada por el usuario.  
**Tipo de trabajo:** auditoría; no se modificó código de producción ni se ejecutó una nueva prueba física durante esta inspección.

## 1. Dictamen ejecutivo

**El guardado VCS conserva garantías valiosas de integridad, pero realiza lecturas repetidas de blobs y vuelve a cargar el historial completo del proyecto en cada commit.** Estas operaciones son candidatas concretas a investigación de rendimiento.

La prueba física en Firefox Android midió una mediana de **76 ms** para commits que reutilizan blobs y **125 ms** para commits con contenidos nuevos. El guardado nuevo fue aproximadamente un **64 % más lento** en esta fixture. La lectura verificada obtuvo 82 ms y el lote de 24 hashes SHA-256, 7,667 ms.

La medición no instrumenta las fases internas. Por tanto, **no demuestra cuánto tiempo corresponde a cada lectura, escritura, hash o transacción**, ni permite atribuir por sí sola los 49 ms de diferencia a una instrucción específica.

**Decisión:** no cambiar todavía `vcs.js`. Primero probar una optimización acotada que mantenga las comprobaciones de integridad y comparar el resultado en navegador real y en las pruebas de regresión.

## 2. Evidencia física aportada

### Entorno

- Navegador: Firefox Android 161.0.
- Sistema reportado por el agente de usuario: Android 15.
- `hardwareConcurrency`: 8.
- Almacenamiento: IndexedDB real del navegador.
- Fixture: 24 archivos de 4 KiB cada uno (96 KiB de contenido).
- Cinco muestras, tres operaciones por muestra y calentamiento previo.
- Base temporal aislada; la página informó que fue eliminada al finalizar.

### Resultados

| Operación | Mediana | Mínimo | Máximo |
|---|---:|---:|---:|
| Commit con blobs existentes | 76 ms | 65,333 ms | 122 ms |
| Commit con blobs nuevos | 125 ms | 91,333 ms | 232 ms |
| Lectura verificada | 82 ms | 65 ms | 88,667 ms |
| 24 hashes SHA-256 secuenciales | 7,667 ms | 4,333 ms | 10,333 ms |

### Interpretación

- El commit con contenidos nuevos fue 49 ms más lento en mediana que el commit que reutiliza blobs; la relación es aproximadamente 1,64×.
- La muestra máxima de commit nuevo (232 ms) indica variabilidad que merece repetición.
- El lote de hashes fue mucho más corto que los commits completos. Esto sugiere que el cálculo SHA-256 aislado no explica por sí solo la duración total.
- La lectura verificada y el commit con blobs existentes quedaron relativamente próximos en esta prueba.
- No deben restarse las medianas de tareas distintas para asignar un coste exacto a IndexedDB: los recorridos y las operaciones no son idénticos.
- No se midieron memoria máxima, consumo energético, proyectos grandes, presión de almacenamiento ni concurrencia física entre pestañas.

## 3. Recorrido real de `commit()`

El código inspeccionado realiza las siguientes fases:

1. Obtiene las rutas del objeto de archivos y valida que no esté vacío, que no exceda el límite de archivos y que el tipo de versión sea válido.
2. Valida rutas, colisiones, tipos de contenido y límites de tamaño.
3. Calcula SHA-256 de cada archivo de forma secuencial, construye el árbol de hashes y calcula el hash del árbol.
4. Abre una transacción `readwrite` que incluye `blobs`, `projects` y `snaps`.
5. Para cada hash único, consulta si el blob existe; si no existe, escribe una copia con `put()`.
6. Vuelve a consultar cada blob y compara byte a byte el contenido leído con el contenido de entrada.
7. Lee el proyecto y carga todas sus instantáneas mediante `snaps.byP(pid)`.
8. Calcula el número máximo de versión existente, contrasta el contador `project.seq`, verifica la cabeza esperada (CAS), añade la instantánea y actualiza el proyecto.
9. Espera a que termine la transacción. Después registra el resultado en el log.

La transacción atómica protege el conjunto de escrituras: si falla una operación o la comprobación CAS, no debe quedar una versión parcial ni blobs nuevos confirmados por separado.

## 4. Costes y oportunidades identificados

### 4.1 Lectura repetida de blobs

El código primero hace `get(hash)` para saber si existe el blob y después hace otro `get(hash)` en la fase de verificación.

- Si el blob ya existe, se lee dos veces aunque ambas lecturas corresponden al mismo contenido.
- Si el blob es nuevo, se hace una lectura para comprobar ausencia, un `put()` y otra lectura posterior para verificar lo escrito.

Esto conserva una verificación byte a byte, pero el recorrido de blobs existentes contiene una lectura redundante.

**Candidato de bajo riesgo para un experimento posterior:** conservar el resultado del primer `get()`. Si el blob existe, comparar esos bytes inmediatamente con la entrada y no volver a leerlo. Si no existe, escribirlo y mantener una lectura posterior para verificar el nuevo contenido. Esta variante conservaría la comprobación de contenido tanto para blobs existentes como para los recién escritos, reduciendo una lectura por blob reutilizado.

No se ha implementado ni medido esta variante.

### 4.2 Verificación posterior a `put()`

La lectura posterior a una escritura nueva añade trabajo, pero forma parte de la garantía explícita de verificación byte a byte.

Eliminarla podría reducir operaciones, pero también debilitaría la comprobación actual. No se recomienda hacerlo sin un diseño alternativo y pruebas de fallo que demuestren que la transacción completada y las respuestas de IndexedDB ofrecen la garantía requerida para este producto.

**Decisión:** conservarla en el primer experimento.

### 4.3 Carga completa del historial en cada commit

Dentro de la transacción, `snaps.byP(pid)` ejecuta `getAll(pid)` sobre el índice del proyecto. Después recorre el resultado para calcular `maxN` y comprobar que el contador `project.seq` no esté por detrás del historial.

Esto implica que el trabajo de esa comprobación crece con el número de versiones. El contador `seq` ya se mantiene en el registro del proyecto, pero el código vuelve a cargar el historial para detectar inconsistencias.

No se debe sustituir esa comprobación por una lectura más barata sin conservar la detección de contadores dañados, huecos o historiales incoherentes. Una solución con índice compuesto o una validación acotada requeriría estudiar migraciones, compatibilidad con datos existentes y recuperación.

**Decisión:** documentar como riesgo de escalabilidad; no alterar el esquema IndexedDB en esta misión.

### 4.4 Hashes secuenciales

El commit calcula SHA-256 de cada archivo secuencialmente antes de abrir la transacción. El benchmark físico aislado obtuvo 7,667 ms para 24 archivos.

No hay evidencia de que paralelizar los hashes mejore el tiempo total de manera significativa en el teléfono. Una ejecución concurrente podría aumentar presión de CPU y memoria.

**Decisión:** no introducir paralelismo ni caché de hashes.

### 4.5 Lectura verificada

`read()` valida metadatos y árbol, calcula el hash del árbol, lee los blobs y vuelve a calcular SHA-256 de cada archivo. Este recorrido ofrece una verificación útil de integridad.

La mediana física fue 82 ms, pero el benchmark no separa consultas IndexedDB, verificación de árbol y hashes. No hay base suficiente para quitar o debilitar comprobaciones.

## 5. Garantías que no deben perderse

Cualquier cambio futuro debe mantener:

- validación de rutas, colisiones, tipos y límites;
- contenido direccionado por hash;
- verificación byte a byte de blobs existentes y nuevos;
- atomicidad de blobs, instantánea y contador;
- comprobación CAS de la cabeza esperada dentro de la transacción;
- rechazo de contador incoherente o historial que supere el contador;
- conservación de la instantánea ganadora en escrituras concurrentes;
- rechazo de una segunda escritura con cabeza obsoleta;
- registro de errores sin ocultar el resultado de la operación principal.

La prueba `tests/vcs-cas.test.js` inspeccionada confirma escenarios de cabeza obsoleta, dos commits concurrentes con la misma cabeza y rechazo de importación ZIP basada en una cabeza antigua. Esa prueba usa `fake-indexeddb`; no sustituye la concurrencia física en Firefox Android.

## 6. Límites de esta auditoría

- Inspección estática de `vcs.js` y `db.js` en el commit indicado.
- Revisión de `tests/vcs-cas.test.js` y del benchmark sintético de CI.
- Análisis de los resultados físicos que el usuario ejecutó y compartió.
- No se ejecutó el proyecto localmente ni se modificó el código de producción.
- No se instrumentaron tiempos internos de cada fase.
- No se midió la curva de rendimiento al crecer el historial.
- No se probó la propuesta de reducir lecturas repetidas.
- No se repitió la prueba física después de un cambio.

## 7. Próxima misión recomendada

**Misión VCS-EFF-1 — experimento controlado de reutilización de lecturas.**

1. Preparar una variante experimental del recorrido de commit que conserve y compare el primer blob leído.
2. Mantener la lectura posterior a `put()` para todos los blobs nuevos.
3. Añadir pruebas para blob existente correcto, blob existente alterado, blob nuevo, fallo de escritura, rollback y concurrencia CAS.
4. Medir por separado commits con blobs existentes y nuevos en el mismo navegador, con la misma fixture y el mismo procedimiento.
5. Repetir las muestras y comparar medianas y rangos, sin fijar un umbral artificial.
6. Revertir la variante si no hay mejora reproducible o si introduce regresiones.

La prueba debe permanecer en rama experimental. No modificar `main`, no fusionar, no desplegar y no instalar en la PWA estable.

## 8. Estado final

- **Auditoría del recorrido de guardado:** realizada.
- **Oportunidades concretas identificadas:** lecturas repetidas y carga completa del historial.
- **Causa exacta de los 49 ms adicionales en commits nuevos:** no determinada; requiere instrumentación.
- **Optimización de producción:** ninguna.
- **Integridad y CAS:** se mantienen sin cambios.
- **Próximo paso:** experimento aislado VCS-EFF-1, sujeto a revisión y comparación física.
