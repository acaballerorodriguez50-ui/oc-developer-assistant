import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import { saveLesson, findRelevantLessons } from '../learning.js';

let activeDb;
beforeEach(async()=>{await db.close();activeDb=db.TEMP+crypto.randomUUID().replaceAll('-','');db.use(activeDb)});
afterEach(async()=>{await db.close();await db.dropTemp(activeDb);db.use('oc-assistant')});

const lesson=(projectId,title,tags)=>saveLesson({
 scope:'project',projectId,status:'experimental',confidence:'low',title,
 summary:'Fixture controlado del benchmark MEM',
 observations:'Registro sintético etiquetado para evaluar recuperación',
 tags
});

test('benchmark MEM inicial: la extensión refuerza pero no incorpora una lección por sí sola',async()=>{
 const cases=[
  {issue:{code:'Eval',path:'src/app.js'},relevant:{title:'Corrección de eval en JavaScript',tags:['eval','js']},distractor:{title:'Diseño CSS dentro de un proyecto JavaScript',tags:['js']}},
  {issue:{code:'JSON inválido',path:'config/settings.json'},relevant:{title:'Diagnóstico de JSON inválido',tags:['json inválido','json']},distractor:{title:'Convención de nombres de archivos JSON',tags:['json']}},
  {issue:{code:'Depuración',path:'src/main.js'},relevant:{title:'Retirar debugger residual',tags:['depuración','js']},distractor:{title:'Formato general de módulos JavaScript',tags:['js']}}
 ];
 let truePositives=0,falsePositives=0,expectedRelevant=0;
 for(let index=0;index<cases.length;index++){
  const item=cases[index],projectId='benchmark-mem-'+index;
  const relevant=await lesson(projectId,item.relevant.title,item.relevant.tags);
  const distractor=await lesson(projectId,item.distractor.title,item.distractor.tags);
  const found=await findRelevantLessons(projectId,item.issue);
  const ids=found.map(x=>x.id);
  expectedRelevant++;
  assert.deepEqual(ids,[relevant.id],'Solo debe entrar la lección que coincide con el código del hallazgo');
  assert.ok(!ids.includes(distractor.id),'La extensión por sí sola no debe incorporar candidatos');
  assert.deepEqual(found[0].matchReasons,['code:'+item.issue.code.toLowerCase(),'extension:'+item.issue.path.split('.').pop()]);
  truePositives+=ids.includes(relevant.id)?1:0;
  falsePositives+=ids.includes(distractor.id)?1:0;
 }
 const precision=truePositives/(truePositives+falsePositives);
 const recall=truePositives/expectedRelevant;
 assert.equal(truePositives,3);
 assert.equal(falsePositives,0);
 assert.equal(precision,1);
 assert.equal(recall,1);
});


test('benchmark MEM ampliado: conserva límites de versión y recuperación semántica sin admitir extensión sola',async()=>{
 const projectId='benchmark-mem-context';
 const current=await saveLesson({scope:'project',projectId,status:'experimental',confidence:'moderate',title:'Eval en versión actual',tags:['eval','js'],source:{type:'manual',context:'Aplicable a versión v2'},observations:'Caso relevante de control'});
 const stale=await saveLesson({scope:'project',projectId,status:'experimental',confidence:'moderate',title:'Eval en versión anterior',tags:['eval','js'],source:{type:'manual',context:'Solo probado en versión v1'},observations:'Caso deliberadamente incompatible'});
 const extensionOnly=await saveLesson({scope:'project',projectId,status:'experimental',confidence:'low',title:'Estilo de módulos JavaScript',tags:['js'],observations:'Coincidencia solo por extensión'});
 const semanticOnly=await saveLesson({scope:'project',projectId,status:'experimental',confidence:'moderate',title:'Evitar ejecución dinámica de texto',tags:['dynamic-code-execution','javascript'],observations:'Descripción equivalente sin etiqueta literal del hallazgo'});
 const found=await findRelevantLessons(projectId,{code:'Eval',path:'src/app.js',version:'v2'});
 const ids=found.map(x=>x.id);
 assert.ok(ids.includes(current.id),'Debe recuperar la lección con etiqueta exacta');
 assert.ok(ids.includes(stale.id),'Línea base: el algoritmo no filtra la versión documentada en la procedencia');
 assert.ok(!ids.includes(extensionOnly.id),'La extensión por sí sola no debe incorporar candidatos');
 assert.ok(!ids.includes(semanticOnly.id),'Línea base: una relación descrita con otras palabras no se recupera sin etiqueta coincidente');
});

