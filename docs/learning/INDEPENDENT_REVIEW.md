# Revisión independiente — Raptor Engine 0.3.0, aprendizaje supervisado

Rama a revisar: `work/v0.3.0-raptor-learning`
Repositorio: https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/tree/work/v0.3.0-raptor-learning

## Instrucciones para el revisor

Esta es una revisión independiente, no una autorización para modificar el repositorio. No hacer commits, no editar archivos, no fusionar ramas y no tocar `main` ni producción.

Distinguir siempre:
- defectos reproducibles;
- riesgos plausibles;
- limitaciones conocidas;
- preferencias de diseño.

No asumir que una prueba pasó solo porque exista en el código. Indicar qué pruebas se ejecutaron realmente y cuáles son solo pruebas escritas para el autodiagnóstico del navegador.

## Alcance técnico para Claude

Revisar especialmente:

1. **Migración IndexedDB v2→v3**
   - `db.js`: almacenes nuevos `lessons` y `proposals`.
   - Confirmar que no se eliminan ni reescriben los almacenes anteriores.
   - Revisar el comportamiento con dos pestañas abiertas y bloqueo de actualización.

2. **Memoria de aprendizaje**
   - `learning.js`: validación de campos, límites, estados, confianza, etiquetas, referencias e historial.
   - Confirmar que las lecciones fallidas se conservan y no pueden transformarse directamente en verificadas.
   - Confirmar que una lección verificada exige observaciones y pruebas.

3. **Separación de proyectos**
   - Las consultas de un proyecto solo deben incluir lecciones de ese proyecto y lecciones reutilizables.
   - Las lecciones privadas de otros proyectos nunca deben aparecer.
   - La promoción a reutilizable requiere confirmación y crea una copia; no modifica la original.

4. **Propuestas**
   - Revisar reglas heurísticas, deduplicación, evidencias, hipótesis, riesgos y pruebas propuestas.
   - Verificar que autorizar preparación no aplica ni escribe cambios.
   - Verificar las transiciones de estado y su historial.
   - Señalar cuándo una recomendación es demasiado genérica o puede inducir a error.

5. **Interfaz y seguridad**
   - `learning-ui.js`: uso de `textContent`, validación de formularios, manejo de errores y controles táctiles.
   - `app.js`: captura de experiencias tras aceptar un patch; confirmar que un fallo al guardar la lección no revierte ni oculta el patch ya confirmado.
   - Confirmar que no hay envío automático a servicios externos.

6. **Service Worker y PWA**
   - `sw.js`: caché `oc-dev-0.3.0-r45`, lista de recursos y estrategia de navegación offline.
   - `manifest.json`, `index.html`, `raptor-mark.svg`.
   - No afirmar que offline completo está probado: apertura en frío pendiente.

7. **Rendimiento y mantenimiento**
   - Adecuación a Android de gama baja, memoria y almacenamiento limitados.
   - Crecimiento de lecciones/propuestas y coste de cargar todos los registros.
   - Posibles problemas de concurrencia o duplicados.
   - Complejidad añadida frente al beneficio real.

## Pruebas conocidas

GitHub Actions ha completado con éxito:
- comprobación de sintaxis JavaScript;
- pruebas automatizadas Node: 48 pasadas, 0 fallidas (incluye `tests/learning.test.js` y `tests/patch-flow.test.js`).

El autodiagnóstico del navegador contiene pruebas nuevas para:
- aislamiento de lecciones;
- estados y evidencia;
- historial de aprendizaje;
- propuestas y transiciones;
- migración v2→v3;
- lección inicial idempotente;
- comparación de conocimientos entre proyectos.

Estas pruebas del autodiagnóstico todavía deben ejecutarse en Chrome Android en una versión candidata. No presentarlas como ya superadas.

## Formato de respuesta solicitado

Para cada hallazgo:
- severidad: crítica / alta / media / baja;
- archivo y función o línea aproximada;
- escenario que lo provoca;
- impacto concreto;
- corrección mínima propuesta;
- prueba que demostraría la corrección.

Terminar con:
- bloqueos antes de probar en Android;
- riesgos aceptables;
- mejoras que pueden esperar;
- valoración general de estabilidad y mantenibilidad.

No modificar código.

## Revisión visual para DeepSeek

Evaluar el diseño actual de `index.html`, `raptor.css`, `learning-ui.js` y `raptor-mark.svg`:

- identidad coherente Raptor Engine;
- negro, rojo y turquesa equilibrados, sin tarjetas turquesa dominantes;
- avisos compactos y no intrusivos;
- textos en español sencillo y consistencia del término «proyecto»;
- contraste de textos y estados;
- tamaño táctil de controles y lectura en una pantalla Android pequeña;
- claridad al distinguir observación, hipótesis, propuesta y resultado;
- densidad del formulario de aprendizaje;
- jerarquía visual sin sobrecargar la pantalla.

No inventar capturas ni afirmar que se probó en el teléfono. Si no hay una vista previa ejecutable, limitar la auditoría a los archivos fuente y señalarlo.
