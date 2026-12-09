# Metodología de Perfil Evolutivo de Proyectos

**Estado:** metodología de dirección aprobada por el usuario el 8 de diciembre de 2026.  
**Aplicación:** proyectos existentes y futuros, incluido el propio Raptor Engine.  
**Naturaleza:** marco de análisis y organización; no impone una arquitectura, lenguaje, motor ni interfaz común a todos los proyectos.

## 1. Propósito

Dar a cada proyecto una identidad técnica comprensible, reconocer lo que realmente puede hacer, identificar sus límites y convertir su evolución en pasos concretos y verificables.

La metodología debe reducir la carga de dirección y evitar que cada sesión vuelva a descubrir el propósito, las capacidades y las prioridades del proyecto.

Principio rector:

> Cada proyecto debe conocer qué es, qué sabe hacer, qué necesita aprender, cuáles son sus límites y cuál es su siguiente paso razonable.

## 2. Ciclo de trabajo

**Perfil → Diagnóstico → Progresión → Misión → Ejecución → Verificación → Experiencia → Evaluación.**

1. **Perfil:** describir identidad, propósito, especialidad, capacidades y límites.
2. **Diagnóstico:** comparar el estado real con los objetivos; distinguir hechos, hipótesis y asuntos no comprobados.
3. **Progresión:** elegir qué capacidad conviene mejorar y por qué.
4. **Misión:** convertir la mejora en una tarea acotada con criterios de aceptación.
5. **Ejecución:** evolucionar lo existente antes de duplicarlo o reconstruirlo.
6. **Verificación:** realizar las pruebas adecuadas al riesgo y al entorno.
7. **Experiencia:** registrar contexto, decisiones, intentos, evidencia, resultados y limitaciones.
8. **Evaluación:** decidir si hubo experiencia, mejora demostrada o mejora incorporada.

## 3. Ficha adaptable del proyecto

Usar los apartados que aporten valor; no forzar todos si no corresponden:

- **Identidad:** nombre, propósito y problema que resuelve.
- **Clase o especialidad:** función principal del proyecto. Puede expresarse como una clase de videojuego si esa metáfora ayuda.
- **Atributos:** capacidades fundamentales que sostienen su trabajo.
- **Habilidades:** acciones concretas que puede realizar.
- **Experiencia:** resultados y conocimientos acumulados.
- **Fortalezas y debilidades:** capacidades demostradas y limitaciones conocidas.
- **Progresión:** capacidades que conviene desarrollar y su justificación.
- **Autonomía:** tareas que puede realizar, límites y decisiones que debe consultar.
- **Misiones:** trabajos concretos, con alcance y criterios de aceptación.
- **Evidencias:** pruebas, inspecciones, resultados y entornos que respaldan cada afirmación.

La metáfora de personaje es opcional. Un proyecto científico, educativo o empresarial puede usar una ficha funcional equivalente sin atributos de videojuego.

## 4. Reglas de evidencia y progreso

No confundir:
- **Propuesto:** idea pendiente de implementación.
- **Implementado:** existe en archivos o interfaz; aún puede no estar probado.
- **Probado:** se ejecutó una prueba identificada en un entorno indicado.
- **Verificado en contexto:** la prueba respalda la capacidad bajo condiciones documentadas.
- **Validado en varios entornos:** hay evidencia reproducible en más de un contexto.
- **Limitado/no comprobado:** no existe evidencia suficiente o hay condiciones pendientes.

La progresión debe distinguir:
- **Experiencia adquirida:** el proyecto realizó un ejercicio o misión.
- **Mejora demostrada:** pruebas comparables muestran un avance.
- **Mejora incorporada:** el cambio fue aprobado e integrado en la rama o versión correspondiente.

No aumentar atributos por cantidad de código, archivos, tiempo invertido o aprobación de un modelo. Un consenso de asistentes no sustituye una prueba.

Los niveles numéricos solo se usarán si existen criterios y pruebas que permitan medirlos. Si no, emplear etiquetas cualitativas y declarar que son provisionales.

## 5. Evolución antes que reconstrucción

Antes de crear una función o módulo nuevo:
1. inspeccionar los componentes existentes;
2. identificar qué parte resuelve ya la necesidad;
3. evaluar si puede evolucionarse sin duplicar responsabilidades;
4. comparar el coste, el riesgo y el mantenimiento de reutilizar, ampliar o sustituir;
5. reconstruir solo cuando exista una justificación técnica documentada.

No imponer límites arbitrarios de líneas o módulos. La decisión depende de cohesión, contratos, riesgo, claridad y coste futuro.

## 6. Autonomía responsable

La autonomía se determina principalmente por riesgo, consecuencias y alcance, no por el número de archivos.