test('benchmark MEM ampliado: las lecciones fallidas y sustituidas quedan fuera de recomendaciones activas',async()=>{
 const projectId='benchmark-mem-states';
 const active=await saveLesson({scope:'project',projectId,status:'verified',confidence:'moderate',title:'Eval vigente',tags:['eval','js'],observations:'Solución vigente',tests:'Prueba ejecutada',testRun:{executed:true,result:'passed',date:'2026-12-08',environment:'CI Node',evidence:'Evidencia sintética controlada'}});
 const failed=await saveLesson({scope:'project',projectId,status:'failed',confidence:'low',title:'Eval fallida',tags:['eval','js'],observations:'La propuesta produjo regresión'});
 const obsolete=await saveLesson({scope:'project',projectId,status:'verified',confidence:'moderate',title:'Eval antigua',tags:['eval','js'],observations:'Solución anterior',tests:'Prueba ejecutada',testRun:{executed:true,result:'passed',date:'2026-12-08',environment:'CI Node',evidence:'Evidencia sintética controlada'}});
 await (await import('../learning.js')).updateLessonState(obsolete.id,'superseded','',active.id);
 const current=await findRelevantLessons(projectId,{code:'Eval',path:'src/app.js'});
 const historical=await (await import('../learning.js')).findHistoricalLessons(projectId,{code:'Eval',path:'src/app.js'});
 assert.deepEqual(current.map(x=>x.id),[active.id]);
 assert.ok(historical.some(x=>x.id===failed.id));
 assert.ok(historical.some(x=>x.id===obsolete.id));
});


test('benchmark MEM Misión 1: consulta sin código no recomienda por extensión',async()=>{
 const projectId='benchmark-mem-incomplete';
 await lesson(projectId,'Lección JavaScript',['js']);
 assert.deepEqual(await findRelevantLessons(projectId,{path:'src/app.js'}),[]);
});

test('benchmark MEM Misión 1: conserva aislamiento de proyecto y permite lecciones reutilizables',async()=>{
 const local=await lesson('project-A','Eval privada A',['eval','js']);
 const foreign=await lesson('project-B','Eval privada B',['eval','js']);
 const shared=await saveLesson({scope:'reusable',status:'experimental',confidence:'moderate',title:'Eval reutilizable',tags:['eval','js'],observations:'Experiencia compartida'});
 const found=await findRelevantLessons('project-A',{code:'Eval',path:'src/app.js'});
 const ids=found.map(x=>x.id);
 assert.ok(ids.includes(local.id),'Debe recuperar la lección del proyecto actual');
 assert.ok(ids.includes(shared.id),'Debe permitir conocimiento reutilizable');
 assert.ok(!ids.includes(foreign.id),'No debe recuperar lecciones privadas de otro proyecto');
 for(const item of found)assert.ok(item.matchReasons.length>0,'Cada resultado debe explicar sus coincidencias');
});


test('benchmark MEM Misión 2: el contexto ordena candidatos sin sustituir la coincidencia de código',async()=>{
 const projectId='benchmark-mem-context-ranking';
 const contextual=await saveLesson({
  scope:'project',projectId,status:'experimental',confidence:'low',
  title:'Validar texto dinámico recibido de entrada externa',
  problem:'Evitar texto dinámico recibido desde entrada externa sin validación previa',
  observations:'La entrada externa puede controlar la expresión ejecutada',
  tags:['eval','js']
 });
 const unrelated=await saveLesson({
  scope:'project',projectId,status:'verified',confidence:'high',
  title:'Optimizar carga de imágenes grandes',
  problem:'Reducir consumo de memoria al procesar imágenes grandes durante la carga inicial',
  observations:'Medición de memoria y rendimiento',
  tests:'Pruebas de carga ejecutadas',
  testRun:{executed:true,result:'passed',date:'2026-12-08',environment:'CI Node',evidence:'Evidencia sintética controlada'},
  tags:['eval','js']
 });
 const found=await findRelevantLessons(projectId,{
  code:'Eval',path:'src/app.js',
  detail:'eval ejecuta texto dinámico recibido desde entrada externa sin validación previa'
 });
 assert.equal(found[0].id,contextual.id,'El solapamiento contextual debe superar el desempate por estado y confianza');
 assert.ok(found[0].matchReasons.some(x=>x.startsWith('context:')),'Debe explicar los términos contextuales coincidentes');
 assert.ok(found.some(x=>x.id===unrelated.id),'Un candidato con código coincidente sigue siendo candidato, aunque quede por debajo');
});

