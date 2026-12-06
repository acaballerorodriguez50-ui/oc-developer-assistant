import*as V from './vcs.js';import{run}from './selftest.js';
const VER='0.2.1',$=i=>document.getElementById(i),out=m=>$('out').textContent=m;let pid=null,busy=false,reloadWanted=false;
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_');a.hidden=true;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},6e4)};
const guard=f=>async(...a)=>{if(busy)return out('Hay otra operación en curso…');busy=true;try{await f(...a)}catch(e){out('Error: '+e.message);V.log('error',e.message)}finally{busy=false;if(reloadWanted)location.reload()}};
addEventListener('error',e=>V.log('error',e.message));addEventListener('unhandledrejection',e=>V.log('error',e.reason&&e.reason.message));
const net=()=>$('net').textContent=(navigator.onLine?'En línea':'Sin conexión')+' · Sincronización remota: no implementada en esta versión';
addEventListener('online',net);addEventListener('offline',net);net();
async function status(){let t='';try{const e=await navigator.storage.estimate();t=`Usado ${(e.usage/1048576).toFixed(1)} MB · `+((await navigator.storage.persisted())?'almacenamiento protegido ✔':'almacenamiento NO protegido (pulsa Proteger)')}catch{t='Estado de almacenamiento no disponible'}$('st').textContent=t}
async function pick(){const ps=await V.projects(),s=$('pj');s.replaceChildren(...ps.map(p=>Object.assign(document.createElement('option'),{value:p.id,textContent:p.name})));if(!pid&&ps[0])pid=ps[0].id;if(pid)s.value=pid;await list()}
async function list(){const b=$('bk'),l=$('ls');b.replaceChildren();l.replaceChildren();if(!pid){l.textContent='Crea un proyecto para empezar.';return}
 const p=(await V.projects()).find(x=>x.id===pid),bs=await V.backupStatus(pid),w=(c,t)=>{const d=document.createElement('div');d.className=c;d.textContent=t;b.append(d)};
 if(V.needsBackup(bs))w('warn',bs.verN?`⚠ Última copia VERIFICADA: versión #${bs.verN} (la actual es #${bs.head}). Exporta una copia ZIP y verifícala.`:'⚠ Ninguna copia ZIP verificada. Genera una, guárdala y usa "Verificar copia guardada".');
 else if(bs.head)w('info',`Última copia verificada: versión #${bs.verN}.`);
 if(bs.pending)w('info',`${bs.pending} copia(s) generada(s) sin verificar: "Verificar copia guardada" confirma que el archivo guardado es válido.`);
 for(const s of(await V.snaps(pid)).reverse()){const r=document.createElement('div');r.className='s';const kd=await V.kindOf(s);
  const c=Object.assign(document.createElement('input'),{type:'checkbox',value:s.id}),k=Object.assign(document.createElement('span'),{className:'k '+kd,textContent:kd});
  r.append(c,` #${s.n} `,k,` ${new Date(s.ts).toLocaleString()} · ${s.msg} · ${Object.keys(s.tree).length} arch. `);
  const B=(t,f)=>{const x=Object.assign(document.createElement('button'),{textContent:t});x.onclick=guard(f);r.append(x)};
  const zipIt=async()=>{const{blob,rec}=await V.makeBackup(s.id);dl(blob,`${p.name}_v${s.n}.zip`);await V.markDownloaded(rec.id);out(`Copia generada y descarga lanzada (${(rec.size/1024).toFixed(0)} KB). Aún NO está confirmada: busca el archivo en Descargas y usa "Verificar copia guardada".`);await list()};
  if(kd!=='stable')B('Marcar estable',async()=>{await V.markStable(s.id);await zipIt()});
  B('Restaurar',async()=>{if(!confirm('Se creará un punto de restauración y luego se restaurará #'+s.n+'. ¿Seguir?'))return;await V.restore(pid,s.id);out('Restaurada y verificada.');await list()});
  B('Copia ZIP',zipIt);l.append(r)}}
$('pj').onchange=e=>{pid=e.target.value;list()};
$('np').onclick=guard(async()=>{const n=prompt('Nombre del proyecto');if(!n)return;pid=(await V.newProject(n)).id;navigator.storage?.persist?.();await pick();await status()});
$('pe').onclick=guard(async()=>{const ok=await navigator.storage.persist();out(ok?'Almacenamiento protegido.':'Chrome no lo concedió todavía. Instala la app (Añadir a pantalla de inicio) y vuelve a intentarlo.');await status()});
const need=id=>()=>pid?$(id).click():out('Crea un proyecto primero.');$('im').onclick=need('fi');$('iz').onclick=need('zi');$('vf').onclick=need('vi');
$('fi').onchange=guard(async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;
 const l=await V.snaps(pid),base=l.length?await V.read(l[l.length-1].id):Object.create(null),inc=[];
 for(const f of fs)inc.push([f.name,new Uint8Array(await f.arrayBuffer())]);
 const m=await V.mergeFiles(base,inc); // lanza si hay nombres repetidos, colisiones de mayúsculas o nombres no permitidos
 if(!m.added.length&&!m.replaced.length)return out('Sin cambios: '+(m.unchanged.length>1?'esos archivos ya están idénticos':'ese archivo ya está idéntico')+' en la última versión. No se guardó una versión nueva.');
 const lst=(t,x)=>x.length?`${t} (${x.length}): ${x.slice(0,8).join(', ')}${x.length>8?'…':''}\n`:'';
 if(m.replaced.length&&!confirm(lst('Se REEMPLAZARÁN',m.replaced)+lst('Se añadirán',m.added)+lst('Sin cambios',m.unchanged)+'\nLa versión anterior se conserva en el historial. ¿Continuar?'))return out('Cancelado: no se guardó nada.');
 const msg=prompt('Descripción de esta versión','Cambios');if(msg===null)return out('Cancelado: no se guardó nada.');
 const s=await V.commit(pid,m.files,msg);out(`Versión #${s.n} guardada y verificada.\n`+lst('Añadidos',m.added)+lst('Reemplazados',m.replaced)+lst('Sin cambios',m.unchanged));await list()});
