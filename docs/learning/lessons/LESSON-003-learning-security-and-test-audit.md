# LESSON-003 — Contraste de seguridad y pruebas del aprendizaje

- **ID:** RAPTOR-LEARN-003
- **Estado:** experimental
- **Tipo:** auditoría técnica / procedimiento / limitación conocida
- **Fecha:** 2026-12-07
- **Rama inspeccionada:** `work/v0.3.0-raptor-learning`
- **Relación:** amplía LESSON-002; no la sustituye.

## Propósito

Registrar el contraste entre la segunda revisión de DeepSeek y la inspección directa de los archivos actuales de Raptor. Separar los comportamientos que sí aparecen en el código, las mejoras propuestas y las pruebas que todavía no se han ejecutado.

Esta lección documenta una revisión estática de archivos. No demuestra por sí sola el comportamiento en ejecución ni la calidad final de la interfaz en un dispositivo real.

## Hechos comprobados por inspección

### 1. Rechazo de un parche durante una operación

En `app.js`, el controlador de `patchReject` comienza con:

```js
if(busy)return out('Hay una operación en curso. No se puede rechazar ni cancelar un guardado que ya comenzó; espera a que termine.');
```

Por tanto, en la versión inspeccionada, el rechazo no llama a `clearPatchReview()` cuando `busy` es verdadero. La acusación anterior de que la ausencia de `guard()` implicaba una carrera funcional queda retirada.

**Mejora UX pendiente:** el botón de rechazo sigue apareciendo como un botón normal en `index.html`; conviene deshabilitarlo o reflejar visualmente el estado ocupado. No se ha reproducido una carrera mediante prueba automatizada.

### 2. Estados y consultas de lecciones

En `learning.js`, los estados válidos de lecciones son:

- `experimental`
- `verified`
- `failed`
- `superseded`

La función `findRelevantLessons()` excluye `failed` y `superseded`. La función `findHistoricalLessons()` consulta esos dos estados por separado. `learning-ui.js` presenta etiquetas legibles para los estados.

**Endurecimiento recomendado:** usar una lista positiva explícita (`experimental` y `verified`) en la consulta de recomendaciones, para que un estado futuro o desconocido no se recomiende por accidente.

La transición a `superseded` debe exigir `supersededBy`; el historial debe conservar todas las transiciones y no truncar automáticamente entradas.

### 3. Estados de propuestas

Los estados exactos definidos en `learning.js` son:

- `proposed`
- `approved-for-preparation`
- `rejected`
- `prepared`
- `validated`
- `failed`

No se usan los nombres `pending`, `approved` o `applied` propuestos en el diseño de revisión. Las transiciones permitidas están definidas en el mapa `NEXT`. En particular, aprobar significa autorizar la preparación, no aplicar automáticamente un cambio.

### 4. Panel de aprendizaje

`index.html` contiene `section id="learningPanel"`; `learning-ui.js` busca ese elemento e inicializa el panel. La existencia del contenedor y del código de interfaz no equivale a una validación visual o táctil en Android.

### 5. Límites y privacidad actuales

En `learning.js` se observaron estos límites:

- Máximo global de 500 lecciones y 500 propuestas.
- Máximo de 150 registros por proyecto en cada almacén.
- Título: 120 caracteres; resumen: 600; problema: 2000; observaciones/hipótesis/solución/pruebas: 3000; referencias: hasta 20 entradas de 300 caracteres.

Hay una función de redacción de secretos que reconoce ciertos formatos de claves privadas, tokens y credenciales. También guarda nombres de campos afectados en `redactedFields`. No equivale a la política más amplia propuesta por DeepSeek: no se observó un registro detallado de patrón y cantidad, ni cobertura demostrada de correos, IP o rutas personales.

La validación de `verified` exige observaciones, pruebas descritas y un registro estructurado de ejecución real con resultado, fecha, entorno y evidencia. Los campos actuales no constituyen todavía un esquema completo de procedencia y evidencia.

### 6. Pruebas existentes revisadas

- `tests/patch.test.js` contiene pruebas de preparación de parches, incluidos fragmentos ambiguos, rutas peligrosas, solapamientos y operaciones secuenciales.
- `tests/vcs-metadata.test.js` valida metadatos e integridad de instantáneas, pero no contiene una prueba directa de rechazo de `commit()` con `expectedHeadId` obsoleto.
- No se identificaron en los archivos inspeccionados pruebas específicas de `learning.js` para estados, aislamiento entre proyectos, límites o migración v2→v3.

La inspección de los archivos de prueba no sustituye a ejecutar la suite ni demuestra que no existan pruebas en otros lugares.

## Mejoras propuestas, aún no implementadas

