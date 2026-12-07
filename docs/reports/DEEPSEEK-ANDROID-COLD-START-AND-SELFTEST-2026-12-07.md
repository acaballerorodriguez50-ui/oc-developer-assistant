# Raptor Engine v0.3.0 — informe de validación Android y plan de corrección para revisión independiente

Fecha: 2026-12-07  
Rama de trabajo: `work/v0.3.0-raptor-learning`  
Producción: `main` permanece intacta.  
Último CI previo a estos cambios: run #295, 57/57 pruebas, commit `4fbe03bb46db680535518da9bc2395fe47b657cb`.  
Cambios posteriores a la prueba Android: commits `95401ff55cad0d872539577d9fc35698cb0ab54b` (autodiagnóstico) y `90b36ca277d357cd908accbd294c84f6002eb233` (caché Service Worker r48). El CI de estos cambios debe considerarse pendiente hasta revisar su ejecución.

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
En `selftest.js`, la prueba provoca deliberadamente el cierre de una transacción al esperar 30 ms y luego intentar otra escritura. La expectativa original solo aceptaba mensajes que coincidieran con `/cerr/`. Chrome 158 devuelve `The transaction has finished`, por lo que el test marcó fallo aunque el error sí fue visible. Se amplió la expresión para aceptar mensajes equivalentes en español o inglés (`cerr`, `transacción`, `transaction`). Esto corrige la expectativa del test; no cambia la lógica de transacciones en `db.js`.

### 4.2 Verificación sin pruebas
La función `saveLesson` exige observaciones, pruebas ejecutadas, resultado satisfactorio y evidencia. Chrome mostró `Pruebas es obligatorio`; el test solo buscaba `/pruebas/` sensible a mayúsculas. Se cambió a comparación sin distinción de mayúsculas. El contrato funcional se mantiene.

### 4.3 Lección sustituta
`updateLessonState` exige enlazar una lección sustituta existente y vigente. El mensaje de implementación comienza con `La lección sustituta...`, mientras el test solo buscaba `/Lección sustituta/`. Se hizo la expresión insensible a mayúsculas. No se debilitó la validación funcional.

### 4.4 Primera observación offline
`ensureInitialLessons` es idempotente y puede encontrar lecciones semilla ya creadas por el arranque de la aplicación. El test original exigía que la primera llamada de la prueba devolviera siempre `true`, lo que no es válido si las semillas ya existen. Se ajustó para medir si las semillas estaban presentes antes de llamar, comprobar el resultado esperado según ese estado, confirmar que la segunda llamada no agrega nada y que existe exactamente una entrada por cada `sourceKey`. Esto comprueba idempotencia sin depender del orden de inicialización.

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
3. Si CI pasa, pedir al usuario una nueva carga candidata r48 y ejecutar el autodiagnóstico Android completo. Confirmar si las cuatro fallas anteriores desaparecen o si queda algún fallo funcional reproducible.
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


## 9. Resultado del CI posterior a los cambios

Actualización tras inspeccionar GitHub Actions:
- Run #297: [47893315992](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47893315992).
- Commit probado: `90b36ca277d357cd908accbd294c84f6002eb233`.
- Sintaxis JavaScript: superada.
- Pruebas automatizadas: **57 superadas, 0 fallidas**.
- El job completo terminó con `success`.

Esto confirma que los cambios documentados pasan CI. No ejecuta el autodiagnóstico completo dentro de Chrome Android: la repetición en el dispositivo con la caché r48 sigue pendiente. La revisión manual de dos pestañas y el arranque offline reportados por el usuario continúan siendo evidencia de dispositivo, no resultados de CI.
