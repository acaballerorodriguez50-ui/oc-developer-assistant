# Matriz de evidencias por capacidad — Raptor Engine

**Fecha:** 8 de diciembre de 2026  
**Referencia:** commit de código `d6e46d5e1672b0dffe93770186ac78faf7023fdb` en `work/evolution-profile-methodology`.  
**Ejecución automatizada:** GitHub Actions run [48115261919](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48115261919).  
**Resultado:** 82 pruebas pasadas, 0 fallidas, 0 omitidas.  
**Naturaleza de esta matriz:** inventario documental de qué respaldan las pruebas; no es una puntuación de atributos.

## 1. Cómo leer esta matriz

Una prueba superada demuestra únicamente el comportamiento concreto que prueba, en el entorno donde se ejecutó. No convierte automáticamente una capacidad general en «verificada».

- **CI/Node:** prueba automatizada en GitHub Actions con Node y, donde aplica, IndexedDB simulado.
- **Prueba física:** prueba ejecutada en un dispositivo/navegador real.
- **No medida:** no existe una prueba válida para la afirmación amplia.
- **Parcial:** existen pruebas de una parte del comportamiento, pero no de la capacidad completa.

No sumar pruebas para crear niveles. No convertir el número de casos en puntos de experiencia.

## 2. Matriz resumida

| Atributo conceptual | Capacidad que puede investigarse | Evidencia localizada | Qué demuestra | Qué no demuestra | Estado honesto |
|---|---|---|---|---|---|
| INT | Análisis y resolución | No hay benchmark general identificado | No se encontró medición independiente | Inteligencia general, razonamiento o resolución autónoma | No medida |
| PER | Detección de señales | Tests 1–7 de `analyzer.test.js` | Clasificación y detección de un conjunto pequeño de patrones conocidos | Cobertura general, precisión/recall en proyectos reales, causa raíz | Parcial |
| MEM | Registro y recuperación de conocimiento | Tests 11–34 de `learning.test.js` y benchmark inicial `learning-benchmark.test.js` | Separación de proyectos, estados, procedencia, evidencia mínima; priorización de etiqueta del hallazgo sobre coincidencia de extensión en 3 escenarios sintéticos | Recuperación semántica, aplicabilidad contextual real o mejora de resultados; el benchmark detecta candidatos débiles por extensión | Parcial; primera línea base de recuperación |
| ING | Preparación y conservación de cambios | Tests 35–45 de Patch y flujo integrado | Preparación controlada, validación de huellas, rechazo de cambios ambiguos/obsoletos y guardado íntegro | Corrección funcional de cambios en proyectos reales o reparación general | Parcial |
| ADA | Adaptación entre entornos | Selftest detecta algunas APIs disponibles; no hay benchmark comparativo identificado | Algunas capacidades del navegador pueden detectarse durante el diagnóstico | Adaptación demostrada entre navegadores/dispositivos y equivalencia de comportamiento | No medida como capacidad |
| INTG | Integridad y preservación | Tests 8–10, 62–82 y parte de 46–61 | Migración, CAS, concurrencia simulada, integridad de árboles, rutas y ZIP, lógica de Service Worker | Resistencia completa a fallos físicos, almacenamiento agotado, cierres reales y todos los escenarios Android | Parcial; fuerte base automatizada |
| AUT | Misiones autónomas supervisadas | No hay agente general ni orquestador de misiones | Existen controles de aprobación y operaciones deterministas acotadas | Investigación, planificación y ejecución autónoma integral | No medida; capacidad general no implementada |

## 3. Evidencias por conjunto de pruebas

### 3.1 Analizador — pruebas 1 a 7

Incluyen:
- clasificación de extensiones;
- rechazo de entradas incompletas;
- resumen de archivos, tamaños y categorías;
- detección de JSON inválido, `debugger`, `eval` y tareas pendientes;
- reconocimiento de archivos binarios y textos demasiado grandes;
- detección de llaves CSS desbalanceadas;
- formato de tamaños.

**Capacidad respaldada:** ejecución determinista de las reglas implementadas en fixtures concretos.

**Límite:** no es un corpus de benchmark representativo. No mide falsos positivos ni falsos negativos en proyectos reales, y no prueba análisis semántico.

### 3.2 Base de datos y Learning Engine — pruebas 8 a 34

Incluyen:
- migración y conservación de datos;
- separación de conocimiento privado y reutilizable;
- verificación condicionada a ejecución, fecha, entorno y evidencia;
- conservación de fallos y sustituciones enlazadas;
- exclusión de lecciones fallidas/sustituidas de recomendaciones activas;
- deduplicación de propuestas;
- transiciones de propuestas;
- redacción de credenciales;
- límites de memoria;
- idempotencia y concurrencia de inicialización;
- procedencia y autoría;
- compatibilidad de registros históricos.

**Capacidad respaldada:** memoria técnica supervisada, trazabilidad y reglas de integridad de registros.

**Límite:** las pruebas de almacenamiento y flujo no miden si RE recupera la lección correcta en contextos complejos ni si esa recuperación mejora la solución de problemas.

### 3.3 Patch — pruebas 35 a 45

