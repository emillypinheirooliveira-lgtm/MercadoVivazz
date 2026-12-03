import {Session} from './simulation/session.js';
import {DemoDriver} from './simulation/demo-driver.js';
import {clearSegment,distance,free} from './simulation/navigation.js';
import {createWorld} from './render/world.js';
import {limitPitch,neutralPitch,viewMovement} from './render/first-person.js';
import {notify,updateHud} from './ui/hud.js';

const $=id=>document.getElementById(id);
let world;
try{world=createWorld($('viewport'));}
catch(error){
  $('stage').textContent='Não foi possível iniciar o 3D';
  $('hint').textContent='Abra a experiência em um navegador com WebGL 2 e aceleração gráfica.';
  throw error;
}
let session=new Session(), heading=Math.PI, yaw=Math.PI, pitch=neutralPitch;
let overview=false, demo=false, tabletMode=false, refresh=0, speed=0, last=performance.now();
const keys=new Set();
const demoDriver=new DemoDriver();
const viewport=$('viewport'), surface=viewport.querySelector('canvas'), cart=$('cart');
const tabletToggle=$('tablet-toggle'), tabletTools=$('tablet-tools'), tabletSearch=$('tablet-search');
let drag=null;
const sync=()=>{
  world.setRoute(session.path);
  updateHud(session,demo,actions);
  tabletToggle.hidden=!session.hasCart||overview||demo||tabletMode;
};
const commit=message=>{notify(message);sync();};
const actions={identify(method){commit(session.identify(method));},edit(type){commit(session.edit(type));}};
function interact(){commit(session.interact());}
function releaseLook(){
  if(document.pointerLockElement===surface)document.exitPointerLock();
  drag=null;
}
function toggleCart(){
  if(cart.open){cart.close();return;}
  if(tabletMode)setTabletMode(false);
  releaseLook();keys.clear();cart.showModal();
  $('cart-toggle').setAttribute('aria-expanded','true');
}
function toggleCamera(){
  if(tabletMode)setTabletMode(false);
  overview=!overview;releaseLook();
  $('game').dataset.overview=String(overview);
  $('camera').setAttribute('aria-pressed',String(overview));
  $('camera').querySelector('span').textContent=overview?'Primeira pessoa':'Visão geral';
  sync();
}
function setTabletMode(open){
  if(open&&(!session.hasCart||overview||demo||cart.open))return;
  tabletMode=open;
  releaseLook();keys.clear();
  $('game').dataset.tablet=String(open);
  tabletTools.hidden=!open;
  tabletSearch.hidden=true;
  if(!open)tabletSearch.blur();
  sync();
}
function tabletClick(x,y){
  if(!session.hasCart)return false;
  const result=world.clickTablet(x,y);
  if(!result)return false;
  if(!tabletMode){setTabletMode(true);return true;}
  if(result.type==='search'){
    tabletSearch.hidden=false;
    tabletSearch.focus();
  }else if(result.type==='basket'){
    commit(session.changeBasket(result.id,result.action));
  }else if(result.type==='catalog'){
    tabletSearch.hidden=false;
  }else if(result.type==='view'){
    tabletSearch.blur();
    tabletSearch.hidden=true;
  }
  return true;
}
function look(dx,dy){
  yaw-=dx*.0026;
  pitch=limitPitch(pitch-dy*.0026,session.hasCart);
}
surface.addEventListener('pointerdown',event=>{
  if(overview||demo||cart.open||event.button!==0||document.pointerLockElement===surface)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,travel:0,type:event.pointerType};
  surface.setPointerCapture(event.pointerId);
});
surface.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  drag.x=event.clientX;drag.y=event.clientY;drag.travel+=Math.hypot(dx,dy);
  if(!tabletMode)look(dx,dy);
});
surface.addEventListener('pointerup',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  const click=drag.travel<5;
  const mouse=drag.type==='mouse';
  drag=null;
  if(click&&tabletClick(event.clientX,event.clientY))return;
  if(click&&tabletMode){setTabletMode(false);return;}
  if(click&&mouse){
    try{surface.requestPointerLock?.()?.catch?.(()=>{});}catch{/* Dragging also controls the camera. */}
  }
});
for(const event of ['pointercancel','lostpointercapture'])surface.addEventListener(event,()=>{drag=null;});
document.addEventListener('mousemove',event=>{
  if(document.pointerLockElement===surface&&!cart.open&&!overview&&!demo&&!tabletMode)look(event.movementX,event.movementY);
});
document.addEventListener('pointerlockchange',()=>{
  if(tabletMode&&document.pointerLockElement===surface)document.exitPointerLock();
});
tabletToggle.addEventListener('click',()=>setTabletMode(true));
$('tablet-exit').addEventListener('click',()=>setTabletMode(false));
tabletSearch.addEventListener('input',()=>world.searchTablet(tabletSearch.value,session));
$('cart-toggle').addEventListener('click',toggleCart);
$('cart-close').addEventListener('click',()=>cart.close());
cart.addEventListener('close',()=>$('cart-toggle').setAttribute('aria-expanded','false'));
$('camera').addEventListener('click',toggleCamera);
window.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  const key=event.key.toLowerCase();
  if(tabletMode){
    if(key==='escape'||(key==='g'&&event.target!==tabletSearch)){
      event.preventDefault();
      setTabletMode(false);
    }
    return;
  }
  if(key==='g'&&!event.repeat){setTabletMode(true);return;}
  if(key==='t'&&!event.repeat){event.preventDefault();toggleCart();return;}
  if(cart.open)return;
  if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(key)){
    event.preventDefault();keys.add(key);
  }
  if(event.repeat)return;
  if(key==='e'||(key==='f'&&session.phase==='shop'&&session.next))interact();
  if(key==='c')toggleCamera();
  if(key==='escape'&&demo){demo=false;sync();}
});
window.addEventListener('keyup',event=>keys.delete(event.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
for(const button of document.querySelectorAll('[data-key]')){
  const key=button.dataset.key;
  button.addEventListener('pointerdown',event=>{button.setPointerCapture(event.pointerId);keys.add(key);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>keys.delete(key));
}
viewport.addEventListener('wheel',event=>{if(overview){event.preventDefault();world.zoom(event.deltaY>0?1.11:.9);}},{passive:false});
$('interact').addEventListener('click',interact);
$('demo').addEventListener('click',()=>{
  if(tabletMode)setTabletMode(false);
  demo=!demo;demoDriver.reset();keys.clear();releaseLook();sync();
});
$('reset').addEventListener('click',()=>{
  if(tabletMode)setTabletMode(false);
  tabletSearch.value='';
  session=new Session();heading=yaw=Math.PI;pitch=neutralPitch;speed=0;demo=false;world.reset();sync();notify('Nova compra iniciada.');
});

function motion(){
  const p=session.position;
  if(cart.open||tabletMode)return [0,0];
  if(demo){
    if(session.phase==='finished')return [0,0];
    if(session.phase==='identify'){actions.identify('QR');return [0,0];}
    const {point,interact:arrived}=demoDriver.update(session);
    if(arrived)interact();
    return point?[point.x-p.x,point.z-p.z]:[0,0];
  }
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=down('d','arrowright')-down('a','arrowleft');
  const z=down('s','arrowdown')-down('w','arrowup');
  return overview?[x+z,-x+z]:viewMovement(yaw,-z,x);
}

function frame(now){
  const dt=Math.min(demo?.12:.035,(now-last)/1000);last=now;
  const p=session.position;
  if(session.phase!=='finished')session.elapsed+=dt;
  const [x,z]=motion(), mag=Math.hypot(x,z);
  const aim=demo||overview?(mag>.02?Math.atan2(x,z):heading):yaw;
  if(!demo&&!overview&&session.hasCart)heading=yaw;
  else heading+=Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*Math.min(1,dt*13);
  pitch=limitPitch(pitch,session.hasCart);
  if(demo){yaw=heading;pitch=neutralPitch;}
  const limit=session.hasCart?2.8:3.9;
  speed+=(limit*(mag>.02&&session.phase!=='finished'?1:0)-speed)*Math.min(1,dt*10);
  let moved=0;
  if(mag>.02&&speed>.015){
    const start={...p};
    const collision=(nx,nz)=>free(nx,nz,session.hasCart?.53:.32);
    const travel=demo?Math.min(dt*speed,mag):dt*speed;
    const dx=x/mag*travel,dz=z/mag*travel;
    if(demo){
      const next={x:p.x+dx,z:p.z+dz};
      if(clearSegment(p,next,session.hasCart?.53:.32))Object.assign(p,next);
    }else{
      if(collision(p.x+dx,p.z))p.x+=dx;
      if(collision(p.x,p.z+dz))p.z+=dz;
    }
    moved=distance(start,p);session.walked+=moved;
  }
  if((refresh-=dt)<=0){
    refresh=.2;session.plan(demo);sync();
  }
  world.render(session,heading,moved>.001,overview,now/1000,dt,yaw,pitch,tabletMode);
  requestAnimationFrame(frame);
}
sync();requestAnimationFrame(frame);
