# Registro de hardening del Service Worker — Raptor v0.3.0

Estado: rama de trabajo; pendiente de pruebas físicas en Chrome Android. No constituye aprobación de versión estable ni autorización para fusionar en `main`.

## Corrección C.2 — Comprobación de cachés antiguas

Cuando existe un worker `waiting` o `installing`, el autodiagnóstico aplaza esta comprobación y la marca como no comprobada. No existe repetición automática. El usuario debe volver a ejecutar manualmente el autodiagnóstico cuando termine la actualización.

El mensaje de la interfaz describe esa acción manual y no promete una repetición automática.

## Regla de versión de caché

El Service Worker precarga `selftest.js`. Por tanto, cualquier cambio en un recurso de la lista precargada requiere un nuevo identificador de caché. Como r51 ya se instaló en el Samsung Galaxy A05, la corrección C.2 utilizó `oc-dev-0.3.0-r52`. El cambio posterior de `selftest.js` en `a2eb247` requiere `oc-dev-0.3.0-r53`, porque el archivo forma parte de la precarga. No se debe reutilizar un mismo identificador de caché para contenidos distintos.

La activación de r53 conserva la política existente: elimina cachés anteriores de esta aplicación y ámbito, incluida r52, y respeta cachés ajenas. La instalación precarga la lista completa; si falla una instalación nueva, elimina la caché incompleta. No se introduce activación forzada automática: `skipWaiting()` sigue dependiendo del mensaje explícito `SKIP_WAITING`.

## H-06 — Pestaña sin controlador inicial

Limitación conocida y pospuesta: si una pestaña se carga sin `navigator.serviceWorker.controller`, el primer evento `controllerchange` se interpreta como la primera toma de control y no muestra el aviso de actualización. Asimismo, el aviso inicial de un worker en espera depende de que la pestaña ya tenga controlador.

Consecuencia: una pestaña puede continuar ejecutando código anterior sin mostrar inmediatamente el aviso. No se ha demostrado pérdida de datos ni recarga inesperada. Verificar en las pruebas físicas si una pestaña nueva recibe el aviso después de una actualización. La corrección queda para una iteración posterior, salvo que la prueba física revele un problema mayor.

## H-08 — Protección ante versionchange de IndexedDB

El listener `raptor-db-versionchange` muestra un aviso y utiliza `requestTabReload` en lugar de recargar directamente. Así aplica las mismas protecciones de operación activa y borradores sin guardar que el flujo de actualización del Service Worker. Este cambio es intencional y forma parte del hardening.

## Límites de las pruebas

Las pruebas de `tests/sw.test.js` ejecutan funciones y bloques de producción extraídos en un entorno Node con dobles de navegador. Son pruebas de lógica, no sustituyen las pruebas reales de Chrome Android ni las comprobaciones en dos pestañas, offline y actualización de caché.
