# Informe de pruebas · O&C Developer Assistant v0.2.1

## Resumen honesto

**La v0.2.1 NO está validada en Android.** Todas las pruebas se ejecutaron en un Chromium de escritorio (Linux, sin interfaz) y en Node. Es el mismo motor de Chrome para IndexedDB, service worker, `crypto.subtle` y rutas de archivos, pero **no es Chrome para Android, ni un Galaxy A05, ni una app instalada como PWA**. Las pruebas "simuladas" de v0.2.0 usaban un IndexedDB falso; aquí se usó el real del navegador, pero eso sigue sin ser validación física.

Qué sí demuestra este informe: que el código es coherente, que cada corrección tiene una prueba que se pone en rojo si se quita, y que los datos de v0.2.0 sobreviven a la actualización. Qué no demuestra: nada sobre rendimiento, almacenamiento, selector de archivos, descargas ni instalación en el teléfono.

## Entorno realmente utilizado

| | |
|---|---|
| Navegador | Chromium 158.0.8127.88 (HeadlessChrome), Linux x86_64, controlado con Playwright 1.63 |
| Node | v22.23.5 |
| Servidor | servidor estático propio en `http://localhost` (contexto seguro: el service worker funciona). **No** se probó con HTTPS real ni en GitHub Pages. |
| Estructura | también en una subruta `/oc-developer-assistant/` con un "juego" vecino en `/oxido-y-ceniza/`, imitando GitHub Pages |
| Vista móvil | emulación de 360×800 con pantalla táctil (solo diseño; no es un dispositivo real) |

## Pruebas ejecutadas

### 1. Referencia: v0.2.0 sin modificar
Autodiagnóstico original en Chromium: **30/31**. La única falla es "Almacenamiento persistente concedido" (esperable en un navegador sin instalar). Es decir, v0.2.0 pasaba su propia batería, pero esa batería no detectaba los defectos de `AUDITORIA.md`.

### 2. Reproducción de hallazgos contra v0.2.0 (`probe.js`, `probe2.js`, `probe3.js`, `overlap.mjs`)
Resultado por hallazgo en `AUDITORIA.md`. Resumen de los 24 puntos del informe: **19 se reprodujeron** (completa o parcialmente), **3 no se reprodujeron** porque el código ya los cubría (B4, B6, C3), **1 se corrigió por revisión sin poder probarlo** (C2, conexión bloqueada) y **1 es una ampliación**, no un defecto (D4).

### 3. Autodiagnóstico de v0.2.1 en Chromium
**69 comprobaciones: 67 superadas, 0 fallidas, 1 aviso, 1 no comprobada.**
- El aviso es el almacenamiento persistente (el navegador de pruebas no lo concede).
- La no comprobada es la persistencia tras cerrar y reabrir: el propio autodiagnóstico detecta que la marca es de esta sesión y no la da por buena.
- Se repitió el autodiagnóstico en estructura de subruta tipo GitHub Pages: mismo resultado, incluida la fila del service worker (`oc-dev-0.2.1: 10 archivos`).

Grupos de pruebas (resumen): arranque y algoritmos con vectores conocidos · versiones, diff, concurrencia, estable inmutable · nombres especiales, colisiones, `mergeFiles`, límite de archivos · restauración (incluida a otro proyecto, inexistente, fallida) · atomicidad con fallos inyectados · recuperación de operaciones · transacción que se cierra pronto · protección de borrado · migración v1→v2 · integridad (contenido y árbol) · ZIP (13 alteraciones estructurales, manifiestos, duplicados, rutas, compatibilidad v0.1.1 sintética, v0.2.0 sin `sid`, Unicode) · copias (generada → descargada → verificada, otro proyecto, contenido repetido) · service worker · limpieza de bases temporales.

