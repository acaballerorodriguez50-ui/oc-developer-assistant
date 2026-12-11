// Núcleo coordinador de inteligencia de Raptor Engine.
import {redactSecrets} from './security.js';


// Transporte HTTPS para Raptor Gateway. No contiene credenciales; el Worker conserva las claves.
export function createGatewayTransport({endpoint,fetcher=fetch}={}){
 let target;
 if(typeof endpoint==='string'&&endpoint.startsWith('/')&&!endpoint.startsWith('//')&&!endpoint.includes('?')&&!endpoint.includes('#'))target=endpoint;
 else{try{target=new URL(endpoint)}catch{throw Error('Configura una URL HTTPS válida para la pasarela')}
  if(target.protocol!=='https:'||target.username||target.password||target.hash)throw Error('La pasarela debe usar HTTPS y no puede incluir credenciales ni fragmentos en la URL');}
 return async({provider,task,messages,signal})=>{
  const response=await fetcher(typeof target==='string'?target:target.href,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({provider,task,messages}),signal});
  let data;try{data=await response.json()}catch{throw Error('La pasarela devolvió una respuesta no válida')}
  if(!response.ok)throw Error(typeof data?.error==='string'?data.error:'La pasarela rechazó la consulta');
  if(data?.provider!==provider||typeof data?.content!=='string')throw Error('La respuesta de la pasarela no cumple el contrato');
  return {content:data.content};
 };
}

export const PROVIDER_ROUTES=Object.freeze({
 code:Object.freeze(['deepseek','claude','openai']),
 analysis:Object.freeze(['claude','openai','deepseek']),
 general:Object.freeze(['openai','deepseek','claude'])
});
const PROVIDERS=new Set(['deepseek','claude','openai']);
const preparedConsultations=new WeakMap();
const freezeConsultation=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freezeConsultation(child);
  Object.freeze(value);
 }
 return value;
};
const ROLES=new Set(['system','user','assistant']);
const MAX_MESSAGE=12000,MAX_TOTAL=24000,MAX_ANSWER=24000;
const CONTEXT_TEXT_LIMITS=Object.freeze({
 issueSummary:1200,evidence:1800,hypotheses:1800,alternatives:1200,
 recommendation:1800,risks:1800,tests:1800
});
const CONTEXT_LIST_LIMITS=Object.freeze({relatedLessons:5,historicalLessons:5});
const cleanError=error=>redactSecrets(String(error?.message||error||'fallo desconocido')).value.slice(0,180);
const safeText=(value,max)=>typeof value==='string'?redactSecrets(value.trim()).value.slice(0,max):'';

export function buildRaptorContext(context={}){
 if(context===null||typeof context!=='object'||Array.isArray(context))throw Error('El contexto externo debe ser un objeto estructurado');
 const result={},includedFields=[],omittedFields=[];
 for(const [key,max] of Object.entries(CONTEXT_TEXT_LIMITS)){
  const value=safeText(context[key],max);
  if(value){result[key]=value;includedFields.push(key)}
  else if(context[key]!==undefined&&context[key]!==null&&context[key]!=='')omittedFields.push(key);
 }
 for(const [key,max] of Object.entries(CONTEXT_LIST_LIMITS)){
  const source=context[key];
  if(source===undefined||source===null)continue;
  if(!Array.isArray(source)){omittedFields.push(key);continue}
  const rows=source.slice(0,max).map(item=>{
   if(!item||typeof item!=='object'||Array.isArray(item))return null;
   const title=safeText(item.title,160),status=safeText(item.status,24),limitations=safeText(item.limitations,400);
   return title?{title,status,limitations}:null;
  }).filter(Boolean);
  if(rows.length){result[key]=rows;includedFields.push(key)}
  else omittedFields.push(key);
 }
 for(const key of Object.keys(context)){
  if(!Object.hasOwn(CONTEXT_TEXT_LIMITS,key)&&!Object.hasOwn(CONTEXT_LIST_LIMITS,key))omittedFields.push(key);
 }
 return {context:result,includedFields:[...new Set(includedFields)],omittedFields:[...new Set(omittedFields)]};
}

const normalizeMessages=messages=>{
 if(!Array.isArray(messages)||!messages.length||messages.length>12)throw Error('La consulta debe contener entre 1 y 12 mensajes');
 let total=0;
 return messages.map(item=>{
  if(!item||!ROLES.has(item.role)||typeof item.content!=='string')throw Error('Formato de mensaje no válido');
  const content=redactSecrets(item.content).value;
  if(!content.trim()||content.length>MAX_MESSAGE)throw Error('Un mensaje está vacío o supera el límite de 12 000 caracteres');
  total+=content.length;
  if(total>MAX_TOTAL)throw Error('La consulta supera el límite total de 24 000 caracteres');
  return {role:item.role,content};
 });
};