$('zi').onchange=guard(async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const s=await V.importZip(pid,new Uint8Array(await f.arrayBuffer()));out(`Copia importada y verificada como #${s.n}.`);await list()});
$('vi').onchange=guard(async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const r=await V.confirmBackup(pid,new Uint8Array(await f.arrayBuffer()));out(`✔ Copia verificada: el archivo guardado es íntegro y coincide con la versión #${r.n}.`);await list()});
$('cmp').onclick=guard(async()=>{const ids=[...document.querySelectorAll('#ls input:checked')].map(x=>x.value);if(ids.length!==2)return out('Marca exactamente 2 versiones.');
 const l=await V.snaps(pid),[a,b]=ids.map(i=>l.find(s=>s.id===i)).sort((x,y)=>x.n-y.n),d=V.diff(a,b);let t=`#${a.n} → #${b.n}\nAñadidos: ${d.added}\nEliminados: ${d.removed}\nModificados: ${d.modified}\n`;
 const fa=await V.read(a.id),fb=await V.read(b.id),D=new TextDecoder();for(const p of d.modified){let x;try{x=V.lineDiff(D.decode(fa[p]),D.decode(fb[p]))}catch{}t+=`\n== ${p} ==\n`+(x?x.slice(0,200).join('\n'):'(binario o muy grande: sin diff de líneas)')}out(t)});
$('tt').onclick=guard(async()=>{out('Ejecutando…');const r=await run({ver:VER}),c=k=>r.rows.filter(x=>x[1]===k).length,ic={ok:'✔',fail:'✘',warn:'⚠',skip:'○'};
 out(`O&C Dev v${VER} · ${new Date().toISOString()}\n${navigator.userAgent}\nSW: ${navigator.serviceWorker?.controller?'activo':'no activo'} · Instalada: ${matchMedia('(display-mode: standalone)').matches?'sí':'no'}\n`+r.rows.map(([a,o,d])=>`${ic[o]} ${a}${d?' — '+d:''}`).join('\n')+
  `\nResumen: ${c('ok')} superadas · ${c('fail')} FALLIDAS · ${c('warn')} avisos · ${c('skip')} NO comprobadas (de ${r.rows.length})\n(✔ superada · ✘ fallida · ⚠ aviso · ○ no comprobada)\n${r.marker?'\n'+r.marker+'\n':''}\nNO comprobado por este autodiagnóstico:\n- `+r.notChecked.join('\n- '));await pick()});
$('cp').onclick=guard(async()=>{await navigator.clipboard.writeText($('out').textContent);out($('out').textContent+'\n\n(Copiado: pégalo en el chat)')});
$('lg').onclick=guard(async()=>out((await V.logs(40)).map(x=>`${new Date(x.t).toLocaleTimeString()} ${x.lv} ${x.m}`).join('\n')||'Registro vacío'));
if('serviceWorker'in navigator){const hadCtl=!!navigator.serviceWorker.controller; // en la primera visita no hay controlador: no se recarga
 navigator.serviceWorker.register('sw.js').then(reg=>{
  const ask=w=>{const u=$('up');u.className='info';u.textContent='Hay una actualización lista. ';const b=Object.assign(document.createElement('button'),{textContent:'Actualizar ahora'});b.onclick=()=>w.postMessage({type:'SKIP_WAITING'});u.append(b)};
  if(reg.waiting&&navigator.serviceWorker.controller)ask(reg.waiting);
  reg.onupdatefound=()=>{const w=reg.installing;w.onstatechange=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ask(w);if(w.state==='redundant'){$('up').className='warn';$('up').textContent=navigator.serviceWorker.controller?'La actualización falló al instalarse; sigue activa la versión anterior.':'No se pudo preparar el funcionamiento sin conexión (instalación fallida). La app funciona, pero sin modo offline; se reintentará al reabrir.'}}};
  const chk=()=>reg.update().catch(()=>{});addEventListener('online',chk);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});chk()}).catch(e=>V.log('error','SW: '+e.message));
 let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtl||rl)return;rl=true;if(busy)reloadWanted=true;else location.reload()})} // recarga solo tras una actualización, y nunca en mitad de una operación
V.recover().then(n=>{if(n)out(`Se detectó ${n} operación interrumpida en la sesión anterior; ver "Ver registro". Los datos no se modificaron a medias.`)}).catch(()=>{}).then(()=>pick()).then(status).catch(e=>out('Error al abrir la base de datos: '+e.message));
