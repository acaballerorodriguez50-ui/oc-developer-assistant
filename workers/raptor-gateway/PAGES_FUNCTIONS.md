# Adaptación para Cloudflare Pages Functions

Esta variante conserva el Worker original y añade una ruta same-origin para que la PWA y la API vivan bajo el mismo dominio. Es una candidata aislada: no está desplegada, no tiene endpoint activo y no contiene claves reales.

## Diseño

- La PWA estática se sirve normalmente y no exige iniciar sesión para trabajar sin conexión.
- Solo `/api/*` pasa por `functions/api/_middleware.js` y Cloudflare Access.
- El middleware valida el JWT con el plugin oficial `@cloudflare/pages-plugin-cloudflare-access` usando el dominio del equipo y el Audience Tag de la aplicación.
- `functions/api/consult.js` entrega la petición a `pages-gateway.js`, que toma el correo únicamente del payload JWT ya validado por el plugin.
- El adaptador reutiliza el gateway original: validación de tarea/proveedor, límites, redacción, endpoints fijos y claves exclusivamente del servidor.
- La petición usa `/api/consult` en el mismo origen. No necesita CORS entre dominios ni cookies de terceros.

## Variables y secretos que se configurarán solo en Cloudflare, después de aprobar el despliegue

Variables no secretas:
- `ACCESS_TEAM_DOMAIN`: dominio HTTPS del equipo, por ejemplo `https://equipo.cloudflareaccess.com`.
- `ACCESS_AUD`: Audience Tag de la aplicación Access que protege la ruta API.
- `AUTHORIZED_EMAIL`: único correo permitido por la lógica de Raptor.
- `ALLOWED_ORIGIN`: origen HTTPS exacto del proyecto Pages, sin ruta ni barra final.
- `OPENAI_MODEL`, `CLAUDE_MODEL`, `DEEPSEEK_MODEL`: modelos elegidos en el servidor.

Secrets:
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `DEEPSEEK_API_KEY`

No añadir estos valores a Git, a archivos `.env` o `.dev.vars`, al navegador, a IndexedDB ni al Service Worker.

## Preparar Pages

- Conectar Cloudflare Pages al repositorio y seleccionar únicamente la rama candidata `work/raptor-pages-gateway-2026-12-11`.
- Directorio raíz: repositorio.
- Comando de compilación: `npm run pages:build`.
- Directorio de salida: `dist`.
- Las Functions deben permanecer en el directorio raíz `functions/`, no dentro de `dist/`.
- No configurar aún dominio personalizado, DNS, Access, variables, secrets ni publicar.

## Proteger solo la API

Crear una aplicación Access self-hosted para el hostname del proyecto y el patrón de ruta `/api/*`; política Allow con OTP por correo y una sola dirección autorizada. Configurar el Audience Tag resultante en `ACCESS_AUD`. Confirmar en una prueba de preview que la solicitud a `/api/consult` llega a Pages con el JWT validado y que el plugin bloquea usuarios no autorizados.

La aplicación completa no necesita quedar detrás del login: la ruta protegida es únicamente la API. Si la configuración de Access del plan no permite proteger el patrón de ruta con la granularidad esperada, detenerse y revisar antes de desplegar.

## Pruebas y límites pendientes

- `npm run check` y `npm test` cubren la lógica local y el adaptador con identidad simulada; no prueban el servicio real de Access.
- Antes de habilitar consultas reales faltan prueba de OTP desde Chrome Android, verificación del JWT en un preview, prueba de sesión expirada, límites persistentes de abuso/rate limit y revisión de costes/cuotas.
- No se han realizado llamadas reales a proveedores ni pruebas físicas en Android.
- La PWA sigue siendo local-first; la colaboración externa requiere conexión y consentimiento explícito en cada consulta.

## Construcción local

`npm run pages:build` copia los recursos estáticos a `dist/`. Cloudflare Pages detecta las Functions desde `functions/` en la raíz del repositorio.
