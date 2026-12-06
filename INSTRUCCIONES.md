# Instrucciones · O&C Developer Assistant v0.2.1 (Android)

Todo está pensado para hacerse desde el Samsung Galaxy A05 con Chrome, GitHub y la app "Mis archivos".

**Estado de estas instrucciones.** Describen la **v0.2.1** (la versión estable de `main`). La persona responsable de proyecto probó v0.2.1 en su Samsung Galaxy A05 y confirmó: autodiagnóstico 69/69, persistencia, almacenamiento persistente concedido, ZIP descargado y verificado, y funcionamiento sin conexión. Claude no ha podido verificar esas pruebas por su cuenta. Si algo de lo que sigue no coincide con lo que ves, anótalo y cuéntamelo.

**v0.3.0** está en la rama candidata `candidate/v0.3.0-clean`, todavía sin publicar. La versión estable de GitHub Pages continúa siendo v0.2.1. La candidata ya pasó las pruebas en Chrome Android y las pruebas aisladas que se detallan en `PRUEBAS.md`, pero sigue pendiente la decisión de publicación. Su pantalla inicial es «Mis proyectos» y sus botones cambian; estas instrucciones paso a paso describen v0.2.1. Para v0.3.0 consulta `LEEME.md`, `PRUEBAS.md` e `INFORME_V0.3.0.md`. No reemplaces `main` ni GitHub Pages con la candidata sin aprobación explícita.

## 0. Antes de nada: protege tus datos
Todo lo que guarda la app vive **dentro de Chrome en tu teléfono** (IndexedDB). Si borras los datos del sitio o desinstalas la app, **se pierden las versiones**. Antes de actualizar:
1. Abre la app → en cada proyecto pulsa **Copia ZIP** de la versión más reciente.
2. Busca el archivo en Descargas y usa **Verificar copia guardada**. Hasta que no veas "✔ Copia verificada" no cuenta como copia hecha.
3. Mueve ese ZIP a un sitio fuera de Chrome (por ejemplo, la memoria interna en otra carpeta).

## 1. Instalación desde cero (repositorio vacío)
1. Descomprime `oc-assistant_v0.2.1_plano.zip` con "Mis archivos" (mantén pulsado el ZIP → Descomprimir). Quedan 15 archivos en una carpeta: 10 de la aplicación y 5 `.md` de documentación.
2. En Chrome abre `https://github.com/acaballerorodriguez50-ui/oc-developer-assistant` e inicia sesión.
3. **Add file → Upload files** y selecciona **todos** los archivos de la carpeta (no la carpeta). Es importante que estén `sw.js`, `manifest.json` y los dos iconos.
4. En "Commit changes" deja la rama principal (`main`) y pulsa **Commit changes**.
5. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, carpeta `/ (root)` → **Save**.
6. Espera 1–3 minutos. Pages mostrará la dirección de publicación (se espera algo como `https://acaballerorodriguez50-ui.github.io/oc-developer-assistant/`; **confírmala en esa pantalla**, no la doy por buena).
7. Abre esa dirección en Chrome. Debe verse "O&C Developer Assistant v0.2.1". Si la dirección no abre, espera unos minutos y recarga; si sigue sin abrir, revisa en **Actions** que el despliegue terminó.
8. Instalar: menú ⋮ de Chrome → **Añadir a pantalla de inicio / Instalar aplicación**.
9. Abre la app instalada → **Nuevo proyecto** → **Proteger almacenamiento** → **Autodiagnóstico** → **Copiar resultado** y pégalo en el chat.

