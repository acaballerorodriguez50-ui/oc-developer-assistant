# LESSON-001 — Observación de funcionamiento con la página ya abierta y sin conexión

- ID: `RAPTOR-LEARN-001`
- Estado: `experimental`
- Tipo: limitación conocida / procedimiento
- Alcance: Raptor Engine 0.3.0, prueba manual en Chrome para Android
- Fecha del informe: 2026-12-07
- Confianza: baja para funcionamiento offline completo; moderada para continuidad de la sesión ya cargada

## Pregunta

¿Raptor puede seguir funcionando cuando se pierde la conexión a internet?

## Observaciones comunicadas por el usuario

- Se activó el modo avión mientras Raptor ya estaba abierto.
- La página no desapareció ni mostró un error de conexión.
- Los botones siguieron respondiendo.
- La barra blanca de progreso que aparece al recargar se detuvo.
- Al recuperar la conexión, la página continuó funcionando.
- El usuario repitió la observación en dos páginas y obtuvo el mismo resultado.

## Qué podemos concluir

La sesión ya cargada permaneció utilizable durante la interrupción de la conexión, según la observación manual.

## Qué NO podemos concluir

Esta prueba no demuestra que:
- Chrome pueda abrir Raptor desde cero sin conexión;
- una recarga completa sin conexión termine correctamente;
- todos los archivos necesarios estén disponibles en caché;
- todas las rutas de navegación funcionen offline;
- los datos se sincronicen remotamente (Raptor todavía no tiene sincronización Git/remota implementada).

La barra de progreso detenida no demuestra por sí sola que el Service Worker haya servido la navegación desde caché.

## Hipótesis y comprobaciones pendientes

1. El documento y los módulos ya cargados pudieron seguir ejecutándose desde memoria.
2. El Service Worker dispone de una caché declarada de recursos de la aplicación, pero falta confirmar una apertura en frío sin conexión.
3. La estrategia de caché debe comprobarse con una prueba controlada de navegación, sin borrar datos ni proyectos.

## Próxima prueba segura

En una sesión futura, con batería suficiente:
1. Confirmar que Raptor abre normalmente con conexión.
2. Cerrar completamente la pestaña/app de Raptor, sin borrar datos ni caché.
3. Activar modo avión.
4. Abrir de nuevo la dirección guardada de Raptor desde Chrome.
5. Registrar si aparece la aplicación completa, si carga recursos y si los controles funcionan.
6. Si falla, recuperar conexión y guardar el mensaje observado.

No repetir ni realizar esta prueba hasta que sea conveniente para el usuario. No borrar IndexedDB, caché ni proyectos como parte de este procedimiento.

## Estado de validación

- Sesión previamente abierta sin conexión: observada como funcional.
- Apertura en frío sin conexión: pendiente.
- Recarga offline: no demostrada.
- Funcionamiento offline completo: no verificado.

## Regla de aprendizaje

No elevar esta lección a `verified` hasta realizar y documentar la apertura en frío sin conexión. Si la prueba falla, conservar este registro y añadir una lección relacionada con el diagnóstico; no reescribir la observación original.
