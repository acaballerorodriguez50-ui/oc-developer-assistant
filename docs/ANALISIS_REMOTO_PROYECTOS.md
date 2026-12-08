# Análisis Remoto de Proyectos (ARP)

**Estado:** ARP-1 superó inventario y lectura selectiva en prueba física Android; ahorro frente a ZIP no demostrado por CORS. La auditoría posterior detectó y corrigió un defecto de conservación de Content-Length de metadatos; CI de esa corrección pendiente.  
**Proyecto:** Raptor Engine (RE).  
**Rama de trabajo:** `work/evolution-profile-methodology`.  
**Objetivo:** inspeccionar y analizar proyectos o paquetes desde un origen remoto sin exigir descargar el conjunto completo al dispositivo.

## 1. Necesidad real

Un encargo puede llegar como un repositorio remoto, una carpeta web, un archivo grande o un paquete comprimido. Descargarlo todo antes de saber qué contiene puede fallar por conexión inestable, almacenamiento limitado, memoria disponible o coste de datos.

ARP debe permitir que RE averigüe primero qué hay en el origen, obtenga solo lo necesario y conserve el progreso. La descarga completa seguirá disponible cuando sea necesaria o cuando el origen no permita operaciones parciales.

## 2. Principio de diseño

**Inspeccionar primero; transferir solo lo necesario; ejecutar únicamente en un entorno autorizado y aislado.**

ARP será una capacidad del núcleo de RE con adaptadores de origen. No será un segundo analizador, un segundo VCS ni un motor paralelo de proyectos.

## 3. Capacidades previstas

### ARP-1 — Descubrimiento e inventario remoto

- Aceptar un origen explícito y autorizado.
- Identificar el tipo de origen y el método de acceso disponible.
- Consultar metadatos cuando el servidor lo permita: nombre, tamaño, tipo, fecha, ETag/Last-Modified, estructura o listado de archivos.
- Construir un inventario remoto sin descargar automáticamente todos los contenidos.
- Indicar qué información se obtuvo, qué no se pudo consultar y por qué.

### ARP-2 — Lectura selectiva y transferencia por partes

- Leer archivos concretos o rangos de bytes cuando el origen soporte solicitudes parciales.
- Preferir streaming o bloques acotados a cargar archivos completos en memoria.
- Reanudar transferencias usando validadores como ETag o Last-Modified cuando el servidor los proporcione.
- Detectar cambios del origen antes de continuar una operación basada en metadatos antiguos.
- Aplicar límites configurables de tamaño por archivo, total, tiempo y memoria.
- Si el servidor no soporta rangos/streaming o el navegador bloquea el acceso por CORS, informar la limitación y ofrecer una alternativa explícita; nunca fingir que se hizo análisis remoto.

### ARP-3 — Seguimiento de cambios

- Consultar cambios mediante ETag, Last-Modified, identificadores de commit o APIs del proveedor.
- Actualizar solo el inventario o los archivos que hayan cambiado cuando el origen lo permita.
- Usar polling moderado como opción general; SSE/WebSocket solo cuando el servicio lo soporte y el usuario lo autorice.
- Mostrar la hora de la última comprobación y distinguir datos actuales, almacenados en caché y desactualizados.

«Tiempo real» no significa que cualquier web permita observar cambios instantáneamente. La frecuencia y precisión dependen del protocolo, proveedor, permisos y conectividad.

### ARP-4 — Paquetes y archivos comprimidos grandes

- Investigar lectura selectiva de ZIP mediante directorio central y solicitudes de rango HTTP.
- No asumir compatibilidad con ZIP comprimidos, ZIP64, cifrados u otros formatos solo porque el ZIP actual admita determinados paquetes.
- Mantener protección contra rutas peligrosas, colisiones, tamaños desproporcionados, entradas superpuestas y archivos malformados.
- Si el formato no permite lectura selectiva segura, indicar que se necesita descarga completa o un servicio de procesamiento remoto.

### ARP-5 — Ejecución y operaciones remotas

