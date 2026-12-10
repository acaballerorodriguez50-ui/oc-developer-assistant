const panel=document.getElementById('predatorWelcome');
const skip=document.getElementById('welcomeSkip');
if(panel&&skip){
 const seenKey='raptor:welcome-seen-v2';
 let seen=false;
 try{
  seen=localStorage.getItem(seenKey)==='1';
  if(!seen)localStorage.setItem(seenKey,'1');
 }catch{}
 if(seen){
  panel.hidden=true;
  document.body.classList.remove('welcome-active');
 }else{
  let closed=false;
  let timer=0;
  const close=()=>{
   if(closed)return;
   closed=true;
   if(timer)window.clearTimeout(timer);
   document.body.classList.remove('welcome-active');
   panel.classList.add('is-closing');
   const finish=()=>{panel.hidden=true;panel.removeEventListener('transitionend',onEnd)};
   const onEnd=e=>{if(e.target===panel&&e.propertyName==='opacity')finish()};
   panel.addEventListener('transitionend',onEnd);
   timer=window.setTimeout(finish,760);
  };
  skip.addEventListener('click',close,{once:true});
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  timer=window.setTimeout(close,reduced?1200:3100);
 }
}