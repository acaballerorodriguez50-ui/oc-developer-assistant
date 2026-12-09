# RE v0.3.0 — Contrato de pruebas de IndexedDB

Fecha: 2026-12-09

## Alcance

Esta revisión modifica únicamente `selftest.js`. No cambia `db.js`, `learning.js`, el Service Worker ni la versión estable `main`.

## Dos comportamientos que se prueban por separado

1. **Fallo dentro de una transacción activa:** una primera escritura seguida de una operación duplicada (`ConstraintError`) debe abortar la transacción completa. La clave de la primera escritura debe quedar ausente.
2. **Cierre prematuro por espera externa:** después de una escritura, esperar 30 ms permite que IndexedDB cierre y confirme la transacción. La segunda escritura debe fallar; el wrapper debe informar el cierre. La prueba comprueba explícitamente el resultado observado: primera clave presente y segunda ausente.

La segunda prueba documenta el límite del contrato: el wrapper no puede revertir una transacción que el navegador ya confirmó. No debe describirse ese caso como rollback atómico.

## Verificaciones aún necesarias

- Ejecutar CI sobre el commit exacto que contiene este cambio.
- Ejecutar el autodiagnóstico en Android sobre la misma compilación.
- Confirmar que no se producen rechazos de promesas sin gestionar.
- No inferir estabilidad global a partir de estas dos pruebas.

## Protección

No se modifica `main`, no se fusiona ninguna rama y no se declara v0.3.0 estable.