1. Deshabilitar visualmente el botón «Rechazar» mientras `busy` sea verdadero.
2. Filtrar recomendaciones por lista positiva de estados admitidos.
3. Exigir `supersededBy` al sustituir una lección y conservar un historial de transiciones auditable.
4. Exigir evidencia estructurada para verificar lecciones; diferenciar pruebas documentadas de pruebas realmente ejecutadas.
5. Revisar límites por proyecto/globales y establecer una política de archivo manual sin borrado automático.
6. Ampliar la redacción de datos sensibles y registrar qué campos se redactaron sin conservar los valores originales.
7. Añadir pruebas directas de CAS obsoleto, commits concurrentes, flujo aceptar/rechazar, estados del aprendizaje, aislamiento y migración v2→v3.
8. Mantener las pruebas de dos pestañas y de dispositivo real como una capa distinta de las pruebas unitarias.

Los límites numéricos y patrones concretos sugeridos por DeepSeek son propuestas de diseño, no requisitos aprobados ni valores que deban copiarse sin medir el uso real.

## Plan de pruebas recomendado

### Automatizables en la suite de Node

- Un `expectedHeadId` obsoleto debe hacer fallar el commit y conservar intacta la cabeza vigente.
- Dos commits con el mismo `expectedHeadId` deben producir exactamente un éxito y un rechazo.
- `findRelevantLessons` debe devolver solo lecciones experimentales o verificadas.
- `findHistoricalLessons` debe recuperar fallidas y sustituidas.
- Las lecciones y propuestas de un proyecto no deben aparecer en otro.
- Las transiciones inválidas deben rechazarse.
- La migración v2→v3 debe crear los almacenes nuevos y conservar los datos anteriores.

### Pruebas de integración y navegador

- Aceptar un parche crea una sola versión coherente y limpia la revisión.
- Rechazar un parche no crea una versión.
- Rechazar durante un guardado ocupado no muestra un falso rechazo ni altera el commit en curso.
- Dos pestañas reales no pueden confirmar escrituras con la misma cabeza antigua.
- La migración con otra pestaña abierta debe manejar correctamente el bloqueo/versionchange.

### Pruebas en Android real

- Comprobar interacción táctil, estados ocupados y legibilidad del panel.
- Confirmar apertura offline en frío por separado de la continuidad de una sesión ya abierta.

## Invariantes que deben conservarse

- Ninguna lección fallida o sustituida se recomienda como vigente.
- El historial de fallos se conserva; no se borra automáticamente.
- Una aprobación para preparar no autoriza aplicar.
- La autorización humana debe ser explícita y limitada al cambio mostrado.
- La integridad de archivos no demuestra que la aplicación funcione.
- No declarar una prueba superada si no se ejecutó y registró su resultado.
- No cambiar `main`, publicar ni fusionar sin autorización expresa.

## Resultado y confianza

**Resultado:** revisión estática contrastada con los archivos actuales de la rama indicada. Se confirma la retractación de `patchReject`, el filtrado actual de lecciones históricas, los nombres exactos de estados de propuestas y la existencia del contenedor del panel. Se identifican brechas de pruebas, procedencia, retención e historial.

**Confianza:** alta para los nombres y fragmentos inspeccionados; media para el comportamiento de interfaz que requiere ejecución; no evaluada para pruebas no ejecutadas.

**Pendiente:** implementar únicamente después de priorizar y añadir pruebas que demuestren cada cambio. Esta lección permanece `experimental`.
## Primera tanda de pruebas automatizadas — 2026-12-07

Se añadieron pruebas ejecutables a la rama de aprendizaje. Para proporcionar IndexedDB en Node sin depender del navegador, se incorporó `fake-indexeddb` como dependencia de desarrollo y se actualizó GitHub Actions para instalar las dependencias antes de ejecutar la suite.

### Pruebas nuevas

Archivo `tests/vcs-cas.test.js`:

1. Un commit con `expectedHeadId` obsoleto se rechaza y conserva la versión vigente.
2. Dos commits concurrentes con la misma cabeza producen exactamente un éxito y un rechazo.
3. Un `expectedHeadId` perteneciente a otro proyecto se rechaza.

Archivo `tests/learning.test.js`:

4. Las recomendaciones excluyen lecciones `failed` y `superseded`, mientras el historial las conserva.
5. Las lecciones de un proyecto no aparecen en las recomendaciones de otro.
6. Las propuestas se listan únicamente dentro de su proyecto.

### Resultado ejecutado

