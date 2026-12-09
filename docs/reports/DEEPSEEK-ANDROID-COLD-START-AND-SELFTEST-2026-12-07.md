# Raptor Engine v0.3.0 — informe de validación Android y plan de corrección para revisión independiente

Fecha: 2026-12-07  
Rama de trabajo: `work/v0.3.0-raptor-learning`  
Producción: `main` permanece intacta.  
CI más reciente documentado antes de esta actualización: run #327, **65/65 pruebas superadas**, commit `6e2c27d8c40da0b9cabc1c8f3ea2656d2996151e`. Las ejecuciones #297, #313 y #315 que aparecen más abajo son antecedentes históricos, no el CI vigente.  
Cambios posteriores a la prueba Android: endurecimiento del autodiagnóstico, verificación de limpieza de caché r48, procedencia explícita para pruebas manuales, sustitución de lecciones experimentales y pruebas de semillas parciales/concurrentes. El CI valida sintaxis y pruebas Node/fake-indexeddb; no sustituye las pruebas físicas Android.

## 1. Evidencia nueva aportada por el usuario

Dispositivo de prueba: Samsung Galaxy A05, Android 10, Chrome 158.  
El usuario confirmó que, después de reiniciar el teléfono, activó la condición sin Internet y logró abrir Raptor desde cero. Después ejecutó el autodiagnóstico y revisó la constancia de los proyectos guardados. También abrió Raptor en dos pestañas distintas de Chrome y ejecutó el autodiagnóstico en ambas.

Datos del informe posterior al reinicio:
- Fecha de ejecución: `2026-12-07T19:27:48.425Z`.
- Service Worker: activo.
- Caché informada: `oc-dev-0.3.0-r47`, 16 archivos.
- Almacenamiento persistente: concedido.
- Persistencia de datos tras reinicio: superada por el autodiagnóstico.
- 102 superadas, 4 fallidas, 1 aviso, 0 no comprobadas.
- 16 versiones leídas y verificadas al final del diagnóstico.
- Base principal restaurada y base temporal propia eliminada.
- Se conserva una base temporal de otra pestaña/prueba por protección; no se borró.

**Clasificación de la evidencia:** apertura en frío sin Internet después de reiniciar el teléfono = prueba manual superada, según declaración directa del usuario. No confundirla con una prueba automatizada: el autodiagnóstico todavía enumera el funcionamiento offline real entre sus límites, porque no puede realizar por sí mismo el ciclo de apagar/red/desconectar/reabrir. La caché r47 y el Service Worker activo respaldan el entorno, pero no son por sí solos la prueba manual.

## 2. Pruebas en dos pestañas

El usuario abrió dos pestañas y ejecutó el diagnóstico en ambas. En las dos apareció el aviso de que una base temporal `oc-selftest-cross-tab-...` no se borró para no interferir con otra pestaña o prueba.

Esto demuestra que se probó la convivencia de dos pestañas abiertas, pero **no demuestra todavía escrituras concurrentes reales entre ellas**. El propio autodiagnóstico indica que las escrituras simultáneas desde dos pestañas siguen sin comprobarse. No borrar manualmente la base temporal avisada: puede pertenecer a una ejecución activa.

## 3. Diferencia entre ejecuciones Android

| Ejecución | Superadas | Fallidas | Avisos | Contexto |
|---|---:|---:|---:|---|
| Primera, antes del reinicio | 103 | 3 | 1 | 19:19Z aprox. |
| Segunda pestaña | 103 | 3 | 1 | 19:23Z aprox. |
| Después de reiniciar el teléfono | 102 | 4 | 1 | 19:27:48Z |

En la ejecución posterior al reinicio apareció una cuarta falla:
`Transacción que se cierra antes de terminar: error visible (no un resultado vacío)`
Detalle real de Chrome: `Failed to execute 'put' on 'IDBObjectStore': The transaction has finished.`

No se observó un informe de pérdida o corrupción de datos. El mensaje es un error de transacción cerrada que el autodiagnóstico debe reconocer como error visible. Investigar el manejo; no concluir corrupción a partir de este mensaje.