Incluyen:
- preparar y rechazar sin modificar archivos;
- preparar, aceptar, guardar, releer y comprobar integridad;
- rechazar propuestas obsoletas;
- no modificar el original durante la preparación;
- rechazar versiones base incorrectas;
- rechazar archivos alterados desde la preparación;
- rechazar fragmentos ausentes o ambiguos;
- rechazar rutas peligrosas y binarios;
- rechazar propuestas duplicadas u operaciones vacías;
- permitir operaciones exactas secuenciales conservando otros archivos.

**Capacidad respaldada:** preparación controlada de cambios de texto y protección del historial.

**Límite:** la verificación del flujo comprueba contenido e integridad. No ejecuta el proyecto editado ni prueba que el cambio corrija el problema funcional.

### 3.4 Service Worker y protecciones de interfaz — pruebas 46 a 61

Incluyen:
- limpieza segura de cachés durante instalación/activación;
- mensajes de versión y actualización;
- primera toma de control;
- ausencia de recursos dinámicos no previstos;
- aviso de actualización sin recarga automática;
- protección ante recargas mientras hay operaciones;
- protección de borradores;
- detección de mutaciones que eliminan guardias;
- gestión de estados de instalación;
- contrato entre autodiagnóstico e interfaz de aprendizaje.

**Capacidad respaldada:** lógica automatizada de actualización y ciertas protecciones de interfaz.

**Límite:** no sustituye pruebas físicas de instalación, actualización, almacenamiento, cierre de pestañas y uso offline en cada navegador.

### 3.5 VCS y ZIP — pruebas 62 a 82

Incluyen:
- rechazo de cabeza esperada obsoleta;
- concurrencia: solo un commit gana con la misma base;
- aislamiento de proyecto;
- rechazo de ZIP con base obsoleta;
- validación de instantáneas y huellas;
- rechazo de rutas peligrosas y colisiones;
- compatibilidad de instantáneas antiguas;
- CRC32, Unicode y contenido binario;
- rechazo de ZIP truncado o alterado;
- portabilidad de nombres.

**Capacidad respaldada:** controles automatizados importantes para consistencia, integridad y portabilidad de datos.

**Límite:** las pruebas usan entorno automatizado; no cubren todos los fallos físicos de almacenamiento y memoria de un teléfono.

## 4. Evidencia física y alcance de versión

Esta matriz está ligada al commit indicado y al resultado de CI asociado. No atribuye automáticamente a este commit resultados de pruebas físicas realizados en otras ramas, versiones, cachés u orígenes.

Para incorporar una prueba física se debe registrar:
- identificador de ejecución o referencia del informe;
- versión/commit y caché probados;
- dispositivo, sistema y navegador;
- pasos reproducibles;
- resultado observado;
- evidencia aportada y quién la aportó;
- limitaciones.

Una declaración manual del usuario es una fuente válida de observación, pero debe etiquetarse como tal y no presentarse como ejecución independiente de RE.

## 5. Qué métricas faltan

Antes de afirmar mejoras, hacen falta pruebas diseñadas expresamente:

- **PER:** corpus fijo de archivos con hallazgos esperados; medir verdaderos positivos, falsos positivos, falsos negativos y cobertura.
- **MEM:** ampliar el conjunto de consultas/contextos etiquetados y medir recuperación correcta, irrelevantes recuperadas y lecciones importantes omitidas en varios tipos de proyecto; la primera línea base es pequeña y sintética.
- **ING:** conjunto de tareas de reparación con tests funcionales reproducibles; medir cambios aceptados que pasan pruebas, regresiones y cambios incorrectos.
- **ADA:** matriz de navegadores/dispositivos/funciones con pruebas equivalentes; registrar capacidades detectadas y comportamiento real.
- **INTG:** completar pruebas físicas de interrupción, almacenamiento lleno, restauración y concurrencia entre pestañas.
- **INT:** definir primero tareas observables y criterios externos; no usar una etiqueta abstracta como métrica.
- **AUT:** definir misiones acotadas, límites, decisiones autorizadas, intervención requerida y resultados verificados antes de medir autonomía.

## 6. Próxima decisión

La primera mejora de bajo riesgo no es escribir un motor de puntuación. Es conservar esta matriz como referencia, elegir una capacidad concreta y diseñar un benchmark pequeño que permita comparar el estado anterior y posterior.

Prioridad sugerida:
1. PER: benchmark pequeño del analizador, porque ya existe una función determinista y pruebas de fixtures.
2. MEM: benchmark de recuperación contextual, antes de ampliar `findRelevantLessons`.
3. ING: tareas funcionales solo cuando exista un entorno de ejecución seguro y reproducible.
4. ADA e INTG: completar matriz de entornos y pruebas físicas cuando el dispositivo/tiempo lo permitan.

La prioridad puede cambiar si una necesidad real del usuario lo justifica.

**Conclusión:** la CI de 82/82 confirma una base automatizada útil. La matriz no certifica siete atributos ni una madurez general de RE. Identifica con precisión qué comportamientos están probados y dónde faltan evidencias.


## 7. Benchmark inicial de PER y primera corrección

Se añadió `tests/analyzer-benchmark.test.js` en la rama de trabajo. El benchmark contiene:
- 8 señales conocidas que el analizador debe detectar;
- 1 falso positivo conocido inicial: la palabra `debugger` dentro de una cadena;
- 8 casos negativos, incluidos identificadores parecidos, texto en URL/comentarios, atributo HTML similar y palabra TODO en plural.

