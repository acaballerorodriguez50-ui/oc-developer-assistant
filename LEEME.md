> **ARCHIVO HISTÓRICO — O&C DEVELOPER ASSISTANT.** Este documento pertenece al expediente anterior de O&C Developer Assistant y describe su versión/candidata v0.3.0, no el estado actual de Raptor Engine. Se conserva sin reescribir sus resultados. No usar sus pruebas como evidencia de capacidades de RE. Para el estado de RE consultar `docs/reports/CONSOLIDACION_RE_V0.3.0_2026-12-08.md`, `docs/reports/ACTUALIZACION_EVIDENCIAS_PERFIL_RE_2026-12-08.md` y `docs/REGISTRO_EVALUATIVO_MISIONES_RE.md`.

---

# O&C Developer Assistant v0.3.0 (en desarrollo, sin publicar)

> **Rama candidata `candidate/v0.3.0-clean`.** Añade el Centro de Proyectos («Mis proyectos»). La versión estable publicada sigue siendo la v0.2.1 de `main`. Informe de esta entrega: `INFORME_V0.3.0.md`. El resto de este documento describe la base v0.2.1.

Estado: **CANDIDATO EN REVISIÓN FINAL; NO PUBLICADO.** La rama `candidate/v0.3.0-clean` contiene el Centro de Proyectos y las correcciones registradas en `CAMBIOS.md`. En Chrome Android, el usuario confirmó 75/75 comprobaciones del autodiagnóstico, protección de almacenamiento concedida, persistencia entre sesiones, pruebas sin conexión y descarga/verificación de ZIP. También superó pruebas aisladas de dos pestañas (20 versiones consecutivas) y recuperación ante interrupciones simuladas (16/16). Estas pruebas cubren escenarios concretos, no todos los navegadores ni un apagado físico. GitHub Pages y `main` siguen en v0.2.1. La publicación requiere aprobación explícita. Consulta `PRUEBAS.md` e `INFORME_V0.3.0.md`.

Versión de estabilización: corrige los hallazgos de la auditoría de v0.2.0 sin quitar funciones ni cambiar la arquitectura. Informe en `AUDITORIA.md`, cambios en `CAMBIOS.md`, pasos en `INSTRUCCIONES.md`.

## Archivos (paquete plano, todos en una sola carpeta)
index.html · app.js · db.js · vcs.js · zip.js · selftest.js · sw.js · manifest.json · icon-192.png · icon-512.png (más estos .md de documentación, que la app no usa).

## Qué cambia respecto a v0.2.0 (resumen)
- Nombres de archivo: `__proto__` se rechaza; `constructor`, `prototype`, etc. funcionan con estructuras sin prototipo. Se rechazan nombres que solo difieren en mayúsculas/minúsculas o Unicode (antes se aceptaban y luego impedían exportar el ZIP).
- Añadir archivos ya no sobrescribe en silencio: informa de añadidos / reemplazados / sin cambios, pide confirmar los reemplazos y no crea versión si no hay cambios.
- Restaurar comprueba que la versión es del proyecto; todo se lee y verifica antes de escribir; una restauración fallida queda como "fallida", no como "interrumpida".
- Copias ZIP vinculadas al proyecto y a la versión (el manifiesto lleva `pid` y `sid`); una copia ya no marca como verificada otra versión con el mismo contenido. Las copias de v0.2.0 siguen valiendo.
- ZIP: comprobación de indicadores, cabecera local frente a la central, CRC local, superposición de entradas, rangos, ZIP64 y hash del árbol del manifiesto. Fecha DOS válida.
- IndexedDB: una transacción que se cierra antes de tiempo da error en vez de un resultado vacío; la apertura bloqueada ya no deja conexiones abiertas; el borrado de bases solo funciona sobre bases temporales.
- Autodiagnóstico de v0.3.0: 75 comprobaciones con 4 estados (✔ superada, ✘ fallida, ⚠ aviso, ○ no comprobada). Incluye las pruebas de la base v0.2.1 y las comprobaciones añadidas para el Centro de Proyectos.
- Service worker v0.3.0: usa su caché `oc-dev-0.3.0`, limita solicitudes al alcance de la instalación, no borra cachés ajenas y contempla navegación sin conexión.

## Limitaciones conocidas
- La importación de ZIP solo acepta copias creadas por O&C (sin compresión). ZIP de otros programas: pendiente.
- Android no deja elegir carpetas: los archivos se añaden sueltos; las carpetas se conservan al importar un ZIP de O&C.
- Importar una copia ZIP crea una versión nueva; no reconstruye el historial completo.
- Las copias antiguas de O&C sin `pid` ni `sid` se pueden comprobar por coincidencia de contenido con una versión del proyecto elegido, pero no demuestran por sí solas su procedencia original. Las copias nuevas incluyen esos identificadores.
- Se probó concurrencia de dos pestañas en Chrome Android: 20 versiones consecutivas, sin duplicados ni huecos, en ese escenario concreto.
- El registro de operaciones crece sin límite (sin poda automática).
- El navegador no confirma que una descarga se guardó: por eso existe "Verificar copia guardada".
- Cada versión nueva de la app exige cambiar `VER` en `sw.js` para renovar la caché.
- Sin Git, sin sincronización, sin IA, sin Game Tester (ver arquitectura).

## Validación Android y publicación
La persona responsable ya ejecutó en la vista de prueba las comprobaciones descritas en `PRUEBAS.md`, incluidas persistencia, protección, ZIP, modo avión, concurrencia de dos pestañas y recuperación simulada. No es necesario repetirlas sin motivo.

**No subas todavía estos archivos a `main` ni reemplaces GitHub Pages.** La rama candidata no está publicada. La versión estable sigue siendo v0.2.1 y cualquier publicación requiere aprobación explícita.

## Arquitectura futura (nada de esto existe aún)
Cada módulo vivirá en `js/modules/<nombre>/` y se registrará en un bus común sin tocar el núcleo (`db`, `vcs`, `zip`). Datos de cada proyecto separados por `pid`.

| Módulo | Depende de | Límite conocido |
|---|---|---|
| git (isomorphic-git, local) | núcleo | empaquetar en local para offline; validar rendimiento en A05 |
| sync GitHub | git, red | solo online; token en almacenamiento cifrado por contraseña, nunca en el código |
| ia (adaptadores OpenAI/Claude/Gemini) | red | solo online; CORS y claves del usuario |
| analizador de código | núcleo | estático; no ejecuta código del proyecto |
| game-tester (fuentes: iframe, logs, capturas) | núcleo | FPS/frame time/memoria JS sí; GPU, temperatura y CPU no accesibles desde web |
| adaptadores de motor | game-tester | cada motor necesita su instrumentación; no se asume ninguno |
| memoria técnica por proyecto | núcleo | texto versionado en el propio proyecto |
