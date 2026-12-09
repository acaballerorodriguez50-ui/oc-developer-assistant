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

### RE-SPEC-01 — Evaluación de especificación compleja Aegis

- **Estado:** análisis estático independiente completado; prueba de ejecución por RE no realizada.
- **Entrada:** «INFORME MAESTRO DE TRASPASO TÉCNICO — Proyecto Aegis Assistant», versión 0.1, proporcionado por el director el 8 de diciembre de 2026.
- **Referencia RE inspeccionada:** código base de evaluación `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`; revisión de los archivos de aplicación, analizador, Patch, Learning Engine, VCS y ARP en la rama documental.
- **Objetivo de evaluación:** determinar si RE puede transformar una especificación compleja en requisitos, arquitectura, riesgos, tareas y criterios de aceptación antes de programar.
- **Hallazgo:** la aplicación actual no dispone de interfaz de misión en lenguaje natural, planificador de misiones ni motor de análisis semántico de requisitos. Sus capacidades actuales son inventario/gestión de proyectos, análisis heurístico de archivos, preparación manual de Patch, persistencia/versionado, Learning Engine gobernado y ARP experimental de solo lectura.
- **Resultado:** la capacidad de completar autónomamente este encargo está **no implementada en la referencia inspeccionada**. Esto no es un fallo de ejecución de RE: la aplicación no ofrece el flujo necesario para ejecutar esta clase de misión.
- **Autor del análisis:** ChatGPT, mediante inspección independiente del código y la especificación. No atribuir el informe a RE.
- **Informe:** `docs/reports/RE_SPEC_01_EVALUACION_ESPECIFICACION_AEGIS_2026-12-08.md`.
- **Recomendación:** conservar la especificación como benchmark de análisis de requisitos. No construir Aegis ni añadir módulos a RE solo para aparentar que supera la prueba. Definir una misión futura para desarrollar y medir incrementalmente la capacidad de análisis de requisitos.
- **Límites:** no se creó ni modificó el repositorio Aegis; no se hizo investigación jurídica actual; no se implementó código funcional ni se ejecutó una misión autónoma de RE.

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
| RE-SPEC-01 | Análisis ChatGPT completado; ejecución RE no realizada | No solicitada | No solicitada | Capacidad de misión no implementada en v0.3.0 |
| RE-SPEC-01 | Análisis independiente realizado | No solicitada | No solicitada | Brecha de capacidad documentada |
| RE-EXT-01 | Pendiente de proyecto externo | Pendiente | Pendiente | No iniciada |



## Directriz evolutiva aprobada — CEPT: comprensión de encargos y planificación técnica

- **Fecha:** 8 de diciembre de 2026.
- **Origen:** prueba RE-SPEC-01 con el informe maestro de Aegis y acuerdo posterior del director.
- **Estado:** dirección evolutiva aprobada; preparación documental autorizada; implementación todavía no autorizada.
- **Papel de RE:** ingeniero constructor externo por encargo. Aegis y RE mantienen independencia total de identidad, repositorio, arquitectura, memoria, historial y decisiones. RE no se convierte en dependencia de Aegis ni sustituye la autoridad de su director.
- **Brecha observada:** RE v0.3.0 no dispone de un flujo de misión en lenguaje natural ni de un motor de análisis semántico que convierta especificaciones extensas en requisitos, alternativas, arquitectura, riesgos, tareas y pruebas.
- **Capacidad propuesta:** Comprensión de encargos y planificación técnica (CEPT), desarrollada incrementalmente: contrato de misión; descomposición trazable; análisis de contexto y alternativas; planificación de misiones; conexión con Patch, VCS, pruebas, ARP y Learning Engine.
- **Componentes que se deben auditar y reutilizar antes de crear otros:** `analyzer.js`, `learning.js`, `patch.js`, `vcs.js`, ARP/`arp-github.js` y la infraestructura de pruebas/CI.
- **Regla de no duplicación:** no crear otro analizador, motor de memoria/aprendizaje, VCS o sistema de parches si los componentes existentes pueden ampliarse de forma segura.
- **Regla de atribución:** el análisis de RE-SPEC-01 fue realizado por ChatGPT mediante inspección del código; no cuenta como ejecución ni resultado de RE. La especificación Aegis queda como benchmark para una versión futura que realmente implemente CEPT.
- **Evaluación futura:** congelar entrada y rúbrica antes de ejecutar; medir fidelidad, detección de ambigüedades/dependencias, arquitectura, reutilización, riesgos, tareas verificables, trazabilidad, intervención humana y reproducibilidad. ChatGPT, Claude y DeepSeek revisarán la misma evidencia por separado.
- **Relación con v0.3.0:** CEPT no se añadirá apresuradamente para cerrar la versión. Su cierre depende de estabilidad y pruebas de la referencia exacta. CEPT será una línea evolutiva posterior, posiblemente v0.3.1 o más adelante, según viabilidad y resultados.
- **Documento de dirección:** `docs/EVOLUCION_COMPRENSION_ENCARGOS_PLANIFICACION_TECNICA.md`.
- **No autorizado:** implementación de CEPT, construcción de Aegis, cambios en `main`, merge, despliegue o publicación.
