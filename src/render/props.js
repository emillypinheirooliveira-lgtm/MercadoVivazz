import * as T from 'three';

const materials=new Map();
const geometries={
  box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(.5,18,12),
  tube:new T.CylinderGeometry(.5,.5,1,16),capsule:new T.CapsuleGeometry(.33,.34,5,12)
};
export function mesh(parent,kind,color,x,y,z,w,h,d){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.57}));
  const m=new T.Mesh(geometries[kind],materials.get(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;parent.add(m);
  return m;
}
export const box=(p,c,x,y,z,w,h,d)=>mesh(p,'box',c,x,y,z,w,h,d);
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function label(parent,text,x,y,z,w=3,h=.65,ground=false,color='#fff2dd'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=168;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#571d33';ctx.fillRect(0,0,768,168);
  ctx.fillStyle=color;ctx.fillRect(0,0,768,7);
  ctx.font='bold 73px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,384,87,710);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  m.position.set(x,y,z);
  if(ground)m.rotation.x=-Math.PI/2;
  parent.add(m);return m;
}

export function packageModel(parent,x,y,z,color,style,scale=1){
  const g=group(parent,x,y,z);g.scale.setScalar(scale);
  if(style===0){
    for(let i=0;i<3;i++)mesh(g,'sphere',color,(i-1)*.16,.03+i%2*.09,0,.22,.19,.23);
  }else if(style===1){
    mesh(g,'tube',color,0,.02,0,.19,.32,.19);
    mesh(g,'tube','#eee7cd',0,.175,0,.115,.065,.115);
    mesh(g,'tube','#ece8b2',0,0,0,.193,.10,.193);
  }else{
    box(g,color,0,0,0,.225,.29,.16);
    box(g,'#f5ead9',.115,.02,0,.005,.09,.124);
    box(g,'#282c2a',.118,.04,0,.005,.021,.09);
    box(g,'#eee7cc',0,.146,0,.22,.008,.154);
  }
  return g;
}

export function stockModel(parent,x,y,{z,depth:d,height:h,width:w,kind,color}){
  const g=group(parent,x,y,z);
  const cream='#f1dfb5', charcoal='#68493d';
  const sticker=(level,size,tint=cream)=>box(g,tint,d*.506,h*level,0,.003,h*size,w*.72);
  if(kind==='fruit'||kind==='greens'){
    mesh(g,'sphere',color,0,h*.41,0,d,h*.82,w);
    if(kind==='fruit'){
      mesh(g,'tube',charcoal,0,h*.87,0,d*.09,h*.21,w*.10);
      mesh(g,'sphere','#6a8738',d*.17,h*.88,0,d*.40,h*.13,w*.20);
    }else{
      for(const side of [-1,1]){
        const leaf=mesh(g,'sphere','#769b45',0,h*.65,side*w*.21,d*.85,h*.70,w*.56);
        leaf.rotation.x=side*.32;
      }
    }
  }else if(kind==='bread'||kind==='cake'){
    mesh(g,'sphere',color,0,h*.50,0,d,h,w);
    if(kind==='bread'){
      for(const offset of [-.25,0,.25]){
        const slash=box(g,'#efbd7b',0,h*.90,w*offset,d*.47,h*.10,w*.065);
        slash.rotation.y=.42;
      }
    }else{
      mesh(g,'sphere',cream,0,h*.70,0,d*.93,h*.55,w*.95);
    }
  }else if(kind==='bottle'||kind==='jug'||kind==='can'){
    const body=kind==='can'?.91:.72;
    mesh(g,'tube',color,0,h*body/2,0,d,h*body,w);
    mesh(g,'tube',cream,0,h*.45,0,d*1.012,h*.27,w*1.012);
    mesh(g,'tube',kind==='can'?'#afaaa4':color,0,h*(kind==='can'?.91:.77),0,d*(kind==='can'?1:.63),h*.13,w*(kind==='can'?1:.63));
    mesh(g,'tube',charcoal,0,h*.94,0,d*(kind==='can'?.93:.43),h*.12,w*(kind==='can'?.93:.43));
    if(kind==='jug')box(g,color,0,h*.85,w*.24,d*.39,h*.12,w*.34);
  }else if(kind==='tray'){
    box(g,'#d3bbaa',0,h*.21,0,d,h*.42,w);
    for(const side of [-1,1])mesh(g,'sphere',color,0,h*.60,w*.23*side,d*.81,h*.80,w*.43);
    sticker(.28,.28);
  }else if(kind==='tube'){
    mesh(g,'tube',color,0,h*.56,0,d*.68,h*.84,w);
    mesh(g,'tube',cream,0,h*.10,0,d*.57,h*.20,w*.64);
    mesh(g,'tube','#e9d0b3',0,h*.53,0,d*.70,h*.24,w*1.02);
  }else{
    const kindShape=kind==='bag'?'capsule':'box';
    if(kind==='bag')mesh(g,kindShape,color,0,h*.50,0,d/.66,h*.96,w/.66);
    else box(g,color,0,h*.45,0,d,h*.90,w);
    sticker(.55,.27);sticker(.55,.07,charcoal);
    if(kind==='carton'){
      box(g,color,0,h*.92,0,d*.87,h*.13,w*.95);
      mesh(g,'tube',cream,d*.16,h*.972,w*.19,d*.25,h*.057,w*.23);
    }
    if(kind==='bag')box(g,color,0,h*.94,0,d*.57,h*.09,w*.91);
  }
  return g;
}

export function shopper(parent,outfit){
  const g=group(parent);
  const skin='#b27956', pants='#253a45';
  mesh(g,'capsule',outfit,0,1.16,0,.65,.61,.44);
  mesh(g,'sphere',skin,0,1.60,.015,.25,.29,.245);
  mesh(g,'sphere','#342e28',0,1.686,-.026,.26,.18,.25);
  mesh(g,'sphere',skin,-.12,1.60,0,.05,.071,.048);
  mesh(g,'sphere',skin,.12,1.60,0,.05,.071,.048);
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const leg=group(g,side*.105,.93,0);
    mesh(leg,'capsule',pants,0,-.38,0,.235,.74,.23);
    mesh(leg,'sphere','#e3e9db',0,-.845,.058,.165,.115,.27);legs.push(leg);
    const arm=group(g,side*.211,1.34,0);
    mesh(arm,'capsule',outfit,0,-.12,0,.20,.27,.19);
    mesh(arm,'capsule',skin,0,-.32,0,.155,.25,.155);arms.push(arm);
  }
  return {g,animate(t,holding=false){legs.forEach((m,i)=>m.rotation.x=t*Math.cos(i*Math.PI));arms.forEach((m,i)=>m.rotation.x=holding?-1.2:-t*Math.cos(i*Math.PI)*.7);}};
}

