# Contraste técnico: revisión de DeepSeek frente al código de Raptor v0.3.0
Fecha: 7 de diciembre de 2026
Rama inspeccionada: work/v0.3.0-raptor-learning

## Alcance y método
Se contrastaron las afirmaciones con los archivos actuales de la rama, no solo con el informe anterior. Archivos inspeccionados: vcs.js, learning.js, app.js, patch.js, db.js, index.html, learning-ui.js, selftest.js y pruebas relacionadas. No se modificó código de producción durante esta revisión.

## 1. Clasificación de escrituras db.tx

### A. Escrituras de árbol/versiones protegidas por CAS
- vcs.js → commit(): transacción única sobre blobs, projects y snaps. Valida expectedHeadId contra projects.seq dentro de la misma transacción, escribe blobs, snapshot y contador juntos.
- vcs.js → restore(): no escribe snapshots directamente; crea checkpoint y versión restaurada llamando a commit() con expectedHeadId.
- vcs.js → importZip(): captura la cabeza antes de verificar el ZIP y llama a commit() con esa cabeza. Si el proyecto avanza durante la verificación, commit rechaza la importación.
- No se encontró otra ruta de producción que escriba snaps o projects.seq directamente fuera de commit().

### B. Escrituras de metadatos que no requieren CAS del árbol
- vcs.js → newProject(): crea el registro inicial del proyecto con UUID y seq=0; no escribe snapshots.
- vcs.js → log(): añade eventos al almacén log.
- vcs.js → markStable(): añade una marca de estado al almacén marks; no cambia archivos, snaps ni seq.
- vcs.js → makeBackup(), markDownloaded(), confirmBackup(): escriben registros de seguimiento en backups, no modifican el árbol ni el contador de versiones.
- vcs.js → restore() también escribe un diario de operación en meta; las versiones siguen pasando por commit().
- learning.js → saveLesson(), updateLessonState(), createProposal(), updateProposalStatus(), ensureInitialLessons(): escriben únicamente lessons/proposals, en transacciones IndexedDB.
- selftest.js → escrituras de meta y alteraciones deliberadas de proyectos/snapshots/blobs/backups: son pruebas sobre una base temporal aislada, no rutas normales de producción.
- app.js, patch.js y learning-ui.js no contienen llamadas directas a db.tx; utilizan los módulos correspondientes.

### C. Ruta de producción sin protección que toque snaps/projects.seq
No se encontró ninguna en los archivos de producción inspeccionados. La única ruta normal que modifica ambos es commit(), que aplica CAS atómico.

## 2. Respuestas puntuales a DeepSeek

### importZip
Confirmado por código: captura la cabeza antes de verifyZip() y delega en commit(). Además, selftest.js contiene una prueba que crea una versión concurrente durante el escenario de importación y comprueba que el ZIP obsoleto se rechaza, que no aumenta el historial y que se conserva el contenido de la versión concurrente. Esta prueba está en el autodiagnóstico de navegador; no forma parte de las 50 pruebas Node del último CI. Debe repetirse en el A05 actual.

### updateProposalStatus
Confirmado: obtiene el registro, valida NEXT[old.status] y guarda el nuevo estado/historial dentro de una sola transacción readwrite de IndexedDB. Dos pestañas no pueden completar una transición incompatible basándose en la misma lectura antigua: la segunda transacción verá el estado ya actualizado y su transición se rechazará. Falta prueba de dos pestañas reales.

### patchReject
Confirmado el orden: el handler comprueba busy antes de limpiar/rechazar. Además, el wrapper guard() de patchAccept deshabilita el botón patchReject mientras busy y lo vuelve a habilitar en finally. La defensa no depende de una sola capa.

### findRelevantLessons
Confirmado: solo devuelve estados experimental y verified. findHistoricalLessons devuelve failed y superseded por separado.

### index.html y learning-ui.js
Confirmado: index.html contiene section#learningPanel. learning-ui.js construye elementos con createElement y asigna contenido mediante textContent; no se encontró innerHTML en ese archivo. No se observa el vector XSS descrito para el render de lecciones inspeccionado.

