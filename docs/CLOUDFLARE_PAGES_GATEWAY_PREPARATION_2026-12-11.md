# Preparación de Raptor Gateway para Cloudflare Pages

Estado: preparación local en rama de trabajo. No desplegado.

## Objetivo

Servir la PWA y `/api/consult` desde el mismo origen HTTPS. La función de Pages valida Cloudflare Access antes de delegar en la pasarela existente. No se configura todavía una URL de pasarela en el navegador.

## Diseño

- Archivos estáticos: generados por `npm run build:pages` en `dist/`.
- Función: `functions/api/consult.js`, ruta `POST /api/consult`.
- Autenticación: complemento oficial `@cloudflare/pages-plugin-cloudflare-access` 1.0.5.
- Autorización adicional: comparación exacta y sin distinción de mayúsculas del correo JWT con `AUTHORIZED_EMAIL`.
- Proveedores: reutiliza `createGateway` de `workers/raptor-gateway/src/index.js`.
- Las claves de proveedor siguen siendo secretos del servidor.

## Variables requeridas en el entorno Pages

Configuración no secreta:
- `ACCESS_TEAM_DOMAIN`: origen HTTPS del equipo Cloudflare Access, por ejemplo `https://equipo.cloudflareaccess.com`.
- `ACCESS_AUD`: audiencia de 64 caracteres hexadecimales de la aplicación Access.
- `AUTHORIZED_EMAIL`: una única dirección autorizada.
- `ALLOWED_ORIGIN`: origen HTTPS exacto del proyecto Pages, sin ruta ni barra final.
- `OPENAI_MODEL`, `CLAUDE_MODEL`, `DEEPSEEK_MODEL`: nombres de modelos que se habiliten.

Secretos:
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `DEEPSEEK_API_KEY`

No añadir estas variables a archivos versionados, a `wrangler.toml`, a la PWA ni a GitHub.

## Preparación de Pages

- Configuración candidata: `wrangler.toml`, salida `./dist`.
- Ejecutar `npm run build:pages` genera una copia de los recursos estáticos autorizados.
- La carpeta `functions/` permanece en la raíz del proyecto, fuera de `dist/`, como exige Pages Functions.
- El complemento oficial valida el JWT de Access; después la función exige el correo exacto y la pasarela vuelve a comprobar identidad y origen.
- Proteger el hostname de Pages con una aplicación Access y una política Allow para el correo autorizado. No usar una política amplia ni proteger solo una URL de vista previa.
- La sesión de Access y el endpoint comparten origen; el cliente no necesita CORS entre dominios.

## Pruebas y límites pendientes

- `tests/pages-gateway.test.js` comprueba configuración cerrada, validación previa de Access, correo autorizado, rechazo de identidad ajena y origen no autorizado.
- `tests/raptor-gateway.test.js` conserva pruebas de proveedor, límites, redacción y transporte.
- Las pruebas de Pages usan middleware simulado; no equivalen a una autenticación real con Cloudflare.
- Falta una prueba real en Chrome Android con Access OTP, antes de habilitar el endpoint en la PWA.
- Falta rate limiting persistente y protección contra abuso antes de cualquier tráfico real.
- No se ha validado aún la creación del proyecto Pages ni su integración GitHub.

## Prohibiciones de esta fase

No crear proyectos Pages, Access Apps, políticas, dominios, DNS, secretos, claves, despliegues ni cambios de cuenta. No conectar llamadas externas desde la PWA. No modificar `main`.