La primera ejecución del benchmark falló. La inspección de la regla de `debugger` mostró que el patrón no exigía un límite después de la palabra, lo que permitía coincidencias parciales con identificadores como `debuggerMode`. Se corrigió la expresión para exigir el límite de palabra final. El cambio se limitó a esa regla en `analyzer.js`; no se amplió el alcance del analizador.

**Evidencia de CI:** commit `917b7041ac9f9ba4475fdadbc5d955916eff8fc5`, GitHub Actions run [48118490069](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48118490069), ejecución #401: completada con éxito. El job ejecutó comprobación de sintaxis y pruebas automatizadas; resultado: **83 pruebas pasadas, 0 fallidas**. El log confirma que el benchmark PER pasó.

**Qué demuestra:** en el entorno Node de CI, las ocho señales positivas y los ocho casos negativos del conjunto fijo se comportan según lo esperado después de la corrección.

**Qué no demuestra:** comprensión general del código, detección de errores semánticos, causa raíz, precisión en proyectos reales ni funcionamiento físico en Android/Firefox. El benchmark es una primera prueba de regresión acotada, no una certificación general de PER.

La corrección está incorporada en la rama de trabajo. No se modificó `main`, no se hizo merge ni despliegue.


## 8. Benchmark inicial de MEM — línea base de recuperación

Se añadió `tests/learning-benchmark.test.js` sin modificar `learning.js`. La prueba crea registros sintéticos aislados por proyecto y evalúa tres consultas conocidas: Eval en JavaScript, JSON inválido y Depuración en JavaScript.

En cada escenario hay:
- una lección relevante etiquetada con el código del hallazgo y la extensión;
- una lección distractora que coincide únicamente con la extensión;
- una consulta que debe priorizar la coincidencia específica del hallazgo.

**Evidencia de CI:** commit `bf2ef875f265ca1465d82a2294ee8d905fd5f25d`, GitHub Actions run [48120282636](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48120282636), ejecución #405: completada con éxito. Resultado: **84 pruebas pasadas, 0 fallidas**. El log confirma que el benchmark MEM pasó.

**Resultado del conjunto sintético:** 3 lecciones relevantes recuperadas de 3 (recall 1,0) y 3 distractores recuperados por coincidencia de extensión (3 falsos positivos dentro de este conjunto). La precisión observada entre los seis resultados fue 0,5. En los tres escenarios la lección con etiqueta específica quedó por delante del distractor.

**Interpretación:** el algoritmo actual sí prioriza la etiqueta del hallazgo frente a la extensión, pero la extensión por sí sola introduce candidatos irrelevantes. La prueba mide exactamente este comportamiento en tres casos preparados; no representa una tasa de precisión de uso real ni mide comprensión semántica.

**Límite:** el benchmark es una línea base inicial, pequeña y sintética. No evalúa todavía contexto de versión, plataforma, causa raíz, similitud semántica, aplicabilidad de soluciones ni lecciones importantes omitidas en corpus amplios. No se ha cambiado el algoritmo de recuperación; la siguiente mejora debe diseñarse a partir de más casos etiquetados y criterios claros.


### Ampliación del benchmark MEM — contexto y estados

Se añadieron dos escenarios controlados a `tests/learning-benchmark.test.js`:

1. **Contexto y recuperación:** se comprueba que el recuperador actual devuelve una lección cuya procedencia dice que solo fue probada en v1 aunque la consulta indique v2; también devuelve una coincidencia débil por extensión y no encuentra una lección descrita con términos equivalentes pero sin etiquetas literales coincidentes.
2. **Estados:** se comprueba que las lecciones `failed` y `superseded` no aparecen entre recomendaciones activas, pero sí en el historial.

**Evidencia de CI:** commit `d05fc73241c19c0b99281f4704036522a7be76aa`, GitHub Actions run [48122268827](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48122268827), ejecución #407: completada con éxito; **86 pruebas pasadas, 0 fallidas**. Los dos nuevos escenarios MEM y el benchmark PER aparecen aprobados en el log.

**Qué demuestra:** el contrato actual conserva correctamente la separación entre recomendaciones vigentes e historial; también deja reproducibles dos límites: no filtra por contexto de versión y no recupera equivalencias semánticas cuando las etiquetas no coinciden.

**Qué no demuestra:** no mide la frecuencia de esos errores en proyectos reales, no establece que dos lecciones sean realmente aplicables entre sí y no prueba que una mejora semántica concreta sea superior. Los casos son fixtures sintéticos creados para fijar el comportamiento observado.

**Decisión:** no se modificó `learning.js`. Esta fase termina con una línea base ampliada. El siguiente paso técnico, si se autoriza, será diseñar una estrategia pequeña de recuperación contextual que use los campos que ya existen (problema, observaciones, hipótesis, solución, limitaciones, procedencia y etiquetas), sin crear otro motor de memoria ni añadir campos duplicados. Antes de implementarla se comparará contra estos mismos casos y se vigilarán falsos positivos y regresiones.


## 9. MEM — Misión 1: excluir coincidencias basadas solo en extensión

Se implementó una primera corrección acotada en `learning.js`:

- Una lección solo entra al ranking si coincide su etiqueta con el código del hallazgo.
- La extensión puede reforzar el orden de una lección ya admitida, pero nunca incorporarla por sí sola.
- Los resultados de `findRelevantLessons()` y `findHistoricalLessons()` incluyen `matchReasons`, con las coincidencias de código y extensión que explican el ranking.
- Se conserva el filtro existente de `listLessons(projectId)`: conocimiento privado del proyecto actual y conocimiento reutilizable; no se crea un filtro duplicado.
- No se añadieron campos persistidos ni se modificaron estados, registros históricos, UI o esquema de IndexedDB.

