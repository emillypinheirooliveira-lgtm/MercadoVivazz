export const entrance = { x: 0, z: 13.2 };
export const start = { x: 0, z: 17 };
export const dock = { x: -5, z: 9 };
export const checkout = { x: 7, z: 9 };
export const departments = [
  [-11,-5,'HORTIFRÚTI','#87bc52'],[-11,3,'PADARIA','#ecc38b'],
  [-6,-5,'ALIMENTOS','#edb163'],[-6,3,'LATICÍNIOS','#8ecde0'],
  [-1,-5,'BEBIDAS','#d97b71'],[-1,3,'CONGELADOS','#72a6da'],
  [4,-5,'HIGIENE','#bedaed'],[4,3,'AÇOUGUE','#d46670'],
  [9,-5,'LIMPEZA','#93dec9'],[9,3,'OFERTAS','#f5d34f']
].map(([x,z,label,color],i)=>({x,z,label,color,aisle:String(i+1).padStart(2,'0')}));

export const catalog = [
  ['Banana',699,1,0,-.7,'1 kg'],['Pão francês',849,1,1,0,'500 g'],
  ['Arroz',2490,1,2,-1.15,'1 pacote'],['Feijão',899,1,2,0,'1 pacote'],
  ['Leite',479,2,3,0,'2 caixas'],['Café',1990,1,2,1.15,'1 pacote'],
  ['Detergente',249,2,8,0,'2 frascos'],['Creme dental',699,1,6,0,'1 caixa'],
  ['Suco de laranja',790,0,9,0,'1 garrafa',200],
  ['Água mineral',349,0,4,0,'1 garrafa'],
  ['Legumes congelados',1290,0,5,0,'1 pacote'],
  ['Filé de frango',1990,0,7,0,'1 bandeja'],
  ['Alface',499,0,0,.98,'1 unidade']
].map(([name,cents,need,index,offset,unit,discount=0],id)=>{
  const section=departments[index];
  return {id,name,cents,need,unit,discount,aisle:section.aisle,category:section.label,color:section.color,
    shelf:{x:section.x+.43,z:section.z+offset},stop:{x:section.x+1.65,z:section.z+offset}};
});

export const blocks = [
  ...departments.map(({x,z})=>({x,z,w:1.15,d:4.3})),
  {x:-8.4,z:16.7,w:1.65,d:2.83},{x:-3.6,z:18.1,w:1.65,d:2.83},
  {x:8.4,z:16.9,w:1.65,d:2.83},
  {x:9,z:9,w:2.1,d:1.25},{x:11.8,z:9,w:1.45,d:1.25},
  {x:-13.3,z:0,w:.35,d:23},{x:13.3,z:0,w:.35,d:23},
  {x:0,z:-11.4,w:26.6,d:.35},{x:-7.65,z:11.4,w:11.3,d:.35},
  {x:7.65,z:11.4,w:11.3,d:.35}
];
