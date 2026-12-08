# Registro evaluativo de misiones — Raptor Engine

**Propósito:** conservar un historial continuo, verificable y comparable del desempeño real de Raptor Engine.  
**Referencia inicial:** RE v0.3.0, rama `work/re-v0.3.0-evaluation-baseline`, commit de origen `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`.  
**Estado:** abierto; primera misión de proyecto pendiente.

## Reglas del registro

1. Fijar la versión y el commit exactos de RE utilizados en cada misión.
2. Registrar la tarea y sus criterios de aceptación antes de ejecutarla.
3. Separar hechos observados, declaraciones del usuario, resultados de herramientas, inferencias e hipótesis.
4. Conservar resultados fallidos y parciales; no borrar intentos fallidos del historial.
5. Distinguir capacidad inexistente, tarea bloqueada por entorno, fallo de RE y falta de evidencia.
6. Medir intervención humana: instrucciones adicionales, correcciones, decisiones y trabajo manual.
7. No considerar el número de archivos, líneas o commits como medida de calidad.
8. No declarar que RE verificó una solución si solo comprobó integridad del guardado o si la prueba la ejecutó otra persona/herramienta.
9. Solicitar a Claude y DeepSeek una revisión independiente de la misma evidencia que recibe ChatGPT; guardar sus informes por separado.
10. La síntesis de ChatGPT debe exponer acuerdos, desacuerdos, puntos no verificables y conclusión basada en evidencia.
11. Registrar costes y tiempos solo cuando se midan de forma fiable; no inventar cifras retrospectivas.
12. No cambiar la versión estable, hacer merge, desplegar ni ampliar permisos como parte de una misión sin autorización específica.

## Estados de capacidad

- **No implementada:** el componente o comportamiento no existe en la referencia examinada.
- **No medida:** no hay prueba adecuada para la afirmación.
- **Experimental:** evidencia preliminar, parcial o no reproducida.
- **Parcial:** funciona en escenarios concretos, con cobertura o alcance limitado.
- **Comprobada en contexto:** pruebas pertinentes superadas en un entorno y alcance documentados.
- **Validada en varios contextos:** resultados reproducibles en más de un entorno representativo.
- **Regresión detectada:** una comparación equivalente muestra un resultado peor.

Estos estados describen una capacidad y un contexto concretos, no una puntuación global permanente de RE.

## Plantilla por misión

### Identificación
- ID:
- Fecha:
- Proyecto:
- Objetivo:
- Prioridad y motivo:
- Versión/commit exactos de RE:
- Rama y snapshot/commit del proyecto:
- Entorno y herramientas disponibles:

### Condiciones iniciales
- Estado del proyecto:
- Archivos y componentes relevantes:
- Información proporcionada a RE:
- Información que RE no recibió:
- Restricciones y permisos:
- Baseline o solución de comparación:

### Encargo y aceptación
- Instrucción exacta entregada a RE:
- Resultado funcional esperado:
- Criterios de aceptación fijados antes de ejecutar:
- Pruebas que debe ejecutar RE:
- Pruebas externas necesarias:
- Condiciones de detención:

### Ejecución observada
- Plan propuesto por RE:
- Acciones realizadas:
- Archivos/componentes afectados:
- Decisiones autónomas:
- Herramientas utilizadas:
- Intentos y revisiones:
- Tiempo medido:
- Intervención humana:
- Incidencias y errores:

### Resultado
- Resultado conseguido:
- Criterios superados:
- Criterios fallidos:
- Elementos no comprobados:
- Regresiones:
- Evidencias y enlaces:
- Pruebas, entorno y ejecutor:
- Recuperabilidad del cambio:

### Evaluación independiente
- ChatGPT: hallazgos, evidencia, límites y dictamen.
- Claude: hallazgos, evidencia, límites y dictamen.
- DeepSeek: hallazgos, evidencia, límites y dictamen.
- Puntos de acuerdo:
- Desacuerdos:
- Afirmaciones no verificables:

### Síntesis y aprendizaje
- Capacidad evaluada:
- Estado antes de la misión:
- Estado después de la misión:
- ¿Experiencia adquirida?:
- ¿Mejora demostrada?:
- ¿Mejora incorporada?:
- Fortalezas observadas:
- Dificultades:
- Fallos recurrentes:
- Limitaciones del entorno:
- Lecciones específicas del proyecto:
- Lecciones potencialmente reutilizables:
- Confianza y contexto de aplicabilidad:
- Recomendación para la siguiente misión:

---

## Expedientes abiertos

### RE-00 — Identificación de la referencia v0.3.0

- **Estado:** completada documentalmente; consolidación física pendiente.
- **Objetivo:** identificar el árbol de trabajo evaluable y comprobar su CI.
- **Referencia:** commit de origen `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`.
- **Resultado:** CI #519 success; 111/111 pruebas, 0 fallidas, 0 omitidas; sintaxis superada.
- **Límite:** ejecución en GitHub Actions, no prueba física del árbol exacto en Android.
- **Dictamen:** referencia apta para iniciar misiones controladas; no declarar estable ni autónoma.

### RE-AEGIS-01 — Primera misión sobre Aegis

- **Estado:** pausada por indicación del propietario; no iniciada.
- **Objetivo general aprobado:** utilizar RE para establecer bases técnicas del núcleo de Aegis.
- **Situación:** el repositorio Aegis no está creado y la primera tarea concreta no ha sido seleccionada. Aegis queda fuera del trabajo activo de esta etapa.
- **Condición para reanudar:** disponer del repositorio/snapshot, seleccionar una tarea pequeña con resultado verificable y fijar criterios de aceptación.
- **Regla:** no registrar como ejecución ningún diseño, código o prueba que todavía no se haya realizado.

### RE-EXT-01 — Primera misión con un proyecto externo

- **Estado:** pendiente de selección del proyecto y de la tarea; no iniciada.
- **Propósito:** evaluar el desempeño real de RE sin depender de Aegis.
- **Condición de inicio:** contar con un proyecto/snapshot identificable y una tarea acotada, con criterios de aceptación fijados antes de la ejecución.
- **Requisito de evaluación:** registrar la versión y commit exactos de RE, la información entregada, las acciones realizadas, la intervención humana, las pruebas y los resultados. Claude, DeepSeek y ChatGPT revisarán la misma evidencia.
- **Límite:** no se inventará un proyecto ni se considerará misión real una auditoría documental del propio código de RE.

## Índice de revisiones de IA

| Misión | ChatGPT | Claude | DeepSeek | Síntesis |
|---|---|---|---|---|
| RE-00 | Revisión documental y CI realizada | No solicitada para esta consolidación | No solicitada para esta consolidación | Base identificada; auditorías independientes pendientes |
| RE-AEGIS-01 | Pausada | Pendiente | Pendiente | No iniciada |
| RE-EXT-01 | Pendiente de proyecto externo | Pendiente | Pendiente | No iniciada |

