import {blocks,checkout,departments,dock,entrance} from '../data/store.js';

const burgundy='#681d37', floor='#f7ead8';

export function drawStoreMap(ctx,session,{x,y,width,height,labels=false,selected}){
  const scale=Math.min((width-16)/28,(height-16)/32);
  const px=value=>x+width/2+value*scale;
  const pz=value=>y+height/2+(value-4)*scale;
  const dot=(point,color,r)=>{
    ctx.beginPath();
    ctx.arc(px(point.x),pz(point.z),r,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  };
  ctx.save();
  ctx.fillStyle='#e7d4cc';
  ctx.fillRect(x,y,width,height);
  ctx.beginPath();
  ctx.rect(x,y,width,height);
  ctx.clip();
  ctx.fillStyle=floor;
  ctx.fillRect(px(-13.4),pz(-11.5),26.8*scale,23*scale);
  ctx.fillStyle='#dac0b6';
  ctx.fillRect(px(-13.4),pz(11.5),26.8*scale,8.3*scale);
  ctx.lineWidth=.8;
  ctx.strokeStyle='#e5d4c7';
  ctx.beginPath();
  for(let i=-12;i<14;i+=2){ctx.moveTo(px(i),pz(-11.5));ctx.lineTo(px(i),pz(11.5));}
  for(let i=-10;i<12;i+=2){ctx.moveTo(px(-13.4),pz(i));ctx.lineTo(px(13.4),pz(i));}
  ctx.stroke();
  blocks.forEach((block,i)=>{
    const sector=departments[i];
    const left=px(block.x-block.w/2),top=pz(block.z-block.d/2);
    ctx.fillStyle=sector?(selected===sector.aisle?burgundy:'#987363'):'#aa8c83';
    ctx.fillRect(left,top,block.w*scale,block.d*scale);
    if(sector){
      ctx.fillStyle=sector.color;
      for(let n=0;n<5;n++)ctx.fillRect(left+1,top+(n+.3)*block.d*scale/5,
        Math.max(1,block.w*scale-2),block.d*scale/9);
    }
  });
  for(const point of [entrance,dock,checkout])dot(point,'#926c59',Math.max(2,scale*.35));
  if(session.path.length){
    ctx.beginPath();
    ctx.lineCap='round';
    ctx.lineJoin='round';
    session.path.forEach((point,i)=>{
      if(i)ctx.lineTo(px(point.x),pz(point.z));
      else ctx.moveTo(px(point.x),pz(point.z));
    });
    ctx.strokeStyle='#fff9ec';
    ctx.lineWidth=Math.max(4,scale*.57);
    ctx.stroke();
    ctx.strokeStyle='#a9495e';
    ctx.lineWidth=Math.max(2,scale*.3);
    ctx.stroke();
    dot(session.target,'#fff1db',Math.max(4,scale*.52));
    dot(session.target,'#a9495e',Math.max(2.5,scale*.34));
  }
  const badges=[];
  if(labels){
    ctx.font='700 15px system-ui';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    for(const sector of departments){
      const bx=px(sector.x)-13,by=pz(sector.z-1.7)-10;
      ctx.fillStyle=burgundy;
      ctx.fillRect(bx,by,26,20);
      ctx.fillStyle='#fff5e7';
      ctx.fillText(sector.aisle,bx+13,by+10);
      badges.push({x:bx-3,y:by-3,w:32,h:26,sector});
    }
  }
  dot(session.position,'#fff8e8',Math.max(4.5,scale*.61));
  dot(session.position,'#421725',Math.max(3,scale*.40));
  ctx.restore();
  return badges;
}
