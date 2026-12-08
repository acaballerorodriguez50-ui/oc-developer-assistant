# Auditoría del perfil de capacidades y experiencia de Raptor Engine

**Fecha:** 8 de diciembre de 2026  
**Rama inspeccionada:** `work/evolution-profile-methodology`  
**Commit inspeccionado:** `d6e46d5e1672b0dffe93770186ac78faf7023fdb`  
**Alcance:** inspección estática de Learning Engine, interfaz de aprendizaje, analizador, flujo Patch, pruebas y documentación.  
**Cambios de código de producción durante esta auditoría:** ninguno. Después de la inspección se añadió una prueba de referencia aislada para PER en `tests/analyzer-benchmark.test.js`; su ejecución en CI está pendiente.

## 1. Dictamen ejecutivo

**APROBAR CON MODIFICACIONES.**

La arquitectura existente ya contiene una base útil para registrar experiencia, procedencia, resultados de pruebas, limitaciones, propuestas y decisiones humanas. No justifica crear un segundo motor de aprendizaje ni un motor de progresión.

Sin embargo, todavía no existe un perfil técnico de capacidades que agregue evidencias comparables por capacidad, ni un generador de informes de oportunidades. La memoria de lecciones y las propuestas actuales no equivalen a ese perfil.

La dirección recomendada es mantener dos registros conceptualmente separados:

1. **Perfil técnico de capacidades:** qué puede hacer una versión concreta de RE, con qué pruebas, en qué entornos, cobertura, limitaciones y regresiones.
2. **Expediente de experiencia y conocimiento:** misiones, observaciones, hipótesis, lecciones y experiencias acumuladas.

La hoja de personaje futura puede presentar ambas dimensiones, pero no debe convertir la cantidad de experiencias en una puntuación de capacidad.

## 2. Archivos inspeccionados

- `learning.js`
- `learning-ui.js`
- `tests/learning.test.js`
- `patch.js`
- `tests/patch-flow.test.js`
- `app.js`
- `analyzer.js`
- `tests/analyzer.test.js`
- `package.json`
- `.github/workflows/raptor-checks.yml`
- `docs/learning/README.md`
- `docs/learning/INDEPENDENT_REVIEW.md`
- `METODOLOGIA_PERFIL_EVOLUTIVO.md`
- `PERFIL_EVOLUTIVO_RAPTOR_ENGINE.md`

La revisión fue estática mediante lectura de archivos en GitHub. No se ejecutó el proyecto en el teléfono ni se realizó una prueba física de navegador durante esta auditoría.

## 3. Qué existe realmente

### 3.1 Learning Engine

**Confirmado en el código:**

- Ámbitos `project` y `reusable`; por tanto, el campo `scope` ya existe. No debe añadirse de nuevo.
- Estados de lección `experimental`, `verified`, `failed` y `superseded`.
- Procedencia con tipo, referencia y contexto.
- Autoría, verificador, nivel cualitativo de confianza, observaciones, hipótesis, solución, pruebas, limitaciones, referencias, etiquetas e historial de transiciones.
- Registro de ejecución `testRun` estructurado con `executed`, `result`, `date`, `environment` y `evidence`.
- Protección para no permitir que Raptor se atribuya a sí mismo la ejecución de pruebas funcionales.
- Reglas que impiden marcar una lección como verificada si no constan observaciones, pruebas, ejecución superada, fecha, entorno y evidencia.
- Conservación de fallos y sustituciones enlazadas.
- Separación de lecciones privadas de otros proyectos.
- Límites de registros y redacción de patrones habituales de secretos antes de guardar.

**Matiz importante:** la existencia de un registro `testRun` no convierte la evidencia en una certificación criptográfica. La fuente puede ser el usuario o una herramienta externa y el sistema registra esa declaración y su procedencia. El alcance sigue limitado al entorno y pruebas descritos.

### 3.2 Recuperación de lecciones

Existe `findRelevantLessons(projectId, issue)`, pero no es una búsqueda semántica ni una evaluación completa de aplicabilidad.

