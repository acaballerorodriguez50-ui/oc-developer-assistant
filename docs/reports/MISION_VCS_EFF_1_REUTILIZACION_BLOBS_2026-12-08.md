# Misión VCS-EFF-1 — Reutilización de lectura de blobs

**Fecha:** 8 de diciembre de 2026  
**Rama experimental:** `work/vcs-eff-1-reuse-blob-read`  
**Base:** `7641aa11668f0699604f037ff79a3b3336c0662a`  
**Commit de código y pruebas:** `1c054b12f9f23f534228cb04fc174ea421e23bab`  
**Estado:** experimento implementado y suite automatizada superada; pendiente repetición física en Firefox Android. No aprobado para integración.

## 1. Objetivo

Reducir una lectura redundante de IndexedDB por cada blob que ya existe durante `commit()`, sin retirar la verificación byte a byte ni debilitar atomicidad, CAS o recuperación.

La medición física de referencia, ejecutada por el usuario en Firefox Android 161 con IndexedDB real, obtuvo:
- blobs existentes: mediana 76 ms;
- blobs nuevos: mediana 125 ms;
- lectura verificada: mediana 82 ms;
- 24 hashes SHA-256: mediana 7,667 ms.

La nueva variante debe medirse con la misma prueba, fixture y navegador. La expectativa es que el posible beneficio se concentre en commits con blobs existentes; no se presupone mejora.

## 2. Estado inicial

En el código de referencia, el commit hacía:
1. `get(hash)` para comprobar si existía el blob;
2. `put()` solo si no existía;
3. un segundo `get(hash)` para verificar todos los blobs.

En el caso de blobs existentes, la primera lectura se descartaba y se repetía la consulta.

## 3. Cambio experimental

En `vcs.js`, el recorrido ahora:
- lee cada blob una vez;
- si existe, compara inmediatamente longitud y todos los bytes de esa lectura con el contenido de entrada;
- si no existe, escribe una copia y mantiene la lectura posterior a `put()` para verificar lo almacenado.

No se cambió:
- el cálculo SHA-256;
- la estructura de datos ni el esquema IndexedDB;
- la transacción que incluye blobs, proyecto e instantánea;
- el control CAS dentro de la transacción;
- la carga/verificación del historial;
- la recuperación ni los formatos ZIP.

El cambio no evita la lectura posterior de blobs nuevos. Tampoco modifica la carga completa del historial: esos son asuntos distintos y quedan fuera de esta misión.

## 4. Pruebas añadidas

Archivo: `tests/vcs-efficiency.test.js`.

1. Reutilización de blob existente y conservación del contenido verificado.
2. Rechazo de un blob cuyo contenido almacenado no coincide con el hash esperado.
3. Fallo simulado al escribir un blob nuevo: se comprueba que la transacción no conserva ni el blob ni una instantánea parcial.

Además, la ejecución completa conserva las pruebas CAS preexistentes:
- cabeza obsoleta rechazada;
- dos commits concurrentes con la misma cabeza: exactamente uno gana;
- cabeza de otro proyecto rechazada;
- importación ZIP con cabeza obsoleta rechazada.

## 5. Verificación automatizada

GitHub Actions:
- Ejecución: **#512**.
- Run ID: `48144937492`.
- Resultado: **success**.
- Sintaxis JavaScript: superada.
- Suite completa: **114 pruebas, 114 pasadas, 0 fallidas**.
- Las tres nuevas pruebas aparecen en el registro de ejecución.

Estas pruebas usan `fake-indexeddb`. Verifican lógica y regresiones en CI, pero no demuestran rendimiento ni comportamiento de IndexedDB real en Android.

## 6. Repetición física pendiente

La página `efficiency-poc.html` utiliza `vcs.js` y `db.js` del mismo commit fijado por URL. No modifica proyectos existentes: usa una base temporal aislada y la elimina al finalizar.

URL de esta variante experimental:
`https://rawcdn.githack.com/acaballerorodriguez50-ui/oc-developer-assistant/1c054b12f9f23f534228cb04fc174ea421e23bab/efficiency-poc.html`

Procedimiento:
1. Abrir la URL en Firefox Android, no en la PWA estable de Chrome.
2. Pulsar «Iniciar prueba» una sola vez.
3. Mantener la página abierta hasta que muestre que terminó y eliminó la base temporal.
4. Copiar el resultado completo y compartirlo para compararlo con la línea base.

Comparación que interesa:
- commits con blobs existentes: referencia anterior 76 ms;
- commits con blobs nuevos: referencia anterior 125 ms.

Lectura y SHA-256 sirven como controles secundarios. No comparar una muestra aislada: usar medianas y rangos de las cinco muestras. Las variaciones del dispositivo pueden afectar ambos resultados.

## 7. Criterio de aceptación

La optimización solo se considerará útil si:
- la prueba física se completa y confirma limpieza de la base temporal;
- la mediana de commits con blobs existentes mejora de forma reproducible más allá de la variación observada;
- los commits con blobs nuevos no presentan regresión relevante;
- no aparecen fallos en las pruebas de integridad, rollback o CAS.

Si el resultado no es reproducible o la diferencia es marginal, se revertirá la variante. No se añadirá caché ni paralelismo como compensación.

## 8. Límites y protección

- No se midió aún la variante en IndexedDB real.
- No se ha probado concurrencia física entre pestañas.
- No se ha cambiado el camino de commits con blobs nuevos.
- La optimización no aborda el coste de cargar el historial completo.
- No se modificó `main`, no se fusionó, no se desplegó y no se instaló la rama experimental.
- La versión estable instalada por el usuario permanece intacta.

**Dictamen provisional:** implementación experimental correcta según la suite automatizada. La mejora de rendimiento no está demostrada hasta repetir la medición física.
