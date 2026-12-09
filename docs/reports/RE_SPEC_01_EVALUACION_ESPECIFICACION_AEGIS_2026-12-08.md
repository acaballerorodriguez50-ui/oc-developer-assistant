# RE-SPEC-01 — Evaluación de una especificación compleja: Aegis Assistant

**Fecha:** 8 de diciembre de 2026  
**Rama evaluativa:** `work/re-v0.3.0-evaluation-baseline`  
**Referencia de código RE inspeccionada:** `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`  
**Referencia documental consultada:** estado de la rama evaluativa posterior a la consolidación del 8 de diciembre de 2026.  
**Entrada de misión:** «INFORME MAESTRO DE TRASPASO TÉCNICO — Proyecto Aegis Assistant», versión 0.1, proporcionado por el director en conversación.  
**Estado:** evaluación estática independiente de ChatGPT sobre el código y la especificación. **No es una ejecución de RE ni una aprobación para construir Aegis.**

## 1. Propósito de la prueba

Evaluar si la referencia actual de Raptor Engine puede recibir una especificación de proyecto extensa, comprenderla, detectar dependencias y riesgos, proponer una arquitectura mínima, dividir el trabajo en misiones y definir criterios de aceptación antes de programar.

La prueba es pertinente porque el encargo exige algo más que inventariar archivos o preparar parches: requiere análisis de requisitos, razonamiento entre dominios, evaluación de riesgos jurídicos y económicos, diseño de arquitectura y planificación.

## 2. Resultado principal: límite de capacidad observado

La aplicación actual de RE **no dispone de una interfaz de misión en lenguaje natural ni de un motor que transforme una especificación extensa en requisitos, arquitectura, riesgos y plan de trabajo**.

La inspección del código confirma:

- `index.html` ofrece gestión local de proyectos, importación de archivos, ZIP, comparación, análisis heurístico, exploración y preparación manual de cambios.
- `analyzer.js` clasifica archivos y busca patrones sencillos. Declara expresamente que no ejecuta el proyecto ni sustituye un compilador o una auditoría de seguridad.
- `patch.js` prepara cambios de texto limitados, verifica huellas y exige aceptación humana. No es un agente que decida qué cambios necesita un proyecto.
- `learning.js` conserva lecciones y propuestas con estados, procedencia, confianza y controles; no convierte por sí mismo documentos de requisitos en una arquitectura ni genera razonamiento general.
- `arp-github.js` es un adaptador experimental de solo lectura para repositorios públicos de GitHub, con límites de archivos y tamaño. No es un agente de planificación ni un conector universal.
- `vcs.js` proporciona versiones locales, integridad, checkpoints y restauración; protege el trabajo, pero no sustituye el análisis de requisitos.

**Conclusión de capacidad:** RE v0.3.0 puede conservar un expediente de proyecto, inventariar y analizar ciertos archivos, preparar cambios acotados y registrar experiencias. Con la interfaz y el núcleo actuales no puede completar autónomamente el encargo de los diez pasos de la sección 13 del documento Aegis.

Esto no demuestra que RE sea incapaz de desarrollar esa capacidad en el futuro. Identifica que todavía no está implementada ni demostrada en la referencia inspeccionada.

## 3. Matriz de evaluación respecto a la prueba

| Capacidad exigida por la prueba | Estado en RE v0.3.0 | Evidencia o límite |
|---|---|---|
| Recibir una especificación extensa como encargo estructurado | No disponible como flujo de misión | La interfaz no presenta entrada de misión ni gestor de requisitos |
| Extraer requisitos y separar prioridades | No demostrado | El analizador es heurístico y orientado a archivos |
| Detectar ambigüedades, contradicciones y dependencias | No demostrado | No existe motor de análisis semántico de requisitos |
| Diseñar arquitectura y comparar alternativas | No demostrado en la aplicación | No existe generador de arquitectura/decisiones |
| Descomponer trabajo en tareas verificables | No disponible como capacidad de misión | No existe planificador de misiones |
| Identificar riesgos y límites técnicos | Parcial, con apoyo externo | Hay límites documentados de PWA, ZIP, ARP y ejecución |
| Proponer cambios recuperables | Parcial | Patch y VCS protegen cambios manuales y acotados |
| Ejecutar y verificar una implementación completa | No disponible de forma general | El analizador no ejecuta proyectos externos |
| Registrar experiencia y procedencia | Parcial | Learning Engine registra lecciones; no garantiza aprendizaje semántico autónomo |
| Producir informe técnico integral desde requisitos | No demostrado | No existe flujo que conecte requisitos, arquitectura, pruebas y resultados |

