# ARP-1 — Contrato y plan de prueba

**Estado:** contrato y prototipo experimental implementados; inventario y lectura selectiva superados en prueba física Android. El ahorro real todavía no está demostrado; la CI de una corrección posterior de Content-Length está pendiente de confirmación.  
**Rama:** `work/evolution-profile-methodology`.  
**Modo:** solo lectura, repositorios públicos de GitHub, sin tokens.

## 1. Objetivo acotado

Demostrar que RE puede resolver una referencia GitHub a un commit inmutable, inventariar el árbol de ese commit y leer solo archivos seleccionados para entregarlos al analizador existente, sin descargar el ZIP completo del repositorio.

ARP-1 no es todavía una función general de análisis remoto ni una integración de producción.

## 2. Origen de prueba reproducible

- Repositorio público: `acaballerorodriguez50-ui/oc-developer-assistant`.
- Referencia fija: commit de `main` `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.
- No usar la rama móvil como referencia de prueba.
- El commit se resuelve una sola vez. Todas las consultas posteriores usan su SHA de commit y el SHA de árbol devuelto por ese commit; nunca se vuelve a resolver `main` durante la misma sesión.
- El número de archivos, el tamaño del árbol y los tres archivos elegidos se registran al ejecutar la prueba; no se inventan en este documento.

## 3. Flujo remoto mínimo

1. Validar owner, repository y ref; aceptar únicamente nombres de repositorio y referencias de texto, nunca URLs arbitrarias suministradas para hacer fetch.
2. Resolver la referencia mediante la API de commits y conservar el SHA inmutable.
3. Obtener el árbol recursivo por su SHA. Registrar `truncated`; si es verdadero, el inventario queda marcado como incompleto y no se presenta como total.
4. Crear un manifiesto en memoria con ruta, tipo, tamaño, blob SHA, modo y estado.
5. Leer como máximo tres archivos de texto seleccionados, por su blob SHA, sin solicitar archivos no elegidos.
6. Recalcular el hash Git del contenido recibido (`SHA-1("blob " + tamaño + NUL + bytes)`) y compararlo con el blob SHA anunciado. Rechazar el contenido si no coincide.
7. Entregar solo los archivos verificados al analizador existente. No crear otro analizador ni guardar una instantánea parcial en VCS.
8. Devolver informe con referencia exacta, cobertura, motivos de omisión, bytes de respuestas recibidos y limitaciones.

## 4. Contrato de cobertura

La cobertura no se reduce a un porcentaje. Cada entrada del manifiesto tendrá un estado explícito:

| Estado | Significado |
|---|---|
| `inventoried` | Aparece en el árbol remoto, pero todavía no se ha solicitado |
| `read` | Contenido recibido y hash Git comprobado |
| `analyzed` | Contenido leído y entregado al analizador |
| `skipped` | No se leyó; debe incluir un motivo |
| `inaccessible` | Se intentó leer, pero el origen devolvió un error o no se pudo acceder |

Motivos mínimos de `skipped`: `not-selected`, `over-file-limit`, `unsupported-entry`, `over-analysis-limit`.  
Motivos mínimos de `inaccessible`: `not-found`, `rate-limited`, `cors-or-network`, `invalid-response`, `hash-mismatch`.

El informe agregará:
- `commitSha`, `treeSha`, fecha de consulta y `treeTruncated`;
- archivos totales inventariados, seleccionados, leídos, analizados, omitidos e inaccesibles;
- bytes de cuerpos HTTP recibidos por endpoint (metadatos y blobs por separado);
- archivos de texto mayores de 1 MiB como `skipped / over-analysis-limit`, no como no leídos ni analizados;
- limitaciones de análisis estático ya declaradas por el analizador.

Si el árbol está truncado, la cobertura global se marcará como incompleta aunque todos los archivos devueltos hayan sido procesados.

## 5. Seguridad y límites de la primera prueba

- Solo repositorios públicos; sin autenticación ni almacenamiento de tokens.
- Solo endpoints fijos de `api.github.com` construidos a partir de owner/repo/ref validados.
- Solo GET; sin creación de ramas, commits, comentarios, pull requests ni escritura remota.
- Máximo de tres archivos leídos por ejecución y límite de 1 MiB por archivo en el prototipo inicial.
- Lectura secuencial; sin concurrencia masiva ni reintentos automáticos agresivos.
- No ejecutar contenido remoto.
- No persistir contenido del repositorio ni credenciales en IndexedDB, VCS, ZIP, registros o Learning Engine.
- Si CORS, red, límites de API o formato impiden la operación, informar y detenerse; no caer silenciosamente a descarga completa.
- Respetar respuestas 403/429 y encabezados de límite de uso; no insistir mientras el proveedor indique espera.

## 6. Medición comparativa

La razón de ARP es ahorrar transferencia y evitar la descarga completa. Por eso el prototipo no se considerará exitoso solo porque lea archivos.

Se compararán, para el mismo commit, los encabezados `Content-Length` expuestos por Fetch para la resolución del commit, el árbol, los tres blobs y el ZIP completo. Se sumarán los Content-Length de las respuestas selectivas y se compararán con el Content-Length del ZIP obtenido mediante HEAD. Así se evita comparar cuerpos ya descomprimidos por Fetch con el tamaño comprimido del ZIP.

Por separado, se anotará `arrayBuffer().byteLength` como tamaño del cuerpo decodificado que pasó por memoria. Si cualquier respuesta no expone Content-Length, el ahorro comparable quedará como «no medido»; no se sustituirá por el tamaño decodificado ni por una estimación.

**Objetivo experimental propuesto:** al menos 80 % menos bytes de respuesta para la ruta selectiva. Es un umbral de evaluación, no un resultado demostrado. Si el ZIP no puede medirse desde el navegador por CORS, el ahorro queda sin demostrar y no se sustituirá por una estimación.

También se registrarán duración observada, dispositivo/navegador, conexión utilizada y errores. La memoria máxima no se afirmará si el navegador no proporciona una medición fiable; en ese caso se documentará como no medida.

## 7. Criterios de aceptación

ARP-1 solo supera la prueba si:
- resuelve una vez la referencia y mantiene el mismo commit durante toda la lectura;
- inventaría el árbol e informa si está truncado;
- lee solo los archivos elegidos;
- verifica el 100 % de los archivos leídos mediante Git blob SHA;
- diferencia todos los estados y motivos de cobertura;
- el analizador recibe únicamente archivos verificados;
- no modifica el repositorio remoto ni ejecuta código;
- no altera el comportamiento del análisis local (suite de regresión);
- la medición comparativa es reproducible y alcanza el objetivo acordado, o se registra honestamente que la ventaja no quedó demostrada;
- la prueba se ejecuta en CI y posteriormente en Android antes de afirmar compatibilidad móvil.

Un resultado positivo en CI no demuestra CORS, rendimiento, memoria ni conectividad en el Galaxy A05.

## 8. Estado del prototipo

La implementación aislada se encuentra en `arp-github.js`, la página de prueba en `arp-poc.html` y `arp-poc.js`, y los fixtures en `tests/arp-github.test.js`. No se añadió a la navegación principal ni al Service Worker. Las primeras ejecuciones detectaron dos fixtures incoherentes (campo `blobSha` ausente); ambos se corrigieron. GitHub Actions #459 pasó **101/101 pruebas**, incluida la comprobación de sintaxis de la página y siete pruebas ARP. Las pruebas automatizadas usan respuestas simuladas. Posteriormente, la prueba física en Firefox Android confirmó inventario completo de 15 entradas y lectura/verificación/análisis de tres archivos. El prototipo permanece experimental y no debe considerarse una función integrada en RE.

## 9. Fuera de alcance

No construir todavía:
- repositorios privados, OAuth ni gestor de credenciales;
- HTTP Range, reanudación o lector ZIP remoto;
- instantáneas parciales en VCS/CAS;
- monitor de cambios, SSE o WebSocket;
- ejecución o compilación remota;
- escritura remota, PRs o despliegue;
- un motor ARP genérico o módulos separados para cada responsabilidad.

## 10. Referencias técnicas oficiales

- GitHub REST — Get a tree: https://docs.github.com/en/rest/git/trees
- GitHub REST — Rate limits: https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
- GitHub REST — Get a blob: https://docs.github.com/en/rest/git/blobs

La documentación de GitHub indica que un árbol recursivo puede devolver `truncated: true`; para el endpoint recursivo se documenta un límite de 100.000 entradas o 7 MB. Los repositorios públicos pueden consultarse sin autenticación, pero las peticiones no autenticadas tienen un límite primario general de 60 solicitudes por hora por IP. Estos límites deben tratarse como condiciones del proveedor, no como garantías de disponibilidad.


## 11. Resultado físico posterior — 8 de diciembre de 2026

La prueba se ejecutó desde Firefox Android contra el repositorio público y el commit fijo de la sección 2.

- Commit: `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.
- Árbol: `4069212be6ce9ee421ad169083ced3643b18eb96`.
- 15 entradas devueltas; árbol no truncado; inventario completo; 15 archivos aptos para la prueba.
- Metadatos decodificados: 107,4 KB.
- Se seleccionaron `app.js`, `vcs.js` y `zip.js`: 3 leídos, 3 verificados por Git blob SHA, 3 analizados, 0 omitidos y 0 inaccesibles.
- Cuerpos de blobs decodificados: 36,1 KB.
- Se generaron dos notas heurísticas de tipo pendiente, que no prueban errores.
- HEAD del ZIP terminó con `cors-or-network`; el cuerpo no se descargó y el ahorro no se midió.

### Corrección adicional de la medición de metadatos

La auditoría del código detectó que el manifiesto no conservaba los Content-Length de commit y árbol. Se corrigió para sumar esos encabezados solo cuando ambos están disponibles y se añadió una prueba automatizada con valores simulados conocidos.

- Código: `e12dc5064ed20aa1a3dd452966c242d81206b110`.
- Prueba: `fcba3275dc86ba7ea90af0ce9684d8baa0ca93b4`.
- La CI de esta corrección debe verificarse antes de declararla validada.

La prueba física demuestra el flujo básico de inventario y lectura selectiva en ese entorno. No demuestra ahorro, rendimiento general, lectura por rangos, reanudación ni análisis completo.