**Pruebas añadidas/actualizadas:** el benchmark MEM ahora verifica que:
- los tres distractores por extensión sola quedan excluidos;
- las tres lecciones relevantes siguen recuperándose;
- cada resultado expone razones de coincidencia;
- una consulta sin código no recomienda por extensión;
- las lecciones privadas de otros proyectos siguen excluidas y las reutilizables siguen disponibles;
- continúan funcionando los escenarios de versión, recuperación léxica y estados históricos ya documentados.

**Evidencia de CI:** la primera ejecución posterior a la modificación detectó una expectativa antigua del benchmark de contexto que todavía esperaba que la extensión sola introdujera candidatos. Se actualizó esa expectativa para reflejar el comportamiento nuevo. La ejecución siguiente fue GitHub Actions run [48123945075](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48123945075), ejecución #411, asociada al commit `c61294981fb5ed142624429cd0eb797466382980`: completada con éxito. Comprobación de sintaxis superada y **88 pruebas pasadas, 0 fallidas**.

**Resultado del conjunto sintético inicial:** 3 verdaderos positivos, 0 falsos positivos por extensión sola; precisión observada 1,0 y recall observado 1,0 en esos tres casos. Esto mejora la línea base sintética anterior (precisión 0,5; recall 1,0).

**Qué demuestra:** el nuevo filtro elimina los falsos positivos concretos que el benchmark había identificado, conserva los tres casos relevantes de ese pequeño conjunto y mantiene el aislamiento de proyecto, el acceso a conocimiento reutilizable y la separación de estados.

**Qué no demuestra:** no mide rendimiento real general, no resuelve equivalencias semánticas, no filtra versiones, no evalúa causa raíz ni aplicabilidad de una solución. La exigencia de etiqueta de código puede dejar fuera lecciones útiles cuando el hallazgo llega sin código coincidente o usa otra etiqueta. La extensión no basta para recuperar una lección, y una coincidencia de código sigue significando «candidata relacionada», no «solución aplicable».

**Cambios de código y pruebas:** commit de código `eb7fb2614971776a9170ee11710c7f7ecc892e15`; benchmark y pruebas actualizados en `4a40476d433b5af2f83402ee0de77b2f3762841e` y `c61294981fb5ed142624429cd0eb797466382980`.

**Estado:** Misión 1 superada en CI. No se modificó `main`, no se hizo merge ni despliegue. La siguiente misión debe diseñar y probar coincidencias contextuales adicionales sin debilitar el filtro que acaba de aprobarse.


## 10. MEM — Misión 2: priorización contextual prudente

Se amplió `rankLessons()` para aprovechar información que ya existía, sin cambiar el esquema de IndexedDB ni crear campos persistidos nuevos.

**Comportamiento incorporado:**
- Compara el texto del hallazgo (`detail`, y también `description`/`context` si están disponibles) con título, resumen, problema, observaciones, hipótesis, solución, pruebas y limitaciones de cada lección.
- Normaliza mayúsculas y acentos y elimina un conjunto explícito de palabras comunes/técnicas genéricas.
- Solo considera coincidencia contextual prioritaria cuando hay al menos dos términos significativos compartidos. Un único término no altera la prioridad ni se presenta como coincidencia contextual.
- El contexto ordena candidatos que ya superaron el requisito de coincidencia por etiqueta de código de la Misión 1. Ni el texto ni la extensión pueden saltarse ese requisito.
- La extensión sigue siendo una señal secundaria.
- El estado verificado y la confianza solo desempatan cuando las señales de relevancia anteriores son equivalentes. Una lección verificada no se convierte por ello en aplicable.
- `matchReasons` explica la etiqueta de código, la extensión y, cuando corresponde, los términos contextuales coincidentes.

**Pruebas nuevas:** cuatro escenarios controlados verifican que:
1. una lección con contexto coincidente supera a otra con el mismo código pero contenido no relacionado, incluso si esta última está verificada y tiene confianza alta;
2. estado y confianza solo desempatan candidatos que ya coinciden por código;
3. una coincidencia textual sin etiqueta de código no se recomienda;
4. una sola palabra compartida no produce una coincidencia contextual ni altera la prioridad.

**Evidencia de CI:** GitHub Actions run [48127396605](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48127396605), ejecución #416, commit `973a02213e0b75c902a4fa2db01c41f49c8f1554`: comprobación de sintaxis superada y **92 pruebas pasadas, 0 fallidas**. Los cuatro escenarios de Misión 2 aparecen aprobados en el registro.

**Interpretación:** se demuestra que, en estos fixtures sintéticos, los términos contextuales pueden mejorar el orden de candidatos que ya coinciden por código; el filtro de la Misión 1 permanece vigente y los desempates por estado/confianza no reemplazan la relevancia.

