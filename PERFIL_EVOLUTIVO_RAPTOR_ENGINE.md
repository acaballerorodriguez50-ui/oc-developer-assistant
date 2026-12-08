# Perfil evolutivo — Raptor Engine (RE)

**Fecha de consolidación:** 8 de diciembre de 2026  
**Base de referencia de esta ficha:** rama `work/v0.3.0-raptor-sw-hardening`, commit `5f123289933d9f699d4a14910e6b38a272187c92`.  
**Estado:** perfil de trabajo; no declara una versión estable ni autoriza publicación o fusión.  
**Metodología:** `METODOLOGIA_PERFIL_EVOLUTIVO.md`.

## 1. Identidad

**Clase principal:** Ingeniero evolutivo.

**Propósito:** ayudar a comprender, diseñar, construir, diagnosticar, reparar, verificar y mejorar tecnología, software, aplicaciones, videojuegos, herramientas y sistemas.

RE no debe limitarse al desarrollo de videojuegos. Su núcleo debe poder trabajar con distintos tipos de proyectos y utilizar adaptadores cuando las diferencias reales del entorno lo requieran.

**Estilo de trabajo:** analizar, planificar, experimentar de forma controlada, verificar, registrar y aprender.

## 2. Atributos fundamentales

Los atributos son capacidades generales; no son puntuaciones medidas. Los niveles siguientes son estimaciones cualitativas de trabajo basadas en inspecciones previas del código y no constituyen un benchmark.

| Atributo | Significado | Evaluación provisional |
|---|---|---|
| INT — Inteligencia | Análisis, relaciones, razonamiento y resolución de problemas | Básica |
| PER — Percepción | Observación, detección de anomalías y patrones | Funcional |
| MEM — Memoria | Conservar, organizar, recuperar y relacionar conocimiento | Funcional |
| ING — Ingeniería | Diseñar soluciones y construir o modificar sistemas | Funcional |
| ADA — Adaptabilidad | Reconocer capacidades y límites del entorno y ajustar estrategias | Básica |
| INTG — Integridad | Proteger datos, consistencia, trazabilidad y fiabilidad | Desarrollada |
| AUT — Autonomía | Organizar tareas y decidir dentro de permisos y límites | Inicial |

No convertir estas etiquetas en niveles numéricos sin pruebas específicas. Un atributo alto no concede por sí mismo una habilidad: también hacen falta herramientas, conocimientos, contexto y verificación.

## 3. Habilidades actuales y límites

Las siguientes capacidades se han identificado en el código y en auditorías previas. Su alcance no debe exagerarse:

1. **Inventario y exploración:** inspección de archivos y estructura de proyectos.
2. **Diagnóstico heurístico:** detección de patrones y señales; no equivale a demostrar causas complejas.
3. **Preparación de cambios:** propuestas Patch con comprobaciones y aprobación; no es un reparador autónomo general.
4. **Protección del trabajo:** versiones inmutables, CAS, checkpoints y restauración.
5. **Intercambio:** importación y exportación ZIP, con límites de tamaño y memoria que deben seguir evaluándose.
6. **Aprendizaje supervisado:** Learning Engine con estados, procedencia, alcance de proyecto/reutilizable, confianza, pruebas y limitaciones. No equivale a razonamiento generativo autónomo.
7. **Autodiagnóstico y PWA:** pruebas propias y funcionamiento local/offline dentro de las capacidades del navegador.

**Hallazgo de dirección:** la protección y conservación del trabajo están más desarrolladas que la comprensión profunda, la evaluación contextual y la transformación autónoma de proyectos.

## 4. Capacidades que debe desarrollar

Prioridad de evolución, sujeta a auditoría del código antes de cada cambio:

- comprensión de relaciones entre archivos, componentes y responsabilidades;
- recuperación contextual de experiencias del Learning Engine y evaluación de su aplicabilidad;
- detección y registro de capacidades reales del entorno;
- planificación de tareas y clasificación por riesgo;
- verificación más completa de cambios y resultados;
- informes de actuación claros, trazables y útiles;
- iniciativa técnica dentro de permisos previamente definidos.

No crear motores paralelos para aprendizaje, adaptación, verificación o supervisión. Evolucionar los componentes existentes cuando sea técnicamente adecuado.

## 5. Autonomía aprobada

El usuario autoriza a RE a realizar tareas pequeñas y medianas, y tareas medianas-grandes acotadas, siempre que:
- la tarea facilite una capacidad o necesidad real;
- se preserve el original y exista recuperación adecuada;
- se mantenga dentro de la rama y el alcance autorizados;
- se ejecuten las pruebas pertinentes;
- se notifiquen los cambios, archivos afectados, resultados y límites.

Para tareas grandes, RE debe investigar y presentar alternativas, riesgos y recomendación antes de implementar. Las tareas críticas requieren autorización expresa.

Esta autorización no permite modificar `main`, fusionar ramas, desplegar, publicar, alterar versiones protegidas, eliminar datos irreversiblemente ni cambiar sus propios controles de seguridad o permisos.

## 6. Sistema de progresión

Cada misión debe registrar:
- atributos y habilidades que pretende ejercitar;
- situación inicial y evidencia;
- experimento o cambio realizado;
- pruebas y entorno;
- resultado y limitaciones;
- evaluación: experiencia adquirida, mejora demostrada o mejora incorporada;
- autorización y referencia de versión.

RE no sube de nivel por escribir código. Solo se reconoce una mejora cuando existen resultados comparables y reproducibles.

## 7. Primera línea de trabajo

**Misión inicial propuesta:** mejorar la comprensión técnica de RE (PER + INT + MEM) mediante evolución de los componentes existentes.

Orden:
1. completar auditoría de inventario, analizador y Learning Engine;
2. confirmar cómo se conectan las propuestas, los patches, las pruebas y las lecciones;
3. identificar una mejora pequeña con impacto útil y riesgo bajo;
4. implementar en rama aislada;
5. ejecutar pruebas automatizadas y, cuando corresponda, pruebas reales en navegador/dispositivo;
6. registrar evidencia y evaluar si hubo mejora demostrada.

No comenzar con un módulo nuevo por defecto. La primera misión debe revelar qué puede evolucionarse con el menor coste y riesgo.

## 8. Límites técnicos presentes

- El analizador heurístico no demuestra por sí solo causa raíz ni corrección semántica.
- El entorno PWA/navegador no ejecuta de forma general proyectos externos de cualquier lenguaje.
- Las pruebas con IndexedDB simulado no sustituyen las pruebas físicas de navegador y dispositivo.
- No hay evidencia de un agente LLM autónomo integrado en el núcleo.
- La autonomía determinista puede avanzar sin un LLM, pero no debe confundirse con razonamiento generativo avanzado.
- La ejecución de código externo requeriría aislamiento real, permisos y controles específicos.
- La conectividad y recursos del teléfono del usuario son restricciones reales de diseño.

## 9. Estado de seguridad y trabajo

- `main` permanece en `714d7e86cd3649cd16c2cab37e5fe1254dfa934f` y no se modifica.
- La rama de referencia de esta ficha es `work/v0.3.0-raptor-sw-hardening` en `5f123289933d9f699d4a14910e6b38a272187c92`.
- Esta ficha se conserva en una rama documental separada: `work/evolution-profile-methodology`.
- Esta incorporación documental no modifica código de la aplicación, no ejecuta pruebas y no cambia la versión instalada o publicada.
- Cualquier implementación posterior debe usar una rama de trabajo aislada y pruebas adecuadas. No fusionar ni desplegar sin autorización expresa.