### 4. Pruebas de mutación (`mut.js`): ¿detectan las pruebas el fallo?
Se retiró una a una cada corrección importante y se comprobó que el autodiagnóstico (o la sonda correspondiente) lo detecta: **15 de 15 detectadas** — restauración a otro proyecto, colisiones, superposición ZIP, CRC local, descriptor de datos, cierre temprano de transacción, borrado sin salvaguarda, vinculación de copias (2 variantes), hash del manifiesto, `__proto__`, restauración fallida, `recover` con operación ajena, falso positivo de persistencia y caché global del service worker.

### 5. Actualización real v0.2.0 → v0.2.1 (`upgrade.js`)
En el mismo origen y perfil: datos creados con el código de v0.2.0 (proyecto "Óxido y Ceniza", 2 versiones, una estable, una copia verificada) → despliegue de 0.2.1 → aviso "Hay una actualización lista" → "Actualizar ahora".
- Una sola recarga; caché `oc-dev-2` sustituida por `oc-dev-0.2.1`.
- Proyecto, versiones, estable, estado de copia verificada, contenido y nombres con acentos: **intactos**.
- ZIP real generado por v0.2.0: verificado e importable en 0.2.1.
- ZIP nuevo de 0.2.1: aceptado por el código de v0.2.0.

### 6. Interfaz de punta a punta (`ui.js`, vista 360×800)
Nuevo proyecto → añadir archivos → colisión de mayúsculas (rechazada con mensaje) → `__proto__` (rechazado) → reemplazo con confirmación → archivo idéntico (sin versión nueva) → reemplazo cancelado → descargar copia ZIP → verificar copia guardada → restaurar → importar ZIP real de v0.2.0 → importar ZIP manipulado (rechazado) → registro. Sin errores de página ni desbordamiento horizontal.

### 7. Service worker
- Sin conexión (red cortada con la app ya instalada): recarga correcta y archivos servidos desde la caché propia.
- Cachés de otra app del mismo dominio: conservadas.
- Instalación fallida (archivo ausente del precaché): primera instalación → aviso claro, app usable, sin caché a medias; actualización → sigue la versión anterior.
- Primera visita: 1 navegación (antes 2).

### 8. Módulo ZIP en Node (`fuzz.mjs`)
Cada byte de una copia válida (1275 bytes) alterado con 9 máscaras distintas: **11.475 mutaciones; 10.675 rechazadas; 800 aceptadas sin cambiar el contenido** (campos sin efecto: versiones, fecha, atributos); **0 aceptadas con contenido distinto**. Todos los truncados y los datos añadidos al final se rechazan. Límites (50 MB por archivo, ZIP64, demasiados archivos, tamaño mayor que el archivo) y ZIP con compresión de otro programa: rechazados con mensaje claro.

## NO comprobado (hay que probarlo en el teléfono)

- Instalación como PWA en Chrome Android y concesión del almacenamiento persistente.
- Funcionamiento en el Galaxy A05: velocidad de SHA-256, ZIP y diff con proyectos reales; memoria disponible.
- Selector de archivos de Android (múltiples archivos, `accept` de ZIP) y carpeta/nombre de las descargas.
- Publicación real en GitHub Pages (HTTPS, tiempos de despliegue, la URL). El repositorio estaba vacío en la última comprobación; no se ha verificado nada de la publicación.
- Modo avión real y cierre completo de la app (la persistencia entre sesiones solo la prueba el autodiagnóstico en dos ejecuciones separadas).
- Dos pestañas/ventanas a la vez; conexión de base de datos bloqueada.
- Almacenamiento lleno real; apagado en mitad de una escritura (solo se prueba la lógica con fallos inyectados).
- Copias ZIP reales de v0.1.1 (solo un ZIP fabricado según su formato).
- Que los archivos cacheados coincidan con los de GitHub tras una publicación.

## Cómo repetir las pruebas
Las herramientas están en `herramientas_de_prueba_v0.2.1.zip`: requieren Node y Playwright con Chromium (no se ejecutan en Android). Los scripts tienen rutas de la sesión de trabajo y hay que ajustarlas.
