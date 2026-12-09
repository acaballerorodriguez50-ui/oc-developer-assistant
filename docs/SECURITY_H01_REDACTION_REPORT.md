# Informe técnico — Corrección H-01: redacción de secretos

**Proyecto:** O&C Developer Assistant / Raptor Engine  
**Fecha:** 2026-12-09  
**Estado:** Integrado en `main`  
**Pull request:** [#8 — Shield mínimo: redacción compartida en registros y mensajes](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/pull/8)  
**Commit de integración (squash):** `32bef2b575d1cbb3027a8aeb4b0c934694cf35ea`  
**Commit final auditado en la rama de trabajo:** `3e888401406dc89bde4c319dae28527947f3567c`  
**Commit base:** `28967250a63acfa083d2cb6b4a09ad05a6ac41dc`

## 1. Resumen ejecutivo

Se integró en `main` la corrección de H-01, cuyo objetivo era evitar que secretos reconocibles incluidos en registros, mensajes de interfaz o mensajes de versión quedaran almacenados o exportados sin redacción.

La corrección centraliza la función existente `redactSecrets` en `security.js` y la reutiliza desde aprendizaje, control de versiones y la interfaz. La revisión final añadió protección específica en `vcs.commit()`, antes de persistir el mensaje de cada instantánea en IndexedDB. Como el manifiesto ZIP se construye a partir de la instantánea, exporta el mensaje ya redactado.

La integración se realizó mediante squash merge del PR #8. No se modificó el esquema de IndexedDB, no se añadieron dependencias y no se reescribieron instantáneas antiguas.

## 2. Problema original

La auditoría de seguridad identificó que la redacción existente no se aplicaba de manera uniforme. En particular, `vcs.log()` guardaba mensajes sin utilizar la función de redacción compartida. La primera corrección amplió la protección a los registros y a los mensajes mostrados por la interfaz.

Una segunda auditoría independiente detectó un vector adicional: `vcs.commit()` persistía el texto del mensaje de versión sin redactar. Ese mensaje podía terminar en la instantánea y, posteriormente, en el `MANIFEST.json` de un backup ZIP.

## 3. Cambios integrados

- **Nuevo `security.js`:** contiene la función exportada `redactSecrets`, extraída de `learning.js` para reutilizarla.
- **`learning.js`:** importa la función compartida; conserva la lógica de redacción previa.
- **`vcs.js`:** redacta los mensajes de `log()` antes de guardarlos en IndexedDB.
- **`vcs.js`:** redacta `String(msg)` en `commit()` antes de asignarlo a `s.msg` y antes de ejecutar `o.snaps.add(s)`.
- **Exportación ZIP:** el manifiesto usa el mensaje de la instantánea ya persistida y redactada.
- **`app.js`:** redacta los mensajes gestionados por `out()` antes de mostrarlos.
- **`package.json`:** incorpora `security.js` a la comprobación de sintaxis.
- **`tests/security-logging.test.js`:** añade pruebas para patrones conocidos, registros persistidos y el recorrido mensaje de versión → IndexedDB → manifiesto ZIP.

## 4. Validación

### CI automatizada

GitHub Actions, ejecución **#619 — Raptor Engine checks**, asociada al commit `3e888401406dc89bde4c319dae28527947f3567c`:

- Estado: completada correctamente.
- Comprobación de sintaxis JavaScript: correcta.
- Pruebas automatizadas: **122 superadas, 0 fallidas**.

### Auditoría independiente

La segunda auditoría de DeepSeek, realizada en modo de solo lectura sobre el commit final de la rama de trabajo, emitió el dictamen **Aprobado para integración**.

Confirmó:
- Redacción del mensaje de versión antes de persistirlo.
- Uso del mensaje ya redactado en el manifiesto ZIP.
- Eficacia de la prueba de regresión para el token sintético utilizado.
- Conservación sin reescritura de instantáneas antiguas.
- Ausencia de cambios en el esquema IndexedDB v4.
- Ausencia de hallazgos bloqueantes pendientes dentro del alcance H-01.

La auditoría fue estática: no ejecutó pruebas ni inspeccionó manualmente todas las rutas de importación/exportación. La CI aporta la validación automatizada complementaria.

### Prueba manual pendiente

No consta una prueba manual posterior a la integración en Chrome Android. Antes de considerar cerrada la validación práctica en el dispositivo, conviene comprobar con un token completamente ficticio que:
1. El mensaje de versión se guarda redactado.
2. El backup ZIP no contiene el token en `MANIFEST.json`.
3. Las operaciones habituales de creación, restauración y exportación siguen funcionando.

No se deben utilizar credenciales reales para esta comprobación.

## 5. Limitaciones y riesgos residuales

La redacción detecta patrones conocidos, no todos los secretos posibles.

- **R-01 — Cobertura de patrones:** no cubre todos los formatos, por ejemplo AWS `AKIA...`, JWT, cadenas de conexión o secretos de alta entropía sin etiqueta. Es una limitación heredada, no una regresión introducida por este cambio. Se aplaza su ampliación hasta que existan casos y pruebas que la justifiquen.
- **R-02 — Visualizaciones directas:** algunas asignaciones directas a `textContent`, como la visualización de diffs, no pasan por `out()`. El contenido se considera visualización efímera y no un mensaje de versión persistido. Podría mostrarse un secreto si estuviera presente en ese contenido; no se demostró una fuga normal del flujo H-01. Se aplaza una revisión más amplia.

Otros datos, como el nombre del proyecto, no forman parte del alcance original de H-01. Este informe no afirma que la redacción actual sea una garantía general contra cualquier exposición de secretos.

## 6. Impacto y compatibilidad

- Sin dependencias nuevas.
- Sin backend ni transmisión de datos añadidos.
- Sin cambios en el esquema IndexedDB v4.
- Sin migración ni modificación de instantáneas anteriores.
- Sin cambios deliberados en el contrato de creación, restauración o versionado; los mensajes nuevos se guardan con contenido redactado.
- No se implementaron permisos entre módulos ni capacidades de agentes externos; no eran necesarios para resolver H-01.

## 7. Decisión de integración

El PR #8 fue actualizado con los hallazgos de la segunda auditoría, marcado como listo para revisión y fusionado mediante **squash**.

- PR: #8
- Rama de trabajo: `work/re-shield-minimal-log-redaction`
- Commit final auditado: `3e888401406dc89bde4c319dae28527947f3567c`
- Commit integrado en `main`: `32bef2b575d1cbb3027a8aeb4b0c934694cf35ea`

**Resultado:** H-01 queda corregido e integrado en `main`. La validación automatizada y la auditoría independiente son satisfactorias. La comprobación manual en Chrome Android permanece pendiente y debe registrarse por separado cuando se realice.

## 8. Recomendación de continuidad

No ampliar ahora esta corrección con un subsistema de seguridad nuevo. Mantener R-01 y R-02 como mejoras pendientes, y volver a priorizarlas únicamente cuando una necesidad real, un caso de fuga reproducible o la incorporación de nuevas capacidades lo justifique.

La siguiente actividad relacionada con este cambio debe ser la prueba práctica en Android, no una reestructuración adicional.