- La inspección remota será de solo lectura por defecto.
- Modificar archivos en el origen, abrir pull requests, subir resultados o ejecutar código requerirá permisos explícitos y acciones diferenciadas.
- Ejecutar/compilar proyectos no se considerará una función del navegador: necesitará un entorno aislado, limitado y auditable.
- El proyecto original permanecerá intacto; los cambios se prepararán en una copia o rama de trabajo recuperable.

## 4. Reutilización de componentes actuales

| Componente existente | Reutilización prevista | Límite actual |
|---|---|---|
| Inventario/explorador | Presentar árbol y metadatos recibidos del origen | Su flujo actual trabaja con archivos importados/locales; confirmar contratos antes de ampliar |
| Analizador | Analizar los archivos que ARP haya leído y entregado por bloques o como contenido admitido | No analiza directamente una URL ni ejecuta código |
| VCS/CAS | Guardar resultados o copias de trabajo y proteger escrituras | No es un cliente de repositorios remotos |
| Checkpoints/restauración | Recuperar cambios locales preparados | No recupera por sí solo cambios escritos en un servidor externo |
| ZIP | Validar/importar/exportar paquetes compatibles | `unzip()` recibe el paquete completo como `Uint8Array`; no es lectura remota por rangos |
| Learning Engine | Registrar límites, fallos y lecciones verificadas de conectores | No debe almacenar credenciales ni asumir aplicabilidad automática |

La primera misión debe confirmar estos límites contra el código actual y evitar duplicar funciones.

## 5. Arquitectura conceptual

1. **Remote Source Adapter:** identifica el protocolo/proveedor y expone operaciones permitidas.
2. **Remote Manifest:** inventario de metadatos y referencias estables del origen; no necesita copiar contenidos completos.
3. **Transfer Manager:** solicita archivos/rangos, limita memoria, reintenta y reanuda cuando es seguro.
4. **Analysis Bridge:** entrega contenido obtenido al analizador y a los componentes existentes.
5. **Change Monitor:** detecta modificaciones con validadores del servidor o APIs del proveedor.
6. **Evidence Record:** registra origen, referencia/commit, validadores, fecha, archivos leídos, bytes transferidos, operaciones, errores y limitaciones.

Esta es una separación lógica, no una orden de crear seis módulos. Durante la auditoría se determinará qué responsabilidades pueden resolverse ampliando componentes existentes y cuáles justifican un adaptador pequeño.

## 6. Seguridad, privacidad y fiabilidad

- No enviar credenciales, tokens ni archivos a servicios de terceros sin consentimiento informado.
- No guardar tokens en texto plano dentro de IndexedDB, ZIP, logs, informes o Learning Engine.
- Validar HTTPS, redirecciones, origen final y tipos de contenido; rechazar respuestas inesperadas.
- Tratar nombres, metadatos y contenido remoto como datos no confiables.
- Limitar tamaño, número de archivos, profundidad, tiempo, reintentos y bytes transferidos.
- No ejecutar scripts ni binarios durante la inspección.
- Registrar huellas y referencia exacta del origen para detectar que el contenido cambió.
- No escribir en el origen remoto por defecto.
- Respetar licencias, permisos, términos del proveedor y confidencialidad contractual.

## 7. Restricciones del navegador y del dispositivo

- El acceso HTTP desde una PWA está condicionado por CORS, autenticación, TLS y políticas del servidor.
- Las solicitudes Range solo sirven si el servidor las soporta y expone los encabezados necesarios.
- Una conexión inestable puede interrumpir incluso una lectura por partes; el progreso debe ser recuperable.
- La PWA no puede ejecutar de forma general compiladores o proyectos de cualquier lenguaje.
- El Galaxy A05 obliga a evitar buffers gigantes, copias múltiples y análisis simultáneo sin límites.
- El funcionamiento offline puede conservar inventarios y progreso previamente guardados, pero no permite consultar un origen remoto sin conexión.

## 8. Primera misión propuesta — ARP-0: auditoría de viabilidad

