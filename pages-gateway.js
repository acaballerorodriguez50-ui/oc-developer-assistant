import {createGateway} from './workers/raptor-gateway/src/index.js';

// El middleware oficial ya validó la firma y el Audience Tag del JWT de Access.
export async function handlePagesConsult(context,{gateway=createGateway()}={}){
 const request=context?.request;
 if(!(request instanceof Request))return new Response(JSON.stringify({error:'Solicitud no válida'}),{status:400,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
 const payload=context?.data?.cloudflareAccess?.JWT?.payload;
 const identity=payload&&typeof payload==='object'?{email:payload.email}:null;
 return gateway(request,context?.env||{},{access:{getIdentity:async()=>identity}});
}
