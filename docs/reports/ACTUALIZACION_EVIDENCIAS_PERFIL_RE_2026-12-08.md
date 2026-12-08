# Actualización de evidencias del perfil — Raptor Engine

**Fecha:** 8 de diciembre de 2026  
**Rama:** `work/re-v0.3.0-evaluation-baseline`  
**Referencia de código evaluada:** `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`  
**CI de referencia:** #519, 111/111.  
**CI de consolidación documental:** #523, 111/111.  
**Estado:** actualización documental; no modifica código de producción ni declara estabilidad.

## 1. Motivo

La auditoría inicial del perfil y la matriz de evidencias se redactaron sobre el commit anterior `d6e46d5e1672b0dffe93770186ac78faf7023fdb`, cuando la suite registraba 82 pruebas. Después se añadieron pruebas de referencia y se realizaron cambios en las ramas de trabajo. Por eso, las cifras y estados de aquella fotografía no deben presentarse como si describieran por completo la referencia actual.

Los documentos originales se conservan como historial. Esta nota enlaza la evidencia posterior sin reescribir los resultados anteriores.

## 2. Evidencia actual confirmada

- CI #519 ejecutó la referencia de código `84b5d8f9f4d4120380161ec98c897fca1fbc56d3`: sintaxis superada y 111 pruebas pasadas, 0 fallidas y 0 omitidas.
- CI #523 se ejecutó sobre la rama de evaluación después de la consolidación documental: sintaxis superada y 111 pruebas pasadas, 0 fallidas y 0 omitidas.
- El log de #523 confirma que `tests/analyzer-benchmark.test.js` se ejecutó como prueba 1 y pasó.
- El benchmark PER contiene 8 señales positivas esperadas, 8 casos negativos limpios y 1 falso positivo conocido deliberado: la palabra `debugger` dentro de una cadena de texto.
- Esto fija un comportamiento reproducible del analizador en Node/GitHub Actions. No es una medición representativa de precisión/recall en proyectos reales.

## 3. Estado actualizado por dimensión

| Dimensión | Estado de evidencia en esta referencia | Límite |
|---|---|---|
| PER — detección | Benchmark sintético inicial ejecutado y superado en CI #523 | Solo ocho señales positivas y un conjunto pequeño de negativos; conserva un falso positivo conocido; no mide cobertura real |
| MEM — recuperación | Benchmarks sintéticos y cambios de ranking documentados en la matriz histórica | Solapamiento léxico, casos preparados; no demuestra comprensión semántica ni aplicabilidad en proyectos reales |
| ING — ingeniería | Flujo Patch y comprobaciones de integridad presentes en la suite | No demuestra reparación funcional general ni ejecución de proyectos externos |
| INTG — integridad | Amplia cobertura automatizada de persistencia/VCS/ZIP en CI | No sustituye pruebas físicas de fallos reales en Android |
| ADA — adaptabilidad | Detección de algunas capacidades y adaptadores concretos | No hay matriz comparativa actual de navegadores/dispositivos |
| INT — análisis/razonamiento | Reglas y algoritmos deterministas acotados | No hay benchmark general de resolución de problemas |
| AUT — autonomía | Operaciones deterministas acotadas y controles de aprobación | No existe agente autónomo general que complete misiones externas de principio a fin |

## 4. Qué no debe inferirse

1. 111/111 no significa que RE tenga 111 capacidades ni que esté validado en 111 situaciones reales.
2. El benchmark PER no demuestra detección general de bugs, análisis semántico ni causa raíz.
3. Los benchmarks MEM no demuestran que una lección recuperada sea correcta o aplicable a un proyecto diferente.
4. Las pruebas de Patch/VCS verifican contratos y consistencia de operaciones; no demuestran que un cambio mejore el funcionamiento de una aplicación real.
5. Las pruebas CI se ejecutan en el entorno Node configurado en GitHub Actions; no sustituyen pruebas físicas en el Galaxy A05.
6. Esta actualización no registra una misión ejecutada por RE. Las pruebas fueron ejecutadas por CI y el trabajo de consolidación fue realizado mediante revisión y cambios documentales.

## 5. Próxima evaluación

La primera misión con un proyecto externo sigue pendiente. Aegis queda pausado por indicación del propietario y no se utilizará como bloqueo para la consolidación de RE.

No se inventará un proyecto de prueba ni se declarará una misión real sin disponer de un snapshot identificable y una tarea concreta. Mientras tanto, esta evidencia sirve para fijar la línea de base técnica y evitar afirmaciones desactualizadas.

## 6. Fuentes internas

- Auditoría inicial: `docs/reports/AUDITORIA_PERFIL_CAPACIDADES_2026-12-08.md`.
- Matriz histórica y evolución de benchmarks: `docs/reports/MATRIZ_EVIDENCIAS_CAPACIDAD_2026-12-08.md`.
- Consolidación de la referencia: `docs/reports/CONSOLIDACION_RE_V0.3.0_2026-12-08.md`.
- Registro de misiones: `docs/REGISTRO_EVALUATIVO_MISIONES_RE.md`.
- Perfil evolutivo: `PERFIL_EVOLUTIVO_RAPTOR_ENGINE.md`.

**Conclusión:** la referencia de evaluación dispone de 111 pruebas automatizadas superadas y un benchmark PER inicial ejecutado. Esto mejora la trazabilidad de la evidencia, pero la evaluación de RE en proyectos externos y la validación física de esta referencia siguen pendientes.


## 7. Reconciliación de documentación heredada

Se añadieron avisos de archivo histórico, sin alterar el contenido ni los resultados originales, al inicio de:
- `LEEME.md`
- `INFORME_V0.3.0.md`
- `PRUEBAS.md`

Los avisos aclaran que esos documentos pertenecen a O&C Developer Assistant y no describen el estado actual de Raptor Engine. Sus resultados se conservan como historial y no deben usarse como evidencia de capacidades de RE. Para RE se remite a la consolidación, esta actualización de evidencias y el registro evaluativo.

La reconciliación evita confundir el producto histórico O&C con el proyecto Raptor Engine sin borrar pruebas, resultados ni decisiones anteriores.