**Objetivo:** determinar qué se puede construir reutilizando el núcleo actual y definir una prueba pequeña, segura y medible.

Tareas:
1. Auditar inventario, importación, ZIP, lectura de blobs, analizador, VCS/CAS y service worker.
2. Identificar qué operaciones dependen de archivos completos en memoria.
3. Confirmar límites actuales de ZIP y archivos grandes; no extrapolar límites teóricos a rendimiento real del móvil.
4. Comparar tres rutas: API estructurada de repositorio, HTTP con metadatos/Range y servicio remoto aislado.
5. Diseñar una prueba con un conjunto grande de archivos y conexión interrumpida; comenzar en un origen de prueba sin secretos ni datos de clientes.
6. Definir criterios de aceptación: bytes transferidos, memoria máxima observable, archivos inspeccionados, capacidad de reanudación, detección de cambios, integridad y resultado bajo interrupción.
7. Recomendar el primer adaptador y justificar por qué.

**No incluye:** implementar todavía un sistema completo de descarga remota, crear un servicio de ejecución, modificar proyectos reales de clientes, escribir en repositorios remotos, publicar, desplegar ni cambiar `main`.

## 9. Criterios para avanzar

ARP-0 solo se considera completada cuando existe inventario de componentes con referencias al código, límites demostrados, comparación de alternativas y un plan de prueba reproducible. ARP-1 se implementará después de revisar ese resultado y delimitar el adaptador inicial.

Una prueba superada en GitHub Actions no demostrará automáticamente que funciona bien en Android. Las pruebas de rendimiento y reanudación deberán realizarse en el entorno objetivo cuando sea posible.

## 10. Estado y decisiones

- La idea de ARP queda aceptada como dirección de evolución de RE.
- La auditoría ARP-0 queda autorizada en la rama experimental indicada.
- No hay implementación de ARP todavía.
- No se modifica `main`, no se fusiona ni se despliega.
- La capacidad de operaciones remotas en tiempo real queda condicionada a lo que soporte cada origen y a los permisos concedidos.

## 11. Resultado de ARP-0 — auditoría estática

La auditoría inicial está documentada en [AUDITORIA_VIABILIDAD_ARP_2026-12-08.md](reports/AUDITORIA_VIABILIDAD_ARP_2026-12-08.md).

**Hallazgos principales:**
- La interfaz actual carga archivos locales completos mediante ArrayBuffer; la importación ZIP también lee el paquete completo.
- VCS lee y materializa todos los blobs de una instantánea; commit recibe el conjunto completo de archivos.
- ZIP actual exige el paquete completo en memoria, crea copias de cada contenido y solo admite un subconjunto de ZIP (sin compresión, ZIP64 ni cifrado).
- El analizador recibe un objeto de archivos ya cargado y omite el análisis textual de archivos mayores de 1 MiB.
- El Service Worker solo administra recursos de la PWA; no es un proxy remoto genérico.

**Dictamen:** ARP es viable por etapas, pero todavía no está implementado. Se recomienda separar la prueba de repositorio con API estructurada de la prueba de paquete HTTP Range. El primer prototipo será de solo lectura, con commit fijo y archivos selectivos; la prueba HTTP medirá si el origen permite rangos y reanudación.

**Estado revisado:** la inspección estática de ARP-0 está completada, pero ARP-0 no debe declararse cerrada en sentido integral: no se fijó originalmente una referencia de código reproducible, no se midió una línea base ZIP frente a lectura selectiva y no se ejecutaron pruebas de red/memoria en Android. Esos vacíos quedan registrados como tareas previas a aceptar ARP-1.


## 12. ARP-1 — contrato de prueba acotada

La revisión independiente detectó que la auditoría inicial no fijaba una referencia reproducible ni una comparación cuantitativa con el ZIP completo. Se corrige esta carencia antes de implementar el adaptador.

