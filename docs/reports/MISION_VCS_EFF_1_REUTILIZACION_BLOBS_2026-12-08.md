# Misión VCS-EFF-1 — Reutilización de lectura de blobs

**Fecha:** 8 de diciembre de 2026  
**Rama experimental:** `work/vcs-eff-1-reuse-blob-read`  
**Base de referencia:** `7641aa11668f0699604f037ff79a3b3336c0662a`  
**Commit experimental:** `1c054b12f9f23f534228cb04fc174ea421e23bab`  
**Cierre y reversión:** `2b6bb0e656faa7d2222b1548240ddb3de3ac4203`  
**Retirada de pruebas específicas:** `65f054954fe1f5b59230bf6e08fec77eaf847cc3`  
**Estado final:** CERRADA — sin ventaja de rendimiento demostrada; implementación de referencia restaurada en la rama experimental.

## 1. Objetivo

Reducir una lectura redundante de IndexedDB por cada blob existente durante `commit()`, conservando la verificación byte a byte y las protecciones de atomicidad y CAS.

La hipótesis era que reutilizar la primera lectura del blob existente evitaría una consulta posterior. La utilidad debía demostrarse con mediciones físicas comparables, no asumirse por la reducción de consultas.

## 2. Implementación experimental evaluada

La variante leyó cada blob una vez. Si existía, comparaba longitud y bytes de esa lectura con el contenido de entrada. Si no existía, escribía el blob y mantenía una lectura posterior para verificar el contenido almacenado.

El cambio no alteraba SHA-256, esquema IndexedDB, historial, transacción de blobs/proyecto/instantánea, CAS ni recuperación.

## 3. Verificación de integridad y transacción

Se inspeccionaron la implementación de referencia, la variante, `db.js` y las pruebas específicas.

Hallazgos de inspección:
- La secuencia de blobs, instantánea y contador permanecía dentro de una única transacción IndexedDB de lectura/escritura.
- Los hashes SHA-256 y el hash del árbol se calculaban antes de abrir esa transacción.
- La comparación de blobs existentes verificaba longitud y bytes; no confiaba únicamente en la clave hash.
- Los blobs nuevos conservaban la lectura posterior a `put()` y su verificación byte a byte.
- El control CAS seguía dentro de la misma transacción que escribe la instantánea y actualiza el contador.
- `db.tx()` aborta la transacción si la función falla antes de completarse.
- La prueba de fallo inyectado comprobaba que un fallo al escribir un blob nuevo no dejaba ese blob ni una instantánea parcial.

**Alcance:** estos puntos describen la inspección del código y las pruebas disponibles; no equivalen a demostrar todos los posibles escenarios de fallo de IndexedDB ni sustituyen pruebas físicas exhaustivas de concurrencia y almacenamiento.

## 4. Pruebas automatizadas

La variante incorporó tres pruebas específicas:
1. reutilización de blob existente y conservación del contenido;
2. rechazo de contenido almacenado que no coincide con el esperado;
3. rollback ante fallo simulado al escribir un blob nuevo.

GitHub Actions:
- CI #512: 114/114 pruebas superadas.
- CI #514: 114/114 pruebas superadas.

Las pruebas usaban `fake-indexeddb`. Acreditan las aserciones automatizadas ejecutadas, no una mejora de rendimiento en Android.

## 5. Prueba física en Firefox Android

El usuario ejecutó la prueba en Firefox Android 161, Android 15, con IndexedDB real. Fixture: 24 archivos de 4 KiB; cinco rondas registradas; tres operaciones por muestra. La función de medición ejecutó además una operación de calentamiento antes de registrar las muestras.

Cada muestra de tiempo se calculó como el tiempo total de tres operaciones secuenciales dividido entre tres. El resultado comunicado fue la mediana de cinco muestras por operación. Por ello, valores decimales como 143,333 ms son compatibles con el procedimiento y no implican que se haya calculado una media de tres muestras.

### Línea base y variante

