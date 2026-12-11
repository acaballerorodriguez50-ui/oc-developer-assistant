# Raptor Gateway (preparación local)

Este directorio contiene la lógica de servidor reutilizable de la pasarela para colaboración externa de Raptor Engine. No está desplegada ni conectada a una cuenta Cloudflare.

## Modos de integración preparados

- Worker independiente: protegido directamente por Cloudflare Access y validación de identidad mediante `ctx.access.getIdentity()`.
- Cloudflare Pages: `functions/api/consult.js` usa el complemento oficial de Pages para validar el JWT de Access, comprueba el correo autorizado y delega en `createGateway`.

La ruta candidata de Pages es `POST /api/consult`, en el mismo origen HTTPS que la PWA. La configuración se documenta en `docs/CLOUDFLARE_PAGES_GATEWAY_PREPARATION_2026-12-11.md`.

## Seguridad prevista

- Cloudflare Access debe proteger el hostname de Pages con una política Allow limitada al correo autorizado.
- Pages Functions valida el JWT con el complemento oficial `@cloudflare/pages-plugin-cloudflare-access`.
- La función compara el correo del JWT con `AUTHORIZED_EMAIL`.
- `ALLOWED_ORIGIN` debe ser el origen HTTPS exacto de la PWA.
- Las claves son secretos del servidor: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` y `DEEPSEEK_API_KEY`.
- Los nombres de modelos son configuración no secreta: `OPENAI_MODEL`, `CLAUDE_MODEL` y `DEEPSEEK_MODEL`.
- El cliente solo puede seleccionar proveedores de una ruta predefinida. No puede suministrar URLs ni endpoints.
- La pasarela limita tamaño, roles, tarea, proveedor, respuesta y tiempo de espera. No registra cuerpos ni credenciales.

## Contrato HTTP

`POST /api/consult` con JSON `{ task, provider, messages }`. La respuesta normalizada es `{ provider, content }`. Los errores no devuelven cuerpos de proveedores ni claves.

## Pruebas

Las pruebas `node --test tests/raptor-gateway.test.js` y `node --test tests/pages-gateway.test.js` usan transporte y middleware simulados. No requieren claves, correo real ni cuenta Cloudflare.

## Pendiente antes de cualquier despliegue

1. Crear y configurar el proyecto Pages desde la cuenta del usuario, solo cuando se autorice.
2. Confirmar el hostname HTTPS final.
3. Configurar Access OTP con una sola dirección autorizada y política Allow explícita.
4. Obtener el Access Team Domain y el AUD de la aplicación.
5. Configurar variables y secretos únicamente en el entorno Cloudflare.
6. Verificar la autenticación y la sesión Access desde Chrome Android.
7. Establecer y probar límites de abuso/rate limit antes de habilitar tráfico real.
8. Solo entonces conectar el endpoint en la PWA y realizar una consulta de prueba con información no sensible.

No crear `.dev.vars`, `.env`, secretos, recursos, DNS, Access apps ni despliegues desde este cambio.
