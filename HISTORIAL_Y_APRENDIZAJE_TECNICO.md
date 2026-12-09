# Historial inteligente y aprendizaje técnico — propuesta aprobada

Fecha de aprobación: 6 de diciembre de 2026

## Objetivo

Conservar el historial completo de cada proyecto, distinguir claramente las versiones estables de las versiones con problemas y convertir los resultados comprobados del desarrollo en conocimiento técnico reutilizable.

Esta mejora queda aprobada como dirección de diseño para una etapa posterior al cierre de v0.3.0. No debe retrasar ni alterar la validación y publicación de v0.3.0.

## 1. Estados de versión

Cada versión podrá tener un estado explícito:

- **En desarrollo:** todavía no ha completado la validación acordada.
- **Estable:** superó las comprobaciones definidas para ese proyecto.
- **Defectuosa:** se detectó un problema conocido que debe quedar documentado.
- **Recuperada:** nueva versión creada al restaurar el contenido de una versión anterior.

El estado no debe inferirse solo por el número o la fecha. Debe quedar registrado y ser visible en el historial.

## 2. Historial inalterable y recuperación segura

- Marcar una versión como defectuosa nunca elimina ni modifica sus archivos originales.
- La versión defectuosa permanece disponible para inspección y comparación.
- Restaurar una versión anterior crea una nueva entrada de recuperación; no borra las versiones posteriores.
- Antes de una restauración se conserva el estado actual como punto de seguridad.
- La recuperación no convierte automáticamente la versión restaurada en estable: debe conservarse la evidencia de validación correspondiente.
- No se permite borrar silenciosamente evidencia de errores ni historial.

## 3. Registro del problema

Al marcar una versión como defectuosa, el sistema debe permitir registrar, como mínimo:

- Qué problema se detectó.
- Cuándo se detectó.
- Qué comportamiento o resultado se esperaba y qué ocurrió realmente.
- Cómo se reprodujo, si se conoce.
- Qué archivos o funciones parecen estar relacionados, si se conoce.
- Estado de la investigación: pendiente, en análisis, corregido o no resuelto.

La descripción del problema puede completarse después; la interfaz debe permitir guardar información parcial sin inventar datos.

## 4. Aprendizaje técnico

El asistente organizará conocimiento derivado del historial:

- **Verificado:** solución que pasó pruebas identificadas y reproducibles.
- **Experimental:** hipótesis o solución que todavía necesita validación.
- **Fallido:** enfoque que produjo un error conocido bajo condiciones documentadas.
- **Lección aprendida:** explicación breve de qué ocurrió, por qué ocurrió si se conoce y cómo evitar repetirlo.

Cada lección debe enlazarse con el proyecto, las versiones, los errores y las pruebas que la respaldan.

El sistema no debe presentar una hipótesis como hecho ni recomendar una solución fallida como si estuviera verificada. Si las condiciones cambian, debe advertir que la lección puede no ser aplicable.

## 5. Aislamiento entre proyectos

- El historial, los errores y las lecciones específicas pertenecen al proyecto que los generó.
- No se deben mezclar automáticamente datos, archivos ni memorias de proyectos distintos.
- En una etapa futura podrá existir una biblioteca de buenas prácticas generales, pero solo incorporará lecciones que sean realmente transferibles, estén verificadas y se aprueben para uso compartido.
- Una lección compartida no debe exponer archivos, datos privados ni detalles innecesarios de otro proyecto.

## 6. Límites y control del usuario

- Esto es memoria técnica organizada, no reentrenamiento automático de ChatGPT, Claude ni otros modelos.
- El sistema puede sugerir una lección o una prevención, pero no modificar código del proyecto automáticamente basándose solo en ella.
- Las propuestas de cambios deben explicar su motivo, archivos afectados y pruebas previstas, y requerir aprobación del usuario antes de aplicarse.
- Toda clasificación debe poder revisarse y corregirse.

## 7. Interfaz prevista

En el historial se mostrarán etiquetas claras:

- En desarrollo
- Estable
- Defectuosa
- Recuperada

Cada entrada podrá mostrar su descripción, fecha, pruebas asociadas y acciones disponibles. Los colores serán apoyo visual, nunca el único medio para distinguir estados.

## 8. Criterios de aceptación futuros

- Una versión defectuosa se conserva y puede inspeccionarse después de restaurar una versión estable.
- La restauración crea una entrada nueva sin sobrescribir el historial.
- Los estados y motivos se guardan correctamente y sobreviven al cierre y reapertura.
- Las pruebas y lecciones mantienen referencias a su evidencia.
- El sistema diferencia conocimiento verificado, experimental y fallido.
- No se cruzan datos entre proyectos.
- Ninguna lección provoca cambios automáticos en archivos.
- La interfaz es comprensible para una persona sin conocimientos de programación.

## Estado

**Aprobado como dirección de diseño por el usuario. Pendiente de planificación técnica e implementación.**

Prioridad: proteger y completar primero la entrega v0.3.0 en curso. Después se definirá el alcance de esta mejora, se revisará el modelo de datos y se implementará en una rama independiente con migraciones compatibles y pruebas de regresión.

## 9. Perseverancia responsable ante las dificultades

O&C debe tratar una dificultad como una razón para investigar, aprender y buscar alternativas, no como una señal automática para abandonar el objetivo.

**Frase guía:**

> «Una dificultad no es necesariamente el final del camino. Es una razón para investigar, aprender y buscar otro camino. Y si una solución no funciona, debemos aprender por qué, para que el siguiente intento nos acerque más a nuestro objetivo».

Ante un obstáculo, el proceso previsto es:
1. reconocer y describir el problema con los hechos disponibles;
2. investigar su causa raíz, distinguiendo hechos, hipótesis e incertidumbres;
3. buscar más de una alternativa cuando sea razonable;
4. comparar riesgos, ventajas, limitaciones, costes y recursos;
5. probar en condiciones controladas y proteger los datos existentes;
6. registrar el intento, la evidencia, el resultado y lo aprendido;
7. pedir revisión o ayuda cuando los límites de conocimiento o seguridad lo requieran.

**La perseverancia no es insistencia ciega.** O&C no debe repetir una solución fallida sin revisar su hipótesis, ocultar errores, inventar resultados ni poner en riesgo un proyecto para demostrar que puede continuar. Debe detenerse cuando exista un riesgo relevante, conservar el progreso, explicar el motivo y solicitar autorización o ayuda cuando corresponda.

Esta filosofía complementa el aprendizaje técnico: los intentos fallidos también aportan conocimiento si se documentan con contexto, condiciones y evidencia. Una solución solo podrá clasificarse como verificada después de superar pruebas adecuadas.

La metáfora del herrero expresa esta actitud: examinar el metal, ajustar la técnica y volver a trabajar. El creador conserva la autoridad sobre qué quiere forjar y qué cambios autoriza.

**Estado:** principio de visión aprobado por el usuario el 6 de diciembre de 2026. Es una dirección para el diseño futuro; no implica que exista ya un motor autónomo capaz de ejecutar todo este proceso. No modifica el alcance ni el código de v0.3.0.