La clasificación actual puntúa coincidencias exactas entre etiquetas y código del hallazgo, y entre etiquetas y extensión del archivo. Después separa lecciones vigentes de históricas. Esto sirve como filtro inicial, pero no compara de forma estructurada versión, framework, dependencias, entorno, condiciones ni diferencias entre proyectos.

**Corrección a evaluaciones anteriores:** `scope` sí está implementado. En cambio, no se encontró un campo estructurado `appliesTo`, ni una función `evaluateApplicability`, ni un benchmark de recuperación contextual.

### 3.3 Propuestas

Existe un registro de propuestas con:

- proyecto y versión de origen;
- problema y evidencia textual;
- causa probable, alternativas y recomendación;
- archivos afectados, riesgos y pruebas sugeridas;
- confianza cualitativa;
- lecciones vigentes e históricas relacionadas;
- historial y estados.

La evidencia de una propuesta es actualmente texto libre, no un conjunto estructurado de resultados de benchmark o mediciones por capacidad.

Los estados incluyen `proposed`, `approved-for-preparation`, `prepared`, `validated`, `rejected` y `failed`. La función de transición restringe los cambios válidos. La interfaz inspeccionada permite autorizar preparación o rechazar, pero no se encontró un flujo de interfaz completo que conecte todas las etapas posteriores con un resultado de prueba independiente. No se debe asumir que esos estados ya representan un proceso completo de ejecución y validación.

### 3.4 Analizador

El analizador es determinista y local. Clasifica tipos de archivo, resume tamaños y detecta un conjunto pequeño de señales, como JSON inválido, `debugger`, `eval`, anotaciones pendientes, eventos HTML en línea, conexiones externas y llaves CSS desbalanceadas.

No ejecuta el proyecto, no comprueba sintaxis completa de todos los lenguajes, no resuelve dependencias y no demuestra causas raíz. Los archivos de texto de más de 1 MiB se omiten del análisis de contenido.

Por ello, sus resultados actuales no permiten afirmar una cobertura general de detección. Para medir cobertura hace falta un corpus de referencia con casos conocidos, resultados esperados y criterios de falsos positivos y falsos negativos.

### 3.5 Flujo Patch y evidencia

El flujo Patch prepara cambios en memoria, valida ruta, huella, unicidad de fragmentos y tamaño, muestra un diff y exige aceptación explícita. Tras aceptar, crea una nueva versión mediante el VCS y compara las huellas del contenido guardado con el contenido preparado.

Después intenta registrar una lección experimental. Esa lección declara expresamente que la comprobación de integridad no demuestra el funcionamiento del proyecto y queda bloqueada para verificación hasta que existan pruebas funcionales.

Esto es una separación correcta entre:
- integridad del guardado;
- aceptación del cambio;
- verificación funcional del proyecto.

No debe usarse el éxito del guardado como métrica de corrección funcional.

## 4. Pruebas comprobadas en esta revisión

Para el commit inspeccionado, GitHub Actions ejecutó el flujo «Raptor Engine checks», ejecución **48115261919**, con resultado general **success**.

El registro de ejecución muestra:
- instalación de dependencias: superada;
- comprobación de sintaxis: superada;
- pruebas automatizadas: **82 pasadas, 0 fallidas, 0 omitidas**.

Esto confirma la suite automatizada en el entorno de GitHub Actions/Node definido por el proyecto. No equivale a pruebas físicas en Android, Chrome o Firefox.

Enlace: https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48115261919

## 5. Mapeo provisional de los siete atributos

Los nombres pueden conservarse como lenguaje de identidad y navegación visual, pero no deben mostrarse como puntuaciones certificadas. La capacidad se evalúa por versión y contexto, no como una propiedad permanente del personaje.

