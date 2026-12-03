import * as T from 'three';
import {catalog,departments,dock} from '../data/store.js';
import {shelfStock} from '../data/assortment.js';
import {box,group,label,mesh,packageModel,shopper,smartCart,stockModel} from './props.js';
import {eyeHeight,eyePosition,verticalFov} from './first-person.js';
import {createTablet} from './tablet.js';

function batchArchitecture(architecture){
  const sets=new Map();
  architecture.updateWorldMatrix(true,true);
  architecture.traverse(obj=>{
    if(!obj.isMesh||obj.material.map||obj.material.transparent)return;
    const id=[obj.geometry.id,obj.material.id,obj.castShadow].join('/');
    const group=sets.get(id)??[];
    group.push(obj);sets.set(id,group);
  });
  for(const objects of sets.values()){
    if(objects.length<2)continue;
    const first=objects[0];
    const batch=new T.InstancedMesh(first.geometry,first.material,objects.length);
    batch.castShadow=first.castShadow;batch.receiveShadow=true;
    objects.forEach((obj,index)=>{batch.setMatrixAt(index,obj.matrixWorld);obj.removeFromParent();});
    batch.computeBoundingSphere();
    architecture.add(batch);
  }
}

export function createWorld(viewport){
  const scene=new T.Scene();
  scene.background=new T.Color('#bea6a0');
  scene.fog=new T.Fog('#bea6a0',55,115);
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.3;
  viewport.append(renderer.domElement);
  const camera=new T.OrthographicCamera(-10,10,10,-10,.1,150);
  const firstPerson=new T.PerspectiveCamera(verticalFov,1,.09,115);
  const ambient=new T.HemisphereLight('#ecfff5','#6d7b5d',2.05);scene.add(ambient);
  const key=new T.DirectionalLight('#fff0d5',3.1);
  key.position.set(-13,26,12);key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:.5,far:65});
  key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.045;scene.add(key);
  const architecture=group(scene);
  box(architecture,'#5d766d',0,-.35,2,44,.5,44);
  box(architecture,'#b5b9a1',0,-.13,0,26.8,.25,23);
  const tileColors=['#dedac5','#e2deca','#d9d7c1','#dedbc9'];
  for(let j=0;j<23;j++)for(let i=0;i<27;i++){
    const tile=box(architecture,tileColors[(i*7+j*5+i*j)%4],i-13,-.008,j-11,.984,.025,.984);
    tile.castShadow=false;
  }
  box(architecture,'#586761',0,-.12,15.6,26.8,.22,8.4);
  box(architecture,'#d5dbc2',0,-.025,11.75,26.8,.045,.72);
  for(let i=-4;i<=4;i++)box(architecture,'#e4d7ac',i*2.8,.003,17,.05,.019,4.1);
  const wall='#64243b', trim='#e3cbb1';
  box(architecture,wall,0,1.5,-11.4,26.8,3,.28);
  box(architecture,trim,0,3.06,-11.4,26.9,.14,.42);
  box(architecture,wall,-13.35,1.5,0,.28,3,23);
  box(architecture,trim,-13.35,3.06,0,.42,.14,23);
  box(architecture,wall,13.35,.29,0,.28,.58,23);
  const fullWalls=group(scene);
  box(fullWalls,wall,13.35,1.79,0,.28,2.42,23);
  box(fullWalls,trim,13.35,3.06,0,.42,.14,23);
  for(const side of [-1,1]){
    box(architecture,wall,side*7.65,.28,11.4,11.25,.56,.28);
    box(fullWalls,'#d8bda9',side*7.65,1.76,11.4,11.25,2.42,.13);
    for(let i=0;i<3;i++)box(architecture,trim,side*(3.2+i*4.7),1.33,11.4,.14,2.65,.28);
  }
  for(const x of [-2,2])box(architecture,wall,x,1.45,11.4,.18,2.9,.28);
  box(architecture,wall,0,2.9,11.4,4.2,.42,.38);
  label(architecture,'VIVAZZ',0,2.92,11.61,3.35,.38);
  label(architecture,'ENTRADA',0,.032,12.2,2.6,.55,true);
  label(architecture,'CARRINHOS',-5,.032,10.5,2.4,.54,true);
  label(architecture,'AUTOATENDIMENTO',8.8,.032,10.65,3.75,.52,true);
  label(architecture,'VIVAZZ  /  SMART MARKET',0,2.1,-11.23,8.6,1.1);
  const doors=[];
  for(const side of [-1,1]){
    const d=group(architecture,side,1.29,11.42);
    box(d,trim,0,1.23,0,1.92,.055,.065);box(d,trim,0,-1.22,0,1.92,.055,.065);
    for(const x of [-.94,.94])box(d,trim,x,0,0,.055,2.46,.065);
    const pane=box(d,'#75ccc6',0,0,0,1.85,2.39,.035);
    pane.material=new T.MeshPhysicalMaterial({color:'#a8e6df',transparent:true,opacity:.27,roughness:.18,depthWrite:false});
    pane.castShadow=false;doors.push(d);
  }
  for(let i=0;i<3;i++){
    const cart=smartCart(group(architecture,-8-i*.92,0,9.3));
    const screen=box(cart,'#69253d',0,1.21,-.37,.45,.055,.28);
    label(cart,'VIVAZZ',0,screen.position.y+.03,-.37,.42,.20,true);
  }
  for(const x of [9,11.8]){
    box(architecture,wall,x,.53,9,1.62,1.06,1.2);
    box(architecture,'#c6d5bd',x,1.075,9,1.68,.09,1.25);
    box(architecture,'#263939',x+.16,1.29,9,.39,.32,.15);
    label(architecture,'PAGAR',x+.16,1.30,9.082,.34,.16);
    box(architecture,'#243f36',x-.41,1.13,9,.45,.044,.37);
  }
  for(const x of [-11.4,11.4])for(const z of [12.9,17.9]){
    box(architecture,'#c0bda7',x,.3,z,1.15,.6,.83);
    for(let i=0;i<5;i++)mesh(architecture,'sphere',i%2?'#748e4f':'#537642',x+Math.sin(i*2.2)*.33,.73+i*.08,z+Math.cos(i*2.2)*.21,.44,.53,.42);
  }
  for(const [x,z,color] of [[-8.4,16.7,'#547b96'],[-3.6,18.1,'#b56957'],[8.4,16.9,'#b4bbab']]){
    const car=group(architecture,x,0,z);
    box(car,color,0,.49,0,1.53,.51,2.83);
    box(car,'#315356',0,.85,-.22,1.35,.36,1.42);
    box(car,color,0,1.043,-.22,1.35,.08,1.18);
    for(const side of [-1,1]){
      for(const end of [-1,1]){
        const wheel=mesh(car,'tube','#222c2b',side*.73,.29,end*.87,.48,.19,.48);
        wheel.rotation.z=Math.PI/2;
      }
      box(car,'#ffffdf',side*.53,.51,1.422,.33,.16,.035);
      box(car,'#b2554a',side*.53,.51,-1.422,.33,.14,.035);
    }
  }
  for(const dept of departments){
    const rack=group(architecture,dept.x,0,dept.z);
    box(rack,'#65354a',0,.95,0,.13,1.9,4.28);
    box(rack,'#aa8b82',0,.08,0,1.12,.16,4.32);
    for(const end of [-1,1])box(rack,'#a98680',0,.92,end*2.10,1.10,1.84,.07);
    for(let row=0;row<3;row++){
      const y=.31+row*.57;
      box(rack,'#e5cfb1',0,y,0,1.1,.073,4.27);
      box(rack,dept.color,.55,y,0,.048,.083,4.19);
      for(const front of [false,true]){
        for(const product of shelfStock(dept,row,front)){
          const side=front?1:-1;
          stockModel(rack,side*.36,y+.037,product).rotation.y=front?0:Math.PI;
          box(rack,'#fdf0d1',side*.579,y,product.z,.006,.046,.12);
        }
      }
    }
    box(rack,'#4d2033',0,2.03,0,1.14,.27,4.31);
    label(rack,dept.aisle+'   '+dept.label,0,2.177,0,3.68,.94,true,dept.color).rotation.z=Math.PI/2;
    label(rack,dept.aisle+'   '+dept.label,.578,2.03,0,3.68,.24).rotation.y=Math.PI/2;
    label(rack,dept.aisle+'   '+dept.label,-.578,2.03,0,3.68,.24).rotation.y=-Math.PI/2;
  }
  doors.forEach(door=>scene.attach(door));
  batchArchitecture(architecture);
  const productPosition=(item,i)=>[
    item.id<2?item.shelf.x-.14:item.shelf.x,
    item.id<2?.974:item.id===6||item.id===8?1.040:1.044,
    item.shelf.z+(i-1.5)*.21
  ];
  const products=catalog.map(item=>Array.from({length:4},(_,i)=>packageModel(scene,...productPosition(item,i),item.color,item.id<2?0:item.id===6||item.id===8?1:2,.88)));
  const active=smartCart(scene);
  const tablet=createTablet(active);
  const raycaster=new T.Raycaster(),pointer=new T.Vector2(),tabletCenter=new T.Vector3();
  const actor=shopper(scene,'#e98064');
  const guests=[shopper(scene,'#84bca0'),shopper(scene,'#ecb462'),shopper(scene,'#7799ba')];
  const marker=mesh(scene,'tube','#922c50',0,.045,0,.72,.045,.72);
  const pin=mesh(scene,'sphere','#f4a2ab',0,.42,0,.22,.22,.22);
  let trail;
  let scale=1;
  let stride=0,bob=0;
  const eye=new T.Vector3(21,22,21), focus=new T.Vector3(0,0,4);
  camera.position.copy(eye).add(focus);camera.lookAt(focus);
  function resize(){
    const w=viewport.clientWidth,h=Math.max(1,viewport.clientHeight);
    renderer.setSize(w,h,false);
    const aspect=w/h, extent=Math.max(10,Math.min(19,17/aspect))*scale;
    Object.assign(camera,{left:-extent*aspect,right:extent*aspect,top:extent,bottom:-extent});
    camera.updateProjectionMatrix();
    firstPerson.aspect=aspect;
    firstPerson.updateProjectionMatrix();
  }
  function setRoute(points){
    if(trail){scene.remove(trail);trail.geometry.dispose();trail.material.dispose();trail=null;}
    const unique=points.filter((p,i)=>i===0||Math.hypot(p.x-points[i-1].x,p.z-points[i-1].z)>.01);
    if(unique.length<2)return;
    const path=new T.CurvePath();
    for(let i=1;i<unique.length;i++){
      const a=unique[i-1],b=unique[i];
      path.add(new T.LineCurve3(new T.Vector3(a.x,.035,a.z),new T.Vector3(b.x,.035,b.z)));
    }
    const geometry=new T.TubeGeometry(path,Math.max(12,unique.length*3),.049,5,false);
    trail=new T.Mesh(geometry,new T.MeshBasicMaterial({color:'#9f365a'}));scene.add(trail);
  }
  function render(session,heading,moving,overview,time,dt,yaw,pitch,tabletMode){
    const p=session.position;
    const offset=session.hasCart?.76:0;
    actor.g.position.set(p.x-Math.sin(heading)*offset,0,p.z-Math.cos(heading)*offset);actor.g.rotation.y=heading;
    actor.g.visible=overview;
    fullWalls.visible=!overview;
    actor.animate(moving?Math.sin(time*13)*.52:0,session.hasCart);
    active.position.set(session.hasCart?p.x:dock.x,0,session.hasCart?p.z:dock.z);
    active.rotation.y=session.hasCart?heading:Math.PI;
    if(session.hasCart&&moving)active.userData.wheels.forEach(wheel=>wheel.rotateY(dt*20));
    active.visible=session.phase!=='finished';
    tablet.update(session,tabletMode);
    let packed=0;
    session.items.forEach((item,index)=>products[index].forEach((prop,i)=>{
      if(i<item.count){
        if(prop.parent!==active)active.add(prop);
        const n=packed++;
        prop.position.set((n%3-1)*.22,.77+Math.floor(n/12)*.13,(Math.floor(n/3)%4-1.5)*.19);
      }else if(prop.parent===active){
        scene.add(prop);
        prop.position.set(...productPosition(item,i));
      }
    }));
    guests.forEach(({g,animate},i)=>{
      const t=time*.32+i*2.1;
      g.position.set(-10+i*7+Math.sin(t)*.88,0,7.35+Math.cos(t)*.7);
      g.rotation.y=Math.atan2(Math.cos(t),-Math.sin(t));animate(Math.sin(time*10+i)*.43);
    });
    doors.forEach((d,i)=>{d.position.x=T.MathUtils.damp(d.position.x,(i?1:-1)*(Math.hypot(p.x,p.z-11.4)<3.2?2.3:.98),7,dt);});
    marker.visible=pin.visible=session.path.length>0;
    marker.position.set(session.target.x,.04,session.target.z);
    pin.position.set(session.target.x,.48+Math.sin(time*4)*.13,session.target.z);
    if(overview){
      renderer.render(scene,camera);
      return;
    }
    const position=eyePosition(p,heading,session.hasCart);
    if(moving)stride+=dt*(session.hasCart?9:11);
    bob=T.MathUtils.damp(bob,moving?Math.sin(stride)*.025:0,12,dt);
    firstPerson.position.set(position.x,eyeHeight+bob,position.z);
    let fov=verticalFov;
    if(tabletMode){
      tablet.screen.getWorldPosition(tabletCenter);
      const distance=firstPerson.position.distanceTo(tabletCenter);
      const horizontal=T.MathUtils.radToDeg(2*Math.atan(.40/(Math.max(.22,distance)*firstPerson.aspect)));
      fov=Math.min(125,Math.max(42,horizontal));
      firstPerson.lookAt(tabletCenter);
    }else firstPerson.lookAt(position.x+Math.sin(yaw)*Math.cos(pitch),
      firstPerson.position.y+Math.sin(pitch),position.z+Math.cos(yaw)*Math.cos(pitch));
    if(firstPerson.fov!==fov){
      firstPerson.fov=fov;
      firstPerson.updateProjectionMatrix();
    }
    renderer.render(scene,firstPerson);
  }
  function clickTablet(x,y){
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);
    raycaster.setFromCamera(pointer,firstPerson);
    const hit=raycaster.intersectObject(tablet.screen,false)[0];
    return hit?tablet.click(hit.uv)??{type:'screen'}:null;
  }
  window.addEventListener('resize',resize);resize();
  return {render,setRoute,clickTablet,
    searchTablet(value,session){tablet.setSearch(value);tablet.update(session,true);},
    zoom(factor){scale=T.MathUtils.clamp(scale*factor,.55,1.6);resize();},
    reset(){
      tablet.reset();
      catalog.forEach((item,index)=>products[index].forEach((prop,i)=>{
        scene.add(prop);prop.position.set(...productPosition(item,i));
      }));
    }};
}
