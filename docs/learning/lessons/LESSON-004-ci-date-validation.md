# LESSON-004 — CI detecta un defecto en la validación de fechas

- ID: `RAPTOR-LEARN-004`
- Estado: `verified` dentro del alcance de esta prueba automatizada
- Tipo: depuración / validación de datos / calidad de ingeniería
- Alcance: Raptor Engine 0.3.0, módulo de aprendizaje
- Fecha: 2026-12-07
- Confianza: alta para el comportamiento cubierto por la suite; no universal

## Problema

El nuevo módulo de aprendizaje exige registrar fecha, entorno y evidencia cuando una persona afirma que ejecutó pruebas. La primera ejecución de CI encontró que una fecha ISO válida (`2026-12-07`) era rechazada por la validación inicial.

## Observaciones

- El primer CI de la nueva suite terminó con 44 pruebas superadas y 4 fallidas.
- Las cuatro fallas señalaban la misma validación de fecha en `saveLesson`.
- Los datos de prueba contenían una fecha ISO válida, además de entorno y evidencia.
- Se revisaron los logs y el código de la validación.
- La validación se sustituyó por una comprobación de calendario: estructura de fecha, parseo y conversión de vuelta a ISO para rechazar fechas inexistentes.
- La siguiente ejecución completa terminó con 48/48 pruebas superadas en la ejecución que originó esta lección; la regresión posterior alcanzó 50/50; la regresión posterior amplió la suite a 50/50.

## Causa

La validación anterior rechazaba datos de fecha válidos en el entorno de prueba. No se aisló una causa única más específica con suficiente evidencia; por eso no se afirma que el problema fuera exclusivamente el escape de una expresión regular.

## Solución

Para validar fechas ISO de calendario:
1. Comprobar la longitud y las posiciones de los separadores.
2. Comprobar que el entorno puede interpretar la fecha.
3. Convertirla de vuelta a formato ISO y comparar el resultado con el texto original.
4. Probar fechas válidas y fechas inexistentes (por ejemplo, un día fuera del calendario del mes).

No sustituir el registro de evidencia por una simple cadena de texto: conservar resultado, fecha, entorno y referencia a la ejecución.

## Pruebas

- GitHub Actions: regresión final con 50 pruebas superadas, 0 fallidas.
- Ejecución: https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47879354185
- Commit probado: `3cc178f1426cdfd51a73e508f8016f98b38e7e47`.
- La validación se limita a la estructura y existencia de la fecha; no demuestra por sí sola que una prueba externa haya ocurrido. La evidencia y el entorno siguen siendo datos declarados por quien registra la lección.

## Límites

- CI usa IndexedDB simulado para Node; no demuestra el comportamiento en Chrome Android.
- La suite no sustituye la repetición de pruebas en el Galaxy A05.
- Una referencia de ejecución es trazabilidad, no una firma criptográfica del resultado.

## Regla reutilizable

Cuando una suite nueva falla:
- leer el nombre y la pila de cada fallo;
- agrupar fallos por causa común;
- inspeccionar el dato real del fixture antes de culpar al test;
- corregir el comportamiento, no debilitar la aserción;
- repetir toda la suite;
- conservar tanto el fallo inicial como la corrección y el resultado final.

Esta lección puede sugerirse en otros proyectos JavaScript que validen fechas ISO, siempre comparando formato, entorno y alcance.