| Atributo | Qué podría representar | Evidencia necesaria | Estado actual |
|---|---|---|---|
| INT — Inteligencia | Calidad de análisis y resolución | Benchmark de problemas con criterios externos y resultados comparables | Sin métrica válida definida |
| PER — Percepción | Detección de señales y anomalías | Corpus etiquetado, cobertura, falsos positivos y falsos negativos | Analizador inicial; sin benchmark |
| MEM — Memoria | Recuperación útil y correcta de conocimiento | Casos de consulta con contexto esperado, precisión y errores de aplicabilidad | Registro y búsqueda por etiquetas; sin benchmark contextual |
| ING — Ingeniería | Capacidad de producir cambios correctos | Cambios controlados que pasan pruebas funcionales y no causan regresiones | Preparación Patch e integridad; sin ejecución funcional general |
| ADA — Adaptabilidad | Funcionamiento en entornos distintos | Matriz de capacidades y pruebas reproducibles por navegador/dispositivo | Adaptación no medida de forma central |
| INTG — Integridad | Preservación y consistencia | Pruebas CAS, integridad, recuperación y manejo de fallos | Parte de la base ya está probada en automatización; cobertura física parcial |
| AUT — Autonomía | Ejecución responsable de misiones dentro de permisos | Misiones completas con límites, decisiones, verificaciones y supervisión registradas | No existe un agente autónomo general |

No asignar valores 1–10. Si una métrica empeora o aparece una regresión, el informe debe reflejarla. Cuando una dimensión no tenga una prueba adecuada, mostrar «sin medición» en vez de estimarla.

## 6. Diseño mínimo recomendado

No crear un segundo motor, ni modificar ahora el esquema de aprendizaje para introducir campos hipotéticos.

Orden de trabajo recomendado:

1. **Consolidar el contrato de evidencia:** definir qué datos necesita una medición de capacidad: identificador de prueba, capacidad evaluada, versión de RE, fecha, entorno, resultado, referencia de evidencia, alcance, limitaciones y comparador/base cuando exista.
2. **Inventariar las pruebas existentes:** relacionar cada prueba real con la capacidad que puede respaldar. No etiquetar todas las pruebas como una mejora de atributo.
3. **Generar un informe de capacidades de solo lectura:** agregar evidencia existente y mostrar capacidades comprobadas, parciales, no medidas y limitaciones. Inicialmente puede ser un informe documental/diagnóstico, sin base de datos nueva ni interfaz nueva.
4. **Definir benchmarks solo donde aporten valor:** comenzar por capacidades con criterios objetivos y pruebas disponibles. No forzar una métrica para INT o AUT si aún no existe una definición válida.
5. **Informe de oportunidad:** RE puede señalar una brecha observada y sugerir una misión para investigarla, explicando beneficios, costes, riesgos y pruebas necesarias. No puede declararse mejorado ni aprobar su propia propuesta.
6. **Hoja de personaje posterior:** mostrar atributos como categorías visuales vinculadas a las métricas fuente; experiencia y conocimiento en un apartado separado. Dos vistas (interna y usuario) deben proceder de la misma información.

## 7. Hallazgos y decisiones

### H1 — No existe perfil agregado de capacidades
- **Severidad:** media (brecha funcional, no defecto de seguridad).
- **Evidencia:** los registros actuales son lecciones y propuestas; no hay entidad o función que agregue mediciones comparables por capacidad y versión.
- **Impacto:** no es posible responder de forma fiable «qué puede hacer RE actualmente y con qué nivel de evidencia».
- **Acción:** comenzar con un informe de solo lectura a partir de pruebas existentes. No crear todavía un archivo JSON persistente ni una tabla IndexedDB.

### H2 — Recuperación contextual limitada
- **Severidad:** media.
- **Evidencia:** `rankLessons` usa coincidencias de etiquetas y extensión; no evalúa contexto técnico amplio.
- **Impacto:** puede presentar una lección parecida superficialmente como relevante.
- **Acción:** mostrar por qué se recuperó cada lección y advertir que la coincidencia no demuestra aplicabilidad. Diseñar pruebas antes de ampliar el algoritmo.

### H3 — Propuestas no equivalen a misiones ejecutadas
- **Severidad:** media.
- **Evidencia:** las propuestas heurísticas se generan desde señales del analizador; la interfaz inspeccionada permite autorizar preparación/rechazar, sin ciclo completo visible de ejecución y validación funcional.
- **Impacto:** el historial de propuestas no debe usarse como historial de mejoras demostradas.
- **Acción:** mantener separados propuesta, misión autorizada, cambio preparado, cambio aplicado y resultado verificado.

