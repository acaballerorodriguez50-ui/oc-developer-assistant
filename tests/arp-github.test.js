import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
 inventoryGitHubRepository,readGitHubSelection,analyzeGitHubSelection,measureGitHubZipHead
} from '../arp-github.js';

const owner='acaballerorodriguez50-ui',repo='oc-developer-assistant';
const commitSha='1'.repeat(40),treeSha='2'.repeat(40);
const bytes=value=>new TextEncoder().encode(value);
const gitSha=value=>{
 const data=Buffer.from(value);
 return createHash('sha1').update(Buffer.concat([Buffer.from('blob '+data.length+'\0'),data])).digest('hex');
};
const response=(data,{status=200,url='https://api.github.com/test',contentLength}={})=>{
 const body=Buffer.from(typeof data==='string'?data:JSON.stringify(data));
 return{
  ok:status>=200&&status<300,status,url,
  headers:{get:name=>name.toLowerCase()==='content-length'&&contentLength!==undefined?String(contentLength):null},
  arrayBuffer:async()=>body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)
 };
};
const commitBody={sha:commitSha,commit:{tree:{sha:treeSha}}};
const makeTree=(entries,truncated=false)=>({sha:treeSha,truncated,tree:entries});
const blobBody=value=>({encoding:'base64',content:Buffer.from(value).toString('base64')});
const file=(path,value,extra={})=>({path,type:'blob',mode:'100644',size:bytes(value).length,sha:gitSha(value),...extra});
const baseUrl='https://api.github.com/repos/'+owner+'/'+repo;

test('ARP-1 resuelve una referencia una vez y fija el árbol por SHA',async()=>{
 const calls=[];
 const fetchImpl=async url=>{
  calls.push(url);
  if(url===baseUrl+'/commits/main')return response(commitBody,{contentLength:100});
  if(url===baseUrl+'/git/trees/'+treeSha+'?recursive=1')return response(makeTree([file('app.js','const ready=true;')]),{contentLength:200});
  throw new Error('Solicitud inesperada: '+url);
 };
 const manifest=await inventoryGitHubRepository({owner,repo,ref:'main',fetchImpl});
 assert.equal(manifest.commitSha,commitSha);
 assert.equal(manifest.treeSha,treeSha);
 assert.equal(manifest.inventoryComplete,true);
 assert.equal(manifest.metadataContentLength,300);
 assert.equal(manifest.files[0].status,'inventoried');
 assert.deepEqual(calls,[baseUrl+'/commits/main',baseUrl+'/git/trees/'+treeSha+'?recursive=1']);
});

test('ARP-1 lee solo el blob seleccionado y comprueba el Git blob SHA antes del análisis',async()=>{
 const source='const result = eval("1");';
 const entry=file('src/app.js',source);
 const calls=[];
 const fetchImpl=async url=>{
  calls.push(url);
  if(url===baseUrl+'/git/blobs/'+entry.sha)return response(blobBody(source),{contentLength:180});
  throw new Error('No debía solicitarse: '+url);
 };
 const other=file('src/other.js','const other=true;');
 const manifest={
  format:'arp-github-manifest-v1',provider:'github',owner,repo,requestedRef:'main',
  commitSha,treeSha,treeTruncated:false,clientLimited:false,inventoryComplete:true,
  metadataBytes:120,metadataContentLength:320,files:[{...entry,blobSha:entry.sha,status:'inventoried',reason:null},{...other,blobSha:other.sha,status:'inventoried',reason:null}]
 };
 const result=await analyzeGitHubSelection(manifest,['src/app.js'],{fetchImpl});
 assert.equal(calls.length,1);
 assert.equal(result.coverage.analyzed,1);
 assert.equal(result.coverage.bytes.contentLengthTotal,500);
 assert.equal(result.coverage.inaccessible,0);
 assert.equal(result.coverage.analysisComplete,false);
 assert.ok(result.report.issues.some(x=>x.code==='Eval'));
 assert.ok(result.report.limitations.some(x=>x.includes('Análisis remoto parcial')));
 assert.equal(result.coverage.files[0].status,'analyzed');
 assert.equal(result.coverage.files[1].status,'inventoried');
 assert.equal(result.coverage.files[1].reason,'not-selected');
});

test('ARP-1 no solicita archivos mayores de 1 MiB y explica la omisión',async()=>{
 const large={path:'large.txt',type:'blob',mode:'100644',size:1024*1024+1,blobSha:'3'.repeat(40),status:'inventoried',reason:null};
 const manifest={format:'arp-github-manifest-v1',provider:'github',owner,repo,commitSha,treeSha,files:[large]};
 let calls=0;
 const result=await readGitHubSelection(manifest,['large.txt'],{fetchImpl:async()=>{calls++;throw Error('No debía solicitarse')}});
 assert.equal(calls,0);
 assert.equal(result.manifest.files[0].status,'skipped');
 assert.equal(result.manifest.files[0].reason,'over-analysis-limit');
});

test('ARP-1 registra un hash incorrecto como inaccesible y no entrega el contenido',async()=>{
 const entry=file('src/app.js','const safe=true;');
 const manifest={format:'arp-github-manifest-v1',provider:'github',owner,repo,commitSha,treeSha,files:[{...entry,blobSha:'4'.repeat(40),status:'inventoried',reason:null}]};
 const result=await readGitHubSelection(manifest,['src/app.js'],{fetchImpl:async()=>response(blobBody('const safe=true;'))});
 assert.equal(result.files['src/app.js'],undefined);
 assert.equal(result.manifest.files[0].status,'inaccessible');
 assert.equal(result.manifest.files[0].reason,'hash-mismatch');
});

test('ARP-1 conserva el aviso de árbol truncado y no declara inventario completo',async()=>{
 const fetchImpl=async url=>url===baseUrl+'/commits/main'
  ?response(commitBody)
  :response(makeTree([file('app.js','const ready=true;')],true));
 const manifest=await inventoryGitHubRepository({owner,repo,ref:'main',fetchImpl});
 assert.equal(manifest.treeTruncated,true);
 assert.equal(manifest.inventoryComplete,false);
});

test('ARP-1 limita selección a tres archivos y rechaza manifiestos ajenos',async()=>{
 const manifest={format:'arp-github-manifest-v1',provider:'github',owner,repo,commitSha,treeSha,files:[]};
 await assert.rejects(readGitHubSelection(manifest,['a','b','c','d']),/entre 1 y 3 archivos/);
 await assert.rejects(readGitHubSelection({...manifest,format:'otro'},['a']),/manifiesto remoto no es válido/);
});

test('la medición ZIP usa HEAD y no descarga el cuerpo del archivo',async()=>{
 const manifest={format:'arp-github-manifest-v1',provider:'github',owner,repo,commitSha,treeSha,files:[]};
 let method='';
 const result=await measureGitHubZipHead(manifest,{fetchImpl:async(url,options)=>{
  method=options.method;
  return{ok:true,status:200,url:'https://codeload.github.com/'+owner+'/'+repo+'/legacy.zip/'+commitSha,headers:{get:name=>name==='content-length'?'4096':null}};
 }});
 assert.equal(method,'HEAD');
 assert.equal(result.measurable,true);
 assert.equal(result.contentLength,4096);
 assert.equal(result.downloadedBodyBytes,0);
});
