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
