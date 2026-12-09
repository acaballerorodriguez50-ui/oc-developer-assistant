# Plan de cierre técnico — Raptor Engine v0.3.0

**Fecha:** 9 de diciembre de 2026  
**Estado:** listo para validación física de la referencia exacta; todavía no autorizado como versión estable ni publicación.  
**Rama documental:** `work/re-v0.3.0-evaluation-baseline`  
**Referencia de código:** `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`  
**Commit de documentación y evaluación:** `f3015a5ab370110480875b935df8e97ff448cbeb`  
**Producción protegida:** `main` — `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.

## 1. Decisión de alcance

La v0.3.0 entra en fase de cierre. No se añadirán CEPT, nuevas funciones de autonomía ni optimizaciones no justificadas. Se corregirán únicamente defectos reproducibles que afecten a los criterios de aceptación de esta versión.

La prueba RE-SPEC-01 sobre la especificación Aegis queda como diagnóstico de una capacidad todavía no implementada. No es un fallo de ejecución de RE ni una condición para cerrar v0.3.0. CEPT se conserva como evolución posterior.

## 2. Referencia correcta: evitar mezclar productos

La rama `candidate/v0.3.0-clean` corresponde al expediente histórico de **O&C Developer Assistant**, con el Centro de Proyectos. Sus pruebas 75/75 y resultados Android no son evidencia de Raptor Engine.

La referencia de Raptor Engine v0.3.0 es el árbol identificado por el commit `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`, conservado en `work/re-v0.3.0-evaluation-baseline`.

La comparación entre `84b5d8f9` y `f3015a5` muestra cambios posteriores únicamente en documentación y perfil; no se modificaron archivos funcionales. Por tanto, la CI #537 probó el código funcional de la referencia identificada.

## 3. Evidencia automatizada disponible

GitHub Actions, workflow **Raptor Engine checks**:

- Ejecución #537; run ID `48195007791`.
- Commit probado: `f3015a5ab370110480875b935df8e97ff448cbeb`.
- Node.js `22.23.5`.
- Comprobación de sintaxis de los 13 archivos JavaScript del script `npm run check`: superada.
- Suite `npm test`: **111 pasadas, 0 fallidas, 0 omitidas**.
- Job `validate`: `success`.

La suite cubre contratos y escenarios automatizados de Analyzer, ARP, migración IndexedDB, Learning Engine, Patch, Service Worker, VCS/CAS, ZIP, nombres y rutas. Los benchmarks de rendimiento son sintéticos e informativos; no certifican rendimiento en Android.

Enlaces:
- [CI #537](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48195007791)
- [Referencia de código](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/commit/84b5d8f9f4d4120380161ec98c897fca1fbc56d3)
- [Estado documental y evaluación](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/tree/work/re-v0.3.0-evaluation-baseline)

## 4. Evidencia física y límites

Hay pruebas Android históricas de ramas anteriores de v0.3.0, incluida apertura en frío sin conexión en Samsung Galaxy A05, Android 10 y Chrome 158 con caché r47. En aquella referencia el autodiagnóstico registró 102 superadas, 4 fallidas y 1 aviso; las cuatro fallas se investigaron como fragilidades de expectativas del propio autodiagnóstico, no como cuatro defectos funcionales demostrados.

Esa evidencia no se transfiere automáticamente al árbol actual: desde entonces cambiaron código, esquema de datos, Learning Engine, Service Worker y pruebas. La referencia actual usa IndexedDB v4 y Service Worker `oc-dev-0.3.0-r53`.

**No se ha demostrado todavía en el teléfono el comportamiento físico de la referencia exacta `84b5d8f9` / árbol funcional probado por #537.** La validación física de esta referencia sigue pendiente.

Tampoco se consideran demostrados:
- escritura concurrente real entre dos pestañas Chrome sobre la misma versión base;
- migración física v2→v4 en Android y escenario de pestaña antigua/versionchange;
- flujo táctil completo de preparar, aceptar y verificar un Patch;
- instalación/actualización y apertura offline con la caché r53 en la referencia exacta;
- almacenamiento físicamente lleno o corte real de energía durante escritura;
- rendimiento con proyectos grandes en el A05.

El autodiagnóstico declara explícitamente algunos de estos escenarios como no comprobados. No se deben marcar como superados por el mero hecho de que CI pase.

## 5. Validación física mínima para el cierre

La prueba debe realizarse en una vista previa HTTPS fijada a un commit exacto y separada de la instalación de producción. Usar un proyecto temporal y no importar datos reales ni ZIP personales.

### A. Arranque y persistencia
1. Abrir la vista previa con conexión.
2. Confirmar que la interfaz identifica Raptor Engine v0.3.0.
3. Abrir Herramientas y revisión y ejecutar Autodiagnóstico.
4. Si Chrome no concedió almacenamiento persistente, solicitar «Proteger mis datos» y repetir.
5. Crear un proyecto temporal y guardar un archivo de prueba.
6. Cerrar Chrome completamente, volver a abrir la vista previa y comprobar que el proyecto y el archivo siguen presentes.
7. Repetir el autodiagnóstico y guardar el resultado completo.

### B. Service Worker y offline
1. Confirmar que el Service Worker informa `oc-dev-0.3.0-r53` y los 16 recursos previstos.
2. Con la vista previa ya cargada y cacheada, activar modo avión.
3. Cerrar completamente Chrome y volver a abrir la misma vista previa.
4. Comprobar que carga la interfaz y se puede leer el proyecto temporal.
5. No declarar offline validado si solo se ve una caché completa; debe completarse la reapertura sin red.

### C. Operaciones esenciales
1. Crear y abrir proyectos temporales separados.
2. Guardar versiones y comprobar que el contenido permanece aislado.
3. Exportar un ZIP, localizar el archivo descargado y utilizar «Comprobar copia guardada».
4. Preparar un Patch en un archivo de prueba, revisar la diferencia, aceptarlo y comprobar la nueva versión.
5. Rechazar otra propuesta y confirmar que no se crea una versión nueva.
6. Si se realiza una prueba de dos pestañas, utilizar solo un proyecto desechable: ambas pestañas deben partir de la misma versión base; exactamente una escritura concurrente debe confirmar y la otra debe recibir conflicto/rechazo sin sobrescribir datos.

No se pedirá al usuario borrar bases temporales ajenas ni datos de otras pestañas. Si el diagnóstico advierte que una base temporal puede pertenecer a otra ejecución, debe conservarse.

## 6. Criterios de decisión

### Cierre técnico recomendado si:
- CI de la referencia exacta sigue en verde.
- Las pruebas físicas esenciales A y B se superan.
- Persistencia, aislamiento, exportación/verificación ZIP y Patch se comportan correctamente.
- No aparecen defectos críticos ni pérdida/corrupción de datos.
- Los escenarios no ejecutados quedan claramente identificados como limitaciones aceptadas, no como pruebas superadas.
- La documentación distingue código probado, pruebas físicas, pruebas históricas y capacidades futuras.

### Si aparece un defecto:
- Reproducirlo con un caso temporal.
- Clasificar gravedad e impacto.
- Corregir solo si pertenece al alcance de v0.3.0.
- Hacer el cambio en rama aislada, conservar recuperación y ejecutar CI.
- Repetir la prueba física afectada.
- No añadir CEPT ni funciones no relacionadas.

## 7. Limitaciones aceptables si se documentan

No bloquean por sí solas el cierre de un prototipo v0.3.0:
- ARP sigue experimental y limitado a lectura selectiva pública.
- Analyzer es heurístico y no demuestra causa raíz.
- Patch prepara y aplica cambios controlados, pero no verifica por sí solo la corrección funcional de un proyecto arbitrario.
- No existe un agente autónomo general ni comprensión semántica de especificaciones complejas.
- No se ha demostrado ejecución segura de proyectos externos arbitrarios.
- No se han probado todos los fallos físicos extremos (almacenamiento agotado, apagado durante escritura).
- H-06 del Service Worker: una pestaña sin controlador inicial puede no mostrar inmediatamente el aviso de actualización; no se ha demostrado pérdida de datos. Debe quedar documentado y revisarse en una versión posterior si no afecta la seguridad de datos.

## 8. Estado y autorización

- Alcance v0.3.0 congelado: sí.
- CEPT fuera de v0.3.0: sí.
- CI #537, 111/111: superada.
- Validación física de la referencia exacta: pendiente.
- Defectos críticos reproducibles en la referencia actual: ninguno demostrado por la evidencia revisada; esto no equivale a ausencia universal de defectos.
- Declaración de versión estable: pendiente del resultado físico y del dictamen final.
- Modificar `main`, fusionar, publicar o desplegar: requiere autorización específica y separada.

**Dictamen actual:** Raptor Engine v0.3.0 tiene una base automatizada sólida y un alcance suficientemente definido. Está listo para una validación física final controlada, pero todavía no debe declararse estable.