## 4. Inspección del código y causas probables

Inspeccionado directamente en la rama candidata:

### 4.1 Prueba de transacción cerrada
En `selftest.js`, la prueba provoca deliberadamente el cierre de una transacción al esperar 30 ms y luego intentar otra escritura. La expectativa original solo aceptaba mensajes que coincidieran con `/cerr/`. Chrome 158 devuelve `The transaction has finished`, por lo que el test marcó fallo aunque el error sí fue visible. La revisión posterior eliminó la dependencia del texto localizado: ahora exige el nombre de excepción `TransactionInactiveError`. Nota técnica: para un `put()` sobre una transacción ya inactiva, ese es el nombre esperado de IndexedDB; `InvalidStateError` no debe imponerse sin demostrar que ese es el error concreto del navegador. No se cambió la lógica de transacciones en `db.js`.

### 4.2 Verificación sin pruebas
La función `saveLesson` exige observaciones, pruebas ejecutadas, resultado satisfactorio y evidencia. Chrome mostró `Pruebas es obligatorio`; el test solo buscaba `/pruebas/` sensible a mayúsculas. Se cambió a comparación sin distinción de mayúsculas. El contrato funcional se mantiene.

### 4.3 Lección sustituta
`updateLessonState` exige enlazar una lección sustituta existente y vigente. El mensaje de implementación comienza con `La lección sustituta...`, mientras el test solo buscaba `/Lección sustituta/`. Se hizo la expresión insensible a mayúsculas. No se debilitó la validación funcional.

### 4.4 Primera observación offline
`ensureInitialLessons` es idempotente y puede encontrar lecciones semilla ya creadas por el arranque de la aplicación. El test original exigía que la primera llamada de la prueba devolviera siempre `true`, lo que no es válido si las semillas ya existen. Se ajustó para medir si las semillas estaban presentes antes de llamar, comprobar el resultado esperado según ese estado, confirmar que la segunda llamada no agrega nada y que existe exactamente una entrada por cada `sourceKey`. Después se añadieron pruebas separadas para una inicialización parcialmente completada y dos llamadas concurrentes. La implementación usa IDs deterministas y comprueba/añade cada semilla dentro de una misma transacción `readwrite`; la unicidad no depende de un índice `sourceKey`.

### 4.5 Lección offline obsoleta
La semilla `RAPTOR-LEARN-001` todavía describe la apertura en frío como pendiente porque fue escrita antes de la prueba del usuario. No modificarla silenciosamente ni declararla verificada por CI. Se debe registrar la evidencia manual posterior con autoría/verificador del usuario, fecha, entorno y limitaciones. La evidencia demuestra el caso probado en ese dispositivo/origen; no demuestra universalidad para todos los navegadores, rutas o instalaciones.

## 5. Cambios realizados en esta ronda

En `selftest.js`:
- Regex del error de transacción acepta mensajes equivalentes en español e inglés.
- Regex de «Pruebas es obligatorio» ignora mayúsculas.
- Regex de «Lección sustituta» ignora mayúsculas.
- Prueba de semillas iniciales valida idempotencia incluso si la inicialización ya las creó, y exige unicidad por `sourceKey`.

En `sw.js`:
- Caché candidata actualizada de r47 a r48 para que el candidato no reutilice una caché de recursos anterior.

No se modificaron `main`, datos del usuario ni las funciones de persistencia. No se eliminó ninguna base temporal de otra pestaña.

## 6. Plan de trabajo inmediato

