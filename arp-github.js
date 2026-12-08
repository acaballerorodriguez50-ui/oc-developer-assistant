// ARP-1: adaptador experimental de solo lectura para repositorios públicos de GitHub.
// No usa tokens, no persiste contenidos, no escribe en el origen y no ejecuta código.
import { analyzeSnapshot } from './analyzer.js';

const API='https://api.github.com';
const MAX_SELECTED_FILES=3;
const MAX_FILE_BYTES=1024*1024;
const SHA1=/^[a-f0-9]{40}$/i;
const encoder=new TextEncoder();
const decoder=new TextDecoder();

const validOwner=value=>typeof value==='string'&&/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38}[A-Za-z0-9])?$/.test(value);
const validRepo=value=>typeof value==='string'&&/^[A-Za-z0-9_.-]{1,100}$/.test(value);
const validRef=value=>typeof value==='string'&&value.trim().length>0&&value.length<=255&&!/[\r\n]/.test(value);

const apiBase=(owner,repo)=>API+'/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo);
const apiError=status=>status===403||status===429
 ?'GitHub limitó o rechazó la consulta. Respeta Retry-After y los encabezados de límite; no repitas solicitudes en bucle.'
 :status===404?'GitHub no encontró el repositorio, la referencia o el archivo solicitado.'
 :'GitHub respondió con un error HTTP '+status+'.';

async function jsonRequest(url,fetchImpl){
 let response;
 try{
  response=await fetchImpl(url,{method:'GET',headers:{Accept:'application/vnd.github+json'}});
 }catch(error){
  throw new Error('No se pudo conectar con la API de GitHub (red o CORS). '+(error?.message||''));
 }
 if(!response?.ok)throw new Error(apiError(response?.status||0));
 let body;
 try{body=new Uint8Array(await response.arrayBuffer())}
 catch{throw new Error('No se pudo leer el cuerpo de la respuesta de GitHub.')}
 const rawLength=response.headers?.get?.('content-length')||'';
 const contentLength=/^\d+$/.test(rawLength)?Number(rawLength):null;
 let data;
 try{data=JSON.parse(decoder.decode(body))}
 catch{throw new Error('GitHub devolvió una respuesta que no es JSON válido.')}
 return{data,bytes:body.byteLength,contentLength};
}

function decodeBase64(value){
 if(typeof value!=='string')throw new Error('GitHub no devolvió contenido Base64.');
 const clean=value.replace(/\s/g,'');
 let raw;
 try{raw=atob(clean)}catch{throw new Error('El contenido Base64 del blob no es válido.')}
 const bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return bytes;
}

