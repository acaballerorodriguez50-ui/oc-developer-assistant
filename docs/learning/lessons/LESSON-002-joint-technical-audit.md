# LESSON-002 — Auditoría técnica conjunta con revisión crítica entre asistentes

- ID: `RAPTOR-LEARN-002`
- Estado: `experimental`
- Tipo: procedimiento / calidad de ingeniería / limitación conocida
- Alcance: Raptor Engine 0.3.x, rama `work/v0.3.0-raptor-learning`
- Fecha del informe: 2026-12-07
- Fuentes: auditoría aportada por DeepSeek y contraste técnico previo de ChatGPT
- Confianza: alta en la corrección del diagnóstico TOCTOU según la inspección descrita; media en los demás hallazgos hasta reproducirlos y ejecutar pruebas

## Propósito

Registrar una auditoría realizada mediante revisión independiente y contraste entre asistentes. La lección principal no es que un asistente tenga autoridad, sino que los diagnósticos deben compararse con la versión exacta del código y corregirse cuando la evidencia los contradiga.

## Correcciones expresas de diagnósticos anteriores

DeepSeek retiró dos hallazgos anteriores después de contrastarlos con el código de la rama:

1. **TOCTOU en `patchAccept`: retirado para esta rama.** Según la inspección comunicada, `patchAccept` pasa `p.baseVersionId` a `V.commit`, y `V.commit` compara `expectedHeadId` con la cabeza actual dentro de la transacción IndexedDB que realiza las escrituras. La comprobación transaccional es la barrera de concurrencia; la comprobación previa de `patchAccept` es redundante y sirve para informar antes. No extrapolar esta conclusión a otras rutas de escritura sin auditarlas.
2. **Conteo de coincidencias solapadas en `patch.js`: retirado.** El bucle actual avanza de uno en uno y, según el informe, la prueba de `aaa` / `aa` cubre el caso.

Estas retractaciones deben conservarse como historial de auditoría, no borrarse ni presentarse como defectos actuales.

## Hallazgos comunicados que requieren seguimiento

### A. Rechazo de una propuesta durante una aceptación

DeepSeek informó que `patchReject` no está envuelto en `guard()` y que podría limpiar la propuesta mientras una aceptación ya iniciada continúa hasta guardar el cambio.

**Resultado de la inspección de la rama:** `patchAccept` sí está envuelto en `guard()`, que establece `busy=true` de forma síncrona antes de su primer `await`. `patchReject` comprueba `busy` antes de limpiar la propuesta y se detiene si una aceptación ya comenzó. Si el rechazo ocurre primero, limpia `pendingPatch` y la aceptación posterior no encuentra una propuesta. Por tanto, la ausencia de `guard()` en el botón de rechazo no demuestra por sí sola una carrera; la protección explícita observada parece cubrir el orden de eventos descrito.

**Estado:** no se ha confirmado un defecto en el código inspeccionado. Mantener como comprobación manual pendiente en la interfaz real, sin cambiar la función solo para añadir un wrapper redundante.

### B. Filtrado de lecciones por estado

DeepSeek informó que `findRelevantLessons` puntúa etiquetas/extensiones sin excluir lecciones `failed` ni `superseded`. Si se confirma, las lecciones fallidas o sustituidas podrían aparecer como recomendaciones vigentes.

**Acción propuesta:** conservar esos registros en el historial, pero excluirlos de las recomendaciones activas por defecto. Si se muestran en una vista histórica, identificarlos claramente como fallidos o sustituidos y no presentarlos con la misma autoridad que una lección vigente. Añadir pruebas específicas para cada estado.

**Estado:** hallazgo reportado por auditoría; pendiente de prueba automatizada y reproducción en la versión exacta.

### C. Retención, tamaño y redacción

La auditoría informa que el almacenamiento de aprendizaje carece de una política completa de retención, límites globales y redacción de datos sensibles antes de persistir. Los campos de texto tienen límites individuales, pero eso no sustituye un presupuesto total de almacenamiento ni una política de privacidad.

**Acción propuesta:** definir límites por proyecto y globales, política de caducidad para registros experimentales, conservación de fallos/sustituciones como historial, y detección/redacción de secretos y datos sensibles antes de guardar o exportar. No eliminar automáticamente los registros fallidos.

**Estado:** riesgo de diseño que debe resolverse antes de ampliar la exportación o el intercambio de lecciones.

### D. Checkpoint previo a restauración

La auditoría describe que `restore` puede crear primero un checkpoint y después fallar la restauración si otra escritura cambia la cabeza. El checkpoint puede quedar como entrada adicional del historial.

**Estado:** efecto secundario potencial, no pérdida de datos confirmada. Documentar el comportamiento y probar la secuencia concurrente antes de decidir si se requiere una transacción única.