test('benchmark MEM Misión 2: estado y confianza solo desempatan candidatos ya relacionados',async()=>{
 const projectId='benchmark-mem-quality-tiebreak';
 const experimental=await saveLesson({
  scope:'project',projectId,status:'experimental',confidence:'low',
  title:'Eval experimental',tags:['eval','js'],observations:'Registro experimental'
 });
 const verified=await saveLesson({
  scope:'project',projectId,status:'verified',confidence:'high',
  title:'Eval verificada',tags:['eval','js'],observations:'Verificación documentada',
  tests:'Pruebas ejecutadas',
  testRun:{executed:true,result:'passed',date:'2026-12-08',environment:'CI Node',evidence:'Evidencia sintética controlada'}
 });
 const found=await findRelevantLessons(projectId,{code:'Eval',path:'src/app.js'});
 assert.equal(found[0].id,verified.id,'La verificación puede desempatar candidatos con relevancia equivalente');
 assert.ok(found.some(x=>x.id===experimental.id),'La lección experimental no debe desaparecer solo por su estado');
});

test('benchmark MEM Misión 2: la coincidencia textual no sustituye la etiqueta de código',async()=>{
 const projectId='benchmark-mem-context-without-code';
 const semantic=await saveLesson({
  scope:'project',projectId,status:'verified',confidence:'high',
  title:'Validar texto dinámico externo',
  problem:'Evitar texto dinámico recibido desde entrada externa sin validación previa',
  observations:'No ejecutar entradas externas sin validación',
  tests:'Pruebas ejecutadas',
  testRun:{executed:true,result:'passed',date:'2026-12-08',environment:'CI Node',evidence:'Evidencia sintética controlada'},
  tags:['dynamic-code-execution','javascript']
 });
 const found=await findRelevantLessons(projectId,{
  code:'Eval',path:'src/app.js',
  detail:'eval ejecuta texto dinámico recibido desde entrada externa sin validación previa'
 });
 assert.ok(!found.some(x=>x.id===semantic.id),'El texto parecido no debe saltarse el requisito de coincidencia por código');
});


test('benchmark MEM Misión 2: una sola palabra común no altera la prioridad contextual',async()=>{
 const projectId='benchmark-mem-weak-overlap';
 const weak=await saveLesson({
  scope:'project',projectId,status:'verified',confidence:'high',
  title:'Dynamic feature verified',
  problem:'A dynamic value was inspected',
  observations:'Only one meaningful word overlaps',
  tests:'Pruebas ejecutadas',
  testRun:{executed:true,result:'passed',date:'2026-12-08',environment:'CI Node',evidence:'Evidencia sintética controlada'},
  tags:['eval','js']
 });
 const unrelated=await saveLesson({
  scope:'project',projectId,status:'experimental',confidence:'low',
  title:'Unrelated experimental record',
  problem:'Database indexing and storage layout',
  observations:'No contextual overlap',
  tags:['eval','js']
 });
 const found=await findRelevantLessons(projectId,{
  code:'Eval',path:'src/app.js',
  detail:'eval tokenization issue dynamic incoming stream'
 });
 assert.equal(found[0].id,weak.id,'Con solapamiento débil, el estado solo puede desempatar');
 assert.ok(!found[0].matchReasons.some(x=>x.startsWith('context:')),'Una palabra común no debe declararse coincidencia contextual');
 assert.ok(found.some(x=>x.id===unrelated.id));
});

