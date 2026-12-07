# Informe técnico para DeepSeek — Raptor Engine v0.3.0
Fecha de corte: 7 de diciembre de 2026
Repositorio: acaballerorodriguez50-ui/oc-developer-assistant
Rama examinada: work/v0.3.0-raptor-learning
HEAD probado por CI: 3cc7761857d01ec17abb5b2d9933e4889af7825c
Caché del Service Worker: oc-dev-0.3.0-r46
Producción/main: no se ha fusionado esta rama de trabajo ni se ha publicado release. Al cierre, main se verificó restaurada exactamente al SHA original 714d7e86cd3649cd16c2cab37e5fe1254dfa934f. No contiene los cambios de esta rama. Este informe y las pruebas nuevas permanecen en la rama de aprendizaje.

## 1. Objetivo y contexto
Raptor es una PWA local-first para organizar proyectos, conservar versiones, inspeccionar archivos, analizar señales técnicas y mantener memoria de aprendizaje supervisada. No es todavía un programador autónomo ni un agente que genere y ejecute código libremente. El usuario trabaja desde un Samsung Galaxy A05 Android, Chrome y GitHub móvil; no dispone de PC y necesita una interfaz simple, tolerante a conectividad lenta y con funcionamiento offline.

Principio rector: construir herramientas que faciliten crear, no herramientas que se conviertan en obstáculo. Priorizar utilidad, estabilidad, seguridad, continuidad y mantenimiento mínimo.

## 2. Arquitectura y capacidades implementadas
- PWA con HTML/CSS/JavaScript, Service Worker e IndexedDB.
- Centro de proyectos: crear, abrir y organizar proyectos.
- Versionado local por snapshots, historial, comparación y restauración creando una nueva versión; conservación de versiones anteriores.
- Copias ZIP con manifiesto, comprobación de integridad y restauración/importación condicionada por la cabeza actual.
- Protección de concurrencia CAS en commits: expectedHeadId se verifica dentro de la transacción.
- Explorador de archivos y analizador heurístico local.
- Preparación de cambios de texto exactos: hash esperado, coincidencia no ambigua, detección de rutas peligrosas/archivos binarios, vista previa/diff y aprobación explícita.
- Sistema de aprendizaje local: IndexedDB v3, almacenes lessons/proposals, separación por proyecto y conocimiento reutilizable, estados experimental/verified/failed/superseded, propuestas heurísticas, límites, redacción parcial de secretos, historial y consulta manual para DeepSeek/Claude.
- Al aceptar un patch, se guarda una versión nueva, se relee y se comprueba integridad; se registra una lección experimental y se bloquea su verificación hasta ejecutar pruebas funcionales.
- Autodiagnóstico integrado.

## 3. Trabajo y pruebas recientes
Se añadieron pruebas para expectedHeadId obsoleto, dos commits concurrentes con la misma cabeza, cabeza de otro proyecto, aislamiento de lecciones/propuestas y separación entre recomendaciones activas e historial.

Nuevo archivo tests/patch-flow.test.js:
1. Preparar y rechazar una propuesta no modifica historial ni archivos.
2. Aceptar guarda una versión nueva, relee archivos y comprueba hashes/árbol de integridad; conserva archivos no modificados.
3. Si la propuesta se basa en una versión antigua y otro commit gana, el patch obsoleto se rechaza y conserva la versión concurrente.

### Hallazgo real corregido
La suite ampliada reveló que learning.js tenía un patrón de expresión regular de fecha con barras invertidas duplicadas. Eso rechazaba un testRun con fecha ISO válida. Se corrigió el patrón a la expresión JavaScript correcta para YYYY-MM-DD. La ejecución CI #214 falló y mostró el defecto; después de la corrección se ejecutó toda la suite. No ocultar el primer fallo.

