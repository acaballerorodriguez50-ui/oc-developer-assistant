// E2E v0.3.0: datos reales de v0.2.1 → actualización → Centro de Proyectos. Vista móvil emulada.
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright'),cp=require('child_process'),fs=require('fs'),path=require('path');
const SITE='/home/claude/site2',O='http://localhost:8180/index.html',TMP='/tmp/e2e030',NEW='/home/claude/repo/src',OLD='/home/claude/v021';
fs.rmSync(TMP,{recursive:true,force:true});fs.mkdirSync(TMP,{recursive:true});fs.mkdirSync(SITE,{recursive:true});
const sw=d=>cp.execSync(`rm -rf ${SITE}/* && cp ${d}/*.js ${d}/*.html ${d}/*.json ${d}/*.png ${SITE}/`);
const F=(n,t)=>{const p=path.join(TMP,n);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t);return p};
let fails=0;const ok=(n,c,d='')=>{console.log(c?'✔':'✘',n,d?'— '+d:'');if(!c)fails++};
(async()=>{sw(OLD);const b=await chromium.launch(),c=await b.newContext({viewport:{width:360,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true}),p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));let dq=[];p.on('dialog',async d=>{const a=dq.shift();a&&a.no?await d.dismiss():await d.accept(a&&a.text)});
 const txt=s=>p.locator(s).innerText();const cards=()=>p.locator('#cards .card');
 // 1) Datos creados con la app estable v0.2.1
 await p.goto(O);await p.waitForTimeout(2500);
 const seed=await p.evaluate(async()=>{const V=await import('./vcs.js'),e=new TextEncoder(),F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,e.encode(v)]));
  const P1=(await V.newProject('Óxido y Ceniza')).id,P2=(await V.newProject('Prueba vieja')).id,P3=(await V.newProject('Óxido y Ceniza')).id; // nombre repetido a propósito
  const a=await V.commit(P1,F({'oxido.js':'v1','docs/diseño.md':'# d'}),'primera'),b=await V.commit(P1,F({'oxido.js':'v2','docs/diseño.md':'# d','cielo.js':'c'}),'segunda');
  await V.markStable(a.id);const bk=await V.makeBackup(b.id);await V.confirmBackup(P1,new Uint8Array(await bk.blob.arrayBuffer()));
  await V.commit(P2,F({'viejo.txt':'x'}),'única');return{P1,P2,P3,ids:[a.id,b.id]}});
 ok('Datos creados con v0.2.1',!!seed.P1);
 await p.reload();await p.waitForTimeout(1500); // la persona abre la app otra vez (ya con service worker)
 // 2) Actualización a v0.3.0
 sw(NEW);await p.evaluate(async()=>{(await navigator.serviceWorker.getRegistration()).update()});await p.waitForSelector('#up button',{timeout:15000});await p.click('#up button');
 await p.waitForFunction(()=>/Versión 0\.3\.0/.test(document.getElementById('net').textContent),null,{timeout:15000});await p.waitForTimeout(1200);
 ok('Se actualiza a v0.3.0 con el aviso «Actualizar ahora»',/0\.3\.0/.test(await txt('#net')),await txt('#net'));
 // 3) Proyectos anteriores aparecen
 const names=await cards().locator('h2').allInnerTexts();
 ok('Los 3 proyectos anteriores siguen apareciendo',names.length===3&&names.filter(n=>n==='Óxido y Ceniza').length===2&&names.includes('Prueba vieja'),names.join(' | '));
 const t0=await cards().evaluateAll(cs=>cs.map(c=>c.innerText.replace(/\n+/g,' / ')));console.log('   ',t0.join('\n    '));
 ok('Resumen correcto: 2 versiones, 3 archivos, última actividad y copia comprobada',t0.some(t=>/2 versiones · 3 archivos/.test(t)&&/Última actividad: hace/.test(t)&&/✔ Copia de seguridad comprobada/.test(t)));
 ok('Proyecto con 1 versión: «1 versión · 1 archivo» y aviso de falta de copia',t0.some(t=>/Prueba vieja/.test(t)&&/1 versión · 1 archivo/.test(t)&&/⚠ Falta una copia/.test(t)));
 ok('Proyecto sin versiones: «Aún no tiene versiones» y sin inventar actividad',t0.some(t=>/Aún no tiene versiones/.test(t)&&/Creado:/.test(t)&&!/Última actividad/.test(t)));
 // 4) Crear varios proyectos
 await p.click('#newBtn');await p.click('#newOk');ok('Nombre vacío rechazado con mensaje',/Escribe un nombre/.test(await txt('#out')));
 await p.fill('#newName','Juego Uno');await p.click('#newOk');await p.waitForTimeout(500);
 ok('Crear «Juego Uno»: confirmación visual y tarjeta destacada',/✔ Videojuego «Juego Uno» creado/.test(await txt('#out'))&&await p.locator('#cards .card.nuevo').count()===1);
 await p.click('#newBtn');await p.fill('#newName','  juego UNO ');await p.click('#newOk');await p.waitForTimeout(500);const before=await cards().count();ok('Nombre repetido (otra grafía) rechazado y no se crea tarjeta',/Ya tienes un videojuego llamado/.test(await txt('#out'))&&before===4,'tarjetas: '+before);
 await p.fill('#newName','Juego Dos');await p.press('#newName','Enter');await p.waitForTimeout(500);
 ok('Crear «Juego Dos» con la tecla Intro',await cards().count()===5);
 // 5) Entrar y salir; sin mezclar
 const openCard=async n=>{await cards().filter({has:p.locator('h2',{hasText:new RegExp('^'+n+'$')})}).first().getByRole('button',{name:/Abrir proyecto/}).click();await p.waitForTimeout(500)};
 await openCard('Juego Uno');ok('Entrar a «Juego Uno»: nombre y estado vacío comprensible',await txt('#wname')==='Juego Uno'&&/Aún no tiene versiones/.test(await txt('#wsum'))&&/Todavía no hay nada guardado/.test(await txt('#wsum2')));
 dq=[{text:'Primera de Uno'}];await p.setInputFiles('#fi',[F('uno/a.txt','archivo de Uno')]);await p.waitForTimeout(800);
 ok('Añadir archivo en «Juego Uno» guarda la versión #1',/Versión #1 guardada/.test(await txt('#out'))&&await p.locator('#ls .v').count()===1);
 await p.click('#back');await p.waitForTimeout(500);ok('Botón «Volver a Mis proyectos»',await p.locator('#home').isVisible()&&!(await p.locator('#work').isVisible()));
 await openCard('Juego Dos');ok('«Juego Dos» no muestra nada de «Juego Uno»',await txt('#wname')==='Juego Dos'&&await p.locator('#ls .v').count()===0&&!/a\.txt|Primera de Uno/.test(await txt('#work')));
 dq=[{text:'Primera de Dos'}];await p.setInputFiles('#fi',[F('dos/b.txt','archivo de Dos')]);await p.waitForTimeout(800);
 ok('Añadir archivo en «Juego Dos» guarda su versión #1',await p.locator('#ls .v').count()===1&&/Primera de Dos/.test(await txt('#ls')));
 await p.goBack();await p.waitForTimeout(500);ok('Botón «Atrás» de Android vuelve a Mis proyectos (no sale de la app)',await p.locator('#home').isVisible()&&p.url().startsWith('http://localhost:8180'));
 await openCard('Juego Uno');ok('Reabrir «Juego Uno»: solo su versión',await p.locator('#ls .v').count()===1&&/Primera de Uno/.test(await txt('#ls'))&&!/Primera de Dos/.test(await txt('#ls')));
 // 6) Aislamiento a nivel de datos
 const iso=await p.evaluate(async()=>{const V=await import('./vcs.js'),ss=await V.summaries(),u=ss.find(s=>s.name==='Juego Uno'),d=ss.find(s=>s.name==='Juego Dos'),fu=await V.read((await V.snaps(u.id))[0].id),fd=await V.read((await V.snaps(d.id))[0].id);return{u:Object.keys(fu),d:Object.keys(fd)}});
 ok('Archivos de cada proyecto separados en la base de datos',iso.u.join()==='a.txt'&&iso.d.join()==='b.txt',JSON.stringify(iso));
 // 7) Copias ZIP y protección
 const row=p.locator('#ls .v').first();
 const [dl]=await Promise.all([p.waitForEvent('download'),row.getByRole('button',{name:'Copia ZIP'}).click()]);const zp=path.join(TMP,dl.suggestedFilename());await dl.saveAs(zp);
 ok('Copia ZIP de «Juego Uno» se descarga',fs.statSync(zp).size>200,dl.suggestedFilename());
 await p.waitForTimeout(500);ok('Antes de comprobarla, avisa de que aún no cuenta',/NO cuenta como segura/.test(await txt('#out')));
 await p.setInputFiles('#vi',zp);await p.waitForTimeout(800);ok('«Comprobar copia guardada» confirma la copia',/✔ Copia comprobada/.test(await txt('#out'))&&/✔ Última copia de seguridad comprobada/.test(await txt('#bk')));
 await p.click('#back');await p.waitForTimeout(500);const tu=await cards().filter({has:p.locator('h2',{hasText:/^Juego Uno$/})}).innerText(),td=await cards().filter({has:p.locator('h2',{hasText:/^Juego Dos$/})}).innerText();
 ok('La protección no se contagia: Uno ✔ y Dos ⚠',/✔ Copia de seguridad comprobada/.test(tu)&&/⚠ Falta una copia/.test(td));
 await openCard('Juego Dos');await p.setInputFiles('#zi',zp);await p.waitForTimeout(800);ok('Recuperar el ZIP de Uno dentro de Dos solo afecta a Dos',await p.locator('#ls .v').count()===2);
 await p.click('#back');await p.waitForTimeout(400);await openCard('Juego Uno');ok('…y «Juego Uno» sigue con 1 versión',await p.locator('#ls .v').count()===1);
 // 8) Restaurar, estable, comparar (proyecto antiguo, datos de v0.2.1)
 await p.click('#back');await p.waitForTimeout(400);await cards().filter({has:p.locator('h2',{hasText:/^Óxido y Ceniza$/})}).filter({hasText:/2 versiones/}).getByRole('button',{name:/Abrir proyecto/}).click();await p.waitForTimeout(600);
 ok('Proyecto antiguo: versiones #1 (estable) y #2 intactas',await p.locator('#ls .v').count()===2&&(await txt('#ls')).includes('estable'));
 await p.locator('#ls .v input[type=checkbox]').nth(0).check();await p.locator('#ls .v input[type=checkbox]').nth(1).check();await p.click('#cmp');await p.waitForTimeout(400);ok('Comparar dos versiones funciona',/Añadidos: cielo\.js/.test(await txt('#out')));
 dq=[{}];await p.locator('#ls .v').last().getByRole('button',{name:'Volver a esta versión'}).click();await p.waitForTimeout(900);ok('Volver a una versión crea punto de restauración y restaura',/Listo: se volvió/.test(await txt('#out'))&&await p.locator('#ls .v').count()===4);
 // 9) Autodiagnóstico con varios proyectos
 await p.click('#back');await p.waitForTimeout(400);await p.click('summary');await p.click('#tt');await p.waitForFunction(()=>/Resumen/.test(document.getElementById('out').textContent),null,{timeout:90000});
 const diag=await txt('#out'),m=diag.match(/Resumen: (\d+) superadas · (\d+) FALLIDAS · (\d+) avisos · (\d+) NO comprobadas \(de (\d+)\)/);ok('Autodiagnóstico sin fallos',m&&+m[2]===0&&+m[1]>=70,m&&m[0]);
 ok('El autodiagnóstico no tocó los proyectos del usuario',await cards().count()===5);
 // 10) Recarga: vuelve a Mis proyectos
 await p.reload();await p.waitForTimeout(1500);ok('Al recargar vuelve a «Mis proyectos» con los 5 proyectos',await p.locator('#home').isVisible()&&await cards().count()===5);
 // 11) Móvil
 const geo=async(w,h,n)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300);const r=await p.evaluate(()=>({over:document.documentElement.scrollWidth>innerWidth,small:[...document.querySelectorAll('button,input[type=text],summary')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).map(e=>e.textContent.trim().slice(0,30)),fs:getComputedStyle(document.body).fontSize}));ok(`${n}: sin desbordamiento horizontal, botones ≥44 px, texto 16 px`,!r.over&&!r.small.length&&r.fs==='16px',JSON.stringify(r))};
 await p.evaluate(()=>scrollTo(0,0));await p.click('summary').catch(()=>{});await geo(360,800,'Mis proyectos 360×800');await p.screenshot({path:'/home/claude/tools/e2e_home.png'});
 await geo(320,640,'Mis proyectos 320×640');
 await p.setViewportSize({width:360,height:800});await p.click('#newBtn');await p.screenshot({path:'/home/claude/tools/e2e_new.png'});await geo(320,640,'Formulario crear 320×640');await p.click('#newNo');
 await cards().first().getByRole('button',{name:/Abrir proyecto/}).click();await p.waitForTimeout(500);await geo(360,800,'Proyecto 360×800');await p.screenshot({path:'/home/claude/tools/e2e_work.png',fullPage:true});await geo(320,640,'Proyecto 320×640');
 await p.setViewportSize({width:800,height:360});await p.waitForTimeout(300);ok('Horizontal 800×360 sin desbordamiento',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
 ok('Sin errores de página',errs.length===0,errs.join('|'));
 console.log(fails?`\n${fails} FALLO(S)`:'\nTodo correcto');await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('FALLO DE SCRIPT',e.stack||e.message);process.exit(1)});
