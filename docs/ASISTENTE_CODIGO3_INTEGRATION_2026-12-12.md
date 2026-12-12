# Integración de Asistente de Código 3 en Raptor Engine

**Fecha:** 2026-12-12  
**Rama de integración:** `work/raptor-asistente-codigo3-integration-2026-12-12`  
**Base:** `f43593796aa06e26a6cf512e4d257aa4bb4ceaf1`  
**Aplicación objetivo:** `Asistente de Codigo3.html` (archivo personal de 23 687 bytes, 178 líneas).

## 1. Objetivo

Integrar las capacidades útiles de la aplicación creada con Claude dentro de Raptor Engine, conservando su interfaz aprobada como referencia visual y sustituyendo la dependencia de Claude por la inteligencia coordinadora de RaptorCore.

No se crea una segunda PWA ni se mantienen sistemas paralelos de proyectos, archivos, historial, aprendizaje, copias o versionado.

## 2. Restricciones obligatorias

- No modificar `main`, fusionar ramas ni publicar.
- No rediseñar la distribución, el aspecto ni la navegación aprobados de Asistente de Código 3 sin autorización.
- No copiar su persistencia de proyectos, historial o lecciones a `localStorage`; Raptor conserva IndexedDB/VCS como fuente única.
- No importar la app separada `Núcleo` (`index ia.html` / `nucleo ia.zip`) como si fuera Asistente de Código 3. Es otro prototipo y no forma parte de este alcance.
- No traer credenciales de proveedores al navegador ni a IndexedDB.
- No ejecutar código devuelto por un modelo.
- Toda modificación sugerida debe pasar por `preparePatch`, diff, revisión y aceptación humana.
- No transmitir código, archivos o datos del proyecto por defecto. Una futura consulta externa tendrá que mostrar el contenido exacto y exigir consentimiento por envío.
- No habilitar llamadas externas mientras `externalReady=false` y no exista una pasarela segura autenticada.

## 3. Capacidades encontradas en Asistente de Código 3

