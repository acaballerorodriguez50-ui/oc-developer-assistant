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

test('benchmark MEM inicial: prioriza etiqueta del hallazgo y cuantifica coincidencias solo por extensión',async()=>{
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
  assert.equal(ids[0],relevant.id,'La coincidencia con el código del hallazgo debe tener prioridad');
  assert.ok(ids.includes(distractor.id),'El benchmark registra la coincidencia por extensión como candidato');
  assert.equal(found.length,2,'Se esperan el acierto por código y el candidato débil por extensión');
  truePositives+=ids.includes(relevant.id)?1:0;
  falsePositives+=ids.includes(distractor.id)?1:0;
 }
 const precision=truePositives/(truePositives+falsePositives);
 const recall=truePositives/expectedRelevant;
 assert.equal(truePositives,3);
 assert.equal(falsePositives,3);
 assert.equal(precision,0.5);
 assert.equal(recall,1);
});
