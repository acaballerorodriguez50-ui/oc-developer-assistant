# COORDINACIÓN ENTRE RAMA SECUNDARIA UI Y RAMA DE APRENDIZAJE
Fecha: 2026-12-07
Destinatario: equipo de trabajo de work/v0.3.0-raptor-predator-ui
Estado: INFORMACIÓN Y TAREAS; NO AUTORIZA MERGE

## Contexto técnico que debe respetarse
La rama de aprendizaje work/v0.3.0-raptor-learning alcanzó el commit f33acef2a87a12f13b0790a80c6d792181125719 y CI #345 SUCCESS: npm run check superado, npm test 66/66, 0 fallos, 0 omitidas.
Las correcciones incluyen validación estricta de procedencia para patch-accept generadas por Raptor, referencia de versión resultante, contexto con versión base/número/archivo y huella SHA-256 válida. Se conserva compatibilidad histórica de author raptor.

La antigua candidata work/v0.3.0-raptor-reconciliation-ready no contiene esos cambios: su learning.js y tests son anteriores. Su CI #334 fue exitoso sobre el código antiguo y no certifica la nueva base. Además, index.html tenía duplicada la referencia a raptor.css.

## Qué se solicita a la rama secundaria
1. Mantener su responsabilidad limitada a la capa visual: index.html, raptor.css, manifest.json, raptor-mark.svg y, si resulta imprescindible, ajustes mínimos de precache en sw.js.
2. No copiar ni revertir learning.js, tests/learning.test.js, app.js, db.js ni otros módulos técnicos desde su estado antiguo.
3. Antes de proponer una reconciliación, comparar siempre contra el HEAD actual de work/v0.3.0-raptor-learning, no contra snapshots antiguos.
4. Verificar que el HTML conserva todos los IDs que consume la lógica; no rediseñar ni renombrar IDs sin una comprobación cruzada.
5. Mantener CSS separado de la lógica, sin frameworks, CDN, fuentes externas ni dependencias pesadas.
6. Mantener paleta Depredador Tecnológico: obsidiana/grafito, rojo reactor para acciones/alertas, cian para foco/indicadores y verde solo para estados adecuados. Priorizar legibilidad y rendimiento móvil.
7. Corregir y probar duplicaciones de hojas de estilo, sintaxis CSS, responsive, controles táctiles, focus-visible, reduced-motion y forced-colors.
8. Si se modifica sw.js, revisar versión de caché, precache y límites de alcance; nunca borrar datos IndexedDB como parte de una actualización visual.
9. No fusionar ramas ni modificar main, la rama learning o producción.

## Rama de integración independiente ya preparada
Se ha creado work/v0.3.0-raptor-reconciled-learning-ui desde el commit f33acef. Incorpora index.html, raptor.css, manifest.json y raptor-mark.svg de la candidata visual; elimina la referencia duplicada a raptor.css y eleva la caché del SW r48 a r49.
Esta rama es la candidata de revisión integrada. No se pide a la rama secundaria que la sobrescriba ni que haga merge. Su función es revisar su capa visual frente a esta base y comunicar cualquier corrección mínima mediante propuesta documentada.

## Pendientes de validación
- CI completo sobre el HEAD integrado: YA SUPERADO en run #363 (47928767504), SUCCESS; npm run check y 66/66 pruebas, 0 fallos, 0 omitidas. Enlace: https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47928767504.
- Auditoría de IDs HTML frente a JS.
- Comprobación de CSS sin secuencias literales escapadas ni errores de sintaxis.
- Precache y actualización SW r48→r49.
- Pruebas físicas Android/Chrome: visual, táctil, offline, persistencia y actualización.
- Informe de DeepSeek antes de considerar aprobación.

## Límites de autoridad
Este documento informa y coordina. No autoriza merge, publicación, modificación de main, declaración de estabilidad ni cambios fuera de la capa visual aprobada.