- Contrato y plan: [ARP1_CONTRATO_Y_PLAN_DE_PRUEBA.md](ARP1_CONTRATO_Y_PLAN_DE_PRUEBA.md).
- Fixture público: este repositorio en el commit estable de referencia `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.
- Alcance: resolver commit una vez, obtener árbol, leer tres archivos elegidos por blob SHA, verificar cada Git blob hash y pasar solo contenido verificado al analizador.
- Cobertura: inventariado, leído, analizado, omitido con motivo e inaccesible con motivo; registrar truncamiento del árbol.
- Comparación: medir cuerpos HTTP de la ruta selectiva frente al ZIP del mismo commit. El objetivo de ahorro del 80 % es experimental, no un resultado.
- No usar VCS ni ZIP como intermediarios en ARP-1. No añadir tokens, repositorios privados, Range, ejecución ni escritura remota.

**Estado:** contrato ARP-1 documentado y prototipo experimental creado en `arp-github.js`, `arp-poc.html` y `arp-poc.js`, con pruebas en `tests/arp-github.test.js`. La suite integral superó 101/101 pruebas en GitHub Actions #459 (commit 6d7e0c4); las pruebas ARP usan respuestas simuladas. CORS, API real, encabezados Content-Length, ahorro, memoria y compatibilidad Android no están demostrados. No integrar en la navegación principal ni declarar listo.


### Resultado de la primera implementación experimental

El prototipo queda aislado en una página independiente `arp-poc.html`; no modifica `index.html`, `app.js`, el Service Worker ni la navegación de la aplicación. La API resuelve un commit, obtiene su árbol, lee hasta tres blobs de máximo 1 MiB, verifica el Git blob SHA y devuelve cobertura parcial. La medición del ZIP utiliza HEAD y no descarga el cuerpo.

Esta implementación todavía no está aceptada: la primera ejecución CI encontró una incoherencia en un fixture de prueba, ya corregida. No se dispone de ejecución integral verde posterior ni de prueba desde el Galaxy A05. La página experimental no debe usarse para repositorios privados ni datos sensibles.


## 13. Resultado de la prueba física ARP-1 — 8 de diciembre de 2026

La prueba desde Firefox Android se documenta en [ARP1_PRUEBA_FISICA_Y_AUDITORIA_2026-12-08.md](reports/ARP1_PRUEBA_FISICA_Y_AUDITORIA_2026-12-08.md).

- Commit fijo: `714d7e86cd3649cd16c2cab37e5fe1254dfa934f`.
- Inventario: 15 entradas, árbol no truncado, sin límite local; inventario completo según la respuesta.
- Metadatos: 107,4 KB de cuerpo decodificado.
- Lectura selectiva: `app.js`, `vcs.js`, `zip.js`; 3/3 leídos y verificados, 3/3 analizados, 0 omitidos, 0 inaccesibles.
- Blobs: 36,1 KB de cuerpo decodificado.
- El analizador produjo dos notas heurísticas; no se consideran defectos confirmados.
- HEAD del ZIP falló con `cors-or-network`; no se descargó el ZIP y no se calculó ahorro.

**Dictamen:** capacidad de inventario y lectura selectiva demostrada en el entorno probado. Eficiencia de transferencia no demostrada. No equivale a análisis completo ni a integración de producción.

### Corrección de medición detectada en auditoría

`inventoryGitHubRepository()` no conservaba los Content-Length de las respuestas de commit y árbol, aunque `jsonRequest()` sí los leía. Se corrigió el manifiesto para conservar la suma solo cuando ambos valores están disponibles y se añadió una prueba sintética específica.

- Código: `e12dc5064ed20aa1a3dd452966c242d81206b110`.
- Prueba: `fcba3275dc86ba7ea90af0ce9684d8baa0ca93b4`.
- CI #469, run `48139138715`: completada con éxito; comprobación de sintaxis y 101/101 pruebas, 0 fallidas y 0 omitidas.

No ampliar ARP a repositorios privados, Range, reanudación, escritura o ejecución antes de verificar esta corrección y revisar el siguiente alcance. `main` y la PWA instalada permanecen intactas.
