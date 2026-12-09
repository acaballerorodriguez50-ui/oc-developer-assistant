const panel=document.getElementById('predatorWelcome');
const skip=document.getElementById('welcomeSkip');
if(panel&&skip){
 let closed=false;
 const close=()=>{
  if(closed)return;
  closed=true;
  panel.classList.add('welcome-finished');
  panel.hidden=true;
 };
 skip.addEventListener('click',close,{once:true});
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  close();
 }else{
  window.setTimeout(close,4300);
 }
}
