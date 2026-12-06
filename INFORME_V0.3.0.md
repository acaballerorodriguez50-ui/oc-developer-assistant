# Informe de entrega · O&C Developer Assistant v0.3.0 (Centro de Proyectos)

**Estado: EN REVISIÓN. No está terminada ni publicada.** Los últimos cambios de código se han aplicado a `work/v0.3.0-project-center`; todavía no se han ejecutado pruebas después de esos cambios ni en el Samsung real. `main` no se ha tocado.

## Estado de la rama
La rama `work/v0.3.0-project-center` contiene ahora los archivos extraídos y las correcciones adicionales registradas en `CAMBIOS.md`. Los cambios se hicieron directamente en esa rama. `main` permanece en v0.2.1 y no se ha publicado ni desplegado v0.3.0.

## Archivos modificados (8)
| Archivo | Qué cambió |
|---|---|
| `index.html` | Nueva interfaz: «Mis proyectos» y «Trabajo del proyecto» |
| `app.js` | Navegación entre pantallas, tarjetas, crear, abrir, volver; textos en español sencillo |
| `vcs.js` | Resumen de proyectos y verificación de copias vinculada al proyecto de origen |
| `selftest.js` | Pruebas del centro de proyectos, aislamiento y rechazo de copias entre proyectos gemelos |
| `sw.js` | Versión `0.3.0`, con operaciones limitadas al alcance de esta instalación |
| `LEEME.md`, `CAMBIOS.md` | Aviso de versión en desarrollo y registro de cambios |
| `INFORME_V0.3.0.md` | Este informe |

**No cambian:** `db.js`, `zip.js`, `manifest.json`, los dos iconos, `PLAN_V0.3.0.md`. Los datos guardados no se tocan: no hay migración ni cambio de formato.

## Qué verás (explicación sencilla)
1. **Mis proyectos** (pantalla inicial): una tarjeta por videojuego con su nombre, cuántas versiones tiene, cuándo se usó por última vez y si su copia de seguridad está al día. Los más recientes primero. Si no hay ninguno, un mensaje explica qué hacer.
2. **Crear videojuego**: pide solo el nombre. No acepta nombres vacíos ni repetidos (aunque cambie mayúsculas). Al crearlo muestra «✔ creado» y resalta su tarjeta.
3. **Abrir proyecto**: entra en el trabajo de ese videojuego (añadir archivos, versiones, copias ZIP, comparar, volver a una versión). Todo lo anterior sigue funcionando.
4. **Volver a Mis proyectos**: botón grande arriba; el botón Atrás de Android hace lo mismo.
5. **Herramientas y revisión** (plegado, abajo): Proteger mis datos, Autodiagnóstico, Copiar resultado, Ver registro.

Si un proyecto no tiene versiones no se inventa actividad: dice «Aún no tiene versiones» y su fecha de creación.

## Riesgos de compatibilidad analizados
- **Nombres repetidos ya existentes**: puede haber proyectos con el mismo nombre. Las tarjetas se identifican por su id, no por el nombre (probado). Los nuevos no pueden repetirse.
- **Datos antiguos incompletos** (sin nombre, fecha o árbol): no rompen la lista; se muestra «Sin nombre» (probado).
- **Aislamiento**: cada pantalla usa solo el id del proyecto abierto; al cambiar de proyecto se vacía lo anterior antes de mostrar nada. Dos proyectos con contenido idéntico no comparten estado de copia (probado).
- **Formato**: sin cambios; v0.2.1 y v0.3.0 leen y escriben lo mismo.

## Pruebas de la revisión anterior (NO corresponden al último código)
Los resultados siguientes fueron comunicados para una revisión anterior, antes de las correcciones adicionales descritas en `CAMBIOS.md`. **No deben interpretarse como pruebas del código actual.**

Entorno: **Chromium 158 de escritorio** (IndexedDB y service worker reales, vista móvil emulada 360×800, táctil) y Node 22. **No es Android ni el Galaxy A05.**

