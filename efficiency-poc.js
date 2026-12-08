import * as db from './db.js';
import { newProject, commit, read, sha } from './vcs.js';

const button=document.querySelector('#run');
const status=document.querySelector('#status');
const output=document.querySelector('#result');
const TEMP_DB=db.TEMP+'efficiency-poc';
const encoder=new TextEncoder();

const makeFiles=(count=24,size=4096)=>{
 const files=Object.create(null);
 for(let i=0;i<count;i++){
  const path='src/'+String(i).padStart(3,'0')+'.js';
  const line='// fixed browser efficiency fixture '+String(i).padStart(3,'0')+'\nconst value = '+i+';\n';
  files[path]=encoder.encode(line.repeat(Math.ceil(size/line.length)).slice(0,size));
 }
 return files;
};
const median=values=>{
 const sorted=[...values].sort((a,b)=>a-b);
 return sorted[Math.floor(sorted.length/2)];
};
const measure=async(fn,rounds=5,operationsPerSample=3)=>{
 await fn();
 const samples=[];
 let result;
 for(let i=0;i<rounds;i++){
  const start=performance.now();
  for(let j=0;j<operationsPerSample;j++)result=await fn();
  samples.push((performance.now()-start)/operationsPerSample);
 }
 return{
  medianMs:Number(median(samples).toFixed(3)),
  minMs:Number(Math.min(...samples).toFixed(3)),
  maxMs:Number(Math.max(...samples).toFixed(3)),
  samplesMs:samples.map(x=>Number(x.toFixed(3))),
  operationsPerSample,
  result
 };
};
const print=(name,r)=>({
 task:name,medianMs:r.medianMs,minMs:r.minMs,maxMs:r.maxMs,
 operationsPerSample:r.operationsPerSample,samplesMs:r.samplesMs
});
const sameFiles=(actual,expected)=>{
 const names=Object.keys(expected).sort();
 if(Object.keys(actual).sort().join('|')!==names.join('|'))throw Error('El conjunto de rutas no coincide');
 for(const path of names)if(actual[path].length!==expected[path].length)throw Error('Tamaño distinto: '+path);
};

button.addEventListener('click',async()=>{
 button.disabled=true;
 status.textContent='Preparando base temporal aislada…';
 output.textContent='Ejecutando. No cierres esta página.';
 const results=[];
 let cleanupError=null;
 try{
  await db.close();
  await db.dropTemp(TEMP_DB);
  db.use(TEMP_DB);

  status.textContent='1/4 · Midiendo commits con blobs ya existentes…';
  const existingFiles=makeFiles();
  const projectA=await newProject('EFF browser existing blobs');
  let headA=projectA.id+':0';
  const baseA=await commit(projectA.id,existingFiles,'Base EFF-02A','dev',headA);
  headA=baseA.id;
  const commitExisting=await measure(async()=>{
   const saved=await commit(projectA.id,existingFiles,'EFF-02A repeated blobs','dev',headA);
   headA=saved.id;
   return saved;
  });
  if(commitExisting.result.n!==17)throw Error('La secuencia de commit repetido no coincide');
  results.push(print('Commit con blobs existentes (24 × 4 KiB)',commitExisting));

  status.textContent='2/4 · Midiendo commits con contenidos nuevos…';
  const projectC=await newProject('EFF browser new blobs');
  let headC=projectC.id+':0',sequence=0;
  const commitNew=await measure(async()=>{
   sequence++;
   const files=makeFiles();
   const tag=encoder.encode(String(sequence).padStart(4,'0'));
   for(const path of Object.keys(files)){
    const bytes=files[path].slice();
    bytes.set(tag,0);
    files[path]=bytes;
   }
   const saved=await commit(projectC.id,files,'EFF-02C new blobs','dev',headC);
   headC=saved.id;
   return saved;
  });
  if(commitNew.result.n!==16)throw Error('La secuencia de commit nuevo no coincide');
  results.push(print('Commit con blobs nuevos (24 × 4 KiB)',commitNew));

  status.textContent='3/4 · Midiendo lectura y verificación…';
  const readFiles=makeFiles();
  const projectB=await newProject('EFF browser read');
  const readBase=await commit(projectB.id,readFiles,'Base EFF-02B','dev',projectB.id+':0');
  const readBench=await measure(async()=>{
   const actual=await read(readBase.id);
   sameFiles(actual,readFiles);
   return actual;
  });
  if(Object.keys(readBench.result).length!==24)throw Error('La lectura no devolvió 24 archivos');
  results.push(print('Lectura verificada (24 × 4 KiB)',readBench));

  status.textContent='4/4 · Midiendo SHA-256…';
  const hashFiles=makeFiles();
  const hashBench=await measure(async()=>{
   const hashes=[];
   for(const path of Object.keys(hashFiles))hashes.push(await sha(hashFiles[path]));
   if(hashes.length!==24||!hashes.every(x=>/^[a-f0-9]{64}$/.test(x)))throw Error('Hash no válido');
   return hashes;
  });
  results.push(print('24 hashes SHA-256 secuenciales',hashBench));

  output.textContent=JSON.stringify({
   environment:{
    userAgent:navigator.userAgent,
    hardwareConcurrency:navigator.hardwareConcurrency||null,
    storage:'IndexedDB real del navegador',
    database:'temporal aislada; eliminada al finalizar',
    fixture:'24 archivos × 4 KiB',
    rounds:5,
    operationsPerSample:3
   },
   results
  },null,2);
  status.textContent='Medición terminada. Limpiando la base temporal…';
 }catch(error){
  output.textContent=JSON.stringify({error:String(error),results},null,2);
  status.textContent='La prueba se detuvo; se intentará limpiar la base temporal.';
 }finally{
  try{
   await db.close();
   await db.dropTemp(TEMP_DB);
   db.use('oc-assistant');
  }catch(error){
   cleanupError=String(error);
   try{await db.close();db.use('oc-assistant')}catch{}
  }
  if(cleanupError){
   status.textContent='Atención: no se pudo confirmar la limpieza. Cierra otras copias de esta prueba y vuelve a ejecutarla para que elimine la base temporal anterior.';
   output.textContent+='\n\nLIMPIEZA PENDIENTE: '+cleanupError;
  }else if(status.textContent.includes('limpiando')||status.textContent.includes('limpiar')){
   status.textContent='Prueba terminada y base temporal eliminada.';
  }
  button.disabled=false;
 }
});