### db.js y versionchange
Confirmado: la conexión instalada configura onversionchange para cerrar la conexión y limpiar la referencia interna. La rama de integración con esquema v2 también tenía este handler, por lo que la hipótesis de que el cliente v2 necesariamente carecía de él no se sostiene para esa rama.
Además, onblocked tiene un timeout de cinco segundos y devuelve un mensaje explícito para cerrar la otra pestaña e intentarlo de nuevo. No es un bloqueo silencioso indefinido.
Mejora pendiente: el handler onversionchange cierra la conexión pero no muestra un aviso visible al usuario ni solicita recargar la interfaz. Esto es mejora de UX/continuidad, no evidencia de pérdida de datos.

### saveLesson desde patchAccept
Confirmado: patchAccept pasa status:'experimental', verificationBlocked:true y una explicación de que faltan pruebas funcionales. Si saveLesson falla después del commit, la versión queda guardada y se registra un warning; la interfaz no revierte el commit. Esto es un resultado parcial esperado, que conviene explicar con más claridad al usuario.
Matiz importante: el registro de lección no incluye un campo author/source. Por tanto, no se puede afirmar que tenga author:'raptor'. La ruta de patch sí fuerza experimental y bloquea su verificación; pero el formulario manual permite que una persona seleccione verified si declara pruebas superadas, fecha, entorno y evidencia. Esa verificación es una declaración respaldada por campos introducidos por el usuario, no una ejecución de pruebas certificada automáticamente por Raptor. Recomendar añadir procedencia explícita (por ejemplo user-reported, raptor-generated, imported) y mostrarla en la interfaz.

## 3. Registros huérfanos y operaciones parciales
- restore(): si el checkpoint se confirma y luego una escritura concurrente hace fallar el segundo commit, queda un checkpoint adicional. No se pierden datos; el diario registra fallo y referencia al checkpoint. Es ruido de historial, no corrupción.
- patchAccept(): el commit y la comprobación posterior son pasos separados. Si falla V.read() o la comprobación posterior al commit, la versión ya existe pero el wrapper puede mostrar «No se pudo completar». La UI debe distinguir «guardado no realizado» de «guardado realizado, verificación posterior fallida».
- patchAccept() + saveLesson(): saveLesson está en try/catch después del commit. Si falla, la versión se conserva y se registra warning, pero no se crea la lección. No hay pérdida del cambio, sí una memoria incompleta.
- importZip(): verifyZip valida todo el contenido antes de llamar a commit; blobs, snapshot y seq se escriben juntos dentro de commit. No se encontró una fase parcial de importación.
- updateProposalStatus(): lectura, validación y escritura son una transacción; no se confirma el riesgo de carrera descrito.

## 4. Aprendizaje y procedencia
- Patch aceptado crea explícitamente una lección experimental y verificationBlocked=true.
- El motor no ejecuta pruebas funcionales del proyecto; el testRun guardado por patchAccept indica executed:false.
- El formulario manual permite declarar una ejecución y pedir estado verified aportando resultado, fecha, entorno y evidencia. No existe una integración que autentique esa ejecución; el estado significa que la persona registró una evidencia, no que Raptor la reprodujo.
- No hay campo author/source en el registro actual. Recomendación: añadirlo en una mejora pequeña, sin alterar el significado de los registros existentes; valores mínimos user-reported y raptor-generated, y imported cuando exista importación.

## 5. Autodiagnóstico y bases temporales
El autodiagnóstico elimina su propia base temporal en finally. También enumera las demás bases temporales y las deja intactas deliberadamente para no interrumpir otras pestañas o pruebas. Por tanto, no se ha demostrado que cada ejecución acumule una base. Sí pueden quedar bases de ejecuciones interrumpidas antes de finally; se informa de ellas y no se borran automáticamente porque no se puede asegurar que estén inactivas. El riesgo de almacenamiento residual existe en caso de interrupciones repetidas, pero no es un defecto reproducido ni justifica borrar bases sin confirmación.