test('benchmark MEM Misión 2: normaliza acentos en consultas y lecciones',async()=>{
 const accentedQuery=await saveLesson({
  scope:'project',projectId:'benchmark-mem-accent-query',status:'experimental',confidence:'low',
  title:'Validacion dinamica externa',problem:'Revision tecnica de entrada',
  tags:['eval','js']
 });
 const first=await findRelevantLessons('benchmark-mem-accent-query',{
  code:'Eval',path:'src/app.js',detail:'validación dinámica externa'
 });
 assert.ok(first.some(x=>x.id===accentedQuery.id),'Una consulta acentuada debe coincidir con una lección sin acentos');
 assert.ok(first.find(x=>x.id===accentedQuery.id).matchReasons.some(x=>x==='context:validacion,dinamica,externa'));

 const accentedLesson=await saveLesson({
  scope:'project',projectId:'benchmark-mem-accent-lesson',status:'experimental',confidence:'low',
  title:'Revisión técnica',problem:'Validación dinámica externa',
  tags:['eval','js']
 });
 const second=await findRelevantLessons('benchmark-mem-accent-lesson',{
  code:'Eval',path:'src/app.js',detail:'revision tecnica'
 });
 assert.ok(second.some(x=>x.id===accentedLesson.id),'Una lección acentuada debe coincidir con una consulta sin acentos');
 assert.ok(second.find(x=>x.id===accentedLesson.id).matchReasons.some(x=>x==='context:revision,tecnica'));
});


test('benchmark MEM: conserva letras distintas y normaliza formas Unicode equivalentes',async()=>{
 const make=async(projectId,title,problem='')=>saveLesson({
  scope:'project',projectId,status:'experimental',confidence:'low',
  title,problem,tags:['eval','js']
 });
 const search=async(projectId,detail)=>findRelevantLessons(projectId,{
  code:'Eval',path:'src/app.js',detail
 });
 const hasContext=(rows,id)=>rows.find(x=>x.id===id)?.matchReasons.some(x=>x.startsWith('context:'))===true;

 const vowel=await make('unicode-vowel','Validación dinámica externa');
 const vowelRows=await search('unicode-vowel','VALIDACION DINAMICA externa');
 assert.ok(hasContext(vowelRows,vowel.id),'Las vocales acentuadas y sus formas simples deben coincidir incluso con mayúsculas');

 const enye=await make('unicode-ene','Cañón fiscal interno');
 const enyeNegative=await search('unicode-ene','canon fiscal externo');
 assert.ok(!hasContext(enyeNegative,enye.id),'ñ no debe confundirse con n');
 const enyePositive=await search('unicode-ene','cañón fiscal externo');
 assert.ok(hasContext(enyePositive,enye.id),'La misma ñ debe coincidir');

 const umlaut=await make('unicode-umlaut','Pingüino polar norte');
 const umlautNegative=await search('unicode-umlaut','pinguino polar sur');
 assert.ok(!hasContext(umlautNegative,umlaut.id),'ü no debe confundirse con u');
 const umlautPositive=await search('unicode-umlaut','pingüino polar sur');
 assert.ok(hasContext(umlautPositive,umlaut.id),'La misma ü debe coincidir');

 const cedilla=await make('unicode-cedilla','Façade pattern robust');
 const cedillaNegative=await search('unicode-cedilla','facade pattern fragile');
 assert.ok(!hasContext(cedillaNegative,cedilla.id),'ç no debe confundirse con c');
 const cedillaPositive=await search('unicode-cedilla','façade pattern fragile');
 assert.ok(hasContext(cedillaPositive,cedilla.id),'La misma ç debe coincidir');

 const decomposed=await make('unicode-nfd','Cañón técnico externo');
 const nfdRows=await search('unicode-nfd','can\u0303on tecnico externo');
 assert.ok(hasContext(nfdRows,decomposed.id),'Las formas NFC y NFD equivalentes deben coincidir');

 const codeTag=await saveLesson({
  scope:'project',projectId:'unicode-code-tag',status:'experimental',
  title:'Etiqueta de código con eñe',tags:['señal','js']
 });
 const wrongCode=await findRelevantLessons('unicode-code-tag',{
  code:'senal',path:'src/app.js',detail:'señal detectada'
 });
 assert.ok(!wrongCode.some(x=>x.id===codeTag.id),'Las etiquetas de código deben conservar comparación exacta');
});
