import cloudflareAccessPlugin from '@cloudflare/pages-plugin-cloudflare-access';

// Protege únicamente /api/*; la PWA estática sigue disponible sin iniciar sesión.
export async function onRequest(context){
 const domain=String(context.env?.ACCESS_TEAM_DOMAIN||'').trim();
 const aud=String(context.env?.ACCESS_AUD||'').trim();
 if(!domain||!aud)return new Response(JSON.stringify({error:'La autenticación de colaboración no está configurada'}),{status:503,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
 return cloudflareAccessPlugin({domain,aud})(context);
}
