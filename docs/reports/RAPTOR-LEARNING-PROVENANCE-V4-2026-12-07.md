# Raptor Engine v0.3.0 — procedencia, verificación y continuidad

Fecha: 2026-12-07  
Rama: `work/v0.3.0-raptor-learning`  
Commit de código probado: `a5f7a19e8294b038d1d9c57730c68d9296c92ca2`  
CI: [run #294 — 57/57 pruebas](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47883931597)

## Cambios realizados

### 1. Autoría y procedencia de las lecciones

Cada nueva lección guarda:

- `author`: `raptor`, `user`, `imported` o `unknown`.
- `source`: tipo, referencia y contexto de origen.
- `verifiedBy`: quién aportó la verificación, cuando el estado es `verified`.

Los registros manuales se guardan como autoría del usuario y fuente manual. Las lecciones creadas después de aceptar un cambio se guardan como generadas por Raptor, con referencia a la versión que las originó. Las copias reutilizables registran la lección de origen.

Las lecciones iniciales de Raptor identifican su procedencia. La lección sobre CI registra `external-tool`: la evidencia proviene de GitHub Actions, no de una ejecución hecha por Raptor.

### 2. Migración IndexedDB v3 → v4

Se aumentó el esquema de base de datos a v4. La migración no elimina ni reescribe el contenido técnico de las lecciones:

- Las lecciones anteriores reciben `author: unknown`.
- Su fuente se marca como `legacy`.
- Las lecciones antiguas en estado `verified` reciben `verifiedBy: unknown`.
- Los estados no verificados no reciben un verificador ficticio.
- Los almacenes de proyectos, versiones, archivos y propuestas se conservan.

También se cubren las migraciones desde v2 hasta v4.

### 3. Significado visible de «Verificada»

La interfaz distingue:

- **Verificada por el usuario:** el usuario registró pruebas y evidencia; Raptor no ejecutó las pruebas funcionales.
- **Verificada con herramienta externa:** existe evidencia registrada de una herramienta externa, por ejemplo CI.
- **Verificación histórica desconocida:** el registro es anterior a la migración y no permite identificar quién verificó.

El formulario advierte expresamente que marcar una lección como verificada registra una declaración del usuario. El modelo impide atribuir una verificación a Raptor mediante `verifiedBy: raptor`, porque Raptor no ejecuta las pruebas funcionales del proyecto.

### 4. Guardado de parches en tres resultados

`patchAccept` diferencia:

1. **El commit falla:** comunica que no se guardó nada y que no se creó una versión.
2. **El commit se confirma, pero falla la comprobación posterior:** nombra la versión ya guardada y advierte que no se repita el cambio.
3. **El commit y la comprobación se confirman:** informa que la versión quedó guardada y verificada.

Si la versión quedó guardada pero no se pudo registrar su lección experimental, la interfaz muestra un aviso separado con el motivo. El guardado del proyecto no se revierte por un fallo de memoria de aprendizaje.

### 5. Cambio de versión de IndexedDB

Cuando una pestaña que ejecuta este código recibe `versionchange`, cierra la conexión y emite un aviso para mostrar un banner persistente con el botón «Recargar ahora».

**Límite importante:** una pestaña que siga ejecutando JavaScript de una versión antigua, anterior a este aviso, no puede mostrar retroactivamente el nuevo banner. La notificación se aplica a pestañas que ya ejecuten la versión de código que incorpora el evento. El bloqueo de apertura conserva su timeout y mensaje existentes.

### 6. Contrato de transiciones de propuestas

La tabla está documentada en el código y visible en el panel:

| Estado actual | Transiciones permitidas |
|---|---|
| Propuesta | Autorizada para preparar / Rechazada |
| Autorizada para preparar | Cambio preparado / Rechazada |
| Cambio preparado | Validada / Fallida |
| Validada | Ninguna |
| Rechazada | Ninguna |
| Fallida | Ninguna |

Autorizar la preparación no aplica cambios al proyecto. La tabla completa tiene una prueba automatizada.

### 7. ZIP y memoria de aprendizaje

El panel sigue informando expresamente que las lecciones y propuestas **no se incluyen en los ZIP de proyectos**. La exportación portable de aprendizaje queda fuera de este alcance y no debe confundirse con una copia completa de la memoria técnica.

## Pruebas automatizadas

GitHub Actions, run #290:

- Instalación de dependencias: superada.
- Comprobación de sintaxis JavaScript: superada.
- Pruebas automatizadas: **57 superadas, 0 fallidas**.
- Commit probado: `a5f7a19e8294b038d1d9c57730c68d9296c92ca2`.

Incluye pruebas de:

- Autoría y procedencia distintas, incluida su conservación en las propuestas relacionadas.
- Redacción de posibles secretos dentro de los campos de procedencia.
- Registro explícito del usuario como verificador al confirmar una lección experimental.
- Verificador explícito en nuevas lecciones.
- Rechazo de atribuir a Raptor pruebas que no ejecutó.
- Migración v3→v4 sin inventar autoría.
- Migración desde v2 hasta el esquema actual.
- Grafo completo de transiciones de propuestas.

## Estado y límites de la validación

**Validado en CI:** sintaxis y 55 pruebas Node con IndexedDB simulado.

**Todavía pendiente en el Samsung A05 / Chrome real:**

1. Abrir la versión candidata y comprobar que la migración v3→v4 conserva proyectos, versiones y lecciones.
2. Comprobar el banner de `versionchange` con dos pestañas que ejecuten el código nuevo.
3. Probar el formulario y la visualización de autoría/verificador en pantalla táctil.
4. Probar los tres mensajes de `patchAccept` mediante escenarios controlados.
5. Repetir el autodiagnóstico completo en el dispositivo.
6. Confirmar apertura en frío sin conexión.

Por tanto, CI está verde, pero esto **no declara v0.3.0 estable** ni sustituye las pruebas reales en Android.

## Protección de ramas

- Rama modificada: `work/v0.3.0-raptor-learning`.
- `main` verificada en `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.
- No se fusionó, publicó ni modificó `main`.
