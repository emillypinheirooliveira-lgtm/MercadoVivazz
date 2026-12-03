import * as T from 'three';
import {box,group,mesh} from './props.js';
import {drawStoreMap} from '../ui/store-map.js';
import {length} from '../simulation/navigation.js';

const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=cents=>brl.format(cents/100);
const cream='#fff4e4', wine='#641e37', ink='#421725';
const normalize=text=>text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();

export function createTablet(cart){
  const metal='#a59b95', bezel='#251c22';
  for(const x of [-.21,.21]){
    box(cart,metal,x,1.12,-.42,.046,.18,.07);
    box(cart,'#6d3749',x,1.207,-.36,.08,.04,.17);
    mesh(cart,'tube','#c5aa9a',x,1.225,-.35,.042,.02,.042);
  }
  const shell=group(cart,0,1.285,-.30);
  shell.rotation.x=-Math.PI/2-.43;
  shell.rotateZ(Math.PI);
  box(shell,metal,0,0,0,.69,.455,.049);
  box(shell,bezel,0,0,.017,.675,.44,.035);
  mesh(shell,'sphere','#698577',.219,.207,.037,.015,.015,.006);
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=640;
  const ctx=canvas.getContext('2d');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=8;
  const screen=new T.Mesh(new T.PlaneGeometry(.624,.384),
    new T.MeshBasicMaterial({map:texture,toneMapped:false}));
  screen.position.z=.036;
  shell.add(screen);

  let last, tab='home', search='', category=0, page=0, selectedSector, hits=[];
  function write(value,x,y,size,color,align='left',weight=600,width){
    ctx.font=weight+' '+size+'px system-ui, sans-serif';
    ctx.textAlign=align;ctx.fillStyle=color;
    if(width)ctx.fillText(value,x,y,width);
    else ctx.fillText(value,x,y);
  }
  function rect(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function button(title,x,y,w,h,action,enabled=true,selected=false){
    rect(x,y,w,h,selected?wine:enabled?'#ebd1cb':'#eee3d9');
    write(title,x+w/2,y+h*.66,32,selected?cream:enabled?ink:'#8e7a7b','center',700,w-8);
    if(enabled)hits.push({x,y,w,h,action});
  }
  function open(next){
    tab=next;page=0;
    return next==='catalog'?{type:'catalog'}:{type:'view'};
  }
  function update(session,focused=false){
    const mapStamp=!focused||tab==='map'
      ? [Math.round(session.position.x*5),Math.round(session.position.z*5),
         session.target,session.path.slice(1),session.next?.id,selectedSector?.aisle]
      : null;
    const stamp=JSON.stringify([focused,tab,search,category,page,session.phase,session.items.map(item=>item.count),mapStamp]);
    if(last===stamp)return;
    last=stamp;hits=[];
    rect(0,0,1024,640,cream);rect(0,0,1024,100,wine);
    write('VIVAZZ',28,64,51,cream,'left',800);
    write('CARRINHO DIGITAL',994,58,33,cream,'right',700);
    const bought=session.items.filter(item=>item.count);
    const editable=session.phase==='shop';
    if(!focused){
      write('PRODUTO',36,158,34,wine);
      write('QTD.',411,158,31,wine,'right');
      write('UNITÁRIO',625,158,31,wine,'right');
      if(!bought.length)write('Seu carrinho está vazio',36,270,43,ink,'left',600,575);
      bought.slice(-4).forEach((item,i)=>{
        const y=222+i*65;
        rect(24,y-45,604,56,i%2?'#f4e3d8':'#faebdb');
        write(item.name,36,y,40,ink,'left',650,327);
        write(String(item.count),411,y,39,ink,'right');
        write(money(item.cents),625,y,38,ink,'right');
      });
      drawStoreMap(ctx,session,{x:645,y:117,width:345,height:308});
      hits.push({x:645,y:117,w:345,h:308,action:()=>{open('map');return {type:'focus'};}});
      button('ABRIR MAPA',645,438,345,57,()=>{open('map');return {type:'focus'};});
      button('USAR TABLET',26,438,330,57,()=>{open('home');return {type:'focus'};});
    }else{
      [['Início','home'],['Produtos','catalog'],['Mapa','map'],['Minha compra','basket']].forEach(([title,key],i)=>{
        button(title,26+i*246,112,232,55,()=>open(key),true,tab===key);
      });
      if(tab==='home'){
        write('Bem-vindo ao VIVAZZ',38,241,49,ink);
        write(editable?'Consulte preços ou organize sua compra.':'Retire e identifique o carrinho para iniciar a compra.',38,296,36,wine,'left',600,945);
        button('Explorar produtos',38,343,448,102,()=>open('catalog'),true,true);
        button('Resumo da compra',518,343,468,102,()=>open('basket'));
      }else if(tab==='map'){
        const badges=drawStoreMap(ctx,session,{x:26,y:180,width:432,height:314,labels:true,selected:selectedSector?.aisle});
        for(const badge of badges)hits.push({...badge,action:()=>{selectedSector=badge.sector;return {type:'view'};}});
        const destination=session.next?.name??({
          arrival:'Estação de carrinhos',identify:'Identifique-se para começar',
          shop:'Autoatendimento',paid:'Saída',finished:'Compra concluída'
        })[session.phase];
        write('DESTINO DA ROTA',478,219,31,wine);
        write(destination,478,266,46,ink,'left',750,516);
        if(session.path.length)write(length(session.path).toFixed(1).replace('.',',')+' m pela rota',478,310,33,wine);
        write(selectedSector?'Setor '+selectedSector.aisle+' · '+selectedSector.label:'Toque em um setor numerado',478,385,35,ink,'left',700,516);
        write('● Você     ━ Rota',478,455,33,wine);
      }else{
        const isCatalog=tab==='catalog';
        let results=bought;
        if(isCatalog){
          const categories=['Todas',...new Set(session.items.map(item=>item.category))];
          const current=categories[category]||categories[0];
          results=session.items.filter(item=>(category===0||item.category===current)&&normalize(item.name).includes(normalize(search)));
          button('‹',26,178,58,50,()=>{category=(category+categories.length-1)%categories.length;page=0;return {type:'catalog'};});
          write(current,292,212,32,ink,'center',750,405);
          button('›',501,178,58,50,()=>{category=(category+1)%categories.length;page=0;return {type:'catalog'};});
          button(search||'Pesquisar produtos',585,178,408,50,()=>({type:'search'}));
        }else{
          write('Produto',30,217,34,wine);
          write('Unitário × qtd.',722,217,34,wine,'right');
        }
        const size=3, max=Math.max(0,Math.ceil(results.length/size)-1), current=Math.min(page,max);
        if(!results.length)write(isCatalog?'Nenhum produto encontrado.':'Seu carrinho está vazio.',35,316,43,ink);
        results.slice(current*size,current*size+size).forEach((item,i)=>{
          const y=238+i*68;
          rect(24,y,976,60,i%2?'#f4e3d8':'#faebdb');
          write(item.name,36,y+41,36,ink,'left',650,isCatalog?550:504);
          write(money(item.cents)+(isCatalog?'':' × '+item.count),isCatalog?813:723,y+41,30,ink,'right');
          const change=action=>()=>({type:'basket',id:item.id,action});
          if(!isCatalog)button('−',740,y+5,56,50,change('subtract'),editable);
          button('+',isCatalog?890:805,y+5,isCatalog?104:58,50,change('add'),editable&&item.count<4);
          if(!isCatalog)button('Remover',872,y+5,122,50,change('remove'),editable);
        });
        button('‹',26,449,65,46,()=>{page=current-1;return {type:isCatalog?'catalog':'view'};},current>0);
        write((current+1)+' / '+(max+1),153,482,29,wine,'center');
        button('›',212,449,65,46,()=>{page=current+1;return {type:isCatalog?'catalog':'view'};},current<max);
        if(!isCatalog&&session.savings)write('Descontos '+money(session.savings),986,480,32,wine,'right');
      }
    }
    rect(0,504,1024,136,wine);
    write('TOTAL',34,561,48,cream,'left',750);
    write(session.count+' itens',34,608,30,cream);
    write(money(session.subtotal-session.savings),989,593,74,cream,'right',800);
    texture.needsUpdate=true;
  }
  return {screen,update,
    setSearch(value){search=value;page=0;},
    reset(){tab='home';search='';category=0;page=0;selectedSector=undefined;last=undefined;hits=[];},
    click(uv){
      const x=uv.x*1024,y=(1-uv.y)*640;
      return hits.find(hit=>x>=hit.x&&x<hit.x+hit.w&&y>=hit.y&&y<hit.y+hit.h)?.action();
    }
  };
}
