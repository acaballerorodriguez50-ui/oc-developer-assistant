# Sistema de aprendizaje supervisado de Raptor

Estado: implementación funcional inicial integrada en la rama de aprendizaje; continúa en validación. La CI actual superó 50/50 pruebas Node, pero siguen pendientes pruebas en Chrome Android, migración real, dos pestañas y apertura offline en frío.
Versión objetivo: Raptor Engine 0.3.x.
Rama: `work/v0.3.0-raptor-learning`.

## Propósito

Convertir experiencias reales de desarrollo, diagnósticos, propuestas y correcciones en conocimiento trazable que Raptor pueda consultar y reutilizar con prudencia.

No es entrenamiento de un modelo de IA. Es una memoria técnica estructurada y local, que puede ser utilizada por el analizador y por futuros asistentes conectables. La exportación portable todavía está pendiente.

## Principios obligatorios

1. **Evidencia antes que conclusión.** Separar hechos observados, hipótesis e inferencias.
2. **No aprender falsedades.** Una prueba parcial no demuestra un comportamiento más amplio.
3. **Conservar los fallos.** Una lección fallida no se borra; se marca como fallida, se explica y puede ser sustituida por otra lección enlazada.
4. **Contexto antes de reutilizar.** Comparar tecnología, versión, entorno, restricciones y condiciones de la prueba.
5. **Propuestas sin autoridad de escritura.** Raptor puede analizar y preparar propuestas; no modifica archivos ni aplica cambios sin autorización explícita.
6. **Validación posterior.** Toda corrección aplicada genera evidencia nueva: pruebas, resultados, limitaciones y referencia a la versión.
7. **Separación de conocimientos.** El conocimiento de un proyecto no se convierte automáticamente en una regla general.
8. **Transparencia.** Mostrar origen, fecha, autor/fuente, confianza, limitaciones y estado de cada lección.
9. **Privacidad y control local.** No enviar archivos o datos del proyecto a servicios externos sin consentimiento específico.
10. **Simplicidad.** No introducir un servicio, modelo local pesado ni dependencia de red para mantener esta memoria.

## Tipos de conocimiento

- **Del proyecto:** solo aplica al proyecto y contexto que lo produjo.
- **Técnico reutilizable:** puede sugerirse en otros proyectos, siempre después de comparar contextos.
- **Procedimiento:** pasos operativos repetibles y sus condiciones.
- **Limitación conocida:** comportamiento que no debe darse por garantizado.

## Estados de una lección

- `experimental`: observación o hipótesis todavía incompleta.
- `verified`: confirmada por pruebas suficientes dentro del contexto declarado.
- `failed`: la hipótesis o solución no funcionó; se conserva la evidencia.
- `superseded`: sustituida por una lección posterior; nunca se elimina del historial.

Una lección verificada no es una garantía universal. Su alcance siempre queda limitado por el contexto y las pruebas descritas.

## Flujo de aprendizaje

1. Registrar la experiencia sin alterar archivos.
2. Separar observaciones, hipótesis y preguntas abiertas.
3. Investigar causas y consultar fuentes técnicas cuando haga falta.
4. Raptor prepara una o varias soluciones candidatas con ventajas, riesgos y coste.
5. Si la causa o la solución no están claras, solicitar revisión externa (por ejemplo, DeepSeek o Claude), compartiendo solo el contexto necesario y autorizado.
6. Comparar las propuestas; registrar desacuerdos y razones.
7. El usuario decide si se prepara un cambio.
8. Preparar el cambio sobre una versión aislada y conservar un punto de restauración.
9. Ejecutar las pruebas pertinentes y registrar resultados reales.
10. Actualizar el estado de la lección; no declarar éxito si faltan pruebas.

## Contrato mínimo de una propuesta de solución

Toda propuesta debe incluir:

- problema y alcance;
- evidencia observada y referencia a su origen;
- causa probable y alternativas;
- archivos/áreas que se modificarían;
- solución propuesta y explicación sencilla;
- riesgos, efectos secundarios y reversión;
- pruebas antes/después y resultados esperados;
- nivel de confianza y qué falta comprobar;
- estado de autorización: `proposed`, `approved-for-preparation`, `rejected`, `prepared`, `validated` o `failed`.

`approved-for-preparation` autoriza únicamente preparar el cambio; nunca equivale a aplicarlo.

La autorización para investigar no equivale a autorizar cambios. La aprobación de una propuesta concreta no autoriza cambios adicionales.

## Esquema inicial de lección

Cada registro debe contener:

- identificador estable;
- título y resumen;
- tipo y proyecto de origen;
- fecha y entorno (dispositivo, navegador, sistema, versiones relevantes);
- problema/pregunta;
- observaciones verificables;
- hipótesis y causas consideradas;
- procedimiento y solución;
- pruebas realizadas y resultados;
- limitaciones y preguntas pendientes;
- estado y nivel de confianza justificado;
- referencias a versiones, commits, informes o fuentes;
- historial de revisiones y lecciones relacionadas.

## Uso de asistentes externos

DeepSeek, Claude u otro asistente son consultores opcionales, no autoridades automáticas. Raptor debe poder:
- formular una consulta técnica concreta;
- presentar el contexto mínimo necesario;
- comparar respuestas con el código y las pruebas;
- señalar contradicciones;
- proponer una prueba que resuelva la discrepancia.