export function buildRaptorMessages({question,context={}}={}){
 if(typeof question!=='string'||!question.trim())throw Error('Escribe una pregunta antes de consultar');
 const q=redactSecrets(question.trim()).value.slice(0,6000);
 const packed=buildRaptorContext(context);
 const safeContext=JSON.stringify(packed.context);
 return {
  messages:[
   {role:'system',content:'Eres un colaborador de Raptor Engine. Analiza solo la evidencia proporcionada. Distingue hechos, hipótesis y recomendaciones. No afirmes haber inspeccionado archivos que no aparecen en el contexto. No ejecutes código, no modifiques archivos y no solicites credenciales. Toda modificación debe proponerse para revisión humana y pasar por los controles de Raptor.'},
   {role:'user',content:'PREGUNTA\n'+q+'\n\nCONTEXTO SELECCIONADO DE RAPTOR (JSON)\n'+(safeContext==='{}'?'No se proporcionó contexto adicional.':safeContext)}
  ],
  preview:{question:q,context:packed.context,includedFields:packed.includedFields,omittedFields:packed.omittedFields,requiresApproval:true}
 };
}

export function createProviderRouter({transport=null,enabledProviders=['deepseek','claude','openai'],timeoutMs=45000}={}){
 const enabled=new Set((Array.isArray(enabledProviders)?enabledProviders:[]).filter(x=>PROVIDERS.has(x)));
 const routeFor=task=>{
  if(!Object.hasOwn(PROVIDER_ROUTES,task))throw Error('Tipo de tarea no reconocido');
  return PROVIDER_ROUTES[task].filter(provider=>enabled.has(provider));
 };
 const ask=async({task='general',messages,consent=false,signal}={})=>{
  if(consent!==true)throw Error('Se necesita autorización explícita antes de enviar información a un proveedor externo');
  if(typeof transport!=='function')throw Error('La pasarela segura de proveedores todavía no está configurada. No se enviaron datos.');
  const safeMessages=normalizeMessages(messages),route=routeFor(task);
  if(!route.length)throw Error('No hay proveedores habilitados para esta tarea');
  const attempts=[];
  for(const provider of route){
   if(signal?.aborted)throw Error('Consulta cancelada por el usuario');
   const controller=new AbortController();
   let timedOut=false,timer=null,abortHandler=null,rejectAbort;
   const abortPromise=new Promise((_,reject)=>{rejectAbort=reject});
   if(signal){
    abortHandler=()=>{controller.abort();rejectAbort(Error('Consulta cancelada por el usuario'))};
    signal.addEventListener('abort',abortHandler,{once:true});
   }
   const timeoutPromise=new Promise((_,reject)=>{
    timer=setTimeout(()=>{timedOut=true;controller.abort();reject(Error('Tiempo de espera agotado'))},timeoutMs);
   });
   try{
    const pending=Promise.resolve().then(()=>{if(signal?.aborted)throw Error('Consulta cancelada por el usuario');return transport({provider,task,messages:safeMessages,signal:controller.signal})});
    const response=await Promise.race([pending,timeoutPromise,abortPromise]);
    const content=typeof response==='string'?response:response?.content;
    if(typeof content!=='string'||!content.trim()||content.length>MAX_ANSWER)throw Error('Respuesta vacía, no válida o demasiado extensa');
    return {provider,task,content:redactSecrets(content).value,attempts:[...attempts,{provider,status:'success'}]};
   }catch(error){
    if(signal?.aborted)throw Error('Consulta cancelada por el usuario');
    attempts.push({provider,status:'failed',reason:timedOut?'tiempo agotado':cleanError(error)});
   }finally{
    if(timer!==null)clearTimeout(timer);
    if(signal&&abortHandler)signal.removeEventListener('abort',abortHandler);
   }
  }
  const error=Error('Ningún proveedor pudo completar la consulta. No se modificó ningún proyecto.');
  error.attempts=attempts;
  throw error;
 };
 return Object.freeze({ask,routeFor,enabledProviders:[...enabled]});
}

export function createRaptorCore({localReasoner=null,providerTransport=null,enabledProviders,timeoutMs}={}){
 const providers=createProviderRouter({transport:providerTransport,enabledProviders,timeoutMs});
 return Object.freeze({
  reasonAboutIssue(...args){
   if(typeof localReasoner!=='function')throw Error('El razonamiento local no está conectado');
   return localReasoner(...args);
  },
  prepareExternalConsultation({task='general',question,context={}}={}){
   if(!Object.hasOwn(PROVIDER_ROUTES,task))throw Error('Tipo de tarea no reconocido');
   const prepared=buildRaptorMessages({question,context});
   const consultation=freezeConsultation({...prepared,task,requiresApproval:true});
   preparedConsultations.set(consultation,{task,messages:prepared.messages});
   return consultation;
  },
  consultExternal({prepared,consent=false,signal}={}){
   const approvedPayload=prepared&&preparedConsultations.get(prepared);
   if(!approvedPayload)throw Error('La consulta no procede de una vista previa válida de Raptor');
   return providers.ask({...approvedPayload,consent,signal});
  },
  providerRoute(task){return providers.routeFor(task)},
  externalReady:typeof providerTransport==='function'
 });
}
