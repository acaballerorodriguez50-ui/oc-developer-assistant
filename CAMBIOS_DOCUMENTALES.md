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


# Reconciliación visual Raptor Predator · 2026-12-07

- Se creó `work/v0.3.0-raptor-reconciliation` desde el HEAD vigente de `work/v0.3.0-raptor-learning` (base: `5917347962166f04f3080993860806a9694000d9`).
- Se conservó intacta la lógica, arquitectura, pruebas, documentación técnica y Service Worker de la rama principal.
- Se incorporó la hoja visual `raptor.css` desde `work/v0.3.0-raptor-predator-ui` y se conectó explícitamente desde `index.html`, sustituyendo el bloque de estilos incrustado.
- Se incorporó el emblema SVG de la rama visual y se alinearon los colores del manifiesto PWA con Obsidiana/Grafito.
- No se fusionó ninguna rama ni se modificaron `main`, `raptor-learning` o `raptor-predator-ui`.
- Verificación estructural: CSS enlazado, bloque inline retirado, referencia a `app.js` preservada, manifiesto actualizado y `sw.js` idéntico al de la rama principal.
- La comparación GitHub confirma que la candidata está 4 commits por delante y 0 detrás de la principal.
- Pendiente antes de integrar: revisión visual y pruebas reales en Android, pruebas offline/PWA y validación de regresiones. No se ha declarado aprobada ni estable.

## Auditoría correctiva posterior a la revisión de DeepSeek

Fecha: 2026-12-07

- Se detectó y corrigió una referencia duplicada a `raptor.css` en `index.html`.
- Se alineó el color de tema HTML con la paleta oficial: `#090B0D`.
- Se detectó que la hoja CSS anterior utilizaba tonos adicionales no aprobados. Se reemplazó por variables basadas exclusivamente en los seis colores oficiales, permitiendo únicamente opacidad para bordes y texto secundario.
- Se añadió un chaflán CSS mediante `clip-path` al botón primario.
- Se eliminaron sombras, gradientes y efectos de animación innecesarios. Las transiciones se limitan a opacidad y transformación.
- El CSS permanece por debajo del límite de 50 KB.
- `sw.js` ya incluye `raptor.css` y `raptor-mark.svg` en su lista de precarga. No requiere modificación para incorporar estos dos archivos.
- Se confirmó que el `index.html` de la rama principal y el de reconciliación conservan los mismos IDs y estructura funcional; la referencia a `app.js` sigue presente.
- La rama principal avanzó un commit adicional que modifica únicamente `.github/workflows/raptor-checks.yml` para habilitar ejecución manual. La rama candidata queda un commit detrás; esta actualización de historial aún debe integrarse antes de declarar resuelto el estado de divergencia.
- No se ha ejecutado una prueba real en Android, Lighthouse ni una prueba offline. No se declara validación funcional ni aprobación para merge.


## Segunda auditoría de reconciliación — 2026-12-07

- Se confirmó que la paleta oficial se conserva exactamente: `#090B0D`, `#171D20`, `#E33442`, `#36D6B0`, `#174C3B` y `#B5BEC4`.
- Auditoría de `raptor.css`: 99 líneas y 7.257 caracteres; sin `backdrop-filter`, `box-shadow` ni transiciones de tamaño/color. Solo transición de `opacity` y `transform` a 120 ms. Chaflán mediante `clip-path`.
- Comparación de `index.html`: 50 IDs funcionales en la rama principal y 50 en la candidata; no faltan ni sobran IDs. Se conserva la referencia a `app.js` y no queda bloque `<style>` incrustado.
- Se comprobó que `sw.js` sigue idéntico al de la rama principal y que su precarga incluye `raptor.css` y `raptor-mark.svg`; no se modificó.
- Se sincronizaron en la candidata los contenidos más recientes de `.github/workflows/raptor-checks.yml`, `learning.js`, `tests/learning.test.js` y el informe Android. También se incorporó la última corrección de espacios en el análisis de procedencia de `learning.js`.
- La comparación de historial sigue mostrando divergencia (13 commits propios y 6 detrás en la consulta del 2026-12-07). GitHub informa `mergeable: true`; esto no equivale a validación funcional ni a sincronización fast-forward.
- No se encontraron ejecuciones CI ni checks para el último commit candidato. No se ha ejecutado Lighthouse ni una prueba real de Android/offline en esta ronda.
- El Pull Request #1 permanece abierto y en borrador. No se fusionó ninguna rama y no se declaró estable v0.3.0.


## Aprobación del concepto visual — 2026-12-07

- El usuario aprobó expresamente la propuesta visual conceptual «Depredador Tecnológico» presentada en la conversación.
- Esta aprobación valida la dirección visual y su apariencia general como referencia para la implementación.
- Se mantienen obligatoriamente los seis colores oficiales: Obsidiana `#090B0D`, Grafito `#171D20`, Rojo Reactor `#E33442`, Cian de Diagnóstico `#36D6B0`, Verde de Sistema `#174C3B` y Plata técnica `#B5BEC4`. No se permite alterar los códigos hexadecimales.
- La implementación debe permanecer acotada: sin rediseños adicionales, funciones nuevas innecesarias, dependencias externas ni pulido estético infinito. Se priorizan estructura existente, legibilidad, controles táctiles y rendimiento.
- Esta aprobación es exclusivamente visual/conceptual. No constituye aprobación de la integración funcional, de la rama candidata, de la PWA ni del Pull Request para fusionar.
- Se mantienen pendientes las pruebas de humo, regresión, Android y funcionamiento offline, así como la validación final de DeepSeek.


## Verificación de usabilidad solicitada por Dirección Técnica — 2026-12-07

- Se revisó `raptor.css`: botones base con `min-height:48px`; se añadió `min-width:44px` a todos los botones para asegurar el objetivo táctil mínimo sin rediseño visual.
- Estados de visibilidad: `[hidden]{display:none!important}` y `#msgs[hidden]` conservan el comportamiento del atributo HTML `hidden`; no se encontraron reglas para `.active` que interfieran con clases lógicas. La única declaración `!important` protege el estado `hidden`.
- Contraste calculado WCAG: Plata técnica `#B5BEC4` sobre Grafito `#171D20` = 9.02:1; texto secundario (rgba(181,190,196,.78) sobre Grafito, color compuesto aproximado `#90999E`) = 5.87:1. Ambos superan AA para texto normal (4.5:1).
- El Service Worker incluye `raptor.css` y `raptor-mark.svg` en la lista de precarga. La inspección del código confirma que los recursos se agregan al caché durante instalación; esto no sustituye la prueba real en modo avión.
- No se han ejecutado todavía las pruebas en Galaxy A05, Chrome Android, modo avión ni regresión funcional con persistencia. No se afirma éxito en esas pruebas.
- Workflow disponible: `.github/workflows/raptor-checks.yml` ejecuta `npm run check` y `npm test` en push a ramas `work/**` / `candidate/**` y en PR hacia `main`. La última ejecución del commit candidato debe consultarse por SHA; no se declara CI superada sin evidencia.

- Resultado posterior de CI: ejecución GitHub Actions #355, commit `3e8d739c71244cb4fd2f2b80776572c88eb595cd`, finalizó con `success`. Los pasos de instalación de dependencias, `npm run check` y `npm test` finalizaron correctamente. Esta evidencia valida las comprobaciones automatizadas en Ubuntu/Node.js 22, no la ejecución en Android ni el comportamiento real del Service Worker en modo avión.
