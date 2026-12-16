(()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
 const hero=$('.hero'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 all('.mark path').forEach((el,i)=>el.style.setProperty('--n',i));
 function lang(l){
   document.documentElement.lang=l==='fr'?'fr':'zh-CN';
   all('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.lang===l)));
 }
 all('[data-lang]').forEach(e=>e.onclick=()=>lang(e.dataset.lang));
 function select(n){
  document.body.dataset.selected=n;
  all('[data-panel]').forEach(e=>e.hidden=e.dataset.panel!==n);
  all('[data-wine]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.wine===n)));
 }
 all('[data-wine]').forEach(e=>e.onclick=()=>select(e.dataset.wine));
 all('[data-pick]').forEach(e=>e.onclick=()=>select(e.dataset.pick));
 $('#again').onclick=()=>{
  window.scrollTo({top:0,behavior:'instant'});hero.classList.remove('play');void hero.offsetWidth;hero.classList.add('play');
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 };
 const viewer=$('.viewer'),stage=$('.stage'),img=$('#large'),reset=$('#reset'),minus=$('#minus'),plus=$('#plus'),close=$('#close');
 let x=0,y=0,z=1,last,kind=0,pointers=new Map(),initial=null,prev=null,dragged=false,hadMulti=false;
 const limit=(v,d)=>Math.min(Math.max(v,-d),d);
 function render(){
  const X=Math.max(0,(img.offsetWidth*z-stage.clientWidth)/2),Y=Math.max(0,(img.offsetHeight*z-stage.clientHeight)/2);
  x=limit(x,X);y=limit(y,Y);
  img.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';stage.style.cursor=z>1?'grab':'zoom-in';
  reset.textContent=Math.round(z*100)+' %';minus.disabled=z<=1;plus.disabled=z>=7;
 }
 function fit(){x=y=0;z=1;render()}
 function zoom(n,mx=0,my=0,ox=mx,oy=my){
  n=Math.min(7,Math.max(1,n));x=mx-(ox-x)*n/z;y=my-(oy-y)*n/z;z=n;render();
 }
 function version(i){
  kind=i;all('[data-kind]').forEach(e=>e.setAttribute('aria-pressed',String(Number(e.dataset.kind)===kind)));
  img.src=new URL(i?'original.webp':'fiche.webp',$('link[rel="stylesheet"]').href).href;
  fit();
 }
 img.onload=fit;
 function show(e){
  last=e;viewer.hidden=false;document.documentElement.classList.add('lock');
  $('main').inert=true;$('footer').inert=true;
  version(+e.dataset.open);close.focus({preventScroll:true});
  try{history.pushState({viewer:true},'','#hd')}catch{}
 }
 function hide(){
  viewer.hidden=true;$('main').inert=false;$('footer').inert=false;document.documentElement.classList.remove('lock');
  pointers.clear();initial=prev=null;last?.focus({preventScroll:true});
 }
 function exit(){hide();if(history.state?.viewer)history.back()}
 all('[data-open]').forEach(b=>b.onclick=()=>show(b));
 all('[data-kind]').forEach(b=>b.onclick=()=>version(+b.dataset.kind));
 window.addEventListener('popstate',()=>{if(!viewer.hidden)hide()});
 window.addEventListener('resize',()=>{if(!viewer.hidden)render()});
 close.onclick=exit;reset.onclick=fit;plus.onclick=()=>zoom(z*1.55);minus.onclick=()=>zoom(z/1.55);
 function point(e){let r=stage.getBoundingClientRect();return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}}
 function measure(){
  const [a,b]=[...pointers.values()];if(!a)return null;if(!b)return {...a,d:0};
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 stage.onpointerdown=e=>{
  if(e.button!==0)return;
  stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));prev=measure();
  if(pointers.size===1){initial=prev;dragged=false;hadMulti=false}else hadMulti=true;
 };
 stage.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,point(e));const now=measure();
  if(Math.hypot(now.x-initial.x,now.y-initial.y)>5)dragged=true;
  if(dragged||hadMulti)zoom(now.d&&prev.d?z*now.d/prev.d:z,now.x,now.y,prev.x,prev.y);
  prev=now;
 };
 stage.onpointerup=stage.onpointercancel=e=>{
  if(!pointers.has(e.pointerId))return;
  if(!hadMulti&&!dragged&&e.type==='pointerup'){
   let p=point(e);z>1.01?fit():zoom(2.5,p.x,p.y);
  }
  pointers.delete(e.pointerId);prev=measure()
 };
 stage.addEventListener('wheel',e=>{e.preventDefault();let p=point(e);zoom(z*Math.exp(-e.deltaY*.002),p.x,p.y)},{passive:false});
 document.addEventListener('keydown',e=>{
  if(viewer.hidden)return;
  if(e.key==='Escape')exit();
  if(e.key==='+'||e.key==='=')zoom(z*1.5);
  if(e.key==='-')zoom(z/1.5);
  if(e.key==='0')fit();
  if(e.key.startsWith('Arrow')){e.preventDefault();x+=e.key==='ArrowRight'?-70:e.key==='ArrowLeft'?70:0;y+=e.key==='ArrowDown'?-70:e.key==='ArrowUp'?70:0;render()}
  if(e.key==='Tab'){const buttons=all('.viewer button:not(:disabled)');if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}}
 });
})();
(()=>{
 const box=document.querySelector('.exhibit');if(!box)return;
 let timer=null;
 const poster=box.querySelector('.print'),image=poster.querySelector('img'),toggles=[...box.querySelectorAll('[data-frame]')];
 function frame(show){
   clearTimeout(timer);
   box.classList.toggle('shown',show);poster.hidden=!show;
   toggles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(show))));
 }
 function play(){
   frame(false);
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){frame(true);return}
   timer=setTimeout(()=>frame(true),2400);
 }
 toggles.forEach((b,i)=>b.onclick=()=>frame(i===1));
 if(image.complete&&image.naturalWidth)play();else image.addEventListener('load',play,{once:true});
 image.addEventListener('error',()=>{frame(false);box.querySelector('.pager').hidden=true});
 document.querySelector('#again').addEventListener('click',play);
})();