- **GitHub Actions:** ejecución #198.
- **Commit probado:** `048cd46f02cafabf12baef5ad2dc0b4f2fec972c`.
- **Resultado:** `success` — 38/38 pruebas superadas, 0 fallidas.
- **Pasos:** instalación de dependencias, comprobación de sintaxis y suite automatizada, todos completados correctamente.
- **Alcance:** las seis pruebas nuevas y la suite existente pasaron en el entorno CI de GitHub.

Ejecución: https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47877029413

### Límites de esta evidencia

Estas pruebas usan `fake-indexeddb`: demuestran la lógica de las transacciones y del CAS bajo el simulador, no la coordinación real entre pestañas del navegador. Tampoco prueban todavía la aceptación/rechazo de parches a través del DOM, la migración v2→v3, la apertura offline en frío ni la interfaz táctil en Android.

**Estado de la lección:** continúa `experimental`. La ejecución verde es evidencia de esta tanda concreta, no una validación total del sistema.

La primera ejecución conjunta detectó dos fallos en los datos sintéticos de las pruebas: las lecciones marcadas como `verified` no incluían el comprobante estructurado `testRun` que exige el código actual. Se corrigieron los fixtures para aportar evidencia sintética explícita y se volvió a ejecutar toda la suite. La ejecución #198 terminó con 38/38 pruebas superadas. Este ajuste no modificó la lógica de producción.


## Seguimiento de implementación posterior a esta auditoría

En la rama se incorporaron las siguientes defensas:
- `findRelevantLessons` usa una lista positiva de estados activos (`experimental` y `verified`); las lecciones `failed` y `superseded` solo se muestran en el bloque histórico.
- Una lección solo puede pasar a `superseded` si referencia otra lección existente, activa y del mismo ámbito o reutilizable.
- El historial de lecciones y propuestas ya no trunca automáticamente sus entradas más antiguas.
- Marcar una lección como `verified` exige un registro estructurado de ejecución real: resultado superado, fecha, entorno y evidencia. Un texto que solo describa pruebas no basta.
- El formulario recoge esos datos y el panel no ofrece verificación si faltan.
- El botón de rechazo de patch se deshabilita visualmente mientras una operación protegida está ocupada; la comprobación de `busy` permanece como defensa adicional.
- Se añadieron pruebas al autodiagnóstico del navegador para estados históricos, credenciales redactadas y enlaces de sustitución.

La suite CI confirma sintaxis y 32 pruebas Node superadas. Las nuevas pruebas del autodiagnóstico del navegador todavía no se han ejecutado en Chrome Android; por ello estas mejoras siguen pendientes de validación de integración y no convierten esta lección en verificada.


## Segunda tanda de pruebas — flujo de parches y corrección de fecha

En la revisión posterior se añadió tests/patch-flow.test.js con tres escenarios:
1. Preparar y rechazar una propuesta no modifica los archivos ni crea una versión.
2. Aceptar guarda una nueva versión, relee el contenido y compara las huellas de todos los archivos.
3. Una propuesta basada en una cabeza antigua se rechaza si otra escritura ya avanzó el proyecto; la versión concurrente permanece intacta.

La primera ejecución de esta tanda (CI #214, commit 8522ce224b29408742e00256c547fec1d9b33093) falló. El log mostró que la validación de fechas de testRun en learning.js tenía barras invertidas duplicadas en la expresión regular, por lo que una fecha ISO válida no pasaba. Se corrigió el patrón y se ejecutó la suite completa.

**Resultado posterior:** GitHub Actions run #216, ID 47878077698, commit 72618dfa9e53abf171fa28c506080dd44962e0df: 48 pruebas, 48 superadas, 0 fallidas. La comprobación de sintaxis también pasó.

Enlace: https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47878077698

**Alcance:** las pruebas de patch verifican el flujo de datos y CAS mediante fake-indexeddb. No prueban todavía el DOM real, los gestos táctiles, dos pestañas del navegador ni el dispositivo Android. La lección continúa experimental.


## Tercera tanda — migración IndexedDB v2→v3

Se añadió tests/db-migration.test.js. Las dos pruebas crean una base v2 aislada con registros antiguos y luego abren la base mediante el módulo actual (v3):
1. Comprueba que se conservan proyectos, snapshots y metadatos, y que se crean los almacenes lessons y proposals vacíos.
2. Comprueba que los almacenes nuevos aceptan escrituras y que los registros antiguos siguen disponibles.

**Resultado CI #219:** 50/50 pruebas superadas, 0 fallidas, commit 85945d50b03b7fb82cade0ca713f83daf0d0f98f.
https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47878743970

**Límite:** fake-indexeddb demuestra la lógica de migración en pruebas Node, pero no sustituye una actualización real de Chrome Android, ni verifica el comportamiento de versionchange/blocked con pestañas reales. La migración en dispositivo sigue pendiente.