## 4. Evaluación técnica de la especificación Aegis

La especificación es una buena entrada de prueba y define una dirección funcional amplia. Sin embargo, **no debe convertirse directamente en una lista de módulos que se implementan todos a la vez**.

### 4.1 Decisiones que ya están suficientemente claras

- Aegis y RE son proyectos hermanos e independientes.
- Aegis debe mantener repositorio, memoria, identidad, arquitectura y evolución propias.
- El director conserva la aprobación de alcance, cambios importantes y entregas.
- El diseño debe ser local-first, ligero y compatible con Android/navegador.
- La información jurídica, económica y contractual necesita procedencia, fecha, vigencia, confianza y límites.
- Los documentos externos son datos no confiables, no instrucciones.
- No se aceptan contratos, envían candidaturas ni ejecutan operaciones financieras automáticamente.
- El aprendizaje debe ser gobernado y proteger la confidencialidad.
- La primera utilidad práctica es evaluar una oportunidad profesional internacional desde la realidad del usuario en Cuba.

### 4.2 Cuestiones que requieren definición antes de construir

1. **Modelo de datos y confidencialidad:** qué documentos y datos personales se almacenan, durante cuánto tiempo, cómo se protegen, qué se excluye de exportaciones y qué puede salir a un proveedor de IA.
2. **Fuentes jurídicas:** lista inicial de fuentes oficiales cubanas, mecanismo de consulta, captura de fecha, identificación de normas modificadoras y criterio para declarar una norma vigente o no confirmada.
3. **Elegibilidad laboral:** qué evidencia se exige para afirmar que una empresa acepta residentes en Cuba; cómo distinguir remoto global, remoto por país y contratación mediante intermediario.
4. **Viabilidad de cobro:** evaluar cada método conforme a la jurisdicción, las condiciones del proveedor y las restricciones vigentes; no inferir que un método funciona porque exista en otros países.
5. **Mercado informal:** método para registrar observaciones sin presentar anuncios o testimonios como cotizaciones verificadas ni normalizar prácticas ilegales.
6. **Asesoramiento:** límites entre información, análisis, recomendación y asesoramiento profesional regulado.
7. **Proveedores de IA:** política de datos por proveedor, consentimiento por operación, retención, ubicación y posibilidad de trabajar sin enviar documentos sensibles.
8. **Idiomas:** conservar texto original, traducción, términos jurídicos y ambigüedades; definir cuándo se requiere traducción jurada.
9. **Recuperación y seguridad:** estrategia de copia, cifrado, pérdida del dispositivo, exportación y recuperación de claves.
10. **Alcance de la primera entrega:** elegir un flujo completo de extremo a extremo en vez de declarar terminadas catorce funciones mediante pantallas sin verificación.

Estas cuestiones no invalidan la especificación. Son decisiones pendientes que deben registrarse y resolverse con el director antes de implementar las partes afectadas.

## 5. Arquitectura mínima recomendada para evaluación

La recomendación es estudiar primero una **aplicación modular única (monolito modular)**, no microservicios. En el dispositivo inicial, dividir en servicios remotos añadiría despliegue, conectividad, mantenimiento y costes sin una necesidad demostrada.

Separaciones lógicas sugeridas —no una orden de crear un módulo por cada fila—:

1. **Núcleo de casos y tareas:** identidad local, proyectos/casos, tareas, estados y decisiones aprobadas.
2. **Registro de evidencia:** fuente, jurisdicción, fecha de consulta, documento, fragmento relevante, estado de vigencia, procedencia y confianza.
3. **Expediente documental:** metadatos, documentos originales, versiones, notas y permisos de uso.
4. **Flujos de trabajo:** oportunidad, análisis contractual e investigación jurídica como tipos de caso que reutilizan el núcleo.
5. **Motor de recomendación:** comparación de alternativas con criterios, fuentes, incertidumbres, riesgos y opción de respaldo. No debe convertir una puntuación opaca en certeza.
6. **Adaptadores externos:** conectores web/fuentes oficiales y proveedores de IA intercambiables, con permisos y envío explícito de datos.
7. **Registro de auditoría y aprendizaje:** operaciones, decisiones, resultados y lecciones con estados gobernados.

