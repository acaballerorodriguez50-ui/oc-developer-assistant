import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRaptorCore} from '../raptor-core.js';
import {prepareAssistantConsultation,consultAssistant,assistantModes} from '../assistant-ai.js';

const makeEditor=(extra={})=>{
 const state={projectId:'project-1',baseVersionId:'project-1:1',currentPath:'src/main.js',dirty:false,stale:false,
  files:[{path:'src/main.js',size:20,editable:true},{path:'src/helper.js',size:12,editable:true},{path:'src/third.js',size:10,editable:true}],...extra};
 const files={'src/main.js':'const answer = 42;','src/helper.js':'export const ready = true;','src/third.js':'export const count = 3;'};
 return {getState:()=>state,getFile:path=>files[path]??null};
};

test('el adaptador ofrece las cuatro acciones sin crear otro modelo',()=>{
 assert.deepEqual(assistantModes,['generate','analyze','repair','explain']);
});
test('programar no incluye archivos del proyecto por defecto',async()=>{
 const intelligence=createRaptorCore(),editor=makeEditor();
 const result=await prepareAssistantConsultation({intelligence,editor,mode:'generate',question:'Crea un menú de pausa'});
 assert.equal(result.task,'code');
 assert.equal(result.prepared.preview.context.selectedFiles,undefined);
 assert.deepEqual(result.prepared.providers,['deepseek','claude','openai']);
});
test('analizar requiere selección explícita y solo incluye el archivo seleccionado',async()=>{
 const intelligence=createRaptorCore(),editor=makeEditor();
 await assert.rejects(prepareAssistantConsultation({intelligence,editor,mode:'analyze'}),/Selecciona explícitamente/);
 const result=await prepareAssistantConsultation({intelligence,editor,mode:'analyze',includeCurrentFile:true});
 assert.deepEqual(result.prepared.preview.context.selectedFiles,[{path:'src/main.js',content:'const answer = 42;'}]);
 assert.ok(result.prepared.messages[1].content.includes('src/main.js'));
});
test('la selección avanzada limita y conserva el orden visible de archivos',async()=>{
 const intelligence=createRaptorCore(),editor=makeEditor();
 const result=await prepareAssistantConsultation({intelligence,editor,mode:'explain',includeCurrentFile:true,additionalFiles:['src/helper.js'],providers:['claude']});
 assert.deepEqual(result.prepared.providers,['claude']);
 assert.deepEqual(result.prepared.preview.providers,['claude']);
 assert.deepEqual(result.prepared.preview.context.selectedFiles.map(x=>x.path),['src/main.js','src/helper.js']);
 await assert.rejects(prepareAssistantConsultation({intelligence,editor,mode:'explain',includeCurrentFile:true,additionalFiles:['src/helper.js','src/third.js']}),/máximo dos archivos/);
});
test('reparar solo prepara el archivo actualmente abierto',async()=>{
 const intelligence=createRaptorCore(),editor=makeEditor({currentPath:'src/main.js'});
 const result=await prepareAssistantConsultation({intelligence,editor,mode:'repair',includeCurrentFile:true});
 assert.equal(result.prepared.preview.context.selectedFiles.length,1);
 assert.match(result.prepared.preview.question,/Devuelve SOLO JSON válido/);
});
test('bloquea consultas con borradores sin guardar o versiones obsoletas',async()=>{
 const intelligence=createRaptorCore();
 await assert.rejects(prepareAssistantConsultation({intelligence,editor:makeEditor({dirty:true}),mode:'generate',question:'hola'}),/cambios sin guardar/);
 await assert.rejects(prepareAssistantConsultation({intelligence,editor:makeEditor({stale:true}),mode:'generate',question:'hola'}),/versión del proyecto cambió/);
});
test('la consulta no intenta enviar datos si RaptorCore no tiene pasarela',async()=>{
 let calls=0;
 await assert.rejects(consultAssistant({intelligence:{externalReady:false,consultExternal:()=>{calls++}},consultation:{prepared:{}},consent:true}),/pasarela segura.*No se enviaron datos/i);
 assert.equal(calls,0);
});