## Seguimiento de implementación en la rama de aprendizaje

Tras contrastar el hallazgo B con `learning.js`, se corrigió el filtrado:
- `findRelevantLessons` ya no devuelve lecciones `failed` ni `superseded` como recomendaciones activas.
- `findHistoricalLessons` conserva esos registros y los entrega por separado para mostrarlos solo como advertencias históricas.
- Se añadieron comprobaciones al autodiagnóstico del navegador para distinguir lecciones activas de fallidas/sustituidas.

También se incorporaron límites de memoria (500 lecciones y 500 propuestas en total; máximo 150 registros por proyecto) que detienen nuevas escrituras sin borrar registros existentes, y redacción local de patrones comunes de credenciales antes de persistir texto.

**Estado de estas correcciones:** código incorporado y comprobación de sintaxis/CI superada; las nuevas pruebas del autodiagnóstico aún requieren ejecución en Chrome Android. La auditoría sigue experimental hasta confirmar esas pruebas y resolver los demás puntos pendientes.

## Pruebas que faltan o deben confirmarse

1. CAS: proporcionar un `expectedHeadId` obsoleto a `V.commit` y comprobar que rechaza la escritura sin crear una versión.
2. Concurrencia: dos escrituras desde dos conexiones/pestañas y confirmar que solo una puede confirmar sobre la misma cabeza.
3. Flujo de propuestas: preparar, aceptar y guardar; preparar y rechazar; intentar rechazar mientras una aceptación está ocupada.
4. Aprendizaje: comprobar estados válidos, transiciones de propuestas y filtrado de `failed` / `superseded`.
5. Aislamiento: comprobar que un proyecto no recupera lecciones privadas de otro.
6. Migración: crear una base IndexedDB v2 con datos y comprobar que la actualización a v3 crea `lessons` y `proposals` sin perder los datos anteriores.
7. Restauración: simular una escritura concurrente entre checkpoint y restauración y documentar el resultado.
8. Integración móvil: abrir el panel real en Chrome Android y verificar disposición, controles y persistencia.
9. Offline: probar apertura en frío sin conexión; una sesión que ya estaba abierta no demuestra apertura offline completa.

Las pruebas unitarias/integración de IndexedDB pueden automatizarse en CI con una implementación de prueba adecuada. La concurrencia real entre pestañas, el comportamiento de Chrome Android, la interfaz móvil y la apertura offline en frío requieren pruebas en navegador/dispositivo además de las automatizadas.

## Invariantes que deben mantenerse

- La comparación de cabeza esperada y la escritura de una nueva versión deben permanecer dentro de la misma transacción atómica.
- Ninguna lección puede desencadenar por sí sola un cambio de archivos o un commit.
- La aprobación para preparar un cambio no equivale a autorizar su aplicación.
- Los registros `failed` y `superseded` se conservan para auditoría, pero no se presentan como recomendaciones activas.
- Una lección solo se considera verificada cuando existen resultados de pruebas realmente ejecutadas, con contexto y alcance; texto que simplemente describe pruebas no demuestra su ejecución.
- Las conclusiones deben identificar rama/commit y distinguir hechos observados, inferencias, hipótesis y comprobaciones pendientes.
- No modificar `main`, fusionar ni publicar como consecuencia de esta auditoría.

## Método de revisión conjunta aprendido

1. Identificar la rama y, cuando sea posible, el SHA exacto auditado.
2. Cada revisor analiza el código sin asumir que el otro tiene razón.
3. Para cada hallazgo, registrar archivo, función, condición, consecuencia y reproducción.
4. Contrastar discrepancias con el código de la misma revisión.
5. Diseñar una prueba que pueda confirmar o refutar cada afirmación.
6. Mantener explícitas las retractaciones y los hallazgos pendientes.
7. Solo después de acordar diagnóstico y pruebas, preparar una propuesta de cambio para aprobación humana.

DeepSeek reconoció expresamente que sus diagnósticos anteriores sobre TOCTOU y solapamientos no correspondían al código actual examinado. Esa corrección se considera un resultado positivo del proceso de revisión crítica.

## Próxima acción

Solicitar a DeepSeek una segunda revisión focalizada en: (a) la discrepancia exacta de `patchReject` y `busy`; (b) el filtrado de estados en `findRelevantLessons`; (c) pruebas concretas para CAS, concurrencia, propuestas, aprendizaje, aislamiento y migración; y (d) una política proporcionada de límites, retención y redacción.

No realizar cambios de código hasta resolver estos puntos. Esta lección permanece `experimental` porque los hallazgos y las pruebas pendientes aún no se han reproducido y ejecutado de extremo a extremo.