**Límites conocidos:**
- Es solapamiento léxico sencillo, no comprensión semántica ni razonamiento causal.
- La lista de palabras comunes es manual y puede necesitar calibración con ejemplos reales.
- No se ha añadido filtro de versión: la procedencia de versión continúa siendo texto libre y no un campo estructurado fiable.
- No se evalúa si la solución almacenada es correcta o aplicable al proyecto actual.
- Los resultados son sintéticos y no miden precisión/recall en proyectos reales ni el efecto sobre problemas reales.
- La búsqueda sigue limitada a candidatos con etiqueta exacta del código del hallazgo; una lección útil con otra etiqueta puede quedar fuera.

**Cambios:** `learning.js` y `tests/learning-benchmark.test.js`; sin cambios en el esquema, la interfaz, el analizador ni los datos existentes.

**Estado:** implementación y benchmark automatizado superados en CI. Misión 2 tiene evidencia inicial, pero no queda certificada la comprensión contextual general ni la aplicabilidad de soluciones. No se modificó `main`, no hubo merge ni despliegue.

## 11. MEM — corrección de normalización de acentos

La revisión de Misión 2 detectó que la expresión de normalización contenía una doble barra invertida en el rango Unicode, por lo que no eliminaba correctamente los diacríticos. Esto podía fragmentar palabras acentuadas en español y reducir coincidencias contextuales.

**Corrección:** se ajustó el rango a los caracteres combinantes Unicode U+0300–U+036F después de normalizar a NFD. No se modificó el ranking, el umbral de dos términos, los estados, la confianza, el contrato de coincidencia por código ni el esquema de datos.

**Prueba añadida:** el benchmark verifica las dos direcciones:
- consulta acentuada frente a lección sin acentos;
- consulta sin acentos frente a lección acentuada.

**Evidencia de CI:** commit ff3bf85dae040013d5ab7ee683c61fa650cad468, GitHub Actions run [48129733814](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48129733814), ejecución #419: comprobación de sintaxis superada y **93 pruebas pasadas, 0 fallidas, 0 omitidas**.

**Qué demuestra:** la normalización de los ejemplos de prueba permite recuperar coincidencias contextuales en ambas direcciones dentro del entorno Node de CI.

**Qué no demuestra:** calidad semántica general, precisión en proyectos reales, rendimiento Android ni aplicabilidad de soluciones. El algoritmo sigue siendo un solapamiento léxico sencillo.

**Estado:** corrección y prueba automatizada superadas en CI. Revisión independiente de Claude todavía pendiente; no se ha hecho merge ni despliegue.


## 12. MEM — preservación de letras Unicode distintivas

La revisión independiente señaló que eliminar todas las marcas combinantes convertía también letras distintas: `ñ` en `n`, `ü` en `u` y `ç` en `c`. Se corrigió el tokenizador léxico sin alterar la comparación exacta de las etiquetas de código.

**Cambio aplicado en `learning.js`:**
- Durante NFD se protegen temporalmente las secuencias `n + tilde`, `u + diéresis` y `c + cedilla`.
- Se eliminan las marcas de acento restantes y se restauran las tres letras distintivas.
- El tokenizador acepta ahora `ñ`, `ü` y `ç` como letras.
- La coincidencia de etiquetas/códigos sigue siendo exacta; no se pliega `señal` a `senal`.

**Prueba añadida en `tests/learning-benchmark.test.js`:**
- Vocales acentuadas/no acentuadas, incluyendo mayúsculas.
- Coincidencia positiva y negativa para `ñ/n`, `ü/u` y `ç/c`.
- Equivalencia entre una palabra NFC y la misma palabra expresada en NFD.
- Etiquetas de código con eñe no coinciden con una etiqueta sin eñe.

**Evidencia parcial:** GitHub Actions ejecución #439, run [48133926229](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48133926229), ejecutó el benchmark Unicode y lo marcó como aprobado. En esa ejecución la suite completa terminó con **100/101 pruebas**: el único fallo pertenecía a una prueba ARP cuyo fixture usaba `sha` en lugar del campo de manifiesto `blobSha`. La comprobación de sintaxis sí terminó correctamente. Ese fallo se corrigió después en los fixtures ARP; todavía debe obtenerse una ejecución completa satisfactoria sobre el estado actualizado.

**Qué demuestra:** los casos sintéticos de normalización y preservación de letras distintivas pasan en Node 22/GitHub Actions.  
**Qué no demuestra:** calidad lingüística universal, equivalencias de todos los idiomas, rendimiento Android ni precisión de recuperación en proyectos reales.

**Estado:** corrección de MEM y su prueba específica superadas en la ejecución #439; suite integral pendiente de repetición después de corregir el fixture ARP. No se modificó `main`, no hubo merge ni despliegue.

## 13. ARP-1 — prototipo de solo lectura

Se creó un prototipo aislado, no integrado en la navegación principal de Raptor:
- `arp-github.js`: inventario de repositorio público por API, resolución de commit fijo, lectura de blobs seleccionados, comprobación Git blob SHA y cobertura explícita.
- `arp-poc.html` / `arp-poc.js`: página experimental para probar inventario, selección de hasta tres archivos, análisis parcial y medición ZIP mediante HEAD sin descargar el cuerpo.
- `tests/arp-github.test.js`: pruebas automatizadas con respuestas simuladas.
- `package.json`: incorpora comprobación de sintaxis del adaptador.

**Límites implementados:** solo GET a API pública, sin tokens, sin persistencia de contenido, sin VCS, sin escritura remota, sin ejecución, máximo tres archivos y 1 MiB por archivo. La UI distingue bytes de cuerpo decodificado de Content-Length comparable; si falta algún encabezado, no calcula ahorro. Si CORS o la API bloquean la lectura, la operación informa el fallo; no cambia silenciosamente a descarga completa.