### Resultado CI actual
GitHub Actions run #223, ID 47878743970:
https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47879810202
Commit probado: 3cc7761857d01ec17abb5b2d9933e4889af7825c
Resultado: success; 50 tests, 50 pass, 0 fail. La suite incluye pruebas del flujo de parches, memoria de aprendizaje, aislamiento entre proyectos, límites, redacción, semillas y migración v2→v3; también cubre conservación de proyectos/snapshots/metadatos y creación/escritura de lessons/proposals.
Es evidencia en Node + fake-indexeddb; no demuestra comportamiento real en Chrome Android ni bloqueos/versionchange entre pestañas reales.

## 4. Evidencia previa en dispositivo
Autodiagnóstico Android reportado para Raptor v0.3.0: 94 aprobadas, 0 fallidas, 1 aviso, 0 sin comprobar. El aviso indicaba que bases temporales no se eliminaban automáticamente porque otras pestañas/pruebas podrían usarlas; no borrarlas manualmente.
La sesión ya abierta continuó funcionando al desconectar la red; no se demostró apertura en frío desde cero sin conexión. Este resultado precede a los cambios recientes y debe repetirse en el candidato final.

## 5. Límites que no deben darse por resueltos
- fake-indexeddb no demuestra coordinación entre pestañas reales ni todos los detalles del IndexedDB del navegador.
- No se ha completado prueba de migración real v2→v3 con datos previos y pestañas abiertas.
- No se ha probado el flujo completo mediante DOM/táctil en Chrome Android.
- La apertura offline en frío no está demostrada.
- Lecciones/propuestas aún no están incluidas en ZIP de backup; exportación/restauración portable pendiente.
- Redacción de secretos es parcial y basada en patrones; no garantiza detectar toda información sensible.
- Propuestas del analizador son heurísticas y pueden ser incorrectas.
- No existe integración automática con DeepSeek/Claude/ChatGPT; el contexto se copia manualmente.
- No existe compilación/ejecución de proyectos, generación autónoma desde lenguaje natural, Git sync remoto ni sincronización nube.
- No se ha completado revisión visual/accesible del panel en el A05.
- No declarar v0.3.0 estable solo por CI verde.

## 6. Próximas pruebas priorizadas
1. Dos pestañas reales: ambas leen misma cabeza; una guarda; la otra intenta guardar con expectedHeadId antiguo y debe ser rechazada sin pérdida.
3. Chrome Android: flujo preparar/aceptar/rechazar, toque repetido y estado busy.
4. Repetir autodiagnóstico Android en el build actual.
5. Offline frío: cerrar completamente, activar modo avión, abrir desde icono/Chrome y comprobar recursos/cache/datos.
6. Exportación/restauración de lessons/proposals con versión de esquema, validación y política de privacidad.
7. Revisar seguridad de ZIP, límites, redacción, importación y almacenamiento.
8. Regresión completa de proyectos, snapshots, restauración, backup, analyzer y learning.
9. Solo después, evaluar estabilidad y preparar release candidate.

## 7. Preguntas para revisión crítica independiente
- ¿CAS cubre todos los puntos de escritura (commit, importZip, restore y cambios de estado) o hay rutas sin expectedHeadId obligatorio?
- ¿Qué escenarios transaccionales pueden dejar registros huérfanos aunque no pierdan datos?
- ¿La migración v2→v3 conserva stores, índices, datos y compatibilidad con tabs antiguas?
- ¿Qué riesgos introduce exportar lessons/proposals en ZIP y cómo evitar importar memoria de otro proyecto o sobrescribirla?
- ¿Qué pruebas adicionales tienen mayor valor para Android con RAM/almacenamiento limitados?
- ¿Qué afirmaciones deben rebajarse por falta de evidencia real?
- ¿Qué defectos merecen bloquear el release?

Separar defectos reproducibles, riesgos plausibles, mejoras recomendables y preferencias. No proponer reescrituras amplias sin demostrar necesidad. No modificar main ni producción.