// Memoria de aprendizaje local: no entrena un modelo ni transmite datos.
import * as db from './db.js';

const TYPES=new Set(['project','reusable']);
const LESSON_STATES=new Set(['experimental','verified','failed','superseded']);
const PROPOSAL_STATES=new Set(['proposed','approved-for-preparation','rejected','prepared','validated','failed']);
const CONFIDENCE=new Set(['low','moderate','high']);
const text=(v,max,name,required=false)=>{if(typeof v!=='string')throw Error(name+' no válido');const s=v.trim();if(required&&!s)throw Error(name+' es obligatorio');if(s.length>max)throw Error(name+' supera el límite de '+max+' caracteres');return s};
const id=()=>crypto.randomUUID();
const stamp=()=>Date.now();

export async function saveLesson(input={}){
 const scope=input.scope||'project',status=input.status||'experimental',confidence=input.confidence||'low';
 if(!TYPES.has(scope))throw Error('Tipo de conocimiento no válido');
 if(!LESSON_STATES.has(status))throw Error('Estado de lección no válido');
 if(!CONFIDENCE.has(confidence))throw Error('Nivel de confianza no válido');
 const projectId=scope==='project'?text(input.projectId,100,'Proyecto',true):null;
 if(status==='verified'&&!text(input.tests||'',3000,'Pruebas',true))throw Error('Una lección verificada necesita pruebas documentadas');
 const record={id:id(),scope,projectId,status,confidence,
  title:text(input.title,120,'Título',true),summary:text(input.summary||'',600,'Resumen'),
  problem:text(input.problem||'',2000,'Problema'),observations:text(input.observations||'',3000,'Observaciones'),
  hypotheses:text(input.hypotheses||'',3000,'Hipótesis'),solution:text(input.solution||'',3000,'Solución'),
  tests:text(input.tests||'',3000,'Pruebas'),limitations:text(input.limitations||'',2000,'Limitaciones'),
  references:Array.isArray(input.references)?input.references.slice(0,20).map(x=>text(x,300,'Referencia')):[],
  createdAt:stamp(),updatedAt:stamp(),revision:1};
 await db.tx(['lessons'],o=>o.lessons.add(record));
 return record;
}
export async function listLessons(projectId=null){
 const all=await db.all('lessons');
 return all.filter(x=>x.scope==='reusable'||(projectId&&x.scope==='project'&&x.projectId===projectId)).sort((a,b)=>b.updatedAt-a.updatedAt);
}
export async function updateLessonState(lessonId,status,tests=''){
 if(!LESSON_STATES.has(status))throw Error('Estado de lección no válido');
 return db.tx(['lessons'],async o=>{const old=await o.lessons.get(lessonId);if(!old)throw Error('Lección no encontrada');
  if(status==='verified'&&!text(tests||old.tests||'',3000,'Pruebas',true))throw Error('No se puede verificar una lección sin pruebas documentadas');
  const next={...old,status,tests:tests?text(tests,3000,'Pruebas'):old.tests,updatedAt:stamp(),revision:(old.revision||1)+1};
  await o.lessons.put(next);return next});
}
export async function createProposal(input={}){
 const projectId=text(input.projectId,100,'Proyecto',true);
 const record={id:id(),projectId,sourceVersionId:text(input.sourceVersionId||'',120,'Versión de origen'),
  title:text(input.title,160,'Título',true),problem:text(input.problem,2000,'Problema',true),
  evidence:text(input.evidence||'',3000,'Evidencia'),cause:text(input.cause||'',2000,'Causa probable'),
  alternatives:text(input.alternatives||'',2000,'Alternativas'),recommendation:text(input.recommendation,3000,'Propuesta',true),
  affectedFiles:Array.isArray(input.affectedFiles)?input.affectedFiles.slice(0,30).map(x=>text(x,300,'Archivo')):[],
  risks:text(input.risks||'',2000,'Riesgos'),tests:text(input.tests||'',2000,'Pruebas propuestas'),
  confidence:CONFIDENCE.has(input.confidence)?input.confidence:'low',status:'proposed',
  approvalNote:'',createdAt:stamp(),updatedAt:stamp(),revision:1};
 await db.tx(['proposals'],o=>o.proposals.add(record));return record;
}
export async function listProposals(projectId){
 const all=await db.all('proposals');
 return all.filter(x=>x.projectId===projectId).sort((a,b)=>b.updatedAt-a.updatedAt);
}
const NEXT={
 proposed:new Set(['approved-for-preparation','rejected']),
 'approved-for-preparation':new Set(['prepared','rejected']),
 prepared:new Set(['validated','failed']),
 validated:new Set(),rejected:new Set(),failed:new Set()
};
export async function updateProposalStatus(proposalId,status,note=''){
 if(!PROPOSAL_STATES.has(status))throw Error('Estado de propuesta no válido');
 return db.tx(['proposals'],async o=>{const old=await o.proposals.get(proposalId);if(!old)throw Error('Propuesta no encontrada');
  if(!NEXT[old.status]?.has(status))throw Error('Transición no permitida: '+old.status+' → '+status);
  const next={...old,status,approvalNote:text(note,1000,'Nota'),updatedAt:stamp(),revision:(old.revision||1)+1};
  await o.proposals.put(next);return next});
}

