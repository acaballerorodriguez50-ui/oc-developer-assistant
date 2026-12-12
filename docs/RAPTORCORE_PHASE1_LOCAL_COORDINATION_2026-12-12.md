# RaptorCore — Fase 1: coordinación local

**Estado:** primera implementación aislada; pendiente de revisión e integración.  
**Rama base:** `work/raptor-ai-integration-2026-12-11`

## Alcance implementado

Se añadió un coordinador de tareas interno a `createRaptorCore()` con estas operaciones:

- `executeTask({type, run, signal})`: ejecuta una tarea local y devuelve su resultado.
- `cancelTask(id)`: solicita cancelar una tarea activa.
- `getTaskStatus(id)`: devuelve un resumen del estado.
- `getExecutionTrace()`: devuelve los eventos técnicos recientes.

El razonamiento local existente (`reasonAboutIssue`) pasa ahora por el coordinador. La función original de aprendizaje sigue siendo responsable del razonamiento y de su memoria; no se ha duplicado.

## Estados

- `running`: ejecución activa.
- `cancelling`: se solicitó cancelar; el servicio todavía puede estar terminando.
- `completed`: ejecución finalizada correctamente.
- `failed`: ejecución fallida.
- `cancelled`: ejecución interrumpida por cancelación.

La cancelación es cooperativa: la función ejecutada debe respetar la señal `AbortSignal`. No se promete detener código que ignore esa señal.

## Límites de recursos

- Máximo de 8 tareas activas por instancia.
- Historial de hasta 50 tareas; se eliminan primero los registros terminados más antiguos.
- Registro de hasta 100 eventos recientes.
- No se guardan automáticamente argumentos, archivos ni resultados de las tareas en el historial.
- Los mensajes de error se reducen y pasan por la redacción de secretos existente.

## Límites de seguridad

- El coordinador no escribe archivos ni acepta propuestas.
- No transmite información a proveedores externos.
- No reemplaza IndexedDB, el sistema de versiones ni el motor de aprendizaje.
- No persiste tareas después de cerrar la aplicación.
- La consulta externa y sus permisos permanecen sin cambios en esta fase.

## Pruebas añadidas

Se añadieron pruebas para:
1. Ejecución y estados de una tarea local.
2. Ausencia de resultados privados en la trazabilidad.
3. Solicitud y resultado de cancelación.
4. Integración del razonamiento local con el coordinador.
5. Rechazo de tareas ya canceladas antes de comenzar.

La suite y la compilación Pages sin publicar deben pasar en CI antes de considerar aceptable esta pieza.

## Próximo paso

Revisar los contratos de tareas y su integración con el resto de servicios locales. No ampliar el coordinador para gestionar escrituras, versiones o proveedores externos hasta diseñar y probar sus permisos específicos.