| Operación | Base: mediana | Base: min–max | Variante: mediana | Variante: min–max |
|---|---:|---:|---:|---:|
| Commit con blobs existentes | 76 ms | 65,333–122 ms | 84 ms | 44–121 ms |
| Commit con blobs nuevos | 125 ms | 91,333–232 ms | 143,333 ms | 108,333–194 ms |
| Lectura verificada | 82 ms | 65–88,667 ms | 55,333 ms | 29,333–81 ms |
| 24 hashes SHA-256 | 7,667 ms | 4,333–10,333 ms | 3,667 ms | 3–5 ms |

Muestras comunicadas para la variante:
- blobs existentes: 44; 84; 95,333; 70; 121 ms.
- blobs nuevos: 167,667; 108,333; 194; 143,333; 117 ms.
- lectura verificada: 35; 29,333; 61; 55,333; 81 ms.
- 24 hashes: 3,667; 4,333; 3; 5; 3,667 ms.

Cambios de medianas respecto a la base:
- blobs existentes: +10,5 % de tiempo (peor).
- blobs nuevos: +14,7 % de tiempo (peor).
- lectura verificada: −32,5 % de tiempo.
- hashes: −52,2 % de tiempo.

La lectura verificada y el cálculo de hashes eran controles que la modificación de `commit()` no pretendía optimizar. Su variación considerable advierte que las condiciones de medición pudieron influir. La prueba no alternó las implementaciones A/B y no permite atribuir causalmente todas las diferencias al cambio. Los tiempos de hashes son además pequeños y sensibles a la resolución efectiva del temporizador.

## 6. Dictamen

**No adoptar la variante.** Las dos operaciones objetivo —commits con blobs existentes y con blobs nuevos— resultaron más lentas en la medición comunicada. No hay evidencia suficiente de una mejora reproducible.

La reducción de una consulta no garantiza menor tiempo total: el coste de transacción, clonación de datos, escritura/confirmación, esperas secuenciales y variabilidad del entorno pueden dominar el resultado. En esta misión no se midieron por separado las fases internas de `commit()`; por tanto, no se atribuye el empeoramiento a una causa concreta.

La auditoría independiente de Claude coincidió en no adoptar el cambio. Claude señaló correctamente que no podía certificar integridad, atomicidad ni CAS sin ver el código. La inspección posterior de ChatGPT contrastó esos puntos contra los archivos reales y encontró que las protecciones descritas se conservaban en la variante, dentro del alcance indicado en la sección 3.

## 7. Reversión y estado del repositorio

En la rama experimental se restauró `vcs.js` exactamente al contenido de la base `7641aa11668f0699604f037ff79a3b3336c0662a`. Se retiró `tests/vcs-efficiency.test.js`, que existía específicamente para la variante descartada.

- Commit de restauración de `vcs.js`: `2b6bb0e656faa7d2222b1548240ddb3de3ac4203`.
- Commit de retirada de pruebas: `65f054954fe1f5b59230bf6e08fec77eaf847cc3`.
- La rama conserva los documentos históricos y la evidencia del experimento.
- `main` no fue modificada.
- No hubo merge, publicación ni despliegue.
- La PWA estable instalada por el usuario no fue modificada.

## 8. Aprendizajes reutilizables

1. Menos consultas no significa automáticamente menor tiempo de extremo a extremo.
2. Un benchmark debe mostrar muestras, mediana y dispersión; explicar exactamente cómo se calculan.
3. Las operaciones de control ayudan a detectar variación ambiental.
4. Cuando sea viable, alternar A/B para reducir sesgo por orden, calentamiento y deriva del dispositivo.
5. Medir por separado las fases de una operación antes de optimizar una ruta crítica.
6. Una optimización que no demuestra beneficio debe revertirse sin debilitar la protección existente.
7. Los resultados de CI acreditan pruebas automatizadas concretas, no rendimiento físico.

## 9. Próxima oportunidad (no autorizada ni implementada)

Si en el futuro el coste de `commit()` vuelve a ser un problema medido, primero instrumentar una prueba aislada para medir apertura de transacción, lecturas, hashing, escrituras y confirmación, sin introducir instrumentación permanente en producción. Solo después evaluar una nueva misión acotada, con criterio de aceptación fijado antes de medir y reversión clara.

**Conclusión final:** VCS-EFF-1 se cierra como experimento técnicamente inspeccionado, pero sin ventaja de rendimiento demostrada. La implementación de referencia queda restaurada en la rama experimental.
