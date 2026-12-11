import cloudflareAccessPlugin from '@cloudflare/pages-plugin-cloudflare-access';
import {createGateway} from '../../workers/raptor-gateway/src/index.js';

const gateway=createGateway();
const json=(body,status)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});

function validConfiguration(env){
  let domain,origin;
  try{domain=new URL(env.ACCESS_TEAM_DOMAIN);origin=new URL(env.ALLOWED_ORIGIN)}catch{return false}
  return domain.protocol==='https:'&&domain.origin===String(env.ACCESS_TEAM_DOMAIN).replace(/\/$/,'')&&
    !domain.username&&!domain.password&&!domain.search&&!domain.hash&&domain.pathname==='/'&&
    /^[a-f0-9]{64}$/i.test(String(env.ACCESS_AUD||''))&&
    origin.protocol==='https:'&&origin.origin===String(env.ALLOWED_ORIGIN)&&
    !origin.username&&!origin.password&&!origin.search&&!origin.hash&&origin.pathname==='/'&&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(env.AUTHORIZED_EMAIL||'').trim());
}

export function createPagesGatewayHandler({accessPluginFactory=cloudflareAccessPlugin,gatewayHandler=gateway}={}){
  return async function onRequest(context){
    const env=context?.env||{};
    if(!validConfiguration(env))return json({error:'La pasarela no está configurada para Pages'},503);

    const middleware=accessPluginFactory({domain:env.ACCESS_TEAM_DOMAIN,aud:env.ACCESS_AUD});
    const pluginContext={...context,data:context.data||{}};
    pluginContext.next=async()=>{
      const payload=pluginContext.data?.cloudflareAccess?.JWT?.payload;
      const email=String(payload?.email||'').trim().toLowerCase();
      const authorized=String(env.AUTHORIZED_EMAIL||'').trim().toLowerCase();
      if(!email||email!==authorized)return json({error:'Acceso no autorizado'},403);
      return gatewayHandler(context.request,env,{access:{getIdentity:async()=>({email})}});
    };

    try{return await middleware(pluginContext)}
    catch{return json({error:'No se pudo validar la sesión de acceso'},403)}
  };
}

export const onRequest=createPagesGatewayHandler();