1. Verificar el CI disparado por los commits anteriores; no asumir que está verde hasta inspeccionar el run.
2. Revisar el diff y comprobar que solo se alteraron las expectativas del autodiagnóstico y el identificador de caché.
3. El CI #327 (65/65) es el último resultado automatizado documentado para el código anterior a la ampliación de procedencia de esta actualización. Después de los cambios de código descritos en §12, comprobar el CI nuevo y pedir al usuario una carga candidata r48 para ejecutar el autodiagnóstico Android completo.
4. Registrar la prueba manual de apertura en frío en la documentación de aprendizaje con procedencia de usuario. Mantener la distinción entre evidencia manual y CI.
5. Preparar una prueba controlada de dos pestañas reales que compitan por la misma versión base, y verificar que solo una escritura confirma y que no hay pérdida de datos.
6. Completar pruebas pendientes: migración real en Android, aviso `versionchange` con dos pestañas de código nuevo, ZIP realmente guardado y verificado, UI táctil, escenarios de `patchAccept`, y cold start offline repetible.
7. Mantener `main` intacta. No declarar v0.3.0 estable hasta completar el criterio de release.

## 7. Preguntas para la revisión independiente

- ¿La ampliación de regex de la prueba de transacción es suficiente para validar «error visible» sin aceptar falsos positivos? ¿Conviene comprobar también el tipo `InvalidStateError` y el estado de la transacción?
- ¿La nueva prueba de `ensureInitialLessons` cubre correctamente los estados de semillas preexistentes, parciales y duplicadas? ¿Ves una carrera de inicialización que requiera una prueba específica?
- ¿Qué forma segura recomiendas para registrar la evidencia de apertura en frío como una lección verificada por el usuario sin que una semilla global atribuya falsamente esa experiencia a todos los usuarios?
- ¿Qué protocolo mínimo de dos pestañas propones para probar concurrencia real en Android sin arriesgar proyectos guardados?
- ¿Qué defectos funcionales reales quedan demostrados por los datos, separándolos de fallos de expectativas del autodiagnóstico?

## 8. Criterio de honestidad del informe

No presentar como superado lo que solo se ha inspeccionado. La apertura en frío es una prueba manual reportada por el usuario. La concurrencia real entre pestañas sigue pendiente. El CI #295 valida el commit anterior, no los dos commits nuevos. Los cambios nuevos deben pasar su propio CI y repetirse en Android antes de considerarse confirmados.


## 9. Histórico de CI — run #297 (57/57)

Actualización tras inspeccionar GitHub Actions:
- Run #297: [47893315992](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47893315992).
- Commit probado: `90b36ca277d357cd908accbd294c84f6002eb233`.
- Sintaxis JavaScript: superada.
- Pruebas automatizadas: **57 superadas, 0 fallidas**.
- El job completo terminó con `success`.

Esto confirma que los cambios documentados pasan CI. No ejecuta el autodiagnóstico completo dentro de Chrome Android: la repetición en el dispositivo con la caché r48 sigue pendiente. La revisión manual de dos pestañas y el arranque offline reportados por el usuario continúan siendo evidencia de dispositivo, no resultados de CI.


## 10. Reconciliación de la revisión independiente de DeepSeek

Fecha de actualización: 2026-12-07. Revisión incorporada sin tratar hipótesis como defectos demostrados.

### 10.1 Clasificación correcta de las cuatro fallas

Los registros Android muestran cuatro fallas del autodiagnóstico, no cuatro defectos funcionales demostrados del motor:
1. La prueba de transacción esperaba un fragmento del mensaje en español; Chrome 158 devolvió un mensaje en inglés.
2. La prueba de verificación sin pruebas comparaba el mensaje con mayúsculas/minúsculas rígidas.
3. La prueba de sustitución de lecciones tenía la misma fragilidad de mayúsculas/minúsculas.
4. La prueba de semillas asumía que su primera llamada siempre sería la que creaba las semillas, aunque la inicialización de la aplicación podía haberlas creado antes.

**Conclusión respaldada por los datos disponibles:** ninguna de esas cuatro fallas demuestra por sí sola un defecto funcional del motor. Sí revelan fragilidad de mantenibilidad del autodiagnóstico y supuestos de orden/idioma que debían corregirse.

### 10.2 Error de transacción: contrato tipado