- **Pequeño:** puede actuar, verificar y notificar dentro de permisos previamente concedidos.
- **Mediano:** puede planificar y ejecutar cambios acotados, recuperables y verificables, y luego informar.
- **Mediano-grande:** puede investigar, planificar, implementar y verificar dentro de límites explícitos y entorno aislado; debe detenerse si descubre riesgos o amplía el alcance.
- **Grande:** investiga, compara alternativas y presenta recomendación; solicita autorización antes de implementar.
- **Crítico:** requiere autorización expresa. Incluye cambios de permisos propios, controles de seguridad, eliminación irreversible, publicación/despliegue, versiones protegidas, producción y ramas principales.

La autorización para tareas pequeñas y medianas no permite cambiar reglas de supervisión, seguridad, producción ni operaciones críticas. La notificación posterior no sustituye la autorización previa cuando esta es necesaria.

Si una prueba crítica falla, aparece una dependencia inesperada o el riesgo supera el alcance autorizado, detenerse, conservar evidencia y explicar el siguiente paso.

## 7. Memoria y transferencia de conocimiento

Cada proyecto conserva su propia identidad, archivos, decisiones, historial, errores, pruebas y memoria. No mezclar automáticamente datos ni soluciones.

Una lección reutilizable entre proyectos debe conservar:
- problema y contexto original;
- causa conocida o hipótesis;
- solución propuesta y aplicada;
- evidencia y pruebas;
- resultados y limitaciones;
- procedencia, versiones y entorno;
- confianza y alcance de aplicabilidad.

Antes de reutilizarla, comparar el contexto nuevo, explicar diferencias y adaptar las pruebas. No copiar código ni aplicar cambios automáticamente por similitud superficial.

## 8. Informes de misión

Un informe debe indicar, según corresponda:
- objetivo y motivo;
- estado inicial y referencia;
- archivos o componentes afectados;
- decisiones y alternativas;
- cambios realizados;
- pruebas, entorno y resultados;
- limitaciones, riesgos y asuntos pendientes;
- recuperabilidad;
- evaluación del progreso y siguiente paso recomendado.

No afirmar éxito si no se verificó. No presentar pruebas automatizadas como sustituto de pruebas físicas o de producción cuando estas sean necesarias.

## 9. Aplicación a proyectos existentes

No empezar de cero. Elaborar primero un perfil basado en archivos, arquitectura, historial, decisiones y pruebas disponibles. Marcar lo que no se puede comprobar. Después elegir una misión útil y pequeña.

Cada proyecto mantiene su arquitectura y objetivos propios. Esta metodología comparte el proceso de dirección, no obliga a compartir código, tecnología o estructura.

## 10. Principios permanentes

- Construir herramientas para facilitar la creación, no para convertirse en obstáculos.
- No construir por construir.
- La utilidad, simplicidad, estabilidad, seguridad y continuidad prevalecen sobre la novedad.
- Preservar el trabajo existente.
- El usuario conserva la autoridad final.
- La evidencia prevalece sobre las afirmaciones.
- Supervisión no significa microgestión; autonomía no significa aprobación a ciegas.
- Cada avance debe facilitar el siguiente paso razonable.


## 11. Eficiencia transversal de las misiones

**Estado:** directriz aprobada el 8 de diciembre de 2026.  
**Naturaleza:** criterio de evaluación integrado en el ciclo y en los informes de misión existentes. No constituye un módulo, una base de datos, un motor ni una misión independiente.

### 11.1 Propósito y regla central

Mejorar la capacidad de cada proyecto para alcanzar el resultado requerido con menos trabajo, tiempo y recursos razonablemente posibles, **sin reducir la calidad, seguridad, integridad, trazabilidad ni capacidad de recuperación**.

La eficiencia se evaluará junto con el resultado técnico. No se optimizará por novedad, intuición o una cifra aislada: primero se identifica un coste o cuello de botella real; después se justifica y prueba una mejora.

### 11.2 Dimensiones que no deben confundirse

- **Eficiencia operativa:** tiempo y recursos necesarios para completar una tarea.
- **Eficiencia de desarrollo:** esfuerzo y tiempo hasta obtener un resultado verificable y aceptado.
- **Tasa de reutilización:** experiencias verificadas que vuelven a resultar útiles en un contexto compatible.
- **Calidad de aceptación:** correcciones, regresiones, errores y esfuerzo de revisión necesarios para aceptar el resultado.
- **Resiliencia:** capacidad de conservar consistencia y recuperarse ante fallos; el tiempo de recuperación se registra cuando ocurre y puede medirse.

Estas dimensiones tienen unidades y significados distintos. No se sumarán en un índice único ni se presentarán todas como velocidades.

### 11.3 Unidad de observación

Una **tarea** es una unidad de trabajo con un resultado verificable identificable. Puede ser, por ejemplo, una corrección, un benchmark, una prueba reproducible o una misión acotada. Un commit puede servir como referencia documental, pero no equivale automáticamente a una tarea: un commit puede agrupar varias tareas o una tarea puede requerir varios commits.

Al comparar tiempos, especificar qué unidad se midió, sus condiciones y el resultado esperado. No comparar tareas de alcance o dificultad claramente distintos como si fueran equivalentes.

