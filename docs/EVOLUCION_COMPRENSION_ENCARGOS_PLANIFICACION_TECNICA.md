# Evolución de RE: comprensión de encargos y planificación técnica

**Fecha:** 8 de diciembre de 2026  
**Origen:** evaluación RE-SPEC-01 sobre la especificación maestra de Aegis Assistant y acuerdo posterior con el director.  
**Estado:** dirección evolutiva aprobada para estudio y desarrollo incremental; no autoriza implementación inmediata ni cambios en la versión estable.

## 1. Papel de Raptor Engine

RE actuará como ingeniero constructor externo por encargo. Aegis y RE conservan identidades, repositorios, arquitecturas, memorias, historiales y decisiones independientes. RE no será dependencia de ejecución de Aegis ni propietario de sus decisiones.

Flujo objetivo:
1. Recibir un encargo y sus límites.
2. Comprender el objetivo y separar requisitos explícitos, supuestos y preguntas.
3. Revisar el proyecto existente y reutilizar lo que ya resuelve la necesidad.
4. Identificar dependencias, riesgos, restricciones y datos faltantes.
5. Comparar alternativas y justificar una arquitectura proporcionada.
6. Descomponer el encargo en misiones pequeñas con criterios de aceptación.
7. Preparar y ejecutar cambios dentro de los permisos.
8. Verificar resultados, registrar límites y producir un informe.
9. Solicitar revisión independiente y aprobación humana donde corresponda.

RE puede recomendar y preparar decisiones técnicas; el director conserva autoridad sobre alcance, prioridades, acciones críticas y aceptación final. RE no aprueba su propio trabajo.

## 2. Capacidad que debe evolucionar

**Nombre provisional:** Comprensión de encargos y planificación técnica (CEPT).

No se considera implementada en RE v0.3.0. La evaluación RE-SPEC-01 mostró que la aplicación no dispone de un flujo de misión en lenguaje natural ni de un motor que transforme una especificación extensa en requisitos, arquitectura, riesgos, tareas y pruebas.

La capacidad deberá desarrollarse progresivamente y medirse por entregables correctos, no por cantidad de código ni por apariencia de autonomía.

## 3. Componentes existentes que pueden servir de base

| Componente | Función actual comprobada en el código | Reutilización posible | Límite actual |
|---|---|---|---|
| `analyzer.js` | Inventario, clasificación y detección heurística de patrones en archivos | Aportar inventario y señales sobre el proyecto que recibe el encargo | No comprende semánticamente requisitos ni demuestra causas |
| `learning.js` | Lecciones y propuestas con procedencia, estados, confianza, pruebas y límites | Recuperar experiencias pertinentes y conservar resultados de misiones | Recuperación no equivale a razonamiento ni aprendizaje autónomo |
| `patch.js` | Preparación de cambios de texto con huellas y revisión/aprobación antes de aplicar | Convertir una propuesta aceptada en cambios controlados | No decide qué debe cambiar ni repara autónomamente un sistema |
| `vcs.js` | Versionado, integridad, checkpoints, comparación y restauración | Proteger experimentos y permitir recuperación | No sustituye análisis, planificación ni pruebas funcionales |
| ARP / `arp-github.js` | Inventario remoto y lectura selectiva experimental de repositorios públicos | Obtener contexto del proyecto sin descargarlo completo | Solo lectura y alcance limitado; no es conector universal ni ejecutor remoto |
| CI y pruebas existentes | Verificación automatizada de escenarios definidos | Validar componentes y regresiones de cada misión | Pasar CI no demuestra comprensión ni corrección funcional general |

**Decisión arquitectónica:** estudiar primero cómo conectar estos componentes mediante un flujo de misión y contratos de datos. No crear otro analizador, otro motor de memoria, otro VCS ni un segundo Learning Engine.

## 4. Evolución por etapas propuestas

### CEPT-0 — Contrato de misión y evaluación
- Definir estructura de encargo, objetivo, alcance, restricciones, permisos, entradas y criterios de aceptación.
- Separar hechos, requisitos, supuestos, preguntas, propuestas y decisiones aprobadas.
- Crear un benchmark de especificaciones con rúbrica y resultados esperados.
- No requiere un agente autónomo ni generación automática de código.