### H4 — Evidencia parcialmente estructurada
- **Severidad:** baja-media.
- **Evidencia:** `testRun` es estructurado, pero la evidencia de propuestas, observaciones y resultados de capacidad se conserva mayormente como texto.
- **Impacto:** difícil agregar métricas automáticamente sin interpretación ambigua.
- **Acción:** definir primero un contrato pequeño para mediciones futuras; no migrar registros antiguos ni añadir campos hasta contar con casos reales.

### H5 — Métricas de atributos aún no justificadas
- **Severidad:** media (riesgo de representación engañosa).
- **Evidencia:** no existe benchmark general para INT, PER, MEM, ING, ADA, INTG o AUT.
- **Impacto:** puntuaciones numéricas podrían crear falsa impresión de madurez.
- **Acción:** mantener etiquetas conceptuales y mostrar «sin medición», «parcial» o métricas fuente verificables.

## 8. Decisión sobre la propuesta de DeepSeek

Se acepta:
- separar capacidades de conocimiento acumulado;
- no crear un motor de progresión;
- aprovechar Learning Engine;
- exigir evidencia y contexto;
- permitir que RE informe sobre brechas y oportunidades;
- mantener decisión humana sobre iniciar mejoras importantes.

Se corrige:
- `scope` ya existe y no debe añadirse;
- `testRun` ya ofrece una estructura inicial de ejecución;
- no se debe asumir que el 80% de la implementación está resuelta: el perfil agregado, los benchmarks y la evaluación contextual todavía no existen.

Se pospone:
- `appliesTo` y `invalidationRules` hasta que casos reales demuestren qué campos son necesarios;
- `findSimilar` y `evaluateApplicability` hasta definir pruebas de recuperación;
- `capabilities.json` y una nueva tabla IndexedDB;
- interfaz visual de hoja de personaje;
- puntuaciones numéricas de atributos.

## 9. Siguiente misión recomendada

**Misión: inventario de evidencias de capacidad.**

Objetivo: identificar las pruebas ya existentes y asignarles, con justificación, qué capacidad pueden respaldar y qué no demuestran.

Entregable inicial: una matriz documental pequeña que relacione:
- capacidad;
- pruebas disponibles;
- resultado comprobado y referencia;
- entorno;
- limitaciones;
- medición que falta.

Criterios de aceptación:
- ninguna prueba se atribuye a una capacidad sin justificar la relación;
- se distingue CI automatizada de pruebas físicas;
- las evidencias no se duplican ni se convierten en puntos de experiencia;
- se conserva la separación entre experiencia, conocimiento y capacidad;
- no se modifica código ni esquema de datos en esta misión.

## 10. Límites de esta auditoría

- La revisión es estática y se limita a los archivos enumerados.
- No se ejecutó localmente el código; se consultó el resultado de GitHub Actions para el commit indicado.
- No se probó la interfaz en un dispositivo físico.
- No se auditó en profundidad cada componente de VCS, IndexedDB, ZIP o Service Worker en esta misión.
- Los mapeos de atributos son propuestas de medición, no resultados ya obtenidos.

**Conclusión:** RE ya dispone de una memoria técnica supervisada y de mecanismos de protección y preparación de cambios. El siguiente avance útil no es añadir otro motor ni subir atributos: es hacer visible, con referencias verificables, qué capacidades están demostradas, cuáles son parciales y cuáles todavía no se han medido.


## 11. Trabajo posterior a la auditoría

Se añadió `tests/analyzer-benchmark.test.js` como primera prueba de referencia de PER. Fija ocho señales conocidas, un falso positivo conocido y tres archivos limpios. El analizador no fue modificado. El benchmark queda pendiente de ejecución en CI; no se presenta como resultado superado. Su descripción y alcance están en `docs/reports/MATRIZ_EVIDENCIAS_CAPACIDAD_2026-12-08.md`.