### 11.4 Registro mínimo dentro del informe existente

Registrar solo datos pertinentes y disponibles:

- tiempo total;
- tiempo de espera externa/IA, si existe y puede distinguirse;
- tiempo de procesamiento local, si puede medirse;
- tiempo de intervención humana, indicando si es medido o estimado;
- tiempo de verificación, si puede separarse;
- archivos examinados y pruebas ejecutadas, cuando esos datos ya estén disponibles;
- correcciones, repeticiones, errores o regresiones observados;
- resultado verificable y condiciones de ejecución.

Los cuatro componentes temporales no son campos obligatorios para todas las tareas. Si no aplican, indicar «no aplicable»; si no se conocen, «no disponible». Si solo se conoce el tiempo total, registrar el total y declarar que no existe desglose.

Preferir datos automáticos de registros y herramientas ya existentes. No construir instrumentación solo para completar un informe si su coste supera el valor esperado. El registro manual debe ser breve; si un dato requiere estimación, identificarlo expresamente y no tratarlo como medición.

No crear otra base de datos ni otro formato paralelo. El registro vive en el informe de misión y en las evidencias ya conservadas por el proyecto.

### 11.5 Misiones en curso y evidencia histórica

No reconstruir retroactivamente tiempos que no fueron registrados. Marcar las misiones ya iniciadas como «sin medición de misión» cuando corresponda.

Se pueden aprovechar benchmarks reproducibles ya existentes para comparar sus resultados. Sin embargo, una suite que demuestra corrección no demuestra por sí sola menor tiempo de ejecución: solo registrar duración cuando la herramienta proporcione una medición fiable y comparable.

No atribuir a una capacidad beneficios de eficiencia que aún no haya demostrado. En particular, un prototipo diseñado para reducir transferencias no demuestra ahorro hasta medir una operación real bajo condiciones documentadas.

### 11.6 Reutilización y caché: condiciones previas

Antes de proponer una caché, auditar si existe trabajo repetido y qué resultados o hashes actuales pueden reutilizarse. No implementar caché por anticipado.

Como mínimo, el diseño de una futura clave de análisis deberá considerar:
- hash del contenido exacto;
- versión del analizador;
- versión de las reglas aplicables;
- configuración y entorno cuando puedan alterar el resultado.

La clave definitiva dependerá de los componentes reales inspeccionados. Un resultado debe invalidarse cuando cambie cualquiera de sus entradas relevantes, cuando falte evidencia de identidad o integridad, o cuando no pueda demostrarse que las condiciones siguen siendo compatibles. No asumir que una versión o campo existe sin inspeccionarlo.

### 11.7 Criterios para aceptar una optimización

Una optimización se considera demostrada solo para el conjunto y contexto probados cuando:

1. se compara el mismo conjunto de tareas con condiciones equivalentes;
2. se conserva el mismo resultado verificable y la misma cobertura requerida;
3. hay reducción de tiempo o recursos medida de forma comparable;
4. no aumentan errores, regresiones ni riesgos relevantes;
5. el resultado puede repetirse y la optimización puede desactivarse o revertirse de forma segura.

Cuando sea viable, utilizar varias tareas de referencia (por ejemplo, cinco o más) y repetir la comparación. Esta cifra es una orientación para evitar conclusiones basadas en un único caso, no una garantía estadística ni una prueba de rendimiento general. Mostrar resultados por tarea y no ocultar empeoramientos detrás de un promedio.

Si cambia el resultado, la cobertura o las condiciones, documentarlo como un cambio funcional o experimental, no presentarlo automáticamente como optimización. Una mejora local no autoriza afirmar que todo el proyecto es más rápido.

### 11.8 Secuencia de decisión

1. Terminar y verificar las misiones en curso según su alcance, sin retrasarlas para reconstruir mediciones.
2. Aplicar el registro a la siguiente misión desde el inicio, solo en los campos pertinentes.
3. Reunir observaciones comparables y localizar un cuello de botella respaldado por evidencia.
4. Auditar primero los mecanismos existentes que puedan reutilizarse.
5. Elegir una sola optimización acotada, justificando beneficio esperado, coste, riesgos y reversión.
6. Comparar antes/después con las mismas tareas y condiciones.
7. Incorporar la mejora al perfil únicamente después de verificarla.

No introducir por anticipado planificación automática, paralelismo, un planificador general, un motor adaptativo o un índice agregado. Cada uno requiere una justificación y evidencia propias.

### 11.9 Evaluación honesta

Distinguir siempre:
- **medido automáticamente**;
- **medido manualmente**;
- **estimado**;
- **no disponible**;
- **no aplicable**.

Una medición pequeña describe solo su muestra y entorno. No convertir resultados de CI, benchmarks sintéticos o pruebas simuladas en afirmaciones sobre rendimiento real general o sobre dispositivos no probados.

La eficiencia complementa la evaluación técnica: nunca sustituye los criterios de aceptación, seguridad, integridad, calidad o recuperación.
