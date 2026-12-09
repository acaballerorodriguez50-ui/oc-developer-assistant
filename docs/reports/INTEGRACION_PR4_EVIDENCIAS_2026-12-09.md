# Registro de integración y evidencia — PR #4 / protección de cachés vacías

**Fecha:** 9 de diciembre de 2026  
**Proyecto:** Raptor Engine / O&C Developer Assistant  
**PR:** [#4 — Raptor Engine v0.3.2: protección conservadora de cachés vacías](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/pull/4)  
**Rama integrada:** `work/v0.3.2-sw-cache-ownership`  
**Commit de la rama integrada:** `76da09b01fdd93b597afc324b505ae227d9355f9`  
**Merge commit:** `586255af9e02af7894236b034165e32126d6b929`

## 1. Resultado de integración

PR #4 fue fusionado en `main` mediante merge commit el 9 de diciembre de 2026.

El cambio se limita a tres archivos:

- `sw.js`: exige que una caché tenga al menos un recurso antes de clasificarla como propia para la limpieza.
- `selftest.js`: aplica el criterio conservador correspondiente al autodiagnóstico.
- `tests/sw.test.js`: añade cobertura para cachés vacías, propias, de otro ámbito/origen y mixtas, y coherencia del criterio.

El objetivo es evitar que una caché vacía sea considerada propiedad de Raptor únicamente porque su nombre coincide con un prefijo. Una caché vacía no aporta evidencia suficiente de propiedad y debe conservarse.

## 2. Validación automatizada de la rama

GitHub Actions, ejecución #580, sobre el HEAD `76da09b01fdd93b597afaf324b505ae227d9355f9`:

- Comprobación de sintaxis JavaScript: superada.
- Suite automatizada: **119 pruebas pasadas, 0 fallidas, 0 omitidas**.
- Job de validación: éxito.

Esta ejecución valida la rama antes de su integración. No debe atribuirse automáticamente a commits posteriores ni sustituye una ejecución CI sobre el merge commit.

## 3. Evidencia física posterior: actualización r55 → r56

El usuario ejecutó el autodiagnóstico en un Samsung Galaxy A05, Android 10, Chrome 158, desde la URL de prueba de la rama `candidate-v0.3.2-test`.

Resultado comunicado el 9 de diciembre de 2026 a las 19:03:38 UTC:

- Service Worker activo.
- Caché activa: `oc-dev-0.3.0-r56`.
- 16 recursos en caché.
- Comprobación de cachés Raptor antiguas del mismo ámbito superada; no quedaron cachés Raptor antiguas de ese ámbito.
- Autodiagnóstico: **111 superadas, 0 fallidas, 1 aviso y 0 no comprobadas**, de 112 comprobaciones.
- El aviso corresponde a cinco bases temporales antiguas que el sistema conservó deliberadamente para no interrumpir otras pestañas o pruebas.

La observación física confirma que, en esa instalación y ese ámbito de prueba, el navegador terminó instalando y activando r56 después de permanecer r55 como versión activa mientras la actualización esperaba. También confirma que la limpieza de cachés antiguas del mismo ámbito se completó.

**Fuente:** resultado del autodiagnóstico aportado directamente por el usuario en la conversación. No es una ejecución independiente de CI ni una captura/telemetría obtenida automáticamente por Raptor.

### Límites de esa prueba física

- La prueba se realizó en la rama y URL de prueba; no certifica por sí sola la publicación ni el despliegue de una versión nueva.
- No demuestra identidad byte por byte entre los 16 recursos de Cache Storage y los archivos publicados.
- El propio autodiagnóstico deja fuera de su alcance la apertura offline real, concurrencia física entre dos pestañas, almacenamiento físicamente lleno, apagado real durante una escritura y sincronización remota/Git.
- La prueba r56 demuestra el ciclo de actualización en ese escenario; no equivale a una certificación general de todos los navegadores o ámbitos.

## 4. Interpretación y aprendizaje técnico

La investigación de la actualización permitió distinguir dos estados que no deben confundirse:

1. Un Service Worker nuevo puede haberse instalado y permanecer en espera mientras el anterior continúa controlando la página.
2. La activación y la limpieza de cachés antiguas ocurren después de recibir la señal de actualización y ejecutar el ciclo de activación.

Por tanto, observar r55 activa y una actualización pendiente no demostraba por sí solo que la instalación de r56 hubiera fallado. La interfaz debía ofrecer la acción de actualización; después de activarla, el autodiagnóstico confirmó r56 y la limpieza correspondiente.

Este aprendizaje se limita al flujo de actualización inspeccionado y probado. No debe generalizarse a cualquier fallo de Service Worker sin revisar sus eventos y evidencias.

## 5. Estado después de la integración

- PR #4: fusionado.
- Merge commit en `main`: `586255af9e02af7894236b034165e32126d6b929`.
- Cambio funcional integrado: protección conservadora de cachés vacías.
- Evidencia CI de la rama: 119/119.
- Evidencia física de actualización en rama de prueba: r56 activa, 111 superadas, 0 fallidas.
- Publicación/despliegue de una nueva versión: **no realizado ni autorizado por este registro**.
- Declaración de estabilidad global: **no realizada**.

## 6. Próxima verificación proporcional

Antes de considerar cerrada la integración desde el punto de vista de repositorio, comprobar la ejecución CI correspondiente al merge commit `586255af9e02af7894236b034165e32126d6b929`. No repetir pruebas físicas destructivas ni borrar bases temporales o datos de proyectos por rutina.

La evidencia debe permanecer ligada al commit exacto que la produjo. La fusión integra el cambio, pero no convierte automáticamente la rama de prueba r56 en una publicación ni amplía las capacidades generales declaradas de Raptor Engine.
