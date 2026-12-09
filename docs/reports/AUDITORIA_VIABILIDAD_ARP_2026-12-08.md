# Auditoría de viabilidad — Análisis Remoto de Proyectos (ARP)

**Fecha:** 8 de diciembre de 2026  
**Rama:** `work/evolution-profile-methodology`  
**Referencia de código para reproducir la base inspeccionada:** `ff3bf85dae040013d5ab7ee683c61fa650cad468`.  
**Estado:** inspección estática completada; cierre integral de ARP-0 pendiente porque no existía una fixture fijada, comparación ZIP cuantificada ni medición de red/memoria en Android.

## 1. Dictamen

**VIABLE POR ETAPAS, CON LÍMITES IMPORTANTES.**

RE puede evolucionar para inventariar y analizar proyectos remotos sin descargar automáticamente todos sus contenidos. El núcleo actual no ofrece esa capacidad: sus flujos principales parten de archivos locales o de una instantánea completa en IndexedDB. La ampliación debe introducir una vía remota de lectura selectiva y reutilizar el analizador y la protección de versiones donde sus contratos lo permitan.

La primera versión no debe prometer que cualquier enlace web puede leerse por partes ni que cualquier ZIP puede analizarse sin descarga completa. El servidor, el formato, CORS, la autenticación y los permisos determinan lo posible.

## 2. Evidencia inspeccionada

### 2.1 Entrada local en la interfaz — `app.js`

El flujo de importación de archivos:
- obtiene los archivos seleccionados por el usuario;
- lee cada archivo completo mediante `await f.arrayBuffer()`;
- convierte el resultado en `Uint8Array`;
- mantiene los contenidos en la colección `inc` antes de combinarlos con la versión base;
- lee la versión anterior completa mediante `V.read()` antes de crear la siguiente instantánea.

El flujo de importación ZIP también lee el archivo completo con `arrayBuffer()` antes de llamar a `V.importZip()`.

**Conclusión:** la interfaz actual no implementa lectura remota ni transferencia parcial. La carga local ya puede generar varias representaciones del contenido en memoria.

### 2.2 VCS — `vcs.js`

- `read(sid)` consulta todos los blobs de una instantánea y construye un objeto con todos los archivos, verificando SHA-256.
- `commit()` recibe el conjunto completo de archivos como `Uint8Array`, calcula hashes y guarda los blobs.
- El límite declarado es 2.000 archivos, 50 MB por archivo y 100 MB por proyecto.
- CAS protege la cabeza de versión y las escrituras concurrentes; no es un cliente remoto ni un mecanismo de transferencia.

**Conclusión:** VCS es reutilizable para conservar una copia local selectiva o una instantánea de trabajo, pero no debe usarse como intermediario obligatorio si eso fuerza a materializar todo el proyecto.

### 2.3 ZIP — `zip.js`

- Límites declarados: 2.000 archivos, 100 MB de contenido total, 50 MB por archivo y 2 MB para el manifiesto.
- `unzip(u8)` recibe el paquete completo en memoria.
- La implementación crea copias de los contenidos mediante `slice()`.
- Solo admite el método ZIP sin compresión; rechaza ZIP64 y cifrado.
- Valida CRC, rutas, colisiones y límites.

**Conclusión:** la implementación actual es una vía de importación/exportación controlada, no un lector ZIP remoto por rangos. No se debe ampliar el tamaño permitido sin medir memoria ni modificar las protecciones.

### 2.4 Analizador — `analyzer.js`

- `analyzeSnapshot(snapshot, files)` recibe un objeto que ya contiene los archivos.
- Procesa como texto los archivos no binarios de hasta 1 MiB.
- Los binarios se clasifican; los archivos de texto mayores de 1 MiB se omiten del análisis de texto.
- No ejecuta código ni analiza directamente una URL.

**Conclusión:** el analizador podría reutilizarse si una capa de lectura selectiva le entrega contenidos acotados o lotes controlados. Hace falta diseñar cómo combinar resultados parciales sin crear un segundo analizador ni afirmar que se revisó lo que no se leyó.

### 2.5 Service Worker — `sw.js`

El Service Worker administra la caché de recursos propios de la PWA y realiza fallback offline para la aplicación. No implementa un proxy genérico de sitios externos ni una capa de lectura de repositorios.