## 2. Actualización desde v0.2.0
1. Haz primero el paso 0 (copia ZIP verificada).
2. En el repositorio de GitHub: **Add file → Upload files** con los archivos de la v0.2.1. GitHub reemplaza los que tienen el mismo nombre. Confirma con **Commit changes**. (Los `.md` nuevos se añaden; el resto se reemplaza.)
3. Espera a que Pages termine de desplegar (1–3 minutos).
4. Abre la app. Verás **"Hay una actualización lista. [Actualizar ahora]"**. Púlsalo: la app se recarga una vez y muestra v0.2.1. Si no aparece, cierra la app del todo (quítala de recientes), espera un minuto y ábrela otra vez.
5. Tus proyectos y versiones siguen ahí (Claude lo comprobó con datos reales de v0.2.0 en un navegador de escritorio; en el teléfono no consta una prueba de esta actualización concreta).
6. Ejecuta el **Autodiagnóstico** y envíame el resultado.

Si el aviso de actualización dice que falló al instalarse, la versión anterior sigue funcionando; normalmente es que falta algún archivo en GitHub: comprueba que subiste los 10 archivos de la app.

## 3. Prueba física en el teléfono
Para **v0.2.1** la persona responsable informa de que ya la hizo (autodiagnóstico, persistencia, ZIP, sin conexión). Para **v0.3.0**, esta secuencia ya se realizó en la vista de prueba; consulta `PRUEBAS.md`. No hace falta repetirla salvo que una nueva corrección lo requiera:
1. Autodiagnóstico → **Copiar resultado**. Las filas ○ y ⚠ son normales la primera vez.
2. Guarda 2 versiones, marca una como estable y descarga su ZIP.
3. **Verificar copia guardada** eligiendo el ZIP descargado.
4. Activa el modo avión y reabre la app: debe abrir y mostrar tus proyectos.
5. Cierra la app **por completo** (quítala de recientes), ábrela y repite el Autodiagnóstico: la fila "Persistencia tras cerrar y reabrir la app" debe pasar a ✔.

## 4. Copias de seguridad
- **Copia ZIP** genera la copia y lanza la descarga. Estado "generada, no confirmada".
- **Verificar copia guardada** (elige el archivo guardado) comprueba que es íntegro y coincide con una versión de ese proyecto. Solo entonces cuenta como copia hecha.
- La app informa hasta qué versión llega la copia comprobada. En la pantalla del proyecto, si hay versiones posteriores, indica que existen cambios posteriores sin copia. El aviso de antigüedad también se activa al alcanzar 5 versiones de diferencia o más de 7 días.
- Guarda copias fuera de Chrome (otra carpeta, nube, otro dispositivo).
- Un repositorio de pruebas bajo el mismo `usuario.github.io` **no** está aislado: comparte los datos guardados y la caché con los demás de ese dominio. Haz las copias ZIP verificadas antes de probar.

## 5. Recuperación
**Perdiste datos o la app no abre:**
1. No borres los datos del sitio ni desinstales la app todavía (no está comprobado que desinstalar conserve los datos; probablemente se pierden).
2. Cierra Chrome y la app por completo, y vuelve a abrirla.
3. Ejecuta **Ver registro** (si abre) y envíamelo.

**Restaurar desde un ZIP (tras una pérdida):**
1. Abre la app → **Nuevo proyecto** (cualquier nombre) → **Importar copia ZIP** → elige el ZIP.
2. La app verifica CRC32 y SHA-256 y la guarda como una versión nueva. **Importar no reconstruye el historial completo**: cada ZIP trae una sola versión. Importa en orden si tienes varias.
3. Si el ZIP está dañado, la app lo rechaza con el motivo (por ejemplo "CRC32 incorrecto").

**Una restauración o un guardado se interrumpió** (batería, cierre forzoso): al abrir la app aparece un aviso. Las versiones no quedan a medias; revisa el historial y repite la operación.

**La app se queda en una versión antigua:** cierra por completo, espera unos minutos tras publicar y vuelve a abrir. Comprueba en GitHub que `sw.js` tiene la constante `VER='0.2.1'`.

## 6. Para la próxima versión
En cada versión nueva hay que cambiar `VER` en `sw.js` (y `VER` en `app.js`). Sin ese cambio, el navegador no renueva la caché.
