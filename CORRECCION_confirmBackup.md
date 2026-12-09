# Corrección de `confirmBackup` · v0.3.0 (sigue EN REVISIÓN)

**Problema:** `confirmBackup(pid, u8)` buscaba versiones del proyecto de destino solo por el hash del contenido. Una copia de un proyecto A con el mismo contenido que B se aceptaba en B.

**Corrección (`vcs.js`):** tras validar el ZIP, si el manifiesto trae `pid` y no coincide con el del proyecto donde se verifica, se rechaza con «Esta copia pertenece a otro proyecto y no se puede verificar en este». Sin `pid` (copias de v0.2.0) el comportamiento no cambia: se acepta solo si el contenido corresponde a una versión del proyecto de destino. Sin cambios en IndexedDB v2 ni en el formato del ZIP.

**Pruebas (`selftest.js`, 75 → 76 comprobaciones):**
- Nueva: dos proyectos con contenido idéntico; la copia del primero se rechaza en el segundo (que no queda con copia verificada) y se verifica en el primero.
- Ajustada: «Una copia de OTRO proyecto…» ahora espera el nuevo mensaje (antes «ninguna versión»).
- La prueba de copia en formato v0.2.0 (sin pid/sid) sigue pasando.

**Resultados reales (Chromium de escritorio, no Android):** autodiagnóstico 74 superadas, 0 fallidas, 1 aviso (almacenamiento persistente), 1 no comprobada (persistencia entre sesiones); prueba de punta a punta completa sin fallos. Sin la corrección, las dos pruebas relacionadas fallan (comprobado).
**No hecho:** nada en el Samsung.
**Sin modificar:** todos los demás archivos. No se ha publicado nada.
