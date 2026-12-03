import { blocks } from '../data/store.js';

const step=.5, width=57, depth=64, minX=-14, minZ=-12;
const directions=[[1,0],[-1,0],[0,1],[0,-1]];
export function free(x,z,r=.52){
  return x>-13.9&&x<13.9&&z>-11.5&&z<19.4&&
    !blocks.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
}
export function clearSegment(a,b,radius){
  if(!free(a.x,a.z,radius)||!free(b.x,b.z,radius))return false;
  return !blocks.some(block=>{
    let first=0,last=1;
    for(const [start,end,center,extent] of [[a.x,b.x,block.x,block.w],[a.z,b.z,block.z,block.d]]){
      const low=center-extent/2-radius,high=center+extent/2+radius;
      const delta=end-start;
      if(Math.abs(delta)<1e-9){
        if(start<=low||start>=high)return false;
        continue;
      }
      const t1=(low-start)/delta,t2=(high-start)/delta;
      first=Math.max(first,Math.min(t1,t2));
      last=Math.min(last,Math.max(t1,t2));
      if(first>=last)return false;
    }
    return first<last;
  });
}
const world=id=>({x:minX+(id%width)*step,z:minZ+Math.floor(id/width)*step});
const cells=Array.from({length:width*depth},(_,id)=>world(id));
const usable=cells.map(p=>free(p.x,p.z,.66));

function nearest(point,radius){
  let index=-1,best=Infinity;
  for(let i=0;i<cells.length;i++){
    if(!usable[i])continue;
    const p=cells[i], d=(p.x-point.x)**2+(p.z-point.z)**2;
    if(d<best&&(radius===undefined||clearSegment(point,p,radius))){index=i;best=d;}
  }
  return index;
}

export function route(start,target,radius){
  const first=nearest(start,radius),last=nearest(target,radius);
  if(first<0||last<0)return [];
  const prev=new Int32Array(cells.length).fill(-1);
  const queue=[first];prev[first]=first;
  for(let i=0;i<queue.length&&prev[last]<0;i++){
    const id=queue[i],x=id%width,z=Math.floor(id/width);
    for(const [dx,dz] of directions){
      const xx=x+dx,zz=z+dz,n=zz*width+xx;
      if(xx<0||xx>=width||zz<0||zz>=depth||!usable[n]||prev[n]>=0)continue;
      prev[n]=id;queue.push(n);
    }
  }
  if(prev[last]<0)return [];
  const points=[];
  for(let id=last;id!==first;id=prev[id])points.push(cells[id]);
  return [start,cells[first],...points.reverse(),target];
}

export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const length=points=>points.reduce((sum,p,i)=>i?sum+distance(p,points[i-1]):0,0);