export function smartCart(parent){
  const g=group(parent),steel='#a59b95',dark='#69253d';
  const wheels=[];
  box(g,steel,0,.42,0,.80,.085,1.03);
  box(g,dark,0,.63,0,.78,.12,1);
  for(const side of [-1,1]){
    for(let i=0;i<8;i++)box(g,steel,side*.388,.77,-.46+i*.13,.025,.26,.025);
    for(let i=0;i<3;i++)box(g,steel,side*.39,.67+i*.10,0,.028,.025,1.01);
    for(const end of [-1,1]){
      const wheel=mesh(g,'tube','#252c2b',side*.34,.131,end*.37,.25,.083,.25);
      wheel.rotation.z=Math.PI/2;
      wheels.push(wheel);
      box(g,steel,side*.34,.255,end*.37,.068,.25,.068);
    }
  }
  for(const end of [-1,1])for(let i=-3;i<=3;i++)box(g,steel,i*.105,.77,end*.48,.025,.25,.024);
  for(const x of [-.37,.37])box(g,steel,x,1.00,-.47,.043,.26,.05);
  box(g,dark,0,1.13,-.48,.88,.077,.075);
  for(const x of [-.33,.33])box(g,'#38202d',x,1.13,-.48,.16,.087,.085);
  box(g,'#ffcb9e',.31,1.005,-.41,.055,.022,.057);
  g.userData.wheels=wheels;
  return g;
}