**Conclusión:** no conviene convertir el Service Worker en el motor de ARP. La lectura remota debe ser una capacidad de aplicación/adaptador, respetando políticas del navegador.

## 3. Alternativas de origen

| Alternativa | Ventaja | Límite principal | Uso recomendado |
|---|---|---|---|
| API estructurada de repositorio (por ejemplo, GitHub) | Árbol/metadatos y lectura selectiva de archivos con referencia de commit | API, permisos, límites de uso y autenticación | Primer adaptador de prueba para repositorios |
| HTTP(S) con HEAD/Range/validadores | Puede inspeccionar y solicitar rangos de un archivo grande sin descargarlo entero | El servidor debe admitir Range y exponer encabezados; CORS puede bloquear el acceso desde la PWA | Adaptador para enlaces directos a paquetes |
| Servicio remoto aislado | Puede procesar proyectos/compilar y devolver resultados | Infraestructura, coste, seguridad, privacidad y mantenimiento | Etapa futura; no necesaria para ARP-1 |

No existe un método universal para listar una carpeta web: muchos servidores no exponen un índice. En esos casos se necesita un manifiesto, una API o un archivo de índice conocido.

## 4. Arquitectura recomendada

Mantener una sola lógica de proyecto y añadir una frontera de origen:

1. **Adaptador remoto:** operaciones de solo lectura específicas del origen.
2. **Inventario remoto:** lista de rutas, tamaños, tipos y referencias estables; metadatos no equivalen a contenido analizado.
3. **Gestor de transferencia:** límites de bytes/memoria, streaming o rangos, reintentos y reanudación con validadores.
4. **Puente de análisis:** entrega los archivos obtenidos al analizador existente y agrega resultados parciales con cobertura explícita.
5. **Registro de evidencia:** origen, commit/ETag/Last-Modified, archivos y bytes leídos, fecha, errores, caché y limitaciones.

Esta es una separación lógica. No ordena crear cinco módulos; antes se debe estudiar si puede implementarse como adaptador pequeño sobre contratos actuales.

## 5. Propuesta de primera prueba

Una prueba de concepto segura debe separar dos escenarios:

**Escenario A — repositorio remoto (fixture fijada después de la auditoría)**
- Repositorio público: `acaballerorodriguez50-ui/oc-developer-assistant`.
- Commit fijo: `714d7e86cd3649cd16c2cab37e5fe1254dfa934f` (referencia estable de `main`).
- Obtener el inventario sin descargar el ZIP.
- Leer solo `app.js`, `analyzer.js` e `index.html`, si aparecen como blobs válidos en el árbol.
- Verificar el hash Git de cada blob antes de analizarlo.
- Registrar rutas, bytes de respuesta, commit, truncamiento y cobertura.

**Escenario B — archivo grande por HTTP**
- Usar un archivo de prueba no confidencial en un servidor que permita solicitudes Range.
- Consultar metadatos y soporte de rangos.
- Solicitar un rango pequeño, interrumpir la transferencia y probar reanudación condicionada a un validador estable.
- Repetir con un servidor sin soporte de rangos para verificar que RE lo detecta y no simula una lectura parcial.

No utilizar archivos de clientes, credenciales ni paquetes no confiables en esta prueba inicial.

## 6. Criterios de aceptación propuestos

- Comparar los bytes de los cuerpos HTTP de resolución + árbol + tres blobs con los bytes del ZIP del mismo commit. Objetivo experimental inicial: al menos 80 % menos bytes en la ruta selectiva; no es un resultado ya medido.
- El 100 % de los archivos leídos debe coincidir con su Git blob SHA.
- La referencia se resuelve una vez a un commit inmutable; la lectura posterior no vuelve a consultar una rama móvil.
- El informe registra truncamiento del árbol y motivos específicos de omisión/inaccesibilidad.

- El inventario remoto no descarga automáticamente todos los contenidos.
- Cada archivo aparece como inventariado, leído, omitido o inaccesible; los estados no se confunden.
- El informe identifica commit/ETag/Last-Modified u otra referencia del origen cuando existe.
- El registro de bytes transferidos coincide con las respuestas observadas.
- La transferencia interrumpida puede reanudarse solo si el origen y el validador permiten asegurar que se continúa con el mismo contenido.
- Si el origen no soporta lectura parcial, la limitación se informa y no se declara ahorro de descarga.
- Los límites de tamaño, tiempo y memoria se respetan.
- No se escriben archivos en el origen remoto ni se ejecuta contenido.
- Las pruebas automatizadas se complementan con prueba física en Android antes de afirmar rendimiento adecuado en el teléfono.