async function gitBlobSha(bytes){
 if(!globalThis.crypto?.subtle)throw new Error('Este navegador no ofrece SHA-1 mediante Web Crypto; no se puede verificar el blob con seguridad.');
 const header=encoder.encode('blob '+bytes.length+'\0');
 const payload=new Uint8Array(header.length+bytes.length);
 payload.set(header,0);payload.set(bytes,header.length);
 const digest=await globalThis.crypto.subtle.digest('SHA-1',payload);
 return[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
}

function validateManifest(manifest){
 if(!manifest||manifest.format!=='arp-github-manifest-v1'||manifest.provider!=='github'||!validOwner(manifest.owner)||!validRepo(manifest.repo)||!SHA1.test(manifest.commitSha)||!SHA1.test(manifest.treeSha)||!Array.isArray(manifest.files)){
  throw new Error('El manifiesto remoto no es válido o no pertenece a ARP-1.');
 }
}

export async function inventoryGitHubRepository({owner,repo,ref,fetchImpl=globalThis.fetch,maxFiles=5000}={}){
 if(!validOwner(owner)||!validRepo(repo)||!validRef(ref))throw new Error('Indica owner, repositorio y referencia válidos de GitHub.');
 if(typeof fetchImpl!=='function')throw new Error('No hay una función fetch disponible en este navegador.');
 if(!Number.isSafeInteger(maxFiles)||maxFiles<1||maxFiles>10000)throw new Error('El límite de inventario debe estar entre 1 y 10.000 archivos.');

 const base=apiBase(owner,repo);
 const commitResult=await jsonRequest(base+'/commits/'+encodeURIComponent(ref),fetchImpl);
 const commitSha=commitResult.data?.sha,treeSha=commitResult.data?.commit?.tree?.sha;
 if(!SHA1.test(commitSha||'')||!SHA1.test(treeSha||''))throw new Error('La respuesta de GitHub no contiene SHA de commit y árbol válidos.');

 const treeResult=await jsonRequest(base+'/git/trees/'+treeSha+'?recursive=1',fetchImpl);
 if(treeResult.data?.sha&&treeResult.data.sha!==treeSha)throw new Error('El árbol devuelto no coincide con el SHA del commit resuelto.');
 if(!Array.isArray(treeResult.data?.tree))throw new Error('GitHub no devolvió un árbol de archivos válido.');

 const all=treeResult.data.tree.filter(entry=>entry?.type==='blob'||entry?.type==='commit');
 const clientLimited=all.length>maxFiles;
 const files=all.slice(0,maxFiles).map(entry=>{
  const isBlob=entry.type==='blob';
  const unsafePath=typeof entry.path!=='string'||!entry.path||entry.path.startsWith('/')||entry.path.split('/').some(part=>part==='..'||part==='');
  const unsupported=!isBlob||entry.mode==='120000';
  const validBlob=isBlob&&SHA1.test(entry.sha||'');
  let status='inventoried',reason=null;
  if(unsafePath){status='skipped';reason='invalid-path'}
  else if(unsupported){status='skipped';reason='unsupported-entry'}
  else if(!validBlob){status='skipped';reason='invalid-blob-reference'}
  return{
   path:entry.path||'(ruta no válida)',type:entry.type,mode:entry.mode||null,
   size:Number.isSafeInteger(entry.size)&&entry.size>=0?entry.size:null,
   blobSha:validBlob?entry.sha:null,status,reason
  };
 });

 const treeTruncated=treeResult.data.truncated===true;
 const metadataContentLength=commitResult.contentLength!==null&&treeResult.contentLength!==null
  ?commitResult.contentLength+treeResult.contentLength:null;
 return{
  format:'arp-github-manifest-v1',provider:'github',owner,repo,requestedRef:ref,
  commitSha,treeSha,treeTruncated,clientLimited,
  inventoryComplete:!treeTruncated&&!clientLimited,
  returnedEntryCount:treeResult.data.tree.length,
  fileEntryCount:all.length,
  files,metadataBytes:commitResult.bytes+treeResult.bytes,metadataContentLength,
  createdAt:new Date().toISOString()
 };
}

export async function readGitHubSelection(manifest,selectedPaths,{fetchImpl=globalThis.fetch,maxFiles=MAX_SELECTED_FILES,maxFileBytes=MAX_FILE_BYTES}={}){
 validateManifest(manifest);
 if(typeof fetchImpl!=='function')throw new Error('No hay una función fetch disponible en este navegador.');
 if(!Array.isArray(selectedPaths)||selectedPaths.length<1||selectedPaths.length>maxFiles||new Set(selectedPaths).size!==selectedPaths.length){
  throw new Error('Selecciona entre 1 y '+maxFiles+' archivos distintos.');
 }
 if(!Number.isSafeInteger(maxFileBytes)||maxFileBytes<1||maxFileBytes>MAX_FILE_BYTES)throw new Error('El límite por archivo no puede superar 1 MiB en este prototipo.');

 const files=Object.create(null),entries=manifest.files.map(x=>({...x}));
 let blobBytes=0,blobContentLength=0,blobLengthsKnown=true;
 for(const path of selectedPaths){
  const entry=entries.find(x=>x.path===path);
  if(!entry)throw new Error('El archivo seleccionado no aparece en el manifiesto: '+path);
  if(entry.status==='skipped')continue;
  if(!SHA1.test(entry.blobSha||'')){entry.status='skipped';entry.reason='invalid-blob-reference';continue}
  if(!Number.isSafeInteger(entry.size)){entry.status='skipped';entry.reason='size-unknown';continue}
  if(entry.size>maxFileBytes){entry.status='skipped';entry.reason='over-analysis-limit';continue}
  let result;
  try{result=await jsonRequest(apiBase(manifest.owner,manifest.repo)+'/git/blobs/'+entry.blobSha,fetchImpl);blobBytes+=result.bytes}
  catch(error){blobLengthsKnown=false;entry.status='inaccessible';entry.reason=/limitó|rechazó/.test(error.message)?'rate-limited':/red o CORS/.test(error.message)?'cors-or-network':'request-failed';entry.error=error.message;continue}
  if(result.contentLength===null)blobLengthsKnown=false;else blobContentLength+=result.contentLength;
  if(result.data?.encoding!=='base64'||typeof result.data?.content!=='string'){
   entry.status='inaccessible';entry.reason='invalid-response';continue;
  }
  let bytes;
  try{bytes=decodeBase64(result.data.content)}
  catch(error){entry.status='inaccessible';entry.reason='invalid-response';entry.error=error.message;continue}
  if(bytes.length!==entry.size){entry.status='inaccessible';entry.reason='size-mismatch';continue}
  let actualSha;
  try{actualSha=await gitBlobSha(bytes)}
  catch(error){entry.status='inaccessible';entry.reason='hash-unavailable';entry.error=error.message;continue}
  if(actualSha!==entry.blobSha){entry.status='inaccessible';entry.reason='hash-mismatch';continue}
  entry.status='read';entry.reason=null;files[path]=bytes;
 }
 for(const entry of entries)if(entry.status==='inventoried'&&!selectedPaths.includes(entry.path))entry.reason='not-selected';
 return{manifest:{...manifest,files:entries},files,blobBytes,blobContentLength:blobLengthsKnown?blobContentLength:null};
}

export async function analyzeGitHubSelection(manifest,selectedPaths,options={}){
 const read=await readGitHubSelection(manifest,selectedPaths,options);
 const report=await analyzeSnapshot({n:null,msg:'GitHub '+manifest.owner+'/'+manifest.repo+' @ '+manifest.commitSha},read.files);
 const entries=read.manifest.files.map(entry=>{
  if(entry.status==='read')return{...entry,status:'analyzed'};
  return entry;
 });
 const counts=status=>entries.filter(x=>x.status===status).length;
 const coverage={
  provider:'github',owner:manifest.owner,repo:manifest.repo,requestedRef:manifest.requestedRef,
  commitSha:manifest.commitSha,treeSha:manifest.treeSha,treeTruncated:manifest.treeTruncated,
  clientLimited:manifest.clientLimited,inventoryComplete:manifest.inventoryComplete,
  analysisScope:'selected-files-only',analysisComplete:false,
  inventoried:entries.length,selected:selectedPaths.length,read:counts('analyzed'),analyzed:counts('analyzed'),
  skipped:counts('skipped'),inaccessible:counts('inaccessible'),
  bytes:{metadataBody:manifest.metadataBytes,blobBody:read.blobBytes,totalBody:manifest.metadataBytes+read.blobBytes,metadataContentLength:manifest.metadataContentLength??null,blobContentLength:read.blobContentLength,contentLengthTotal:manifest.metadataContentLength!==null&&manifest.metadataContentLength!==undefined&&read.blobContentLength!==null?manifest.metadataContentLength+read.blobContentLength:null},
  files:entries.map(({path,size,blobSha,status,reason,error})=>({path,size,blobSha,status,reason,...(error?{error}:{})}))
 };
 report.limitations.push('Análisis remoto parcial: solo se entregaron al analizador los archivos seleccionados y verificados; no equivale a una revisión completa del repositorio.');
 if(manifest.treeTruncated||manifest.clientLimited)report.limitations.push('El inventario remoto está incompleto por truncamiento del árbol o límite local.');
 report.remoteCoverage=coverage;
 return{report,coverage};
}

export async function measureGitHubZipHead(manifest,{fetchImpl=globalThis.fetch}={}){
 validateManifest(manifest);
 if(typeof fetchImpl!=='function')return{measurable:false,reason:'fetch-unavailable',contentLength:null};
 const url=apiBase(manifest.owner,manifest.repo)+'/zipball/'+manifest.commitSha;
 try{
  const response=await fetchImpl(url,{method:'HEAD',redirect:'follow'});
  const raw=response.headers?.get?.('content-length')||'';
  const contentLength=/^\d+$/.test(raw)?Number(raw):null;
  let finalHost=null;
  try{finalHost=new URL(response.url||url).hostname}catch{}
  const trustedHost=['api.github.com','codeload.github.com'].includes(finalHost);
  return{
   measurable:!!response.ok&&trustedHost&&Number.isSafeInteger(contentLength)&&contentLength>=0,
   status:response.status,contentLength:trustedHost?contentLength:null,finalHost,
   reason:!response.ok?'http-error':!trustedHost?'unexpected-redirect':contentLength===null?'content-length-not-exposed':null,
   downloadedBodyBytes:0
  };
 }catch{
  return{measurable:false,reason:'cors-or-network',contentLength:null,downloadedBodyBytes:0};
 }
}