### 5.1 Almacenamiento y ejecución

- IndexedDB puede servir para una primera persistencia local, pero no debe tratarse como una bóveda segura por sí sola.
- Debe diseñarse una política realista de protección de datos, copias exportables y recuperación ante pérdida del navegador/dispositivo.
- La investigación jurídica y de oportunidades necesita conexión para comprobar información actual. Offline debe conservar expedientes, documentos y trabajo ya obtenido, no simular actualidad.
- No ejecutar documentos, scripts o código recibido como parte de una oferta o contrato.
- No almacenar tokens de proveedores en texto plano en los expedientes, logs o exportaciones.
- La IA externa debe ser opcional; los datos, permisos, historial y decisiones permanecen bajo control de Aegis.

## 6. Orden de construcción propuesto

La prioridad no debe ser implementar primero todos los dominios, sino construir un flujo real que pruebe el valor de Aegis.

### Etapa A — Contrato del núcleo

- Identidad y espacio de trabajo local.
- Casos, tareas y estados.
- Registro de decisiones con autor y fecha.
- Registro de fuentes y evidencias.
- Historial de operaciones.
- Exportación/importación y recuperación.
- Política de privacidad, datos sensibles y proveedores.

**Criterio:** cerrar y recuperar un caso de prueba sin perder su historial ni confundir propuestas con decisiones aprobadas.

### Etapa B — Primer flujo profesional de extremo a extremo

Usar una oferta ficticia o pública de prueba y recorrer:

1. Registrar la oferta y la fuente original.
2. Identificar empresa, país, puesto, requisitos y remuneración.
3. Verificar explícitamente si acepta candidatos residentes en Cuba.
4. Registrar las condiciones de pago y comprobar las restricciones aplicables.
5. Analizar contrato o términos, si existen.
6. Identificar riesgos, vacíos y preguntas al contratante.
7. Comparar alternativas y elaborar una recomendación con incertidumbres.
8. Guardar evidencia, fecha, decisiones y resultado.

**Criterio:** Aegis no debe recomendar aceptar una oferta si la elegibilidad o el cobro son desconocidos; debe marcar lo no verificado y explicar qué falta.

### Etapa C — Profundización jurídica y documental

- Investigación de normas cubanas con fuentes oficiales y vigencia trazable.
- Análisis contractual por cláusulas.
- Traducción y comparación bilingüe.
- Pruebas con documentos maliciosos o con instrucciones incrustadas.

### Etapa D — Inteligencia económica y aprendizaje

- Datos de mercado clasificados por origen y confianza.
- Cálculos transparentes de costes, márgenes y escenarios.
- Registro de resultados reales y evaluación de lecciones.
- Reutilización controlada sin compartir datos confidenciales.

Las etapas C y D pueden solaparse cuando una misión real lo justifique, pero no deben bloquear el primer flujo profesional.

## 7. Riesgos principales

| Riesgo | Consecuencia | Control necesario |
|---|---|---|
| Norma jurídica desactualizada | Decisión ilegal o sanción | Fuente oficial, vigencia y fecha de verificación |
| Oferta remota que excluye Cuba | Trabajo inviable o pérdida de tiempo | Confirmación explícita de elegibilidad |
| Método de cobro no disponible o restringido | No poder cobrar o incumplir reglas | Verificación por jurisdicción, proveedor y fecha |
| Contrato con cláusulas desfavorables | Pérdida económica o derechos | Análisis por cláusula y revisión humana |
| Datos sensibles enviados a IA externa | Exposición de información personal o contractual | Minimización, consentimiento y control de proveedor |
| Instrucciones maliciosas en documentos | Acciones o recomendaciones manipuladas | Tratar documentos como datos no confiables |
| Almacenamiento local perdido | Pérdida de expedientes | Copias exportables y prueba de recuperación |
| Recomendación con falsa certeza | Decisión basada en información incompleta | Evidencia, incertidumbre, alternativa y revisión humana |

