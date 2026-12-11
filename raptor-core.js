// Núcleo coordinador de inteligencia de Raptor Engine.
// Une el razonamiento local existente con una ruta controlada para proveedores externos.
// No almacena credenciales ni realiza llamadas directas desde el navegador.
import {redactSecrets} from './security.js';

export const PROVIDER_ROUTES=Object.freeze({
 code:Object.freeze(['deepseek','claude','openai']),
 analysis:Object.freeze(['claude','openai','deepseek']),
 general:Object.freeze(['openai','deepseek','claude'])
});
const PROVIDERS=new Set(['deepseek','claude','openai']);
const ROLES=new Set(['system','user','assistant']);
const MAX_MESSAGE=12000,MAX_TOTAL=24000,MAX_ANSWER=24000;
const cleanError=error=>redactSecrets(String(error?.message||error||'fallo desconocido')).value.slice(0,180);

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
 }).filter(item=>item.content);
};

export function buildRaptorMessages({question,context=''}={}){
 if(typeof question!=='string'||!question.trim())throw Error('Escribe una pregunta antes de consultar');
 const q=redactSecrets(question.trim()).value.slice(0,6000);
 let raw='';
 try{raw=typeof context==='string'?context:JSON.stringify(context??{})}catch{throw Error('El contexto del proyecto no se pudo preparar')}
 const safeContext=redactSecrets(raw).value.slice(0,14000);
 return [
  {role:'system',content:'Eres un colaborador de Raptor Engine. Analiza solo la evidencia proporcionada. Distingue hechos, hipótesis y recomendaciones. No afirmes haber inspeccionado archivos que no aparecen en el contexto. No ejecutes código, no modifiques archivos y no solicites credenciales. Toda modificación debe proponerse para revisión humana y pasar por los controles de Raptor.'},
  {role:'user',content:'PREGUNTA\n'+q+'\n\nCONTEXTO DISPONIBLE DE RAPTOR\n'+(safeContext||'No se proporcionó contexto adicional.')}
 ];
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
  consultExternal({task='general',question,context='',consent=false,signal}={}){
   const messages=buildRaptorMessages({question,context});
   return providers.ask({task,messages,consent,signal});
  },
  providerRoute(task){return providers.routeFor(task)},
  externalReady:typeof providerTransport==='function'
 });
}