**Evidencia parcial:** en CI #439 pasaron las comprobaciones de sintaxis y seis pruebas ARP salvo una prueba de lectura que reveló un fixture incoherente (usaba `sha` en vez de `blobSha`). Se corrigieron los fixtures y se añadió una comprobación de que los archivos no seleccionados permanecen inventariados con motivo `not-selected`. No se ha obtenido todavía un resultado CI completo posterior a esas correcciones.

**No demostrado:** CORS real desde el navegador Android, límites de la API en el dispositivo, medición ZIP accesible, ahorro de transferencia, consumo de memoria y rendimiento en Galaxy A05. ARP-1 permanece como prototipo experimental, no como capacidad lista para uso real.


**Actualización posterior a #439:** se simplificó el tokenizador para preservar `ñ`, `ü` y `ç` sustituyendo las secuencias descompuestas por sus letras precompuestas antes de retirar las demás marcas combinantes; así se evitan colisiones con caracteres de uso privado. También se amplió ARP para distinguir tamaño de cuerpo decodificado y Content-Length comparable. Estos cambios posteriores no están cubiertos por la ejecución #439. La evidencia CI final sigue pendiente.


**CI #458:** la comprobación de sintaxis superó todos los archivos y el benchmark Unicode de MEM pasó. La suite quedó en **100/101** por otro fixture ARP: el caso de archivo grande no declaraba `blobSha`, por lo que el adaptador lo clasificó correctamente como referencia inválida antes de evaluar su tamaño. El fixture se corrigió en el commit `6d7e0c4bc7f25069a3659139bfd4120d92b8fd40`. Se requiere una nueva ejecución integral; no se presenta la suite como verde.


**CI integral superada:** GitHub Actions ejecución #459, run [48134784459](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/48134784459), commit de código `6d7e0c4bc7f25069a3659139bfd4120d92b8fd40`: comprobación de sintaxis superada y **101 pruebas pasadas, 0 fallidas, 0 omitidas**. El benchmark Unicode MEM pasó. Las pruebas ARP cubrieron resolución de referencia a commit/árbol, lectura selectiva y verificación Git blob SHA, límite de 1 MiB, hash incorrecto, árbol truncado, límite de tres archivos, cobertura de no seleccionados y medición HEAD simulada.

**Alcance de la evidencia:** CI usa Node 22 y respuestas HTTP simuladas. No demuestra conexión real a GitHub desde navegador, CORS, encabezados Content-Length reales, ahorro de transferencia, consumo de memoria ni rendimiento en Android. La prueba física del prototipo en Galaxy A05 sigue pendiente.


## 14. Certificación de línea base v0.3.1 — corte inicial, 9 de diciembre de 2026

**Alcance:** revisión documental y estática de solo lectura del repositorio. No se ejecutó código en Android ni se modificó `main`.

### 14.1 Referencia integrada y código funcional

- HEAD de `main`: `8d0a6a6057d690498b1cad0e205d2169e9b5d192`.
- Código funcional previamente probado: `37a7bd200bdb043099b8d9a687a8e2a877bdbbd2`.
- La comparación de GitHub entre ambas referencias informa 11 commits de diferencia y únicamente cuatro archivos documentales modificados: `PERFIL_EVOLUTIVO_RAPTOR_ENGINE.md`, `REGISTRO_MAESTRO_PROYECTO.md`, `docs/PLAN_CIERRE_RE_V0.3.0.md` y `docs/reports/CONSOLIDACION_RE_V0.3.0_2026-12-08.md`. No aparecen archivos de código funcional en esa comparación.
- La comparación entre el código funcional probado y el head documental del PR integrado (`96b5e7fd303174fbb78c2b0a962f1485ebbc770d`) también contiene únicamente cambios documentales.
- La CI #561 (run `48219341996`) sobre el head `96b5e7f` terminó con éxito. El log confirma sintaxis superada y **111 pruebas pasadas, 0 fallidas**. Las etapas de preparación, dependencias, sintaxis y pruebas terminaron correctamente.

### 14.2 Identidad de la aplicación y caché declarada

- `package.json`: versión `0.3.0`; scripts de validación `npm run check` y `npm test`. No declara un paso de empaquetado o compilación de bundle; la aplicación utiliza módulos JavaScript estáticos.
- `app.js`: `VER='0.3.0'`.
- `sw.js`: `VER='0.3.0'`, caché `oc-dev-0.3.0-r53` y lista declarada de 16 recursos.
- La revisión confirma coherencia de las etiquetas de versión y de la lista de recursos en el código fuente. No inspecciona el contenido real de Cache Storage del teléfono ni demuestra que una instalación concreta haya descargado byte por byte esos mismos recursos.

### 14.3 Componentes experimentales y límites de integración