## 6. Riesgos/defectos restantes y prioridades

### No confirmados como defectos
- Pérdida de CAS en importZip: refutado por código y test de autodiagnóstico.
- updateProposalStatus no atómico: refutado por código.
- Falta de onversionchange en la rama v2 de integración: refutado por inspección de esa rama.
- XSS por innerHTML en learning-ui.js: no encontrado; usa textContent.
- patchReject desprotegido: refutado por orden de busy check y guard.

### Mejoras justificadas
1. Añadir aviso visual/reload recomendado al recibir versionchange.
2. Distinguir en patchAccept el commit confirmado de una verificación posterior fallida.
3. Añadir procedencia author/source a las lecciones y distinguir evidencia declarada por usuario de prueba ejecutada por una herramienta.
4. Añadir prueba automatizada para importZip con expectedHeadId obsoleto (la prueba equivalente existe en selftest de navegador, pero no en Node CI).
5. Prueba real en dos pestañas Android y prueba de migración v2→v3 con pestaña v2 abierta.
6. Vigilar las bases temporales residuales tras interrupciones; no borrar automáticamente bases que puedan estar activas.

## 7. Criterio de release
No declarar estable v0.3.0 solo por CI. El criterio de aceptación propuesto:
- CI verde sobre el commit candidato.
- Migración real en Chrome Android, incluyendo cierre de conexión por versionchange.
- Dos pestañas reales: una guarda y la otra rechaza la cabeza obsoleta sin pérdida.
- Cold start offline real desde icono/Chrome.
- Panel y flujo de parches utilizables en el Galaxy A05, sin errores de interacción ni layout.
- Regresión de proyectos, snapshots, restore, ZIP y aprendizaje.
- Ninguna pérdida de datos reproducible.
La exportación de memoria de aprendizaje puede seguir fuera de alcance de v0.3.0 si se documenta claramente que las lecciones/propuestas no se incluyen en ZIP de proyecto.

## Conclusión
La revisión de DeepSeek detectó preguntas útiles, pero cuatro riesgos concretos quedan refutados por el código actual: importZip sin CAS, updateProposalStatus no atómico, falta de onversionchange en la rama v2 inspeccionada y XSS por innerHTML en learning-ui.js. La protección de patchReject también está presente.
Los riesgos que sí merecen trabajo son el comportamiento real entre pestañas/dispositivo, la claridad de los errores posteriores al commit, la procedencia de las lecciones y la UX de versionchange. No se modificó main ni código de producción durante esta auditoría.


## 8. Pruebas adicionales derivadas de esta revisión

Se añadieron dos pruebas a la suite Node:
1. `importZip` rechaza una cabeza esperada obsoleta y conserva la versión concurrente. La prueba genera un backup de la versión inicial, guarda una versión posterior y luego intenta importar usando la cabeza inicial. Comprueba que la importación falla, el historial sigue con dos versiones y el contenido concurrente permanece intacto.
2. Dos solicitudes simultáneas de la misma transición `proposed → approved-for-preparation`: solo una debe confirmarse; la segunda debe ser rechazada porque la transición ya no es válida. Comprueba estado final, historial y revisión.

La primera formulación de la segunda prueba enfrentó aprobación con rechazo y falló porque el modelo permite legítimamente `proposed → approved-for-preparation → rejected`. No era un defecto del código: la prueba había supuesto incorrectamente que esas transiciones eran incompatibles. Se corrigió para probar dos aprobaciones duplicadas.

**CI #267**, ID 47881326529, commit 4e7fc3485a5b0bcaa5211f523517707df9ddf156: success; **52 tests, 52 pass, 0 fail**.
https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47881326529

La prueba de importZip en CI cubre una cabeza esperada obsoleta. El escenario más específico «otra pestaña guarda mientras verifyZip está en curso» sigue presente en selftest.js y debe repetirse en Chrome Android; no afirmar que CI Node haya ejecutado ese escenario exacto.
