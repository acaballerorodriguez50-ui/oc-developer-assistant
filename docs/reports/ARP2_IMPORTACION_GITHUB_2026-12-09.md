# ARP-2 — Apertura inicial de proyectos desde GitHub

Fecha: 2026-12-09  
Rama: \`work/arp-2-project-opening\`  
PR: [#6](https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/pull/6)  
Commit de implementación validado por CI: \`8067bb4047fb836320247bb1db74d6eaf619be8b\`

## Objetivo

Pasar de leer archivos elegidos individualmente (ARP-1) a incorporar un repositorio público compatible como un proyecto independiente dentro de Raptor Engine.

## Flujo

1. El usuario introduce propietario, repositorio y rama, etiqueta o SHA.
2. GitHub resuelve la referencia a un commit y un árbol concretos.
3. RE obtiene el inventario recursivo completo; si GitHub informa truncamiento, aborta.
4. Valida rutas, colisiones, tipos de entrada y límites antes de descargar contenido.
5. Descarga todos los archivos regulares desde \`raw.githubusercontent.com\`, con concurrencia limitada.
6. Comprueba tamaño y Git blob SHA-1 de cada archivo.
7. Solo después de verificar todo, calcula las huellas internas SHA-256 y crea el proyecto, sus blobs y la versión #1 en una única transacción IndexedDB.
8. Conserva como procedencia el repositorio, referencia solicitada, commit y árbol originales.

## Límites iniciales deliberados

- Solo repositorios públicos de GitHub; no usa tokens ni credenciales.
- Máximo 200 archivos, 25 MiB totales y 10 MiB por archivo.
- Concurrencia máxima de tres descargas.
- Rechaza árboles truncados, rutas inseguras/no portables, colisiones de nombres, enlaces simbólicos, submódulos y objetos Git LFS.
- No modifica el repositorio remoto.
- No ejecuta, compila ni instala el proyecto.
- No importa ZIP genéricos ni repositorios privados.
- No conserva permisos ejecutables POSIX; el almacenamiento actual conserva rutas y bytes, no metadatos de modo Git.
- La descarga requiere conexión y CORS funcional en el navegador.

Estos límites son una primera frontera de seguridad y rendimiento para el dispositivo móvil; no representan soporte universal de repositorios.

## Protección de datos

La importación no crea el proyecto hasta que todos los archivos han sido descargados y verificados. La creación del registro de proyecto, la versión inicial y los blobs se confirma en una transacción IndexedDB única. Si una escritura falla, la transacción debe revertirse completa.

El contenido remoto se trata como datos no confiables. La procedencia se conserva para distinguir una copia importada del origen remoto. La versión importada no se marca como estable ni como copia de seguridad externa comprobada.

## Endurecimiento posterior de descarga (9 de diciembre de 2026)

La revisión detectó que el primer diseño comprobaba el tamaño después de materializar cada respuesta completa en memoria. Se cambió la descarga de archivos para leer el cuerpo por bloques, detenerla si supera el tamaño anunciado por el inventario Git y cancelar la lectura. Si el navegador no ofrece lectura por bloques, la importación falla de forma cerrada. También se añadió una prueba que simula una respuesta mayor que el tamaño anunciado.

CI posterior sobre el HEAD actualizado:
- Ejecución #596: sintaxis JavaScript superada.
- Pruebas automatizadas: 132 superadas, 0 fallidas, 0 omitidas.
- La prueba física Android continúa pendiente.

## Pruebas automatizadas

En CI sobre el commit indicado:
- Comprobación de sintaxis: superada.
- Pruebas automatizadas: 131 superadas, 0 fallidas, 0 omitidas en la ejecución inicial #592.

Las pruebas cubren descarga simulada, fijación de commit, rutas y colisiones, tamaños, truncamiento, submódulos, enlaces simbólicos, Git LFS, verificación de huellas y reversión atómica ante fallo de almacenamiento.

## Pendiente de evidencia

- Prueba física de la interfaz y de la descarga CORS en Chrome Android.
- Importación real del repositorio de muestra y comprobación en «Mis proyectos».
- Verificar persistencia tras cerrar/reabrir Chrome y funcionamiento offline después de la importación.
- Evaluar el rendimiento con un proyecto real de tamaño moderado.

La lectura remota anterior de 16/16 archivos en \`githubtraining/hellogitworld\` fue una prueba manual de ARP-1; no se debe confundir con la ejecución física del nuevo importador ARP-2.

## Estado y gobernanza

Implementación en rama aislada y PR abierto en borrador. No está integrada en \`main\`, no se ha desplegado ni publicado, y no se declara versión estable.
