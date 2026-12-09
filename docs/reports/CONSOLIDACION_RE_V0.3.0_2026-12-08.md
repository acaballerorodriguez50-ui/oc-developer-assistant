# Consolidación de referencia — Raptor Engine v0.3.0

**Fecha de corte:** 8 de diciembre de 2026  
**Estado:** BASE DE EVALUACIÓN IDENTIFICADA; NO ES DECLARACIÓN DE ESTABILIDAD NI RELEASE.  
**Rama de evaluación:** `work/re-v0.3.0-evaluation-baseline`  
**Commit de origen de esta rama:** `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`  
**Rama de origen inspeccionada:** `work/vcs-eff-1-reuse-blob-read`  
**Versión declarada por package.json:** `0.3.0`  
**Rama estable protegida:** `main`, commit `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.

## 1. Dictamen

Se identifica una referencia reproducible para iniciar la evaluación de proyectos reales: el árbol de trabajo de Raptor Engine v0.3.0 que estaba en `work/vcs-eff-1-reuse-blob-read` al commit `84b5d8f`.

Esta referencia **no debe llamarse versión estable ni candidata de publicación**. Es una base de trabajo con código, pruebas y documentación que permite fijar qué versión exacta se está evaluando. La rama nueva `work/re-v0.3.0-evaluation-baseline` se creó desde ese commit para mantener los expedientes de evaluación separados del experimento VCS-EFF-1.

No se modificó `main`, no se hizo merge, no se publicó ni desplegó una versión.

## 2. Verificación automatizada de la referencia

GitHub Actions:
- Workflow: **Raptor Engine checks**.
- Ejecución: **#519**.
- Run ID: `48151495137`.
- Commit probado: `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`.
- Resultado del job: `success`.
- Comprobación de sintaxis JavaScript: superada.
- Suite Node: **111 pasadas, 0 fallidas, 0 omitidas**.
- Duración de la suite indicada en el log: aproximadamente 1,405 s.

La ejecución se realizó en GitHub Actions, Ubuntu 26.04, con el entorno Node configurado por el workflow. Es evidencia automatizada del comportamiento cubierto por esas pruebas; no sustituye la ejecución en el teléfono ni la evaluación de proyectos reales. El log también presenta avisos de transición de las acciones de GitHub a Node 24; no afectaron al resultado de esta ejecución.

Enlaces:
- [Ejecución CI #519](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48151495137)
- [Commit de referencia](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/commit/84b5d8f9f4d4120380161ec98c897fca1fbc56d3)

## 3. Componentes presentes en el árbol revisado

La inspección de los archivos de la referencia confirma:

- **Aplicación PWA:** interfaz Raptor Engine, manifiesto y Service Worker con caché versionada y alcance limitado a la instalación.
- **Persistencia:** IndexedDB mediante `db.js`.
- **Versionado y protección:** `vcs.js`, snapshots, huellas, control de cabeza esperada/CAS, comparación y recuperación.
- **Intercambio:** `zip.js`, ZIP sin compresión y validaciones de integridad/rutas.
- **Análisis:** `analyzer.js`, clasificación de archivos y detección determinista de un conjunto acotado de patrones.
- **Preparación de cambios:** `patch.js`, propuestas de cambios de texto, comprobación de huellas y fragmentos no ambiguos; la preparación no escribe por sí sola y el flujo requiere aprobación.
- **Aprendizaje supervisado:** `learning.js` y `learning-ui.js`, con registros de lecciones/propuestas, estados, procedencia y límites.
- **Análisis remoto:** prototipo ARP para inventario y lectura selectiva de repositorios públicos, sujeto a los límites documentados.
- **Pruebas:** suite Node, fixtures y benchmarks sintéticos en `tests/`.

La presencia de un componente en el repositorio no demuestra que pueda completar por sí solo una tarea de ingeniería real. Cada capacidad debe evaluarse en una misión con criterios externos.

## 4. Capacidades y límites que deben conservarse en la evaluación

| Área | Lo que existe | Lo que todavía no debe afirmarse |
|---|---|---|
| Exploración | Inventario y lectura de archivos locales; prototipo remoto de solo lectura | Comprensión completa de cualquier proyecto o paquete |
| Análisis | Reglas deterministas y señales conocidas | Diagnóstico universal, causa raíz confirmada o análisis semántico profundo |
| Razonamiento | Algoritmos, reglas y comparaciones deterministas acotadas | Razonamiento generativo avanzado integrado o criterio general comparable al de un ingeniero humano |
| Construcción | Preparación de cambios de texto con guardias y revisión | Reparación autónoma general o garantía de que el cambio funciona |
| Verificación | Pruebas automatizadas y comprobación de integridad en flujos concretos | Ejecución funcional general de proyectos externos de cualquier lenguaje/motor |
| Memoria | Registro supervisado y recuperación contextual heurística | Comprensión semántica completa o transferencia automática fiable entre proyectos |
| Adaptabilidad | Detección de algunas capacidades del entorno y adaptadores concretos | Compatibilidad y equivalencia demostradas en todos los navegadores/dispositivos |
| Autonomía | Operaciones deterministas acotadas y controles de aprobación | Agente autónomo general que complete encargos complejos de principio a fin |

## 5. Evidencia física histórica y su alcance

Hay informes anteriores de Raptor v0.3.0 en Samsung Galaxy A05/Chrome Android, incluidos resultados de autodiagnóstico y una apertura en frío sin conexión comunicada por el usuario. Uno de los informes históricos registra 102 superadas, 4 fallidas y 1 aviso en una revisión anterior, y deja claro que no se habían probado escrituras concurrentes reales entre pestañas.

Esos resultados pertenecen a ramas, cachés y commits anteriores. **No se atribuyen automáticamente al árbol actual `84b5d8f`**. La prueba manual de apertura offline se conserva como evidencia histórica declarada por el usuario, no como validación de esta referencia exacta.

Tampoco se deben mezclar con los resultados 75/75 de O&C Developer Assistant v0.3.0: son otro expediente de producto y no prueban por sí solos el comportamiento de Raptor Engine en este árbol.

Antes de dar por cerrada la consolidación física de v0.3.0 habrá que cargar y probar en el teléfono una compilación/vista de esta referencia exacta, registrar su caché y repetir las comprobaciones físicas seleccionadas.

## 6. Documentación que requiere reconciliación

Se detectó una mezcla de linaje documental:

- `package.json`, `index.html` y `manifest.json` identifican el producto como **Raptor Engine**.
- `LEEME.md`, `INFORME_V0.3.0.md` y partes de `PRUEBAS.md` conservan contenido y nombres de **O&C Developer Assistant** y de su antigua candidata de Centro de Proyectos.
- La matriz de capacidades está vinculada a un commit anterior y a una suite de 82 pruebas; es una referencia histórica válida, pero no representa por sí sola el inventario completo de la suite actual de 111 pruebas.
- El encabezado de `PERFIL_EVOLUTIVO_RAPTOR_ENGINE.md` todavía señalaba una rama documental anterior.

No se reescriben los informes históricos para hacerlos parecer actuales. Este informe establece la referencia y señala la documentación que debe actualizarse o etiquetarse como histórica en una tarea documental separada.

## 7. Estado de VCS-EFF-1

VCS-EFF-1 queda cerrada y no adoptada:
- la variante no demostró mejora en las operaciones objetivo;
- `vcs.js` fue restaurado en la rama experimental;
- se retiró la prueba específica de la variante;
- el informe conserva resultados, límites y decisión;
- no hubo merge ni despliegue.

No reutilizar la hipótesis de esa optimización como si ya fuera una capacidad incorporada.

## 8. Criterio para comenzar misiones reales

Cada misión tendrá una versión/commit de RE fijo, proyecto y snapshot identificables, objetivo acotado, criterios de aceptación previos, registro de intervención humana, resultados, pruebas, limitaciones y tres revisiones externas separadas.

Las evaluaciones de ChatGPT, Claude y DeepSeek serán opiniones técnicas independientes basadas en la misma evidencia disponible. No sustituyen las pruebas ni se cuentan como tres ejecuciones del producto.

## 9. Primera misión de proyecto

**Proyecto objetivo previsto:** Aegis / Opportunity Intelligence (AOI).  
**Estado:** pendiente de habilitar el repositorio y definir la primera tarea concreta.  
**Situación conocida:** el documento de especificación AOI v0.1 y el paquete inicial se prepararon en una conversación anterior, pero el repositorio GitHub aún no se creó. Las tareas de desarrollo de Aegis tampoco se han seleccionado.

Por tanto, no se declara iniciada una misión de implementación. La primera misión se definirá después de disponer del repositorio y elegir un resultado pequeño, real y verificable. La propuesta de utilizar RE para establecer las bases del núcleo de Aegis se mantiene como dirección aprobada, no como tarea ya ejecutada.

## 10. Próximos pasos

1. Actualizar el encabezado del perfil para que apunte a esta rama de evaluación y a la referencia identificada.
2. Mantener el registro de misiones y evaluaciones en esta rama, sin modificar la aplicación.
3. Resolver la documentación histórica O&C/Raptor sin borrar ni reescribir evidencia anterior.
4. Obtener el repositorio Aegis y elegir su primera tarea verificable.
5. Ejecutar la primera misión con RE v0.3.0, conservar los resultados y solicitar las tres revisiones independientes.
6. Solo después decidir qué mejoras merecen formar parte de RE v0.3.1.

**Conclusión:** RE v0.3.0 tiene una referencia de trabajo identificada y una suite automatizada actual de 111/111 en CI. Eso permite comenzar un programa de evaluación real, pero no equivale a declarar estabilidad física, capacidad general de programación ni autonomía.

---

## Addendum de consolidación — 9 de diciembre de 2026

### Referencia vigente
La base 84b5d8f9f4d4120380161ec98c897fca1fbc56d3 fue la referencia inicial de evaluación. La candidata física final es 37a7bd200bdb043099b8d9a687a8e2a877bdbbd2, rama work/re-v0.3.0-idb-atomicity-contract. PR #2 está abierto en borrador contra main y no ha sido fusionado.

### Evidencia posterior
- CI #545 (run 48206948908): 111/111 automatizadas.
- CI de PR #2, run 48216243974 (#546): job validate success.
- Android: 111 superadas, 0 fallidas, 1 aviso, 0 no comprobadas.
- Service Worker r53 y 16 recursos; persistencia tras reinicio de sesión.
- Apertura en frío offline confirmada en el dispositivo.
- Learning Engine conserva la experiencia tras cerrar/reabrir.
- ZIP físico descargado verificado contra versión #7 y recuperado como versión #8.

El aviso fue una base temporal que se dejó intacta para no interferir con otra pestaña o prueba. No se debe borrar manualmente sin identificar su propietario.

### Límites no demostrados
No se ha probado concurrencia real entre dos pestañas, almacenamiento físicamente lleno, apagado real durante escritura ni rendimiento con proyectos grandes en el Galaxy A05. La revisión de transacciones fue dirigida y no exhaustiva. Sincronización remota/Git y autonomía general no están implementadas.

### Diferencia con main
GitHub informa 606 commits en el historial desde la base main y 78 archivos modificados. Los 606 corresponden a commits del historial, no a archivos. El diff amplio es coherente con el salto de v0.2.1 a v0.3.0, pero requiere revisión final de alcance antes de integrar. main continúa en 714d7e86cd3649cd16c2cab37e5fe1254dfa934f.

### Dictamen
La evidencia actual respalda que la candidata está apta para revisión final de integración, con limitaciones documentadas. No se declara estable, no se autoriza merge ni publicación. El documento maestro de RE se actualizará después de una integración real y autorizada en main.


---

## Addendum de reconciliación final — 9 dic 2026

### Referencias vigentes
- Código funcional probado: `37a7bd200bdb043099b8d9a687a8e2a877bdbbd2`.
- Head documental actual del PR #2: `b176ca7ad6a52e7ac3441c2a158133a98467f2a2`.
- Entre ambas referencias hay tres commits documentales; no hubo cambios funcionales.
- CI del PR en el head documental: run #551 (`48216454116`), validación completada con éxito. El resultado numérico 111/111 pertenece a la ejecución automatizada #545 anterior, no debe asignarse al run #551 sin evidencia de su log.
- Autodiagnóstico Android: 111 superadas, 0 fallidas, 1 aviso, 0 no comprobadas. Es una medición separada de CI.

### Comparación
La comparación vigente con `main` (`714d7e86cd3649cd16c2cab37e5fe1254dfa934f`) informa 609 commits de historial y 78 archivos cambiados. Desglose: 43 documentos, 13 pruebas, 21 archivos de código/configuración y un ZIP de apoyo. Los 609 commits no equivalen a archivos ni a cambios funcionales independientes. La revisión de código realizada fue dirigida y no exhaustiva línea por línea.

### Prueba física de dos pestañas
En «Prueba A», ambas pestañas partieron de #1. Tras dos operaciones de añadido, el historial mostró #2 y #3; la última versión contenía `955t.jpg`, `951t.jpg` y `952t.jpg`, y la segunda pestaña mostró el mismo estado. Resultado: **parcialmente superada**. Se verificó conservación visible de los archivos entre pestañas, pero no se registró la autoría de cada guardado ni un rechazo por conflicto. No demuestra por sí sola protección frente a escrituras solapadas.

### Estado de decisión
El PR #2 continúa en borrador, sin merge. `main` no se modificó. v0.3.0 no se declara estable ni publicada. La integración requiere una autorización independiente y posterior.


### Nota de actualización de comparación — head 612
Tras esta sincronización documental, la comparación exacta del head vigente con `main` informa **612 commits de historial y 78 archivos cambiados**. El número anterior de 609 correspondía al head documental previo; los tres commits posteriores también son exclusivamente documentales. El desglose de los 78 archivos no cambia. Esta nota prevalece sobre cualquier cifra anterior dentro del historial del documento.