## 7. Riesgos que requieren diseño

- CORS, redirecciones, TLS, encabezados no expuestos y autenticación.
- Respuestas que cambian entre rangos o durante una transferencia.
- Archivos comprimidos, ZIP64, cifrado, directorios dañados y bombas de descompresión.
- Contenido remoto malicioso y nombres/rutas no confiables.
- Secretos en repositorios, URLs o encabezados; no deben quedar en logs, IndexedDB o Learning Engine.
- Consumo de memoria por buffers, decodificación, hashes y copias.
- Cambios de permisos o escritura accidental en el origen.
- Costes y límites de APIs o servicios externos.

## 8. Decisión de dirección

1. Mantener ARP como capacidad de núcleo con adaptadores.
2. Empezar por lectura remota de solo lectura, no por ejecución remota.
3. Probar API de repositorio y HTTP Range como casos separados.
4. Reutilizar analizador, VCS/CAS y registro de evidencia sin forzar carga completa.
5. Posponer ejecución/compilación remota hasta diseñar aislamiento y presupuesto de operación.
6. No declarar ARP implementado: esta auditoría solo demuestra que la arquitectura actual necesita una nueva vía de lectura selectiva.

## 9. Próximo paso

La siguiente misión técnica, si se mantiene la prioridad, será **ARP-1: prototipo de inventario remoto de solo lectura para un origen de prueba**, comenzando por repositorio con commit fijo. En paralelo, se definirá una prueba HTTP Range independiente para validar el caso de paquete grande. La implementación debe quedar en rama aislada, sin tocar `main`, sin despliegue y sin permisos de escritura remota.


## 10. Reconciliación de ARP-0 y ARP-1

La revisión independiente señaló correctamente que la auditoría inicial no cumplía por completo su propio criterio de cierre: los límites de VCS/ZIP eran los límites declarados en el código, no mediciones de rendimiento; no había fixture con commit fijado ni una línea base ZIP cuantificada. Por ello, el estado se precisa como **inspección estática completada; cierre integral pendiente**.

Se creó `docs/ARP1_CONTRATO_Y_PLAN_DE_PRUEBA.md` con fixture pública, commit fijo, tres archivos candidatos, verificación de Git blob SHA, contrato de cobertura, límites de solo lectura y comparación de cuerpos HTTP. El objetivo del 80 % es una hipótesis de aceptación que deberá medirse; no se presenta como ahorro logrado.

La primera prueba no utilizará VCS/CAS, ZIP como intermediario, tokens, repositorios privados, HTTP Range, monitor de cambios ni ejecución remota. Si CORS impide medir o leer desde el navegador, el resultado se declarará no demostrado; no se hará fallback silencioso a descarga completa.


## 11. Estado posterior — prototipo ARP-1

Después de la auditoría se creó un prototipo aislado de lectura pública GitHub:
- `arp-github.js`: resolución de commit, árbol, blobs, verificación Git blob SHA, límites y cobertura.
- `arp-poc.html` y `arp-poc.js`: interfaz de prueba separada de la aplicación principal.
- `tests/arp-github.test.js`: pruebas con fetch simulado.

Las primeras CI que incluyeron el prototipo detectaron dos fixtures incompletos (`sha` en lugar de `blobSha`); se corrigieron. GitHub Actions #459, run `48134784459`, commit `6d7e0c4bc7f25069a3659139bfd4120d92b8fd40`, completó comprobación de sintaxis y **101/101 pruebas, 0 fallidas, 0 omitidas**. Las pruebas ARP usan respuestas simuladas. No se ha ejecutado la página desde el navegador Android. Por tanto, no se puede afirmar que CORS, medición ZIP real, ahorro, memoria o rendimiento funcionen en el dispositivo objetivo.

El prototipo no usa VCS/CAS, no descarga ZIP, no guarda contenido, no usa tokens, no escribe ni ejecuta código remoto. Se mantiene experimental y fuera de la navegación principal.
