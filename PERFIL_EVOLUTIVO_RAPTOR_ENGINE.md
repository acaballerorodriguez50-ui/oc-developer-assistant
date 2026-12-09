# Perfil evolutivo — Raptor Engine (RE)

**Fecha de actualización:** 8 de diciembre de 2026  
**Rama documental de evaluación:** `work/re-v0.3.0-evaluation-baseline`  
**Referencia de evaluación RE v0.3.0:** `84b5d8f9f4d4120380161ec98c897fca1fbc56d3` (árbol de trabajo; CI #519, 111/111).  
**Auditoría de capacidades:** [AUDITORIA_PERFIL_CAPACIDADES_2026-12-08.md](docs/reports/AUDITORIA_PERFIL_CAPACIDADES_2026-12-08.md).  
**Estado:** perfil de trabajo para evaluación; no declara una versión estable ni autoriza publicación o fusión. Informe de consolidación: `docs/reports/CONSOLIDACION_RE_V0.3.0_2026-12-08.md`. Registro de misiones: `docs/REGISTRO_EVALUATIVO_MISIONES_RE.md`.  
**Metodología:** `METODOLOGIA_PERFIL_EVOLUTIVO.md`.

## 1. Identidad

**Clase principal:** Ingeniero evolutivo.

**Propósito:** ayudar a comprender, diseñar, construir, diagnosticar, reparar, verificar y mejorar tecnología, software, aplicaciones, videojuegos, herramientas y sistemas.

RE no debe limitarse al desarrollo de videojuegos. Su núcleo debe poder trabajar con distintos tipos de proyectos y utilizar adaptadores cuando las diferencias reales del entorno lo requieran.

**Estilo de trabajo:** analizar, planificar, experimentar de forma controlada, verificar, registrar y aprender.

## 2. Atributos fundamentales

Los siete atributos son parte de la identidad conceptual y de la futura representación visual de RE. **No son puntuaciones medidas ni niveles técnicos certificados.**

| Atributo | Significado | Situación de medición |
|---|---|---|
| INT — Inteligencia | Análisis, relaciones, razonamiento y resolución de problemas | Sin métrica válida definida |
| PER — Percepción | Observación, detección de anomalías y patrones | Benchmark sintético inicial superado en CI #523; sin medición representativa en proyectos reales |
| MEM — Memoria | Conservar, organizar, recuperar y relacionar conocimiento | Registro existente; ranking contextual léxico; benchmark sintético de contexto y Unicode; no equivale a comprensión semántica |
| ING — Ingeniería | Diseñar soluciones y construir o modificar sistemas | Preparación Patch e integridad; falta verificación funcional general |
| ADA — Adaptabilidad | Reconocer capacidades y límites del entorno y ajustar estrategias | Sin medición central y comparativa |
| INTG — Integridad | Proteger datos, consistencia, trazabilidad y fiabilidad | Algunas pruebas automatizadas disponibles; falta cobertura física completa |
| AUT — Autonomía | Organizar tareas y decidir dentro de permisos y límites | No existe un agente autónomo general |

No asignar valores numéricos ni declarar que un atributo ha subido por cantidad de tareas, código, archivos, tiempo o lecciones. Cuando una capacidad no tenga una prueba adecuada, mostrar «sin medición». Si hay regresión, la evaluación debe poder empeorar.

Los atributos pueden utilizarse como categorías de presentación, pero cada afirmación técnica debe enlazarse a una capacidad, una prueba, una versión y un contexto concretos.

## 3. Habilidades actuales y límites

Las siguientes capacidades se han identificado en el código y en auditorías. Su alcance no debe exagerarse:

1. **Inventario y exploración:** inspección de archivos y estructura de proyectos.
2. **Diagnóstico heurístico:** detección de patrones y señales; no equivale a demostrar causas complejas.
3. **Preparación de cambios:** propuestas Patch con comprobaciones y aprobación; no es un reparador autónomo general.
4. **Protección del trabajo:** versiones inmutables, CAS, checkpoints y restauración.
5. **Intercambio:** importación y exportación ZIP, con límites de tamaño y memoria que deben seguir evaluándose.
6. **Aprendizaje supervisado:** Learning Engine con estados, procedencia, alcance de proyecto/reutilizable, confianza, pruebas y limitaciones. No equivale a razonamiento generativo autónomo.
7. **Autodiagnóstico y PWA:** pruebas propias y funcionamiento local/offline dentro de las capacidades del navegador.

**Hallazgo de dirección:** la protección y conservación del trabajo están más desarrolladas que la comprensión profunda, la evaluación contextual y la transformación autónoma de proyectos.

## 4. Dos dimensiones de progreso

RE debe mantener separadas estas dimensiones:

### 4.1 Perfil técnico de capacidades

Describe lo que una versión concreta de RE puede hacer y qué está demostrado.

Cada capacidad debe mostrar, cuando exista:
- identificador y descripción;
- versión de RE evaluada;
- pruebas y referencias;
- resultado y fecha;
- entorno de ejecución;
- cobertura o métrica, si está definida;
- limitaciones y casos no comprobados;
- regresiones o resultados anteriores comparables.

Estados de presentación recomendados:
- **Comprobada en el contexto indicado:** pruebas pertinentes superadas y evidencia identificable.
- **Parcial:** existe evidencia, pero cubre solo una parte de la capacidad.
- **Experimental:** hipótesis o prueba preliminar.
- **No medida:** no existe prueba adecuada.
- **Regresión detectada:** una comparación muestra un resultado peor.

Estos estados no son una escala universal de calidad. La prueba y su alcance deben permanecer visibles.

### 4.2 Expediente de experiencia y conocimiento

Conserva misiones, observaciones, hipótesis, lecciones, fallos, soluciones, fuentes y decisiones. La experiencia puede aumentar sin que la capacidad técnica haya mejorado.

Learning Engine ya ofrece parte de esta función. No crear una segunda memoria ni confundir cantidad de registros con rendimiento.

## 5. Oportunidades de mejora

RE podrá identificar brechas entre las capacidades actuales y las que necesita para cumplir sus objetivos, y presentar un **informe de oportunidad**.

El informe debe incluir:
- capacidad afectada y limitación observada;
- evidencias que respaldan el diagnóstico;
- qué no está demostrado;
- misión o experimento sugerido;
- ventajas posibles;
- desventajas, coste y riesgos;
- pruebas de aceptación;
- recomendación y nivel de confianza.

RE puede alertar y recomendar, pero no se concede mejoras, no cambia su propia evaluación y no aprueba su propio trabajo. El usuario decide si inicia una misión importante. La mejora solo se registra después de comparar resultados y verificar pruebas pertinentes.

La decisión de desarrollar una capacidad pertenece al usuario. RE debe explicar oportunidades sin presionar ni convertir cada limitación en una nueva función.

## 6. Habilidades que debe desarrollar

Prioridad sujeta a auditoría antes de cada cambio:

- comprensión de relaciones entre archivos, componentes y responsabilidades;
- recuperación contextual de experiencias del Learning Engine y evaluación de su aplicabilidad;
- detección y registro de capacidades reales del entorno;
- planificación de tareas y clasificación por riesgo;
- verificación más completa de cambios y resultados;
- informes de actuación claros, trazables y útiles;
- iniciativa técnica dentro de permisos previamente definidos.

No crear motores paralelos para aprendizaje, adaptación, verificación o supervisión. Evolucionar los componentes existentes cuando sea técnicamente adecuado.

## 7. Autonomía aprobada

El usuario autoriza a RE a realizar tareas pequeñas y medianas, y tareas medianas-grandes acotadas, siempre que:
- la tarea facilite una capacidad o necesidad real;
- se preserve el original y exista recuperación adecuada;
- se mantenga dentro de la rama y el alcance autorizados;
- se ejecuten las pruebas pertinentes;
- se notifiquen los cambios, archivos afectados, resultados y límites.

Para tareas grandes, RE debe investigar y presentar alternativas, riesgos y recomendación antes de implementar. Las tareas críticas requieren autorización expresa.

Esta autorización no permite modificar `main`, fusionar ramas, desplegar, publicar, alterar versiones protegidas, eliminar datos irreversiblemente ni cambiar sus propios controles de seguridad o permisos.

## 8. Hoja de personaje futura

La aplicación RE podrá mostrar una hoja de personaje comprensible para el usuario y una vista interna que RE pueda consultar al planificar misiones.

Ambas vistas deben derivarse de una única fuente de información para evitar contradicciones. La representación incluirá identidad, atributos, habilidades, experiencia, progresión y expediente técnico.

Los atributos se mostrarán como categorías conceptuales vinculadas a capacidades y evidencias. No usar barras ni números que parezcan mediciones certificadas cuando no exista una métrica válida. La experiencia y el conocimiento se mostrarán por separado de las capacidades demostradas.

La interfaz visual se implementará después de consolidar un perfil de capacidades fiable; no debe adelantarse al modelo de evidencia ni crear mantenimiento innecesario.

## 9. Primera línea de trabajo

**Auditoría inicial:** completada documentalmente sobre una referencia anterior. Se inspeccionaron Learning Engine, analizador, Patch y pruebas; se identificaron límites y oportunidades sin crear módulos, tablas ni campos nuevos.

**Estado actual:** la referencia de evaluación `84b5d8f9f4d4120380161ec98c897fca1fbc56d3` pasó CI #519 con 111/111 pruebas. El benchmark PER inicial también aparece ejecutado y superado en CI #523. La actualización de evidencias está en `docs/reports/ACTUALIZACION_EVIDENCIAS_PERFIL_RE_2026-12-08.md`.

**Pendiente:** evaluar RE en una misión sobre un proyecto externo con snapshot y criterios fijados antes de la ejecución. Aegis está pausado por indicación del propietario; no se registra como misión iniciada.

## 10. Límites técnicos presentes

- El analizador heurístico no demuestra por sí solo causa raíz ni corrección semántica.
- El entorno PWA/navegador no ejecuta de forma general proyectos externos de cualquier lenguaje.
- Las pruebas con IndexedDB simulado no sustituyen las pruebas físicas de navegador y dispositivo.
- No hay evidencia de un agente LLM autónomo integrado en el núcleo.
- La autonomía determinista puede avanzar sin un LLM, pero no debe confundirse con razonamiento generativo avanzado.
- La ejecución de código externo requeriría aislamiento real, permisos y controles específicos.
- La conectividad y recursos del teléfono del usuario son restricciones reales de diseño.
- La auditoría original correspondía a una referencia anterior cuya suite registró 82/82. La referencia de evaluación posterior `84b5d8f9f4d4120380161ec98c897fca1fbc56d3` superó 111/111 en CI #519; la rama documental posterior también superó 111/111 en CI #523. El benchmark PER está incluido en #523. Estos resultados no certifican el comportamiento físico en Android ni la capacidad general de RE.

## 11. Estado de seguridad y trabajo

- `main` permanece en `714d7e86cd3649cd16c2cab37e5fe1254dfa934f` y no se modifica.
- La rama de trabajo documental es `work/re-v0.3.0-evaluation-baseline`.
- La referencia de código evaluada parte de `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`; la auditoría original `d6e46d5e1672b0dffe93770186ac78faf7023fdb` se conserva como fotografía histórica.
- La auditoría, la actualización de evidencias y esta ficha son documentos; no modifican código funcional ni la versión instalada.
- CI #519 probó la referencia de código y CI #523 probó el estado documental posterior: ambos registraron 111/111.
- No se ha fusionado, desplegado ni publicado esta rama.
- Cualquier implementación posterior debe usar una rama de trabajo aislada y pruebas adecuadas. No fusionar ni desplegar sin autorización expresa.


## 12. Capacidad futura: Análisis Remoto de Proyectos (ARP)

**Propósito:** permitir que RE inspeccione repositorios, directorios y paquetes desde un origen remoto autorizado, obtenga solo los archivos o rangos necesarios, detecte cambios y conserve el progreso sin exigir la descarga completa al dispositivo.

ARP debe ser una capacidad del núcleo con adaptadores de origen. No debe convertirse en un segundo analizador, VCS, sistema de memoria o motor de proyectos.

Etapas previstas:
1. **ARP-1:** descubrimiento e inventario remoto de solo lectura.
2. **ARP-2:** lectura selectiva, streaming, límites de memoria y reanudación cuando el servidor lo permita.
3. **ARP-3:** detección y actualización de cambios mediante validadores o APIs del origen.
4. **ARP-4:** análisis de paquetes grandes y lectura selectiva de formatos compatibles.
5. **ARP-5:** ejecución en un entorno remoto aislado y operaciones de escritura expresamente autorizadas.

**Límites:** CORS, autenticación, permisos, soporte de HTTP Range, conectividad, memoria del dispositivo y formato del paquete pueden impedir o limitar la operación. «Tiempo real» dependerá del origen; no se promete en cualquier web. Inspeccionar será de solo lectura por defecto. No se ejecutará código remoto ni se modificarán archivos del origen sin autorización separada.

**Reutilización a investigar:** inventario/explorador, analizador, VCS/CAS, checkpoints, ZIP y Learning Engine. El ZIP actual requiere el paquete completo en memoria para la función unzip(); por tanto, no debe presentarse como lector remoto por rangos.

**ARP-0:** inspección estática completada, pero cierre integral pendiente: faltaban fixture con commit fijo, comparación cuantificada con ZIP y pruebas de red/memoria Android. Se documentó esa limitación y el contrato de prueba en docs/ARP1_CONTRATO_Y_PLAN_DE_PRUEBA.md. ARP-1 será un prototipo público, de solo lectura, sin tokens ni VCS parcial.

Documento de alcance: docs/ANALISIS_REMOTO_PROYECTOS.md.

**Estado:** dirección aprobada; ARP-1 demostró inventario y lectura selectiva en Firefox Android: 15 entradas inventariadas, tres archivos leídos/verificados y analizados. HEAD del ZIP falló por CORS/red; ahorro no medido. La suite #459 pasó 101/101 con respuestas simuladas. Una corrección posterior para conservar Content-Length de metadatos pasó CI #469 con 101/101. ARP sigue experimental, fuera de navegación principal y sin merge/despliegue.


## 13. Evaluación transversal de eficiencia

**Estado:** directriz aprobada; todavía no constituye una capacidad de medición automática implementada en RE.  
**Referencia metodológica:** sección 11 de `METODOLOGIA_PERFIL_EVOLUTIVO.md`.

La eficiencia se evalúa como dimensión complementaria del trabajo de RE, no como un nuevo atributo fundamental ni como un nivel numérico del personaje.

### Dimensiones

- Eficiencia operativa: tiempo y recursos por tarea.
- Eficiencia de desarrollo: esfuerzo hasta un resultado verificable y aceptado.
- Tasa de reutilización: experiencias verificadas que vuelven a ser útiles en contextos compatibles.
- Calidad de aceptación: errores, regresiones, correcciones y esfuerzo de revisión.
- Resiliencia: conservación de consistencia y recuperación ante fallos.

No se agregan en una puntuación única.

### Estado de evidencia al aprobar la directriz

- **MEM:** existen benchmarks sintéticos que evalúan recuperación y comportamiento contextual. Sus resultados permiten hablar de los escenarios probados, no del tiempo total de la misión ni de rendimiento general en uso real. Solo se registrarán tiempos de benchmark si hay mediciones comparables disponibles.
- **ARP-1:** existen pruebas automatizadas con respuestas simuladas. Aún no hay evidencia de ahorro real de transferencia, tiempo o memoria en el dispositivo Android objetivo.
- **CI:** confirma que determinadas comprobaciones automatizadas pasan en el entorno de GitHub Actions; no demuestra por sí sola el rendimiento en el teléfono ni el tiempo humano total.
- **Misión completa:** las misiones ya iniciadas no se medirán retroactivamente. Se indicará «sin medición de misión» cuando no existan registros fiables.

### Regla de progresión

RE no gana una mejora de eficiencia por reducir líneas de código, cantidad de archivos, número de pasos o duración estimada. Debe existir una comparación equivalente, un resultado verificable conservado, ausencia de nuevas regresiones relevantes y posibilidad de repetir y revertir la optimización.

La siguiente misión podrá incorporar datos pertinentes en su informe existente. No se crea un módulo de telemetría, una base de datos de rendimiento ni una nueva habilidad por el solo hecho de aprobar esta directriz.

**Estado actual de medición:** benchmark sintético de seis operaciones y subpruebas VCS en `tests/efficiency-benchmark.test.js`; CI #499 y #505 pasaron 111/111. El usuario ejecutó la línea base de `efficiency-poc.html` en Firefox Android 161 con IndexedDB real: commits con blobs existentes, mediana 76 ms; commits con blobs nuevos, 125 ms; lectura verificada, 82 ms; lote de 24 hashes SHA-256, 7,667 ms. La misión experimental `VCS-EFF-1` probó reutilizar la primera lectura para blobs existentes. CI #512 y #514 superaron 114/114 pruebas. En la medición física, las medianas de las operaciones objetivo empeoraron: blobs existentes 76→84 ms (+10,5 % de tiempo) y blobs nuevos 125→143,333 ms (+14,7 %). Los controles de lectura y SHA-256 también variaron; la prueba no fue A/B alternada, por lo que no permite atribuir causalmente todas las diferencias al cambio. Dictamen: sin ventaja de rendimiento demostrada; variante no adoptada. Se restauró `vcs.js` al contenido de referencia y se retiró el test específico de la variante en la rama experimental. Informe final: `docs/reports/MISION_VCS_EFF_1_REUTILIZACION_BLOBS_2026-12-08.md`. `main` y la PWA estable permanecen intactas; no hubo merge ni despliegue.


## 14. Directriz estratégica: productividad y sostenibilidad económica

**Estado:** aprobada por el propietario el 8 de diciembre de 2026; incorporada como directriz permanente de planificación.  
**Documento maestro:** `docs/DIRECTRIZ_ESTRATEGICA_RE_PRODUCTIVIDAD.md`.

RE debe evolucionar como infraestructura interna de producción tecnológica que aumente la capacidad productiva del propietario y reduzca costes reales de desarrollo, ejecución, verificación y mantenimiento, sin sacrificar calidad, seguridad, estabilidad ni continuidad.

Durante la etapa inicial se contempla una operación individual dirigida por el propietario, con RE y Aegis como herramientas internas. Los clientes contratan resultados y servicios; no se contempla inicialmente comercializar públicamente estas herramientas ni divulgar su arquitectura como parte de la búsqueda inicial de contratos. La confidencialidad nunca justifica omitir información que deba comunicarse legal o contractualmente.

La prioridad técnica es productividad, verificación, continuidad y eficiencia económica: automatizar tareas repetitivas cuando sea útil, reutilizar soluciones verificadas, reducir retrabajo, conservar evidencias, facilitar revisión independiente y evitar consumo o dependencias de IA sin justificación.

**Indicador estratégico principal:** coste real por entrega funcional y verificada. Debe considerar tiempo de producción, servicios/herramientas, errores, intervención humana, verificación, pruebas y aceptación. No se afirmará una mejora por añadir funciones o actividad; debe demostrarse con comparaciones equivalentes. La directriz no constituye una capacidad de medición automática ya implementada.

La estrategia contempla reinversión progresiva en laptop, teléfono de pruebas, conexión propia estable si resulta viable, servicios de IA cuando su utilidad justifique el coste y evolución de RE/Aegis, preservando una reserva para continuidad operativa. La contratación de colaboradores se evaluará solo cuando exista necesidad productiva, ingresos suficientes y rentabilidad demostrable.

Esta directriz guía la evaluación de arquitectura y versiones, pero **no autoriza por sí sola cambios técnicos, modificaciones de arquitectura, contratación, gastos, publicación, despliegue ni cambios en ramas protegidas**. No se alterarán funcionalidades estables solo para cumplirla. Cada propuesta debe justificar el problema real, el beneficio medible, el coste, los riesgos, las pruebas y la reversión.

Principio rector: «Construir herramientas para facilitar la creación, no crear herramientas que se conviertan en un obstáculo para crear».


---

## Actualización de referencia y evidencias — 9 de diciembre de 2026

La referencia anterior 84b5d8f9f4d4120380161ec98c897fca1fbc56d3 se conserva como antecedente histórico de evaluación. La candidata física actualmente evaluada es la rama work/re-v0.3.0-idb-atomicity-contract, commit 37a7bd200bdb043099b8d9a687a8e2a877bdbbd2. La CI del PR #2 (run 48216243974) terminó con éxito; la suite automatizada registró 111 pasadas, 0 fallidas y 0 omitidas.

En Samsung Galaxy A05 el usuario comunicó 111 comprobaciones superadas, 0 fallidas, 1 aviso y 0 no comprobadas. Se confirmó persistencia tras cerrar/reabrir, apertura en frío sin conexión con caché oc-dev-0.3.0-r53, persistencia de una experiencia del Learning Engine y ciclo físico de ZIP: copia descargada verificada contra versión #7 y recuperación registrada como versión #8.

Estas pruebas elevan la confianza en las capacidades observadas en ese entorno, pero no convierten las categorías INT, PER, MEM, ING, ADA, INTG y AUT en puntuaciones certificadas. Siguen sin demostrarse concurrencia real entre dos pestañas, almacenamiento físicamente lleno, apagado real durante escritura y rendimiento con proyectos grandes. El aviso de la base temporal ajena se conserva como limitación/precaución; no debe interpretarse como fallo funcional.

La revisión dirigida de usos de db.tx() no encontró esperas externas dentro de las transacciones examinadas; no fue una auditoría formal exhaustiva. La versión 0.3.0 continúa sin declararse estable ni fusionada. main permanece en 714d7e86cd3649cd16c2cab37e5fe1254dfa934f. El PR #2 está abierto en borrador.


### Addendum de sincronización de evaluación — 9 dic 2026

La referencia de código funcional probada sigue siendo `37a7bd200bdb043099b8d9a687a8e2a877bdbbd2`. El head documental vigente del PR #2 es `b176ca7ad6a52e7ac3441c2a158133a98467f2a2`; entre ambos se incorporaron tres commits exclusivamente documentales, sin cambios funcionales.

La CI del PR para el head documental (run #551, `48216454116`) terminó con éxito. El conteo 111/111 corresponde a la ejecución automatizada anterior #545 y no debe atribuirse al run #551 sin su log detallado. El autodiagnóstico físico Android fue otro proceso distinto: 111 superadas, 0 fallidas, 1 aviso y 0 no comprobadas.

La comparación actual con `main` informa 609 commits de historial y 78 archivos cambiados. Los 609 son commits acumulados, no archivos. Los 78 se desglosan en 43 documentos, 13 pruebas, 21 archivos de código/configuración y un ZIP de apoyo. La revisión de código fue dirigida, no exhaustiva de todos los archivos.

Prueba física de dos pestañas en «Prueba A»: ambas partieron de #1; el historial terminó en #3 y ambas vistas mostraron los tres archivos `955t.jpg`, `951t.jpg` y `952t.jpg`. Se clasifica **parcialmente superada**: confirma conservación y convergencia visible, pero no identifica qué pestaña creó #2/#3 ni demuestra detección de conflicto o carrera de escrituras solapadas.

No se ha autorizado merge ni publicación. `main` sigue intacta y v0.3.0 no se declara estable.


### Nota de actualización de comparación — head 612
Tras esta sincronización documental, la comparación exacta del head vigente con `main` informa **612 commits de historial y 78 archivos cambiados**. El número anterior de 609 correspondía al head documental previo; los tres commits posteriores también son exclusivamente documentales. El desglose de los 78 archivos no cambia. Esta nota prevalece sobre cualquier cifra anterior dentro del historial del documento.
