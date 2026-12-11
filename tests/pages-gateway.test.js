import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPagesGatewayHandler} from '../functions/api/consult.js';
import {createGateway} from '../workers/raptor-gateway/src/index.js';

const env={
  ACCESS_TEAM_DOMAIN:'https://example.cloudflareaccess.com',
  ACCESS_AUD:'a'.repeat(64),
  AUTHORIZED_EMAIL:'owner@example.com',
  ALLOWED_ORIGIN:'https://raptor.example',
  OPENAI_API_KEY:'test-openai-key',
  OPENAI_MODEL:'test-model'
};
const payload={task:'general',provider:'openai',messages:[{role:'system',content:'Revisor'},{role:'user',content:'Analiza el error'}]};
const request=()=>new Request('https://raptor.example/api/consult',{method:'POST',headers:{origin:env.ALLOWED_ORIGIN,'content-type':'application/json'},body:JSON.stringify(payload)});
const plugin=(email='owner@example.com')=>({domain,aud})=>async context=>{
  assert.equal(domain,env.ACCESS_TEAM_DOMAIN);
  assert.equal(aud,env.ACCESS_AUD);
  context.data.cloudflareAccess={JWT:{payload:{email}}};
  return context.next();
};

test('falla cerrado si falta configuración de Access o del origen',async()=>{
  let invoked=0;
  const handler=createPagesGatewayHandler({accessPluginFactory:()=>{invoked++;return async()=>new Response('unexpected')}});
  assert.equal((await handler({request:request(),env:{}})).status,503);
  assert.equal((await handler({request:request(),env:{...env,ACCESS_AUD:'bad'}})).status,503);
  assert.equal(invoked,0);
});

test('el plugin de Access valida primero y el correo autorizado se comprueba después',async()=>{
  let providerCalls=0;
  const handler=createPagesGatewayHandler({
    accessPluginFactory:plugin(),
    gatewayHandler:createGateway({fetcher:async()=>{providerCalls++;return new Response(JSON.stringify({choices:[{message:{content:'respuesta segura'}}]}))}})
  });
  const response=await handler({request:request(),env});
  assert.equal(response.status,200);
  assert.equal((await response.json()).content,'respuesta segura');
  assert.equal(providerCalls,1);
});

test('rechaza una identidad distinta aunque el cuerpo intente declarar el correo autorizado',async()=>{
  let providerCalls=0;
  const body={...payload,email:'owner@example.com'};
  const req=new Request('https://raptor.example/api/consult',{method:'POST',headers:{origin:env.ALLOWED_ORIGIN,'content-type':'application/json'},body:JSON.stringify(body)});
  const handler=createPagesGatewayHandler({
    accessPluginFactory:plugin('attacker@example.com'),
    gatewayHandler:createGateway({fetcher:async()=>{providerCalls++;return new Response('{}')}})
  });
  const response=await handler({request:req,env});
  assert.equal(response.status,403);
  assert.equal(providerCalls,0);
});

test('si Access no valida el JWT, el handler de proveedor no se ejecuta',async()=>{
  let providerCalls=0;
  const handler=createPagesGatewayHandler({
    accessPluginFactory:()=>async()=>new Response('denied',{status:403}),
    gatewayHandler:createGateway({fetcher:async()=>{providerCalls++;return new Response('{}')}})
  });
  assert.equal((await handler({request:request(),env})).status,403);
  assert.equal(providerCalls,0);
});

test('la ruta conserva el control de origen exacto de la pasarela',async()=>{
  let providerCalls=0;
  const req=new Request('https://raptor.example/api/consult',{method:'POST',headers:{origin:'https://evil.example','content-type':'application/json'},body:JSON.stringify(payload)});
  const handler=createPagesGatewayHandler({
    accessPluginFactory:plugin(),
    gatewayHandler:createGateway({fetcher:async()=>{providerCalls++;return new Response('{}')}})
  });
  assert.equal((await handler({request:req,env})).status,403);
  assert.equal(providerCalls,0);
});