const GUIDANCE={
 'JSON inválido':{cause:'El contenido no cumple el formato JSON esperado.',recommendation:'Revisar el mensaje del analizador, localizar el carácter o estructura incorrecta y corregir el JSON respetando comillas, comas, llaves y corchetes.',tests:'Volver a analizar el archivo y comprobar que JSON.parse lo acepta; revisar también que la aplicación consuma las claves esperadas.'},
 'Eval':{cause:'Se detectó eval(), que interpreta texto como código y puede abrir riesgos si la entrada no es confiable.',recommendation:'Investigar de dónde procede el texto. Si es posible, sustituir eval() por JSON.parse, una tabla de funciones permitidas o una lógica explícita. No cambiarlo sin entender su uso.',tests:'Buscar todos los usos, probar los casos que dependían de esa expresión y confirmar que datos externos no se ejecutan como código.'},
 'Depuración':{cause:'Quedó una instrucción debugger en el archivo.',recommendation:'Comprobar si es intencional. Si no lo es, retirarla mediante un cambio revisado.',tests:'Ejecutar las comprobaciones del proyecto y buscar otras instrucciones debugger.'},
 'Llaves CSS':{cause:'El número de llaves de apertura y cierre no coincide.',recommendation:'Revisar bloques CSS cercanos y comentarios; no añadir o quitar llaves automáticamente sin localizar el bloque afectado.',tests:'Volver a analizar el CSS y comprobar la vista en los tamaños de pantalla usados.'},
 'Evento HTML':{cause:'Se detectó un atributo de evento en línea.',recommendation:'Revisar el origen de los datos y si conviene mover el controlador a JavaScript separado. Comprobar validación y seguridad antes de cambiarlo.',tests:'Probar el control con teclado y pantalla táctil, y comprobar que el evento se ejecuta una sola vez.'},
 'Conexión externa':{cause:'El archivo parece realizar una conexión externa.',recommendation:'Confirmar que el destino es necesario, conocido y autorizado; documentar qué datos se envían y qué ocurre sin conexión.',tests:'Probar con y sin conexión y verificar que no se envían datos no previstos.'},
 'Pendiente':{cause:'Existe una anotación TODO/FIXME/HACK que indica trabajo pendiente.',recommendation:'Determinar si la tarea sigue vigente, describir el resultado esperado y convertirla en una tarea concreta o retirar la anotación obsoleta.',tests:'Comprobar el comportamiento relacionado y confirmar que la tarea queda resuelta o documentada.'}
};
export function guidanceForIssue(issue){
 const g=GUIDANCE[issue?.code]||{cause:'El analizador ha señalado un patrón que necesita revisión humana.',recommendation:'Inspeccionar el fragmento y su contexto antes de cambiar nada. Buscar documentación oficial y reproducir el comportamiento si es posible.',tests:'Repetir el análisis y ejecutar las pruebas relevantes del proyecto.'};
 return {...g,confidence:GUIDANCE[issue?.code]?'moderate':'low'};
}
export async function proposeFromIssue(projectId,versionId,issue){
 const g=guidanceForIssue(issue),title='Revisar: '+String(issue?.code||'hallazgo').slice(0,120),problem=[issue?.path,issue?.line?'línea '+issue.line:null,issue?.detail||issue?.code].filter(Boolean).join(' · ');
 const previous=(await listProposals(projectId)).find(x=>x.sourceVersionId===versionId&&x.title===title&&x.problem===problem);
 if(previous)return previous;
 return createProposal({projectId,sourceVersionId:versionId,title,
  problem,
  evidence:'Hallazgo del analizador local. Es una señal para revisar, no una demostración de defecto.',
  cause:g.cause,recommendation:g.recommendation,tests:g.tests,confidence:g.confidence,
  affectedFiles:issue?.path?[issue.path]:[],risks:'La sugerencia es heurística. No aplicar cambios sin revisar el archivo y confirmar el contexto.'});
}
