# ARP-1 — Resultado de prueba física y auditoría posterior

**Fecha:** 8 de diciembre de 2026  
**Entorno informado:** Firefox en Android; dispositivo objetivo del proyecto: Samsung Galaxy A05.  
**Rama:** `work/evolution-profile-methodology`.  
**Referencia remota probada:** `acaballerorodriguez50-ui/oc-developer-assistant`.  
**Commit remoto fijado:** `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.  
**Árbol:** `4069212be6ce9ee421ad169083ced3643b18eb96`.  
**Alcance:** inventario, lectura selectiva, integridad y análisis estático parcial. No es una auditoría completa del repositorio.

## 1. Resultado de inventario

La página experimental se conectó a la API pública de GitHub y resolvió la referencia a un commit fijo.

- Entradas devueltas: 15.
- Árbol truncado: no.
- Límite local alcanzado: no.
- Inventario completo según la respuesta: sí.
- Archivos aptos para la prueba (máximo 1 MiB): 15.
- Cuerpo decodificado de metadatos: 107,4 KB.

Esto demuestra que el inventario remoto funcionó en el navegador Android utilizado para la prueba. Los 107,4 KB son tamaño del cuerpo decodificado, no una medición exacta de bytes transmitidos por la red.

## 2. Resultado de lectura y análisis

Archivos seleccionados:

- `app.js`
- `vcs.js`
- `zip.js`

Resultados observados:

| Indicador | Resultado |
|---|---:|
| Seleccionados | 3 |
| Leídos y verificados mediante Git blob SHA | 3 |
| Analizados | 3 |
| Omitidos | 0 |
| Inaccesibles | 0 |
| Cuerpo decodificado de blobs | 36,1 KB |

El contenido verificado se entregó al analizador existente. Se generaron dos notas heurísticas:
- `vcs.js`, línea 40: anotación pendiente.
- `zip.js`, línea 1: anotación pendiente.

Son pistas para revisión, no defectos demostrados. El análisis no ejecutó el proyecto, no comprobó sintaxis completa ni resolvió dependencias. La cobertura se limita a los tres archivos seleccionados.

## 3. Medición del ZIP

La consulta HEAD del ZIP terminó con `cors-or-network`.

- El cuerpo del ZIP no se descargó.
- No se obtuvo un Content-Length comparable.
- No se calculó porcentaje de ahorro.
- No se afirma que ARP haya reducido el tráfico frente al ZIP.

La limitación no invalida la lectura selectiva; deja pendiente la comparación de eficiencia.

## 4. Auditoría del código después de la prueba

Se inspeccionaron `arp-github.js`, `arp-poc.js`, `tests/arp-github.test.js`, `app.js`, `analyzer.js`, `vcs.js`, `zip.js`, `db.js` y el contrato ARP-1.

### Hallazgo corregido: Content-Length de metadatos

`jsonRequest()` ya leía el encabezado Content-Length de cada respuesta, pero `inventoryGitHubRepository()` no conservaba los valores de las respuestas de commit y árbol en el manifiesto. Más adelante, la cobertura esperaba `manifest.metadataContentLength`. Por ello, la suma de Content-Length selectivos podía quedar sin calcular incluso si ambos encabezados estaban expuestos.

Corrección acotada:
- El manifiesto ahora conserva la suma solo cuando ambos encabezados son valores decimales válidos.
- Si falta uno, el valor permanece `null`; no se sustituye por bytes decodificados.
- Se añadió una aserción de prueba con valores simulados conocidos.

Commits:
- Código: `e12dc5064ed20aa1a3dd452966c242d81206b110`.
- Prueba: `fcba3275dc86ba7ea90af0ce9684d8baa0ca93b4`.

**Estado de validación de esta corrección:** el código y la prueba están guardados en la rama; la CI #469 (run 48139138715) completó correctamente: comprobación de sintaxis y 101/101 pruebas, 0 fallidas y 0 omitidas.

### Límites observados que se conservan

- Solo repositorios públicos; sin tokens.
- Máximo tres archivos por lectura y 1 MiB por archivo.
- Lectura secuencial de blobs.
- No hay HTTP Range, reanudación, autenticación, escritura remota ni ejecución.
- El árbol recursivo puede ser truncado por el proveedor o limitado localmente; el prototipo lo informa.
- El analizador recibe únicamente los archivos verificados y produce resultados parciales.
- No se midieron memoria máxima, consumo energético ni duración comparable en el teléfono.

## 5. Dictamen

**ARP-1: aprobado como prueba de concepto funcional de inventario y lectura selectiva en el entorno probado; eficiencia de transferencia no demostrada.**

Evidencia real:
1. Inventario público recibido con commit y árbol fijos.
2. Tres blobs recuperados y verificados.
3. Tres archivos entregados al analizador.
4. Cobertura parcial y limitaciones visibles.

No demuestra:
- análisis completo del repositorio;
- ahorro de tráfico;
- rendimiento superior a ZIP;
- comportamiento con repositorios privados o de gran escala;
- lectura por rangos ni reanudación.

## 6. Próximas decisiones

1. Confirmar CI de los commits `e12dc506` y `fcba3275`.
2. No ampliar todavía el prototipo a Range, repositorios privados ni escritura.
3. Conservar el fallo CORS de HEAD como limitación observada, no como fallo de la lectura de blobs.
4. Antes de ARP-2, estudiar si conviene otra ruta de medición compatible con CORS, sin descargar el ZIP ni afirmar ahorro si no puede medirse.
5. Mantener el prototipo separado de la navegación principal hasta completar revisión y pruebas.

## 7. Protección del proyecto

La prueba remota fue de solo lectura. Los cambios de código y prueba se hicieron únicamente en `work/evolution-profile-methodology`. No se modificó `main`, no hubo merge, despliegue ni actualización de la PWA instalada.