Nunca debe copiar una respuesta externa directamente a producción ni convertirla en conocimiento verificado sin validación.

## Implementación funcional inicial

La rama de aprendizaje ya incorpora:
- IndexedDB v3 con almacenes independientes `lessons` y `proposals`; la migración añade ambos sin borrar los almacenes anteriores.
- Registro local de lecciones de proyecto o reutilizables, con estados, confianza, etiquetas, evidencias, pruebas, limitaciones y referencias.
- Primera lección observada sobre pruebas offline añadida una sola vez al iniciar la aplicación; permanece experimental hasta comprobar una apertura en frío.
- Segunda lección reutilizable sobre el fallo de validación de fechas detectado y corregido por CI; se registra como verificada dentro del alcance de las 48 pruebas automatizadas.
- Comparación inicial de lecciones por etiquetas técnicas; solo consulta conocimiento reutilizable y el conocimiento del proyecto actual, nunca lecciones privadas de otros proyectos.
- Promoción de una lección de proyecto a una copia reutilizable solo con confirmación explícita. La original permanece intacta y la copia vuelve a estado experimental (o conserva el fallo), con advertencia de que las pruebas pertenecen al proyecto de origen.
- Lecciones fallidas o sustituidas se excluyen de las recomendaciones activas y aparecen, cuando coinciden, en un apartado histórico de advertencia.
- Límites de memoria: hasta 500 lecciones y 500 propuestas en total, con máximo 150 por proyecto; al alcanzar el límite se detienen nuevas escrituras sin borrar registros.
- Redacción local de patrones comunes de credenciales (tokens GitHub, claves API, Bearer y bloques de claves privadas) antes de guardar lecciones/propuestas. Se informa qué campos se modificaron.
- Regla de que una lección no puede marcarse verificada sin observaciones, descripción de pruebas y un registro estructurado de ejecución real (resultado superado, fecha, entorno y evidencia).
- Propuestas heurísticas derivadas de señales del analizador local, con causa posible, recomendación, riesgos y pruebas sugeridas.
- Detección de propuestas repetidas para la misma señal y versión.
- Estados de autorización con transiciones restringidas. `approved-for-preparation` solo autoriza preparar un cambio; no autoriza aplicarlo.
- Panel móvil para registrar experiencias, consultar lecciones y revisar propuestas.
- Al aceptar un cambio de texto, Raptor registra una lección experimental con el historial y la comprobación de integridad; bloquea su verificación hasta que existan pruebas funcionales del proyecto.
- La primera observación offline también queda bloqueada para verificación mientras no se complete la apertura en frío.
- Una lección sustituida debe enlazar una lección nueva existente y activa mediante `supersededBy`; el historial de transiciones se conserva completo.
- Copia manual de una consulta técnica para DeepSeek o Claude. No hay envío automático ni acceso remoto a los archivos.
- Nuevas comprobaciones del autodiagnóstico para separación de conocimientos, verificación con pruebas, transiciones de propuestas y migración v2→v3.

## Límites actuales

- Las propuestas proceden de reglas heurísticas, no de un modelo de IA. Pueden ser incompletas o equivocadas.
- El panel todavía no genera por sí solo un parche completo. La preparación y aplicación siguen usando las herramientas de cambios existentes y requieren revisión/autorización.
- No existe conexión automática con DeepSeek, Claude ni ChatGPT. La consulta se copia y el usuario decide qué compartir.
- Las lecciones y propuestas permanecen en IndexedDB local y todavía no forman parte de las copias ZIP; su exportación/restauración queda pendiente.
- Todavía no hay un centro visual avanzado de informes y razonamiento; se conserva como evolución posterior.
- No se ha demostrado una apertura en frío sin conexión. La prueba observada solo confirmó que una sesión ya abierta siguió respondiendo.
- No se debe considerar la implementación validada hasta que GitHub Actions y el autodiagnóstico Android ejecuten y superen las nuevas pruebas.

## Primera lección

La primera observación se registra en [LESSON-001](lessons/LESSON-001-offline-observation.md). Se mantiene experimental porque la prueba observó una página ya abierta, no una apertura en frío sin conexión.

## Segunda lección

La auditoría conjunta y el método de revisión crítica entre asistentes se registran en [LESSON-002](lessons/LESSON-002-joint-technical-audit.md). Permanece experimental hasta resolver los hallazgos pendientes y ejecutar las pruebas descritas.

## Tercera lección

El contraste de seguridad, estados, privacidad y pruebas del aprendizaje se registra en [LESSON-003](lessons/LESSON-003-learning-security-and-test-audit.md). Documenta el código inspeccionado y separa las mejoras propuestas de las pruebas todavía pendientes; permanece experimental.

## Cuarta lección

El defecto de validación de fechas detectado por CI y la solución comprobada se registran en [LESSON-004](lessons/LESSON-004-ci-date-validation.md). Se incorpora como conocimiento reutilizable verificado dentro del alcance de la suite automatizada.

## Cuarta lección

El defecto de validación de fechas detectado por CI y la solución comprobada se registran en [LESSON-004](lessons/LESSON-004-ci-date-validation.md). Se incorpora como conocimiento reutilizable verificado dentro del alcance de la suite automatizada.