El HTML implementa:
- Editor de texto con pestañas de varios archivos, nombre de archivo y operaciones de añadir, renombrar y quitar.
- Detección de lenguaje por extensión y revisión local básica de llaves; usa Acorn desde CDN para sintaxis JavaScript.
- Acciones Programar, Analizar, Reparar y Explicar, actualmente ligadas a `claude.use("sample")`.
- Contexto de otros archivos para la IA, limitado a 6 000 caracteres por archivo.
- Propuestas de código con comparación visual y botones Aceptar/Rechazar.
- Prueba conjunta de HTML/CSS/JavaScript en un iframe aislado, con captura de errores y FPS.
- Historial local de hasta 20 textos, lecciones locales hasta 40 y guardado automático en `localStorage`.
- Exportación/importación JSON de copia completa (`app: "asistente-codigo", `v: 1`) que contiene archivos, índice actual, historial y lecciones. La importación suma datos y renombra archivos duplicados.

La aplicación fue comprobada sintácticamente, pero no se dispone de evidencia de una prueba completa en navegador.

## 4. Mapeo a servicios existentes de Raptor Engine

| Capacidad de Asistente de Código 3 | Servicio único de Raptor Engine | Decisión |
|---|---|---|
| Editor y pestañas multarchivo | `assistant-editor.js` + `vcs.js` | Reutilizar; no mantener otra lista persistente de archivos |
| Guardado automático y cambios pendientes | Editor integrado + IndexedDB/VCS | No copiar el `localStorage` del prototipo; conservar el guardado versionado explícito y evaluar borradores solo si una necesidad real lo justifica |
| Historial y restauración | `vcs.js` | Reutilizar historial de proyecto; no mantener las 20 copias de texto por separado |
| Copia completa e importación | `vcs.js` / ZIP de proyecto | Reutilizar ZIP; añadir importador de formato antiguo solo para migración acumulativa |
| Lecciones | `learning.js` y `learning-ui.js` | Reutilizar memoria única, estados, procedencia y límites |
| Comparación de propuestas | `patch.js` + revisión existente en `app.js` | Reutilizar; nunca aceptar texto de IA directamente en el editor |
| Análisis | `analyzer.js` + `reasonAboutIssue()` + RaptorCore | Reutilizar análisis estático y razonamiento local; no duplicar el analizador de llaves |
| Explicación de hallazgos | RaptorCore + aprendizaje local | Puede explicar hallazgos que el motor conoce; no equivale a explicar arbitrariamente cualquier código |
| Programación y generación libre | RaptorCore como coordinador + proveedor externo opcional | No hay LLM propio; permanece deshabilitado hasta una pasarela segura |
| Reparación asistida | RaptorCore / consulta externa + `preparePatch` | La salida es una propuesta no confiable; revisión y aceptación siempre humanas |
| Prueba HTML/CSS/JS | Aún no hay un ejecutor de proyectos equivalente en RE | Adaptar en una fase separada con iframe sandbox y CSP restrictiva; no usar `runJS` de Núcleo |
| Copiar respuesta | Portapapeles del navegador | Conservar si la interfaz integrada lo requiere |

## 5. Qué significa «usar la IA de Raptor»

RaptorCore es el coordinador y la puerta única de inteligencia. Reutiliza razonamiento local determinista, analizador y memoria de aprendizaje. **No es un modelo lingüístico generativo entrenado.**

Actualmente:
- El razonamiento local puede interpretar hallazgos conocidos, separar hechos e hipótesis y preparar recomendaciones.
- No puede generar código libre ni explicar de forma general cualquier fragmento como un LLM.
- El router y la selección simple/avanzada de proveedores están preparados, pero el transporte externo sigue desactivado.
- No se debe simular una respuesta generativa ni presentar una función deshabilitada como operativa.

Cuando haya pasarela segura, los modelos externos serán colaboradores opcionales seleccionados por RaptorCore; no sustituirán al núcleo ni tendrán acceso directo a herramientas o almacenamiento.

## 6. Protección del flujo de cambios

1. El contexto se prepara de forma local y limitada.
2. El usuario revisa exactamente qué información se pretende enviar.
3. Solo después de consentimiento explícito se podría enviar por una pasarela segura.
4. La respuesta del modelo se trata como texto no confiable.
5. Una propuesta estructurada identifica archivo, fragmento original y reemplazo.
6. `preparePatch` valida versión base, ruta, huella y unicidad.
7. Raptor muestra el diff.
8. El usuario acepta o rechaza.
9. Solo la aceptación provoca una nueva versión en VCS.
10. La validación posterior y el aprendizaje registran resultados reales; una respuesta del modelo nunca se marca verificada por sí sola.

## 7. Migración de datos del prototipo

Formato reconocido por la copia antigua:

```json
{
  "app": "asistente-codigo",
  "v": 1,
  "files": [{"n": "index.html", "c": "..."}],
  "cur": 0,
  "hist": [{"d": 0, "c": "...", "n": "index.html"}],
  "lessons": [{"t": "...", "lang": "JavaScript"}]
}
```

La migración, si se ejecuta, debe:
- Ser explícita y acumulativa; nunca borrar el proyecto ni las copias de origen.
- Validar el formato y los límites antes de guardar.
- Crear un proyecto o una versión mediante VCS, no escribir directamente en la base.
- Importar lecciones a `learning.js` como experimentales y con procedencia de importación; nunca como verificadas.
- No convertir el historial textual antiguo en versiones VCS falsas sin poder demostrar el árbol completo de cada versión. Conservarlo como historial importado/documental si se decide admitirlo.
- Informar cuántos archivos, lecciones y registros se añadieron y cuáles se omitieron.
- Rechazar rutas duplicadas o peligrosas según las reglas actuales.
- No eliminar el JSON original.

## 8. Fases de integración

### Fase A — inventario y contrato
Confirmar los servicios existentes y los límites de RaptorCore. No modificar almacenamiento ni interfaz.

### Fase B — editor unificado
Conectar las acciones de Asistente de Código 3 al editor de Raptor sin duplicar archivos ni historial. Conservar las decisiones visuales aprobadas y reutilizar el guardado versionado.

### Fase C — comandos de inteligencia
Conectar Analizar/Reparar/Explicar a capacidades locales reales. Programar y generación libre deben mostrar un estado claro de no disponible hasta que exista proveedor seguro. No inventar capacidad de LLM local.

### Fase D — propuestas y cambios
Usar únicamente el flujo existente `preparePatch` → diff → aceptación → VCS. Añadir pruebas de rechazo, versión obsoleta y respuesta malformada.

### Fase E — pruebas del proyecto
Evaluar el iframe de prueba como herramienta separada. Limitar scripts, red, navegación, almacenamiento y origen mediante sandbox/CSP. Mantener la ejecución aislada y nunca conceder `allow-same-origin` ni acceso a la aplicación principal.

### Fase F — migración y cierre
Añadir importación acumulativa del JSON antiguo, pruebas de datos duplicados y límites. No eliminar el prototipo ni sus datos.

Cada fase debe pasar revisión y pruebas antes de avanzar. No se activa la siguiente por el mero hecho de que el código compile.

## 9. Estado de esta rama

Este documento registra el alcance y el mapeo recuperados. No cambia la interfaz ni los datos del usuario. La integración funcional debe avanzar por fases y con pruebas. La rama parte del candidato de coordinación IA que ya superó 372 pruebas; no se modifica `main` ni se fusiona la PR #39.
