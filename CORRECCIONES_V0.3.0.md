> **Aviso de contexto histórico:** este documento registra una pasada de correcciones anterior. Sus frases «no está terminada», «no hecho en Galaxy A05» y las pruebas pendientes describen el estado de aquella revisión, no el estado consolidado actual de la candidata. Los resultados posteriores y sus límites están registrados en `PRUEBAS.md` e `INFORME_V0.3.0.md`. La candidata no está publicada; `main` y Pages siguen en v0.2.1.

# Registro histórico de correcciones de la segunda pasada · v0.3.0

**Estado de aquella revisión:** la candidata todavía no estaba terminada ni lista para publicar y faltaban pruebas en Android. Este estado fue actualizado por las validaciones posteriores registradas en `PRUEBAS.md` e `INFORME_V0.3.0.md`. No se ha publicado nada, no se ha tocado `main`, el formato IndexedDB v2 no cambia y no se han añadido funciones fuera del alcance de v0.3.0.

## 1. Qué se corrigió y por qué
| Archivo | Cambio | Motivo |
|---|---|---|
| `app.js` | `persist()` seguro: nunca rechaza (devuelve `yes/no/unsupported/error`) | Crear un proyecto podía dejar un `unhandledrejection` si el navegador rechazaba o no tenía la API |
| `app.js` | «Proteger mis datos»: mensaje propio para «no disponible», «no lo permite» y «error» | Antes no se distinguía |
| `app.js` | `safe()` en clic de tarjeta, «Volver» y Atrás | Un fallo de la base dejaba promesas sin capturar |
| `app.js` / `vcs.js` | Estado de copia: ✔ solo si la **última** versión tiene copia comprobada; si no, indica «copia comprobada solo hasta la #X; cambios posteriores sin copia». Insignia «copia comprobada» por versión. `protection()` y `vths` nuevos | Antes un ✔ podía sugerir que todo estaba respaldado cuando solo lo estaba una versión anterior |
| `selftest.js` | Encabezado v0.3.0; prueba de «cerrar y reabrir» renombrada: es reabrir la conexión en la misma sesión, no persistencia entre sesiones; prueba de orden con nombre fiel a lo que mide (≥3 proyectos); nueva prueba de `protection` | Los nombres decían más de lo que comprobaban |
| `index.html` | Sin cambio visual. Comprobado: todos los ids usados por `app.js`/`selftest.js` existen y los 13 botones tienen acción. Eliminado el id sobrante `#tools`; estilo de la insignia | Revisión pedida |
| `sw.js` | Solo atiende origen + alcance; URLs desde `self.registration.scope`; coincidencia exacta (sin `ignoreSearch`); navegaciones a la página principal reciben `index.html`; se conserva la protección de cachés ajenas | `ignoreSearch` podía devolver un recurso equivocado y se servían URLs fuera de alcance |
| Documentos | `LEEME.md`, `CAMBIOS.md`, `INFORME_V0.3.0.md` | Estado de validación de v0.2.1 (según informa la persona responsable), contradicción de `mergeFiles` resuelta, y se retira la recomendación de un repositorio bajo el mismo `usuario.github.io` como entorno aislado (comparte IndexedDB) |

## 2. Pruebas tras las correcciones (resultados de aquella revisión histórica)
**Hechas (reales, Chromium 158 de escritorio y Node 22; NO Android):**
- Autodiagnóstico: 75 comprobaciones → 73 superadas, 0 fallidas, 1 aviso (almacenamiento persistente no concedido en el navegador de pruebas), 1 no comprobada (persistencia entre sesiones: la marca acababa de crearse).
- Punta a punta (`e2e030.js`): 40/40, incluye el escenario «copia de versión anterior», insignia, tarjeta, vistas móviles 360×800, 320×640 y 800×360 sin desbordamiento, botones ≥ 44 px.
- `persist` (rechaza, lanza, no existe, false, true, fallo interno): 7/7. La entrega anterior fallaba 5.
- Service worker: alcance, coincidencia exacta, sin conexión, cachés ajenas: todo correcto. El service worker anterior fallaba 3 comprobaciones.
- Prueba de mutación: si `protection` trata «copia anterior» como «al día», la nueva prueba falla (comprobado).
- Fuzzing del ZIP: 11.475 alteraciones; 0 aceptadas con contenido distinto (`zip.js` y `db.js` no cambiaron).

**No hecho en aquella revisión histórica:**
- Nada en el Samsung Galaxy A05 (instalación, descargas, selector de archivos, gesto Atrás de Android).
- GitHub Pages con HTTPS real y actualización desde `main` publicado.
- Muchos proyectos o cientos de versiones; dos pestañas a la vez.
- Los resultados de v0.2.1 en el teléfono los comunica la persona responsable; no los he verificado por mi cuenta.

## 3. Archivos NO modificados en aquella revisión histórica
`db.js`, `zip.js`, `manifest.json`, `icon-192.png`, `icon-512.png`, `PLAN_V0.3.0.md`, `AUDITORIA.md`, `PRUEBAS.md`, `INSTRUCCIONES.md`.
Nota: `PRUEBAS.md` e `INSTRUCCIONES.md` siguen describiendo v0.2.1 como «no validada en Android» (estado histórico, previo a la prueba en el teléfono). `LEEME.md` indica cuál es el estado vigente.