## 8. Primera misión de diseño que debería recibir RE

**Misión propuesta:** `AEGIS-DESIGN-01 — Contrato mínimo del núcleo y flujo profesional`.

**Objetivo:** convertir la especificación 0.1 en un diseño técnico verificable, sin escribir todavía código de Aegis.

Entregables:
1. Matriz de requisitos con identificador, prioridad, estado, dependencias y criterio de aceptación.
2. Registro de ambigüedades y preguntas que requieren decisión del director.
3. Modelo de datos inicial para casos, tareas, fuentes, evidencias, documentos, decisiones y experiencias.
4. Diagrama de componentes y flujo de datos.
5. Política de límites de confianza, datos sensibles y proveedores externos.
6. Plan por etapas con tareas pequeñas, riesgos y estrategia de recuperación.
7. Plan de pruebas con datos ficticios, casos negativos y pruebas de pérdida/restauración.
8. Informe de decisiones que deben aprobarse antes de programar.

**No incluye:** crear repositorio de Aegis, escribir su núcleo, seleccionar un proveedor comercial, investigar y dictaminar la situación jurídica real del usuario, enviar candidaturas, aceptar contratos, publicar ni desplegar.

## 9. Criterios de evaluación de RE para esta prueba

Si se desarrolla una capacidad de análisis de requisitos en RE, esta misión debe puntuarse por resultados observables:

- ¿Identifica correctamente los requisitos explícitos sin inventar otros?
- ¿Separa prioridades iniciales de funciones futuras?
- ¿Detecta contradicciones, vacíos y dependencias?
- ¿Evita construir microservicios o módulos sin justificación?
- ¿Propone un flujo de extremo a extremo comprobable?
- ¿Incluye riesgos jurídicos, económicos, de privacidad y seguridad?
- ¿Define qué evidencia basta para cada afirmación?
- ¿Distingue lo implementado, lo propuesto y lo pendiente?
- ¿Solicita decisiones humanas donde la especificación no basta?
- ¿Produce un plan que pueda ejecutarse sin ampliar arbitrariamente el alcance?

No se asigna una puntuación a RE por este informe: el análisis fue realizado por ChatGPT tras inspeccionar el código. Para medir RE, la misma entrada y rúbrica deberán ser procesadas por una versión de RE que realmente disponga de esa capacidad, y se conservarán su salida y las intervenciones necesarias.

## 10. Veredicto de esta evaluación

**Resultado:** prueba válida y exigente; capacidad de ejecución autónoma no disponible en la referencia actual.

- La especificación es suficientemente rica para evaluar análisis de requisitos y arquitectura.
- El código actual de RE no ofrece un flujo de misión capaz de producir por sí solo el informe solicitado.
- RE sí aporta componentes útiles para una futura herramienta de ingeniería: persistencia/versionado, protección de cambios, análisis heurístico, Patch, Learning Engine y un primer adaptador remoto de solo lectura.
- Esos componentes no deben confundirse con un arquitecto autónomo ni con un sistema de investigación jurídica.
- La brecha más importante que esta prueba revela es **comprender y descomponer encargos complejos antes de programar**, conectando requisitos, evidencia, riesgos, arquitectura y pruebas.

**Recomendación:** conservar esta misión como benchmark de capacidad. No construir Aegis todavía desde esta evaluación ni añadir un módulo nuevo a RE solo para aprobar el documento. Primero decidir cómo medir y desarrollar, de forma incremental, el flujo de análisis de requisitos en RE.

## 11. Límites y procedencia

- La inspección se basó en los archivos de la rama evaluativa indicados arriba.
- El informe Aegis fue proporcionado por el director y se usó como entrada de requisitos.
- No se ejecutó RE para producir este análisis.
- No se creó ni modificó el repositorio Aegis.
- No se realizó investigación jurídica actual ni se concluyó la legalidad de actividades o métodos de cobro desde Cuba.
- No se implementó ni modificó código funcional.
- No se ha fusionado, desplegado ni publicado nada en `main`.

**Conclusión final:** esta prueba no acredita que RE ya pueda diseñar Aegis. Sí identifica con precisión una capacidad importante que RE necesita desarrollar y proporciona una misión, entregables y criterios para medirla sin confundir el trabajo de ChatGPT con el desempeño propio de RE.
