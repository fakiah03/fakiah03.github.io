(() => {
'use strict';
const root=document.querySelector('[data-luna-rig]');
const button=root?.querySelector('.luna-avatar-btn');
const panel=root?.querySelector('.luna-bubble');
const pause=root?.querySelector('[data-luna-pause]');
const layer=root?.querySelector('[data-luna-art]');
if (!button || !panel || !pause || !layer) return;
const idle=new Image(), atlas=new Image(), emotes=new Image();
idle.src=layer.dataset.idleSrc;
atlas.src=layer.dataset.walkSrc;
emotes.src=layer.dataset.emotesSrc;
Promise.all([idle.decode(),atlas.decode(),emotes.decode()]).then(mount).catch(()=>{ /* Keep the static original if a sprite fails to load. */ });
function mount(){
const canvas=document.createElement('canvas');
canvas.width=256; canvas.height=200; canvas.setAttribute('aria-hidden','true');
const ctx=canvas.getContext('2d');
if(!ctx)return;
layer.append(canvas);
root.classList.add('luna-rig-ready');
const crops=[
 [14,14,414,391], [455,14,417,391], [898,17,418,388], [1344,17,417,385],
 [15,463,416,385], [460,468,416,380], [901,469,417,381], [1344,476,418,374]
];
const stride=[1,2,3,4,5,6];
const emoteCrops=[[35, 25, 347, 391], [456, 56, 410, 354], [912, 32, 406, 388], [1353, 24, 399, 396], [18, 505, 393, 341], [469, 451, 360, 378], [901, 524, 393, 332], [1347, 524, 400, 332]];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const demo=root.hasAttribute('data-demo');
let x=0,dir=1, phase=0, state='idle', until=performance.now()+1200, time=0;
let request=0, previous=0, hover=false, muted=false, happyUntil=0, edge=0;
let needStretch=true, lastTouch=performance.now(), poseStart=lastTouch, manualWalk=false;
let boxWidth=90, viewport=0, homeLeft=12;
let drag=null, placedTop=null, suppressClick=false;
function measure() {
 viewport=document.documentElement.clientWidth || innerWidth;
 boxWidth=button.offsetWidth || 90;
 const available=Math.max(0,viewport-boxWidth-24);
 edge=demo?Math.min(available,520):available;
 homeLeft=demo?Math.max(12,(viewport-edge-boxWidth)/2):12;
 x=clamp(x,0,edge);
 root.style.setProperty('--luna-start',homeLeft+'px');
 if(placedTop!==null) place(x,placedTop);
}
function place(left,top) {
 const height=document.documentElement.clientHeight;
 const space=height-button.offsetHeight;
 x=clamp(left,0,edge);
 placedTop=clamp(top,10,space-10);
 root.classList.add('luna-placed');
 root.classList.toggle('luna-below',placedTop<space/2);
 root.style.setProperty('--luna-top',placedTop+'px');
 root.style.setProperty('--luna-room',Math.max(0,Math.max(placedTop,space-placedTop)-20)+'px');
 startPose('idle',performance.now(),1200);
 position();
}
function position() {
 const panelWidth=Math.min(304,viewport-24);
 const panelLoc=clamp(homeLeft+x+(boxWidth-panelWidth)/2,12,Math.max(12,viewport-panelWidth-12));
 root.style.setProperty('--luna-panel-left',(panelLoc-homeLeft-x)+'px');
 root.style.setProperty('--luna-x',x.toFixed(2)+'px');
}
function draw(now){
 const staticMode=motion.matches||muted;
 const talking=!panel.hidden;
 const happy=!staticMode&&now<happyUntil;
 const mobileHold=document.activeElement===button;
 const walking=state==='walk'&&!staticMode&&!talking&&!hover&&!mobileHold&&!happy;
 const turning=state==='turn'&&!staticMode&&!talking&&!hover&&!happy;
 const showingSide=walking||(turning&&until-now>292);
 const stretch=state==='stretch'&&!staticMode&&!talking&&!happy;
 const sleep=state==='sleep'&&!staticMode&&!talking&&!happy;
 const wake=state==='wake'&&!staticMode&&!talking&&!happy;
 const blink=!staticMode&&!talking&&state==='idle'&&time%4650>4350&&time%4650<4450;
 let source=idle,crop=[167,156,830,930],w=74,y=0,mirror=false;
 if(showingSide){
   const i=turning?7:stride[Math.floor(phase*stride.length)];
   source=atlas;crop=crops[i];w=91;mirror=dir===-1;
 }else if(stretch){
   const elapsed=now-poseStart;
   const i=elapsed<260?1:elapsed<670?2:elapsed<940?3:1;
   source=emotes;crop=emoteCrops[i];w=[0,80,94,86][i];mirror=dir===-1;
 }else if(sleep||wake){
   source=emotes;crop=emoteCrops[wake?7:6];w=wake?84:80;mirror=dir===-1;
 }else if(happy){
   const t=clamp(1-(happyUntil-now)/660,0,1);
   source=emotes;crop=emoteCrops[t<.17||t>.86?4:5];w=79;
   y=Math.sin(t*Math.PI)*18;
 }else if(blink){
   source=emotes;crop=emoteCrops[0];w=74;
 }
 const breath=staticMode||showingSide||stretch||happy?0:Math.sin(time/(sleep?720:460))*(sleep?1.3:.65);
 const h=w*crop[3]/crop[2]+breath;
 ctx.setTransform(2,0,0,2,0,0);
 ctx.clearRect(0,0,128,100);
 ctx.fillStyle='rgba(84,46,109,0.14)';
 ctx.beginPath();ctx.ellipse(64,89,27-y*.5,3.25,0,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.translate(64,88-y);
 if(mirror)ctx.scale(-1,1);
 ctx.imageSmoothingEnabled=true;
 ctx.drawImage(source,...crop,-w/2,-h,w,h);
 ctx.restore();
 root.dataset.lunaMotion=happy?'happy':(talking?'chat':(staticMode?'paused':(showingSide?(walking?'walk':'turn'):stretch?'stretch':sleep?'sleep':wake?'wake':blink?'blink':'idle')));
}
function startPose(name,now,duration){
 state=name;poseStart=now;until=now+duration;
}
function tick(now) {
 request=0;
 const dt=previous?clamp(now-previous,0,36):0;previous=now;
 if(!motion.matches&&!muted)time+=dt;
 const busy=drag||placedTop!==null||hover||!panel.hidden||document.activeElement===button||now<happyUntil;
 if(!motion.matches&&!muted&&!busy) {
   if(state==='idle'&&now>=until){
     if(!manualWalk&&now-lastTouch>20000){startPose('sleep',now,0);}
     else if(needStretch){needStretch=false;startPose('stretch',now,1140);}
     else if(edge>8)startPose('walk',now,0);
   }
   if(state==='wake'&&now>=until)startPose('idle',now,900);
   if(state==='stretch'&&now>=until)startPose(edge>8?'walk':'idle',now,700);
   if(state==='turn'&&now>=until){dir*=-1;manualWalk=false;startPose('idle',now,1700);}
   if(state==='walk') {
     const left=dir===1?edge-x:x;
     const speed=Math.min(1,(left+5)/27)*73;
     const d=Math.min(left,dt*speed/1000);
     x+=dir*d;phase=(phase+d/(.345*boxWidth))%1;
     if(left<=.35){x=dir===1?edge:0;startPose('turn',now,520);}
   }
 }
 position();draw(now);
 if(!document.hidden&&!motion.matches&&!muted)request=requestAnimationFrame(tick);
}
function refresh() {
 cancelAnimationFrame(request);request=0;previous=0;
 pause.hidden=motion.matches;measure();position();draw(performance.now());
 if(!document.hidden&&!motion.matches&&!muted)request=requestAnimationFrame(tick);
}
function wake(now){
 lastTouch=now;
 if(state==='sleep'){needStretch=true;startPose('wake',now,600);}
}
if(!demo){
 button.title='Click to chat, drag or use arrow keys to move, Home to resume roaming';
 button.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||drag)return;
   suppressClick=false;
   drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,left:x,top:root.getBoundingClientRect().top};
   button.setPointerCapture(e.pointerId);
 });
 button.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
   if(!suppressClick&&Math.hypot(dx,dy)<6)return;
   suppressClick=true;
   root.classList.add('luna-dragging');
   place(drag.left+dx,drag.top+dy);
 });
 function release(e){
   if(drag?.id!==e.pointerId)return;
   drag=null;
   root.classList.remove('luna-dragging');
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);
 // Intercept the synthetic click after a drag before the existing chat handler.
 button.addEventListener('click',e=>{
   if(!suppressClick||e.detail===0)return;
   e.stopImmediatePropagation();
   e.preventDefault();
   suppressClick=false;
 },true);
 button.addEventListener('keydown',e=>{
   if(drag||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Home'){
     e.preventDefault();
     placedTop=null;
     root.classList.remove('luna-placed','luna-below');
     root.style.removeProperty('--luna-room');
     x=0;dir=1;wake(performance.now());refresh();
     return;
   }
   const step=e.shiftKey?48:12;
   const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
   if(!delta)return;
   e.preventDefault();
   place(x+delta[0],root.getBoundingClientRect().top+delta[1]);
 });
}
pause.addEventListener('click',()=>{muted=!muted;pause.textContent=muted?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(muted));refresh();});
button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;wake(performance.now());}});
button.addEventListener('pointerleave',()=>{hover=false;});
button.addEventListener('click',()=>{const now=performance.now();wake(now);happyUntil=now+660;refresh();});
new MutationObserver(refresh).observe(panel,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('resize',refresh,{passive:true});
document.addEventListener('visibilitychange',refresh);
motion.addEventListener('change',refresh);
if(demo)document.querySelectorAll('[data-luna-test]').forEach(key=>key.addEventListener('click',()=>{
 if(motion.matches||muted)return;
 const now=performance.now();lastTouch=now;hover=false;
 panel.hidden=true;button.setAttribute('aria-expanded','false');
 happyUntil=0;
 const which=key.dataset.lunaTest;
 if(which==='stretch'){needStretch=false;startPose('stretch',now,1140);}
 if(which==='jump'){startPose('idle',now,1500);happyUntil=now+660;}
 if(which==='sleep'){startPose('sleep',now,0);}
 if(which==='wake'){needStretch=true;startPose('wake',now,600);}
 if(which==='walk'){manualWalk=true;startPose('walk',now,0);}
 refresh();
}));
measure();refresh();
}
})();
