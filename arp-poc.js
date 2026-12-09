import {inventoryGitHubRepository,analyzeGitHubSelection,measureGitHubZipHead} from './arp-github.js';
import {formatBytes} from './analyzer.js';

const $=id=>document.getElementById(id);
let manifest=null,lastAnalysis=null,lastSelection=[];
const setStatus=value=>{$('status').textContent=value};
const setReport=value=>{$('report').textContent=value};
const busy=value=>{
 $('inventory').disabled=value;
 $('analyze').disabled=value||!manifest;
 $('zipHead').disabled=value||!manifest;
};
const selected=()=>[...document.querySelectorAll('#fileChoices input[type=checkbox]:checked')].map(x=>x.value);
const renderFiles=()=>{
 const host=$('fileChoices');
 host.replaceChildren();
 if(!manifest?.files?.length){host.textContent='No se encontraron archivos de tipo blob en el árbol devuelto.';return}
 const eligible=manifest.files.filter(x=>x.status==='inventoried'&&Number.isSafeInteger(x.size)&&x.size<=1024*1024);
 const visible=manifest.files.slice(0,80);
 for(const item of visible){
  const row=document.createElement('label');row.className='file-choice';
  const check=document.createElement('input');check.type='checkbox';check.value=item.path;
  check.disabled=item.status!=='inventoried'||!Number.isSafeInteger(item.size)||item.size>1024*1024;
  check.addEventListener('change',()=>{
   const chosen=selected();
   if(chosen.length>3){check.checked=false;setStatus('Máximo tres archivos por prueba.');return}
   $('analyze').disabled=!manifest||chosen.length===0;
  });
  if(['app.js','analyzer.js','index.html'].includes(item.path)&&!check.disabled&&selected().length<3)check.checked=true;
  const name=document.createElement('span');
  name.textContent=item.path+' · '+(item.size===null?'tamaño desconocido':formatBytes(item.size))+(item.status==='skipped'?' · omitido: '+item.reason:'');
  row.append(check,name);host.append(row);
 }
 const hidden=manifest.files.length-visible.length;
 $('inventoryInfo').textContent=
  'Commit fijo: '+manifest.commitSha+
  '\nÁrbol: '+manifest.treeSha+
  '\nEntradas de archivo devueltas: '+manifest.fileEntryCount+
  '\nÁrbol truncado: '+(manifest.treeTruncated?'SÍ':'no')+
  '\nLímite local alcanzado: '+(manifest.clientLimited?'SÍ':'no')+
  '\nInventario completo: '+(manifest.inventoryComplete?'sí':'NO')+
  (hidden?'\nSe muestran solo los primeros '+visible.length+' archivos; hay '+hidden+' más.':'')+
  '\nArchivos aptos para esta prueba (máximo 1 MiB): '+eligible.length;
 $('analyze').disabled=selected().length===0;
 $('zipHead').disabled=false;
};

$('inventory').addEventListener('click',async()=>{
 busy(true);manifest=null;lastAnalysis=null;lastSelection=[];$('fileChoices').replaceChildren();$('inventoryInfo').textContent='Consultando API pública de GitHub…';setReport('Todavía no hay análisis.');
 try{
  manifest=await inventoryGitHubRepository({owner:$('owner').value.trim(),repo:$('repo').value.trim(),ref:$('ref').value.trim()});
  renderFiles();
  setStatus('Inventario recibido.\nBytes de metadatos (cuerpo decodificado): '+formatBytes(manifest.metadataBytes)+
   '\nLa consulta no ha leído el contenido de ningún archivo.');
 }catch(error){manifest=null;$('inventoryInfo').textContent='No se pudo crear el inventario.';setStatus(error?.message||'Error desconocido');}
 finally{busy(false);$('analyze').disabled=!manifest||selected().length===0;$('zipHead').disabled=!manifest}
});

$('analyze').addEventListener('click',async()=>{
 if(!manifest)return;
 const paths=selected();if(!paths.length)return setStatus('Selecciona al menos un archivo.');
 busy(true);lastAnalysis=null;lastSelection=paths;
 try{
  const result=await analyzeGitHubSelection(manifest,paths);
  lastAnalysis=result;
  const c=result.coverage;
  setStatus(
   'Análisis parcial completado.\n'+
   'Commit: '+c.commitSha+'\n'+
   'Inventario completo: '+(c.inventoryComplete?'sí':'NO')+'\n'+
   'Archivos seleccionados: '+c.selected+'\n'+
   'Leídos y verificados: '+c.read+'\n'+
   'Analizados: '+c.analyzed+'\n'+
   'Omitidos: '+c.skipped+'\n'+
   'Inaccesibles: '+c.inaccessible+'\n'+
   'Bytes de metadatos (cuerpo decodificado): '+formatBytes(c.bytes.metadataBody)+'\n'+
   'Bytes de blobs (cuerpo decodificado): '+formatBytes(c.bytes.blobBody)+'\n'+
   'Content-Length acumulado comparable: '+(c.bytes.contentLengthTotal===null?'no expuesto por CORS/origen':formatBytes(c.bytes.contentLengthTotal))+'\n'+
   'Cobertura: solo archivos seleccionados; no representa el repositorio completo.'
  );
  const issues=result.report.issues.length
   ?result.report.issues.map(x=>'['+x.level+'] '+x.code+' · '+x.path+(x.line?' · línea '+x.line:'')+'\n'+x.detail).join('\n\n')
   :'No se detectaron patrones conocidos en los archivos seleccionados.';
  const fileStates=c.files.filter(x=>paths.includes(x.path)).map(x=>x.path+' → '+x.status+(x.reason?' ('+x.reason+')':'')).join('\n');
  setReport('Archivos seleccionados:\n'+fileStates+'\n\nHallazgos del analizador:\n'+issues+'\n\nLimitaciones:\n- '+result.report.limitations.join('\n- '));
 }catch(error){setStatus(error?.message||'No se pudo completar el análisis.')}
 finally{busy(false);$('analyze').disabled=selected().length===0}
});

$('zipHead').addEventListener('click',async()=>{
 if(!manifest)return;
 busy(true);
 try{
  const baseline=await measureGitHubZipHead(manifest);
  if(!baseline.measurable){
   setStatus('No se pudo medir el ZIP mediante HEAD. Motivo: '+baseline.reason+'.\nNo se descargó el ZIP y no se afirmará un ahorro.');
  }else{
   let comparison='ZIP completo (Content-Length): '+formatBytes(baseline.contentLength)+
    '\nLa medición usa HEAD; el cuerpo del ZIP no se descargó.';
   if(lastAnalysis){
    const selective=lastAnalysis.coverage.bytes.contentLengthTotal;
    const saved=baseline.contentLength>0?(1-selective/baseline.contentLength)*100:null;
    comparison+='\nLectura selectiva (Content-Length): '+(selective===null?'no medible':formatBytes(selective))+
     '\nAhorro estimado por Content-Length: '+(saved===null?'no calculable':saved.toFixed(1)+' %')+
     '\nObjetivo experimental: 80 % o más.';
   }else comparison+='\nEjecuta primero la lectura selectiva para comparar.';
   setStatus(comparison);
  }
 }catch(error){setStatus(error?.message||'No se pudo medir el ZIP.')}
 finally{busy(false);$('analyze').disabled=!manifest||selected().length===0}
});