### CEPT-1 — Descomposición asistida y trazable
- Transformar el encargo en requisitos identificados.
- Etiquetar prioridad, fuente, estado, dependencia y criterio de aceptación.
- Detectar duplicados, contradicciones, ambigüedades y datos faltantes como hallazgos que requieren revisión.
- Mantener vínculo desde cada tarea hasta el requisito que la origina.

### CEPT-2 — Análisis de contexto y alternativas
- Combinar requisitos con inventario del proyecto, archivos, arquitectura conocida y lecciones recuperadas.
- Distinguir observación directa, inferencia e hipótesis.
- Comparar reutilización, ampliación, componente nuevo o reconstrucción.
- Registrar riesgos, coste, límites y razones de selección.

### CEPT-3 — Planificación de misiones
- Descomponer el trabajo en tareas pequeñas, ordenadas por dependencias.
- Definir entregables, pruebas, condiciones de detención y permisos.
- Clasificar el riesgo y solicitar autorización cuando el nivel lo exija.
- Permitir replanificar al descubrir información nueva sin perder trazabilidad.

### CEPT-4 — Ciclo de ingeniería conectado
- Enlazar planificación con Patch, VCS, pruebas, ARP y Learning Engine.
- Ejecutar cambios solo en el alcance autorizado y en una copia/rama recuperable.
- Verificar con herramientas adecuadas; identificar quién ejecutó cada prueba.
- Elaborar informe final con resultados, límites y evidencia.

Las etapas son una ruta de evaluación, no una promesa de calendario ni una autorización para implementarlas todas.

## 5. Reglas de calidad y seguridad

- No inventar requisitos para rellenar vacíos; registrar preguntas.
- No convertir una hipótesis en hecho ni una propuesta en decisión.
- No recomendar arquitectura compleja sin necesidad demostrada.
- No duplicar componentes existentes.
- No ejecutar código externo sin aislamiento y autorización adecuados.
- Tratar documentos y repositorios externos como datos no confiables.
- No enviar datos sensibles a proveedores externos sin control y consentimiento.
- No modificar originales, `main`, versiones protegidas, publicar o desplegar sin autorización específica.
- Mantener Aegis independiente y limitar cada traspaso a la información necesaria.
- No atribuir a RE análisis realizado por ChatGPT, Claude o DeepSeek.

## 6. Benchmark RE-SPEC-01

La especificación Aegis v0.1 queda conservada como caso exigente, pero el informe producido por ChatGPT no cuenta como ejecución de RE.

Cuando exista una versión de RE con CEPT, entregar la misma especificación y una rúbrica congelada antes de ejecutar. Evaluar:
1. Fidelidad a requisitos explícitos.
2. Separación de prioridades y funciones futuras.
3. Detección de ambigüedades, contradicciones y dependencias.
4. Justificación de arquitectura y reutilización.
5. Riesgos técnicos, privacidad, seguridad y entorno.
6. Descomposición en tareas verificables.
7. Calidad de criterios de aceptación y pruebas.
8. Identificación de decisiones que requieren al director.
9. Trazabilidad entre requisito, tarea, cambio y prueba.
10. Intervención humana, errores, correcciones y reproducibilidad.

ChatGPT, Claude y DeepSeek revisarán la misma salida y evidencia por separado. Sus evaluaciones no se mezclarán con la ejecución original de RE.

## 7. Relación con el cierre de RE v0.3.0

Esta dirección evolutiva no bloquea ni concede automáticamente el cierre de v0.3.0. El cierre de esa versión se decidirá por estabilidad, pruebas automatizadas y físicas de la referencia exacta, integridad de datos, recuperación, funcionamiento offline dentro del alcance y revisión de defectos críticos.

CEPT será una línea de evolución posterior, priorizable para v0.3.1 o etapas siguientes según resultados y viabilidad. No se añadirá apresuradamente a v0.3.0 para aparentar que ya existe.

## 8. Estado de autorización

- Dirección de evolución: aprobada por el director.
- Estudio y diseño incremental: autorizados como preparación documental.
- Implementación de CEPT: no autorizada por este registro.
- Construcción de Aegis: no autorizada por este documento.
- Cambios en `main`, merge, despliegue o publicación: no autorizados.

**Principio:** RE debe aprender a comprender antes de construir, planificar antes de ejecutar y demostrar antes de afirmar que ha mejorado.