| Prueba | Resultado |
|---|---|
| Autodiagnóstico (74 comprobaciones) | **72 superadas, 0 fallidas**, 1 aviso (almacenamiento persistente: el navegador de pruebas no lo concede), 1 no comprobada (persistencia entre sesiones) |
| Prueba de punta a punta (`e2e030.js`) | **37 de 37** |
| Fuzzing del módulo ZIP (11.475 alteraciones de bytes) | 0 aceptadas con contenido distinto (`zip.js` no cambió) |

La prueba de punta a punta usa datos reales creados con la app v0.2.1 (3 proyectos, uno con nombre repetido, una versión estable y una copia comprobada) y comprueba, en este orden:
- Actualización a v0.3.0 con «Actualizar ahora»; los 3 proyectos siguen apareciendo con resúmenes correctos.
- Crear 2 proyectos nuevos (vacío y nombre repetido rechazados); entrar y salir de cada uno con el botón y con Atrás.
- Añadir archivos en cada proyecto: no se mezclan ni en pantalla ni en la base de datos.
- Copia ZIP → comprobar: Uno queda ✔ y Dos sigue ⚠. Recuperar el ZIP de Uno dentro de Dos solo afecta a Dos.
- Proyecto antiguo: versión estable intacta, comparar, volver a una versión.
- Autodiagnóstico con 5 proyectos: sin fallos y sin tocarlos.
- Recarga → vuelve a Mis proyectos.
- Móvil (360×800, 320×640, formulario, proyecto, horizontal 800×360): sin desbordamiento horizontal, todos los botones ≥ 44 px, texto de 16 px. Sin errores de página.

## Validación pendiente del código actual
- Volver a ejecutar el autodiagnóstico completo y confirmar la nueva prueba de copias entre proyectos gemelos.
- Repetir pruebas de navegación, protección del almacenamiento y service worker en escritorio.
- Probar instalación/actualización, selector de archivos, descargas, Atrás y modo sin conexión en el Samsung Galaxy A05.
- Verificar que los archivos servidos por Pages coinciden con los de la rama antes de cualquier despliegue.

## NO comprobado
- Nada en el Samsung real: instalación, rendimiento, selector de archivos, descargas, gesto/botón Atrás real de Android.
- La actualización desde `main` publicado en GitHub Pages (probé la actualización con un servidor local).
- Muchos proyectos o cientos de versiones: la lista lee todas las versiones (solo su estructura, no el contenido); no se midió en el A05.

## Problemas conocidos
- «Última actividad» es la fecha de la última versión guardada; descargar o comprobar copias no la cambia.
- Las tarjetas se reordenan al guardar (la más reciente sube).
- Algunos mensajes de error de capas internas siguen siendo técnicos («CRC32 incorrecto», «SHA-256 no coincide»). No los cambié para no tocar la lógica de integridad.
- Al recargar la app siempre vuelve a Mis proyectos (no recuerda el último abierto).
- No hay forma de renombrar ni borrar proyectos (el borrado queda fuera por indicación).
- El Autodiagnóstico está en «Herramientas y revisión», que empieza plegado.

## Cómo probar
**Seguridad primero:** haz una copia ZIP verificada de cada proyecto importante (como en `INSTRUCCIONES.md`, paso 0).

1. En GitHub, abre el desplegable de ramas y elige **`work/v0.3.0-project-center`** (no `main`).
2. **Add file → Upload files** y sube los 8 archivos del ZIP (reemplazan a los del mismo nombre).
3. En «Commit changes» elige **«Commit directly to the work/v0.3.0-project-center branch»**. **Nunca a `main`.**
4. GitHub Pages publica desde `main`, así que **esta rama no se verá en el teléfono por sí sola**. Para probarla sin publicar nada, usa un repositorio de pruebas aparte con su propio Pages (o dime y lo preparo). Ojo: los repositorios del mismo usuario comparten los datos guardados del navegador; v0.3.0 los lee y escribe igual que v0.2.1, pero por eso conviene la copia previa.
5. En la app de pruebas: pulsa «Actualizar ahora» si aparece, comprueba que tus proyectos están en «Mis proyectos», crea uno nuevo, entra y sal, y ejecuta el Autodiagnóstico (abre «Herramientas y revisión»). Pégame el resultado.

## Siguiente paso real
Probarla en el Samsung. Hasta entonces no la declaro terminada.