- ARP-1 conserva `arp-github.js`, `arp-poc.js`, `arp-poc.html` y pruebas automatizadas. La página experimental no está enlazada desde `index.html`; `app.js` no importa el adaptador y `sw.js` no incluye esos archivos en su caché. **ARP-1 está versionado, pero no forma parte del flujo funcional de la aplicación principal.**
- ARP-1 solo se probó con repositorios públicos y lectura selectiva limitada. La prueba física documentada inventarió 15 entradas y leyó/verificó/analizó tres archivos; la medición del ZIP no pudo completarse por CORS/red. No demuestra inspección completa de repositorios ni funciona con el repositorio privado PERSONAL-3D-WORLD.
- `zip.js` mantiene el importador de copias propias: ZIP sin compresión (método 0), validación del manifiesto y controles de rutas, colisiones, límites e integridad. No es un importador genérico de ZIP de GitHub. No debilitar este contrato para aceptar archivos externos.

### 14.4 Evidencia física y pruebas pendientes: interpretación correcta

- Autodiagnóstico Android comunicado: **111 superadas, 0 fallidas, 1 aviso y 0 no comprobadas**. El aviso corresponde a bases temporales antiguas que no se eliminaron para no interrumpir otras pestañas/pruebas.
- El usuario confirmó por separado persistencia entre sesiones, apertura en frío sin conexión y ciclo físico de copia ZIP: copia descargada verificada contra versión #7 y recuperación como versión #8. Estas observaciones son evidencia manual del usuario, no resultados ejecutados por CI.
- La prueba manual de dos pestañas mostró convergencia visible del historial y conservación de tres archivos, pero no identificó qué pestaña creó cada versión ni demostró escrituras realmente solapadas o rechazo por conflicto. Estado: **parcial**.
- La lista `NOT_CHECKED` de `selftest.js` describe lo que el autodiagnóstico no ejecuta; no invalida por sí sola pruebas manuales separadas. Incluye escenarios de almacenamiento físicamente lleno, apagado real durante escritura, coincidencia byte a byte entre caché y publicación, concurrencia real de dos pestañas y sincronización Git/remota. Algunos puntos (offline y ZIP físico) sí tienen evidencia manual separada; otros siguen pendientes.

### 14.5 Estado de la certificación inicial

**Comprobado documentalmente:** referencia de `main`, identidad de versión declarada, coherencia del código funcional respecto al commit probado, CI #561 con 111/111, lista de recursos del Service Worker y separación de ARP-1 respecto de la aplicación principal.

**Parcial:** concurrencia física entre pestañas; correspondencia entre código fuente y caché realmente instalada en el dispositivo.

**Pendiente/no demostrado:** almacenamiento físicamente lleno, apagado real durante escritura y rendimiento con proyectos grandes en el Galaxy A05. La comparación byte a byte de Cache Storage con los recursos publicados tampoco está acreditada por esta revisión.

**Decisión de alcance:** no se justifica repetir ahora las 111 pruebas Android ni modificar código por rutina. La siguiente acción de v0.3.1 debe limitarse a cerrar las discrepancias documentales que afecten la identificación de la referencia y decidir si alguna comprobación física pendiente cambia una decisión real. No se declara estabilidad global ni se habilita todavía la inspección general de ZIP externos.


### 14.6 Alcance multiplataforma: plataforma de RE frente a plataforma del proyecto

La revisión del código permite distinguir dos dimensiones que no deben confundirse:

1. **Plataforma donde se ejecuta RE:** la aplicación actual es una PWA web que depende de APIs del navegador (IndexedDB, Service Worker, selector de archivos, almacenamiento y descargas). El código revisado no está limitado explícitamente a Android, pero esta revisión no certifica todavía su funcionamiento en escritorio/PC ni las diferencias entre navegadores.
2. **Plataforma para la que fue creado el proyecto:** el analizador clasifica extensiones de varios ecosistemas (por ejemplo Java/Kotlin, C#, Python, C/C++, GDScript/Godot, recursos Unity y formatos web). La clasificación por extensión y las comprobaciones textuales básicas son en gran medida independientes del sistema operativo donde se ejecute RE. Esto permite una inspección estática inicial de ciertos archivos fuente de proyectos destinados a PC o Android, siempre que RE pueda recibirlos y almacenarlos.

**Límites comprobados en el código actual:** la interfaz principal recibe archivos seleccionados por el usuario de forma individual/múltiple; no ofrece selección de carpetas ni importación general de ZIP externos. El analizador solo examina como texto archivos sin indicios binarios de hasta 1 MiB; los binarios y archivos de texto mayores quedan sin análisis textual. No ejecuta ni compila, no resuelve dependencias, no interpreta completamente los formatos de motores ni analiza internamente APK/EXE como paquetes ejecutables.

**Conclusión:** RE v0.3.0 tiene una base de clasificación y análisis estático elemental que no depende estrictamente de que el proyecto esté destinado al mismo sistema operativo que el teléfono. Sin embargo, no está demostrada todavía una capacidad completa de analizar proyectos multiplataforma de extremo a extremo, ni el funcionamiento de la PWA en PC. La futura validación debe separar: (a) RE en Android inspeccionando fuentes de un proyecto para PC; (b) RE en PC inspeccionando fuentes de un proyecto Android; (c) reconocimiento e inspección de formatos/paquetes específicos; y (d) ejecución/compilación, que son capacidades distintas y no actuales.

**Estado:** parcialmente sustentado por el código fuente; no constituye una capacidad multiplataforma integral demostrada ni amplía el alcance de v0.3.1.


### 14.7 Revisión de continuidad y decisión sobre pruebas pendientes — fotografía histórica al 9 de diciembre de 2026

**Nota temporal:** este apartado conserva la fotografía de la revisión realizada cuando el HEAD era `2465c77d40f73e6e33de9cd689df9e9cb622a40b`. Las referencias a tres commits y a CI #565 describen exclusivamente ese corte histórico; no representan el estado vigente del PR después del cuarto commit documental.

**Estado de rama y alcance en ese corte**
- Rama: `work/v0.3.1-baseline-certification`.
- HEAD revisado: `2465c77d40f73e6e33de9cd689df9e9cb622a40b`.
- Base `main`: `8d0a6a6057d690498b1cad0e205d2169e9b5d192`.
- Comparación de GitHub en ese corte: rama 3 commits por delante, 0 por detrás; un único archivo modificado: esta matriz, con 90 líneas añadidas. No había cambios de código funcional.
- `main` permanece intacta.

**CI del HEAD revisado en ese corte histórico**
- GitHub Actions run #565, run ID `48331843451`, sobre `2465c77d40f73e6e33de9cd689df9e9cb622a40b`.
- Job `validate`: completado correctamente.
- Comprobación de sintaxis JavaScript: superada.
- Suite automatizada: **111 pasadas, 0 fallidas, 0 omitidas**.
- Esta ejecución valida el estado de la rama en Node/GitHub Actions. No es una nueva prueba física Android ni una validación de Cache Storage del dispositivo.

**Decisión sobre comprobaciones físicas pendientes**
1. **Almacenamiento físicamente lleno y apagado real durante una escritura:** no se recomienda provocarlos en el teléfono de uso diario. Son escenarios potencialmente destructivos y no existe un entorno desechable que justifique el riesgo. Se mantienen como limitaciones no verificadas; las pruebas automatizadas de fallos simulados no se presentan como equivalentes a fallos físicos.
2. **Concurrencia real entre dos pestañas:** la evidencia física previa sigue siendo parcial. La suite automatizada sí comprueba que dos commits concurrentes con la misma cabeza producen un único ganador, pero eso no demuestra por sí solo la coordinación real entre dos pestañas Chrome en el dispositivo. No se repetirá ahora porque el código no cambió y no hay un defecto reproducible; se conserva como límite explícito.
3. **Caché frente a publicación byte por byte:** la inspección del código confirma la lista de recursos y existe evidencia física separada de apertura en frío sin conexión. No se ha demostrado identidad byte por byte entre cada recurso de Cache Storage y la publicación. No se considera una razón suficiente para repetir toda la validación física en esta etapa.
4. **Rendimiento con proyectos grandes:** no existe benchmark físico representativo en el Galaxy A05. No se afirmará rendimiento certificado; queda fuera del cierre documental actual.

**Reconciliación de evidencia física previa**
- Se conserva el resultado comunicado del autodiagnóstico Android: 111 superadas, 0 fallidas, 1 aviso y 0 no comprobadas.
- La apertura en frío sin conexión y el ciclo físico de exportación/verificación/recuperación ZIP tienen evidencia manual separada y no deben confundirse con la lista `NOT_CHECKED` del autodiagnóstico.
- La prueba física entre pestañas sigue clasificada como parcial, no superada completamente.

**Dictamen de esta revisión**
La revisión de continuidad no encontró cambios funcionales en v0.3.1 ni un defecto reproducible que justifique modificar código o repetir pruebas físicas destructivas. La evidencia disponible es suficiente para cerrar la **revisión documental y automatizada de la línea base**, manteniendo las limitaciones anteriores visibles.

Este dictamen no declara Raptor Engine v0.3.0 estable de forma global, no certifica ejecución multiplataforma, no convierte pruebas simuladas en pruebas físicas y no autoriza merge, publicación o despliegue. La rama permanece aislada y cualquier integración requiere decisión expresa.


### 14.8 Reconciliación de evidencias y secuencia de commits — 9 de diciembre de 2026

Esta sección separa los resultados de CI por el commit exacto que validó cada ejecución. Los identificadores de un corte anterior no deben describirse como validación del HEAD posterior.

- **CI #568**, run ID `48350623378`: ejecutada sobre `398c817b12cc26f6e11d83ac84ec1b6301105a63`; completada correctamente, sintaxis JavaScript superada y **111 pruebas pasadas, 0 fallidas, 0 omitidas**.
- Después se actualizó esta matriz para distinguir la fotografía histórica de 14.7 y añadir esta reconciliación. Ese commit documental fue `3e4bbc686cb2c410789a82184cadbd6a442310b7`.
- **CI #569**, run ID `48352439813`: ejecutada sobre `3e4bbc686cb2c410789a82184cadbd6a442310b7`; completada correctamente. El job `validate` terminó con éxito, la comprobación de sintaxis JavaScript pasó y la suite registró **111 pruebas pasadas, 0 fallidas y 0 omitidas**.
- La corrección de esta sección constituye un nuevo ajuste exclusivamente documental. No se atribuyen a su commit los resultados de CI #568 o #569; la validación del commit resultante se identifica por separado en la descripción actualizada del PR, una vez que GitHub Actions la complete.

**Alcance y protección:** las modificaciones de esta etapa se limitan a la matriz documental y a la descripción del PR. No se modifican archivos de código funcional ni `main`. El PR permanece abierto y sin fusionar. Las limitaciones físicas registradas en 14.7 siguen vigentes; estas ejecuciones CI no las sustituyen ni certifican estabilidad global o ejecución multiplataforma.
