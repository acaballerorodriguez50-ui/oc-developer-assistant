# Registro de validación manual Android — 12 de diciembre de 2026

## Alcance de esta anotación

Registro de las comprobaciones comunicadas por el usuario durante la validación de la PWA de Raptor Engine. No sustituye al autodiagnóstico ni afirma que se hayan repetido pruebas anteriores.

## Pruebas realizadas en esta sesión

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Abrir la dirección raíz desde Chrome normal | Superada | El usuario confirmó que la página abrió desde Chrome. |
| Iniciar la aplicación en modo aplicación | Superada | El usuario confirmó que Raptor Engine se abrió normalmente en modo aplicación. |
| Cerrar la aplicación y volver a abrirla desde su icono | Superada | El usuario confirmó que volvió a abrir normalmente. |

Dirección utilizada: `https://work-raptor-core-local-coord.raptor-engine-preview.pages.dev/`.

La prueba confirma el arranque y la reapertura en el dispositivo. No demuestra por sí sola que todos los recursos de la instalación correspondan a un SHA concreto de Git; el usuario no leyó ni comunicó el identificador del build desde el teléfono. La comprobación previa del servidor encontró la raíz, el manifiesto y el service worker con caché `r21`, pero no se debe convertir esa observación del servidor en una afirmación de que el dispositivo ejecutó un SHA específico.

## Pruebas anteriores que no se repitieron

El usuario indicó que ya había realizado la prueba real sin conexión. También constan pruebas anteriores de persistencia entre sesiones y de copia/recuperación ZIP. No se repitieron en esta sesión y no se deben presentar como nuevas pruebas de la instalación r21.

El autodiagnóstico automatizado informa de las comprobaciones que puede ejecutar en el navegador. La prueba offline manual no se convierte en una prueba automatizada por haber sido realizada; por eso puede seguir apareciendo en la lista estática de comprobaciones no automatizadas.

## Comprobaciones pendientes

1. Repetir el autodiagnóstico integrado en la instalación actual y registrar el total exacto, fallos, avisos y pruebas no comprobadas.
2. Verificar desde el dispositivo que el service worker activo identifica la versión/caché esperada y que la caché está completa.
3. Ejecutar una prueba real de dos pestañas simultáneas, con operaciones concurrentes sobre el mismo proyecto.
4. Comprobar el comportamiento ante almacenamiento realmente lleno. La simulación de fallo de escritura no sustituye esta prueba física.
5. No se ha probado cortar la alimentación del teléfono durante una escritura. No provocar esta situación con proyectos valiosos; solo considerar una prueba aislada y prescindible si existe un procedimiento seguro.
6. Confirmar que un ZIP descargado queda realmente guardado en el almacenamiento del dispositivo y puede volver a verificarse desde allí.
7. Comparar los recursos de la caché del dispositivo con los archivos de la versión publicada en la vista previa exacta.
8. Revisar visualmente y con interacción táctil las pantallas principales en el Galaxy A05, especialmente controles, desplazamiento, teclado y navegación.

La sincronización remota y Git continúan fuera de las capacidades implementadas que se están validando aquí; no son pruebas fallidas, sino funciones no implementadas/activadas.

## Estado y límites

- La apertura desde Chrome, el modo aplicación y la reapertura desde el icono quedan confirmados por el usuario.
- La prueba offline se reconoce como ya realizada anteriormente; no se repite ni se atribuye a esta sesión.
- No se borraron datos, no se desinstaló la aplicación y no se modificó `main`.
- La PR #39 debe permanecer en borrador hasta completar las comprobaciones pertinentes en el dispositivo.
