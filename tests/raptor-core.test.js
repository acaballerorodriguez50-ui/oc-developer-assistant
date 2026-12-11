import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProviderRouter,createRaptorCore,buildRaptorMessages,PROVIDER_ROUTES} from '../raptor-core.js';

test('las rutas seleccionan proveedores según la tarea y conservan el orden de respaldo',()=>{
 const router=createProviderRouter({transport:async()=>({content:'ok'})});
 assert.deepEqual(router.routeFor('code'),['deepseek','claude','openai']);
 assert.deepEqual(router.routeFor('analysis'),['claude','openai','deepseek']);
 assert.deepEqual(router.routeFor('general'),['openai','deepseek','claude']);
 assert.deepEqual(PROVIDER_ROUTES.code,['deepseek','claude','openai']);
});

test('la ruta puede limitarse a proveedores habilitados',()=>{
 const router=createProviderRouter({transport:async()=>({content:'ok'}),enabledProviders:['deepseek']});
 assert.deepEqual(router.routeFor('analysis'),['deepseek']);
});

test('el coordinador reutiliza el razonamiento local existente sin duplicar memoria',async()=>{
 const calls=[];
 const core=createRaptorCore({localReasoner:async(...args)=>{calls.push(args);return{confidence:'low',observedFacts:['hecho']}}});
 const result=await core.reasonAboutIssue('p-1','p-1:2',{code:'Eval'});
 assert.deepEqual(result,{confidence:'low',observedFacts:['hecho']});
 assert.equal(calls.length,1);
 assert.equal(calls[0][0],'p-1');
});

test('la consulta externa exige consentimiento antes de invocar el transporte',async()=>{
 let called=0;
 const router=createProviderRouter({transport:async()=>{called++;return{content:'respuesta'}}});
 await assert.rejects(router.ask({task:'general',messages:[{role:'user',content:'hola'}]}),/autorización explícita/i);
 assert.equal(called,0);
});

test('el coordinador falla cerrado cuando no existe una pasarela segura',async()=>{
 const core=createRaptorCore();
 assert.equal(core.externalReady,false);
 await assert.rejects(core.consultExternal({question:'hola',consent:true}),/pasarela segura.*No se enviaron datos/i);
});

test('un fallo del proveedor primario activa el siguiente proveedor de la ruta',async()=>{
 const calls=[];
 const router=createProviderRouter({transport:async({provider})=>{calls.push(provider);if(provider==='openai')throw Error('no disponible');return{content:'respuesta de respaldo'}}});
 const result=await router.ask({task:'general',messages:[{role:'user',content:'hola'}],consent:true});
 assert.deepEqual(calls,['openai','deepseek']);
 assert.equal(result.provider,'deepseek');
 assert.deepEqual(result.attempts.map(x=>x.status),['failed','success']);
});

test('una respuesta con formato inválido también activa el respaldo',async()=>{
 const calls=[];
 const router=createProviderRouter({transport:async({provider})=>{calls.push(provider);return provider==='openai'?{unexpected:true}:{content:'respuesta válida'}}});
 const result=await router.ask({task:'general',messages:[{role:'user',content:'hola'}],consent:true});
 assert.deepEqual(calls,['openai','deepseek']);
 assert.equal(result.content,'respuesta válida');
});

test('los mensajes y las respuestas pasan por redacción de secretos',async()=>{
 const secret='ghp_abcdefghijklmnopqrstuvwxyz1234567890';
 let sent='';
 const router=createProviderRouter({transport:async({messages})=>{sent=messages[0].content;return{content:'token='+secret}}});
 const result=await router.ask({task:'general',messages:[{role:'user',content:'token='+secret}],consent:true});
 assert.ok(!sent.includes(secret));
 assert.ok(!result.content.includes(secret));
 assert.match(sent,/REDACTADO/);
});

test('un proveedor que excede el tiempo permitido activa el siguiente',async()=>{
 const calls=[];
 const router=createProviderRouter({timeoutMs:10,transport:async({provider,signal})=>{
  calls.push(provider);
  if(provider==='openai')return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('abortado')),{once:true}));
  return{content:'respuesta tras timeout'};
 }});
 const result=await router.ask({task:'general',messages:[{role:'user',content:'hola'}],consent:true});
 assert.deepEqual(calls,['openai','deepseek']);
 assert.equal(result.provider,'deepseek');
 assert.equal(result.attempts[0].reason,'tiempo agotado');
});

test('la cancelación del usuario detiene el fallback',async()=>{
 const calls=[],controller=new AbortController();
 const router=createProviderRouter({transport:async({provider,signal})=>{
  calls.push(provider);
  return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('abortado')),{once:true}));
 }});
 const pending=router.ask({task:'general',messages:[{role:'user',content:'hola'}],consent:true,signal:controller.signal});
 controller.abort();
 await assert.rejects(pending,/cancelada/i);
 assert.equal(calls.length,0);
});

test('el constructor de mensajes limita y redacta pregunta y contexto',()=>{
 const secret='ghp_abcdefghijklmnopqrstuvwxyz1234567890';
 const messages=buildRaptorMessages({question:'Revisa token='+secret,context:{note:'password=supersecretvalue'}});
 assert.equal(messages.length,2);
 assert.ok(!messages[1].content.includes(secret));
 assert.ok(!messages[1].content.includes('supersecretvalue'));
 assert.match(messages[1].content,/REDACTADO/);
 assert.throws(()=>buildRaptorMessages({question:''}),/Escribe una pregunta/);
});

test('rechaza tareas, roles y mensajes fuera de contrato',async()=>{
 const router=createProviderRouter({transport:async()=>({content:'ok'})});
 assert.throws(()=>router.routeFor('unknown'),/Tipo de tarea/);
 await assert.rejects(router.ask({task:'general',messages:[{role:'tool',content:'hola'}],consent:true}),/Formato de mensaje/);
 await assert.rejects(router.ask({task:'general',messages:[{role:'user',content:'x'.repeat(12001)}],consent:true}),/supera el límite/);
 await assert.rejects(router.ask({task:'general',messages:[{role:'user',content:'a'.repeat(9000)},{role:'assistant',content:'b'.repeat(9000)},{role:'user',content:'c'.repeat(9000)}],consent:true}),/límite total/);
});
