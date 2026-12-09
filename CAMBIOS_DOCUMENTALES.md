 > **Documento histórico de una revisión documental anterior.** Las descripciones de estado y pendientes que aparecen abajo corresponden al momento de aquella revisión y no representan el estado actual de v0.3.0. La referencia vigente es `PRUEBAS.md` e `INFORME_V0.3.0.md`, cuyas secciones finales consolidan las pruebas posteriores. La candidata actual sigue sin publicarse; `main` y GitHub Pages permanecen en v0.2.1.

# Registro histórico · revisión documental de PRUEBAS.md e INSTRUCCIONES.md

**PRUEBAS.md**
- Eliminada la afirmación «La v0.2.1 NO está validada en Android». Nueva tabla «Quién hizo qué»: pruebas de la persona responsable en el Samsung Galaxy A05 (v0.2.1: 69/69, persistencia, almacenamiento persistente, ZIP descargado y verificado, sin conexión; v0.3.0: ninguna), pruebas de Claude en Chromium/Node, y pendientes.
- Aclarado que Claude no verificó por su cuenta los resultados del teléfono y que las pruebas de v0.3.0 en Chromium no son pruebas en Android.
- «NO comprobado» reetiquetado: cada punto indica si el teléfono lo confirmó para v0.2.1; para v0.3.0 todo sigue pendiente.
- Se mantienen las secciones 1–8 (solo escritorio) y se añade «Advertencias que se mantienen» (datos en el navegador, origen compartido de `usuario.github.io`, escenarios no cubiertos).

**INSTRUCCIONES.md**
- Eliminado «Estos pasos no se han probado en el teléfono»; ahora indica qué confirmó la persona responsable para v0.2.1 y que v0.3.0 está en revisión, sin probar y con otra interfaz (remite a `INFORME_V0.3.0.md`).
- Sección 3: ya no es «la que falta» para v0.2.1; queda como secuencia para v0.3.0.
- Sección 2: aclarado que la actualización v0.2.0→v0.2.1 solo se probó en escritorio.
- Añadida la advertencia del origen compartido y matizado el aviso de desinstalación.

No se tocó código, producción, base de datos, manifiesto ni iconos. No se publicó nada.
