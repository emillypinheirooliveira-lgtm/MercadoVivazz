import {catalog} from './store.js';

const sizes={
  fruit:[.22,.16,.22],greens:[.27,.30,.29],bread:[.29,.19,.32],
  carton:[.19,.33,.19],box:[.19,.27,.24],bag:[.18,.31,.24],
  can:[.15,.19,.15],bottle:[.18,.37,.18],jug:[.24,.39,.24],
  tube:[.17,.23,.13],tray:[.27,.12,.30],cake:[.24,.16,.28]
};
const departments=[
  [['fruit','#cd4a40'],['fruit','#edac28'],['greens','#6b9a42'],['greens','#4a814b'],['fruit','#b8834b'],['tray','#a04154']],
  [['bread','#bd7536'],['bread','#da9b54'],['bag','#ead3a7'],['cake','#c77e52'],['box','#f1c986']],
  [['bag','#d6be74'],['box','#ca5151'],['can','#ad714b'],['box','#edc781'],['bag','#6e7846'],['can','#845147']],
  [['carton','#6298b7'],['carton','#ddd9a3'],['tray','#e4b35e'],['can','#ad7dac'],['bottle','#f1d7b2']],
  [['bottle','#cf7040'],['can','#dcb749'],['bottle','#368681'],['can','#aa4364'],['carton','#db9759'],['bottle','#83a9bc']],
  [['box','#577cbe'],['tray','#97babd'],['box','#829c5f'],['bag','#a5a8d3'],['box','#b47791']],
  [['tube','#699cb3'],['bottle','#ba8395'],['box','#7d86be'],['tube','#dbb27a'],['bottle','#649e8d']],
  [['tray','#b85959'],['tray','#9c424e'],['tray','#d28972'],['tray','#b66f73'],['box','#b26967']],
  [['jug','#60a68c'],['bottle','#6c88bb'],['box','#c781ad'],['jug','#be8f58'],['bottle','#8ba94a']],
  [['bottle','#e28f36'],['box','#a65365'],['bag','#dab54c'],['carton','#75a5a2'],['can','#ce6853']]
];

export function shelfStock(department,level,front){
  const assortment=departments[Number(department.aisle)-1];
  const reserved=front&&level===1
    ? catalog.filter(item=>item.aisle===department.aisle).map(item=>item.shelf.z-department.z)
    : [];
  const products=[];
  const gap=.04;
  let z=-1.98,index=0;
  while(z<1.98){
    const [kind,color]=assortment[(Math.floor(index/2)+level*2+(front?0:2))%assortment.length];
    const [depth,height,width]=sizes[kind],end=z+width;
    if(end>1.98)break;
    const blocked=reserved.find(center=>end>center-.47&&z<center+.47);
    if(blocked!==undefined){z=blocked+.47+gap;continue;}
    products.push({kind,color,depth,height,width,z:z+width/2});
    z=end+gap;
    index++;
  }
  return products;
}