La prueba ya no acepta cualquier texto que contenga “transaction”. Comprueba `error.name === 'TransactionInactiveError'`, que corresponde a intentar usar un object store cuando su transacción ya no está activa. El mensaje queda como información de diagnóstico, no como contrato principal. La recomendación de DeepSeek de usar `InvalidStateError` se ajusta aquí al error específico de una transacción inactiva; no se relaja la prueba para aceptar cualquier excepción.

### 10.3 Inicialización parcial y concurrente

Se añadieron pruebas para:
- borrar una semilla de una base temporal ya inicializada y comprobar que la siguiente ejecución la repone sin duplicar la otra;
- llamar `ensureInitialLessons()` dos veces en paralelo y comprobar una sola entrada por cada semilla.

La implementación usa IDs fijos por semilla y una lectura seguida de `add` dentro de la misma transacción IndexedDB `readwrite`. Las transacciones de escritura sobre el mismo object store se serializan. No se añadió un índice único `sourceKey`; la prueba comprueba el mecanismo realmente utilizado. Estas pruebas de CI son concurrencia dentro de un mismo entorno IndexedDB simulado, **no sustituyen la prueba física de dos pestañas Chrome**.

### 10.4 Registro de evidencia local, sin universalizar

Se amplió el esquema de autoría con `user-reported` y el tipo de procedencia `manual-test`. La UI permite registrar referencia, contexto, entorno, evidencia, limitaciones y elegir qué lección anterior sustituye la nueva. Se permite la transición explícita de una lección experimental a sustituida cuando se enlaza una lección vigente compatible.

Esto prepara el registro correcto de la apertura en frío informada por el usuario. **No se ha escrito automáticamente esa evidencia en la IndexedDB del teléfono**: el CI solo verifica el modelo y el flujo. La evidencia se registrará en la instalación local cuando se introduzca desde la UI. La limitación debe decir que el resultado se comprobó en Galaxy A05, Android 10, Chrome 158 y caché r47; no se extrapola a otros dispositivos.

### 10.5 Caché r48 y aviso de base temporal

Comparación directa de `sw.js` en r47 y r48:
- Los dos manifiestos contienen los mismos 16 recursos.
- El evento `activate` elimina las cachés antiguas con prefijo Raptor cuando sus entradas pertenecen al alcance de esta instalación.
- Se añadió una comprobación al autodiagnóstico: cuando r48 esté activa, verifica que `oc-dev-0.3.0-r47` ya no figure en las cachés del origen.

El teléfono aún debe ejecutar r48 para que esta comprobación manual se pueda dar por superada. No afirmar que r48 ya fue probada en Android.

El único aviso de las ejecuciones citadas es `Otras bases temporales`: se conservó `oc-selftest-cross-tab-43acae196e8f462f89c20d31ed531aa8` porque podría pertenecer a otra pestaña o prueba activa. Es una protección deliberada, no un registro de pérdida de datos. No se debe borrar manualmente sin identificar su propietario.

### 10.6 patchAccept

Inspección de `app.js` confirma que el flujo ya diferencia:
- fallo del commit: informa que no se guardó ninguna versión;
- commit confirmado pero verificación posterior fallida: informa que la versión sí quedó guardada y advierte que no se repita el cambio;
- commit y verificación correctos: registra una lección experimental separada; si falla el registro de aprendizaje, lo informa sin ocultar la versión guardada.

No se ha añadido una corrección nueva a este flujo en esta ronda.

### 10.7 CI histórico #315 y límites

