# RaptorCore — Fase 1: coordinación local

**Estado:** primera implementación aislada; pendiente de revisión e integración.  
**Rama base:** `work/raptor-ai-integration-2026-12-11`

## Alcance implementado

Se añadió un coordinador de tareas interno a `createRaptorCore()` con estas operaciones:

- `executeTask({type, run, signal, onTaskCreated})`: ejecuta una tarea local y devuelve su resultado. `onTaskCreated` recibe una instantánea no sensible justo al iniciar la tarea.
- `cancelTask(id)`: solicita cancelar una tarea activa.
- `getTaskStatus(id)`: devuelve un resumen del estado.
- `getExecutionTrace()`: devuelve los eventos técnicos recientes.

El razonamiento local existente (`reasonAboutIssue`) pasa ahora por el coordinador. La función original de aprendizaje sigue siendo responsable del razonamiento y de su memoria; no se ha duplicado.

El análisis estático del proyecto también se ejecuta como tarea `local-analysis` mediante `executeTask`. El analizador comprueba la señal de cancelación durante el recorrido y cede el control al navegador cada 16 archivos para que la cancelación pueda procesarse. La interfaz permite solicitar la cancelación y muestra el resultado como cancelado sin modificar archivos. La generación de propuestas también se ejecuta como tarea `proposal-generation`; su señal se propaga a las tareas hijas `local-reasoning`, de modo que cancelar la operación principal interrumpe el razonamiento cooperativo pendiente. Las propuestas completadas antes de cancelar se conservan en la memoria de aprendizaje; no se modifica el proyecto.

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
- La interfaz comprueba que el proyecto y la versión analizada sigan siendo los actuales antes de mostrar el resultado o iniciar propuestas.
- La generación de cada propuesta vuelve a comprobar la vigencia después del razonamiento y antes de persistirla; si el proyecto cambió, se detiene y no guarda una propuesta obsoleta.
- La generación de propuestas es una tarea coordinada cancelable; la cancelación se propaga a los razonamientos locales hijos. Los registros de propuestas ya completados se conservan, pero no se escriben archivos del proyecto.
- No transmite información por sí mismo: la consulta externa solo envía la vista previa aprobada y mantiene la autorización explícita existente.
- La cancelación de consultas externas se propaga al enrutador y al transporte mediante `AbortSignal`; el proveedor debe respetar la señal para detener el trabajo remoto.
- No reemplaza IndexedDB, el sistema de versiones ni el motor de aprendizaje.
- No persiste tareas después de cerrar la aplicación.
- No se conectó ni activó ningún proveedor; la pasarela continúa sin configurarse.

## Pruebas añadidas

Se añadieron pruebas para:
1. Ejecución y estados de una tarea local.
2. Ausencia de resultados privados en la trazabilidad.
3. Solicitud y resultado de cancelación.
4. Integración del razonamiento local con el coordinador.
5. Rechazo de tareas ya canceladas antes de comenzar.
6. Registro de consultas externas en el coordinador común y devolución de su identificador.
7. Cancelación de una consulta externa sin continuar con el proveedor de respaldo.
8. Disponibilidad del identificador de tarea antes de que termine el transporte.
9. Cancelación cooperativa del análisis estático durante el recorrido de archivos.
10. Rechazo de una propuesta si la versión de origen deja de estar vigente durante el razonamiento.
11. Propagación de cancelación desde la generación de propuestas a su razonamiento local hijo.
12. Rechazo inmediato del razonamiento local cuando recibe una señal ya cancelada.

La suite y la compilación Pages sin publicar deben pasar en CI antes de considerar aceptable esta pieza.

## Próximo paso

Continuar integrando operaciones locales que se beneficien del ciclo común, sin trasladar al coordinador la propiedad de archivos ni del versionado. La coordinación del análisis y la protección frente a propuestas obsoletas ya están cubiertas por pruebas automatizadas; falta seguir ampliando la cobertura de tareas y validar los contratos de extremo a extremo. Las escrituras y versiones siguen fuera del coordinador. La consulta externa está integrada a nivel de coordinación, pero no se ha conectado a un proveedor real.