- GitHub Actions run #315 (histórico, sustituido por #327): [63/63 pruebas superadas](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47896173883).
- Commit probado: `966560e1eaea8c709c3ea2b036849db8ca452b23`.
- Rama: `work/v0.3.0-raptor-learning`.
- `main` permanece en `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.

CI confirma sintaxis y pruebas automatizadas con Node/fake-indexeddb. No demuestra migración real con una base antigua y pestaña de versión anterior abierta, concurrencia real entre pestañas Chrome, apertura offline con r48 ni flujo táctil end-to-end.

### 10.8 Estado de release

Se mantiene la decisión de **no declarar v0.3.0 estable**. Pendiente:
1. Repetir el autodiagnóstico Android con r48 y comprobar la retirada de r47.
2. Ejecutar la prueba real de dos pestañas: ambas leen V1; ambas intentan guardar contra V1; exactamente una confirma V2 y la otra recibe conflicto CAS, usando solo un proyecto temporal.
3. Ejecutar migración real en Android con base v2 preexistente y escenario versionchange entre pestañas, sin tocar proyectos reales.
4. Comprobar la UI táctil y el flujo patchAccept completo en el A05.

No se han observado pérdidas de datos reproducibles en las pruebas comunicadas. Esta ausencia de evidencia de pérdida no equivale a probar todos los escenarios de interrupción o migración.


## 11. Actualización posterior — 2026-12-07 (CI #327)

Esta actualización sustituye cualquier referencia anterior a #315 como CI más reciente para la rama de aprendizaje.

- Rama: `work/v0.3.0-raptor-learning`.
- Commit: `6e2c27d8c40da0b9cabc1c8f3ea2656d2996151e`.
- GitHub Actions run #327: [47898446483](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47898446483).
- Resultado: **65 pruebas superadas, 0 fallidas**; comprobación de sintaxis superada; ejecución completa con `success`.

### Cambios de procedencia incluidos en este candidato

- `raptor-generated` se admite como autor explícito de lecciones generadas por Raptor.
- `patchAccept` guarda las lecciones nuevas con `author: 'raptor-generated'`.
- La interfaz distingue “Generada por Raptor” de los registros antiguos con autor `raptor`.
- Se añadió una prueba de compatibilidad de lectura/escritura para ambos valores.
- Se añadió una prueba directa con `fake-indexeddb` que espera a que la transacción termine, intenta escribir después y comprueba que el error emitido es `TransactionInactiveError` y que no se guarda el registro.

### Límites que siguen vigentes

El resultado de #327 valida Node/fake-indexeddb y sintaxis; no equivale a una ejecución de Chrome en el Galaxy A05. La prueba directa de `TransactionInactiveError` está confirmada en fake-indexeddb, no todavía en Chrome físico. Su confirmación tipada en Chrome 158 del A05 queda pendiente con el candidato r48. La apertura en frío sin conexión fue reportada manualmente con r47; r48 sigue pendiente en el dispositivo. La concurrencia real entre dos pestañas, la migración real desde una base v2 hacia el esquema actual v4 y las demás pruebas físicas enumeradas en este informe continúan pendientes. No se declara v0.3.0 estable ni se modifica `main`.


## 12. Quinta revisión — procedencia completa y coherencia editorial

Fecha: 2026-12-07. Cambios autorizados limitados a trazabilidad de `patchAccept` y corrección del informe. No se modifica `main`, no se fusionan ramas y no se declara estable v0.3.0.

### 12.1 Semántica de autoría legacy

En `learning.js` queda documentado que `author: 'raptor'` es el valor anterior a v0.3.0, semánticamente equivalente a `raptor-generated`. Se conserva para compatibilidad de lectura; las nuevas escrituras deben emitir `raptor-generated`. No se reescriben registros históricos.

### 12.2 Procedencia de las lecciones creadas por patchAccept

Después de guardar y verificar la versión resultante, `patchAccept` registra:
- `author: 'raptor-generated'`.
- `source.type: 'patch-accept'`.
- `source.ref`: ID de la versión resultante.
- `source.context`: ID y número de la versión base, ID de la versión resultante, ruta del archivo afectado y huella SHA-256 del contenido descriptivo del parche.
- `references`: versión base, versión resultante, archivo y huella del parche.

La huella se calcula a partir de la versión base y de las rutas, huellas anterior/nueva y número de operaciones descritas por `preparePatch`. No se inventa un `patchId`: el sistema no genera todavía un identificador persistente propio para propuestas. La huella permite identificar la propuesta concreta a partir de sus datos, pero no sustituye un registro formal de parche con historial independiente. La procedencia del cambio queda sustancialmente mejorada, aunque la reconstrucción completa del texto original de las operaciones no está almacenada en la lección.

### 12.3 Corrección editorial de CI y migración

- El encabezado del informe identifica #327 (65/65) como el CI más reciente documentado antes de esta actualización de código.
- §9 identifica #297 (57/57) como histórico.
- §10.7 identifica #315 (63/63) como histórico y sustituido por #327.
- §6 ya no presenta #313 como resultado vigente.
- La migración pendiente se describe correctamente como migración desde una base v2 hacia el esquema actual IndexedDB v4.
- Se separa la evidencia tipada de `TransactionInactiveError` en fake-indexeddb de la confirmación física aún pendiente en Chrome 158.

### 12.4 Verificación pendiente de esta actualización

La modificación de `app.js` y el comentario de compatibilidad en `learning.js` deben pasar su propio CI. El resultado #327 no valida estos cambios posteriores. Tampoco se afirma que se haya probado el flujo `patchAccept` de extremo a extremo en el Galaxy A05. La prueba física r48, la migración real v2→v4 con pestaña anterior abierta y la concurrencia entre pestañas siguen pendientes.

`main` permanece intacta. No hay fusión ni declaración de estabilidad.

## 13. Sexta revisión — migración v2→v4 y validación de procedencia

Fecha: 2026-12-07. Revisión de las observaciones de DeepSeek. Cambios limitados a la rama de aprendizaje; no se modifica `main`, no se fusionan ramas y no se declara estable v0.3.0.

### 13.1 Qué incorpora cada versión de IndexedDB

- **v3:** añade los almacenes `lessons` y `proposals`.
- **v4:** migra las lecciones existentes para completar la procedencia histórica sin inventar datos: cuando falta `author`, asigna `author: 'unknown'` y `source: { type: 'legacy', ... }`; si la lección ya estaba verificada, asigna `verifiedBy: 'unknown'`.
- La migración v2→v4 ejecuta acumulativamente los bloques `oldVersion < 3` y `oldVersion < 4` dentro de `onupgradeneeded`. No existe un índice nuevo por autor en v4.
- `tests/db-migration.test.js` prepara una base v2 y comprueba versión 4, creación de ambos almacenes y conservación de proyectos, snapshots y metadatos. Otra prueba prepara v3 y comprueba la migración de procedencia a v4.

Estas pruebas usan fake-indexeddb. No sustituyen la migración física en Chrome del Galaxy A05, ni el escenario con una pestaña que mantiene abierta la versión anterior.

### 13.2 Validación de procedencia patch-accept

`saveLesson` ahora aplica estas reglas:

- Toda fuente `patch-accept` debe incluir una referencia no vacía a la versión resultante.
- Cuando el autor es `raptor-generated`, el contexto debe incluir `baseVersionId`, un `baseVersionNumber` entero positivo, `resultVersionId` coincidente con `source.ref`, un archivo y una huella SHA-256 hexadecimal de 64 caracteres.
- Los registros históricos con autor `raptor` conservan compatibilidad de lectura y no se les exige retroactivamente el formato estructurado nuevo. La referencia sí se exige al crear un nuevo registro `patch-accept`.
- Se añadieron pruebas para referencia ausente, contexto incompleto, referencia de resultado incoherente y huella inválida, además del caso válido y la compatibilidad legacy.

La validación protege la frontera de almacenamiento: no demuestra que el parche sea funcional ni reemplaza la comparación de snapshots. La reconstrucción del efecto sigue dependiendo del diff entre versión base y resultante.

### 13.3 Estado de verificación de esta actualización

Los commits de esta sección son posteriores al CI #333; por tanto, #333 no valida estos cambios. El CI que se genere a partir del commit más reciente de esta actualización será la evidencia automatizada pertinente. Hasta que finalice correctamente, no se declara superada la ronda.

Pendiente de dispositivo: migración real v2→v4 en Chrome del A05, prueba con pestaña previa abierta, TransactionInactiveError tipado en Chrome, concurrencia CAS real y flujo táctil patchAccept de extremo a extremo. No se modifica `main` ni se fusiona ninguna rama.

