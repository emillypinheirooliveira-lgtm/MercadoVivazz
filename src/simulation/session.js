import { catalog, checkout, dock, entrance, start } from '../data/store.js';
import { distance, length, route } from './navigation.js';

export class Session{
  constructor(){
    this.items=catalog.map(item=>({...item,count:0,deferred:false}));
    this.phase='arrival';this.position={...start};this.elapsed=0;this.walked=0;
    this.plan();
  }
  get hasCart(){return !['arrival','finished'].includes(this.phase);}
  get remaining(){return this.items.filter(item=>item.count<item.need);}
  get count(){return this.items.reduce((n,item)=>n+item.count,0);}
  get goal(){return this.items.reduce((n,item)=>n+item.need,0);}
  get subtotal(){return this.items.reduce((n,item)=>n+item.count*item.cents,0);}
  get savings(){return this.items.reduce((n,item)=>n+item.count*item.discount,0);}
  plan(followCurrent=false){
    if(this.phase==='shop'){
      let open=this.remaining.filter(item=>!item.deferred);
      if(!open.length&&this.remaining.length){
        this.remaining.forEach(item=>{item.deferred=false;});
        open=this.remaining;
      }
      const options=open.map(item=>({item,path:route(this.position,item.stop)}));
      options.sort((a,b)=>(a.path.length?length(a.path):Infinity)-(b.path.length?length(b.path):Infinity));
      const current=followCurrent&&options.find(option=>option.item===this.next);
      this.next=(current||options.find(option=>option.item===this.preferred)||options[0])?.item;
      this.target=this.next?.stop??checkout;
    }else{
      this.next=undefined;
      this.target=this.phase==='paid'?entrance:dock;
    }
    this.path=this.phase==='identify'||this.phase==='finished'?[]:route(this.position,this.target);
  }
  identify(method){
    if(this.phase!=='identify')return '';
    this.phase='shop';this.plan();
    return method==='Visitante'?'Lista de demonstração aberta.':method+' validado na simulação.';
  }
  interact(){
    if(this.phase==='identify')return this.identify('Visitante');
    if(distance(this.position,this.target)>1.36)return 'Aproxime-se do ponto indicado.';
    if(this.phase==='arrival'){this.phase='identify';this.plan();return 'Carrinho conectado.';}
    if(this.phase==='shop'&&this.next){
      const item=this.next;
      item.count++;this.plan();
      return 'Código lido · '+item.name;
    }
    if(this.phase==='shop'){this.phase='paid';this.plan();return 'Pagamento simulado aprovado. Siga para a saída.';}
    if(this.phase==='paid'){this.phase='finished';this.plan();return 'Compra concluída.';}
    return '';
  }
  edit(action){
    if(this.phase!=='shop')return;
    if(action==='offer'){
      const offer=this.items.find(item=>item.discount>0);
      if(offer.need>=4)return 'Limite da oferta atingido.';
      offer.need++;offer.deferred=false;
    }else if(this.next){
      if(action==='skip'){this.next.deferred=true;this.preferred=undefined;}
      if(action==='remove'){this.next.need=this.next.count;this.preferred=undefined;}
      if(action==='order'){
        const list=this.remaining;
        this.preferred=list[(list.indexOf(this.next)+1)%list.length];
        this.preferred.deferred=false;
      }
    }
    this.plan();return 'Rota atualizada.';
  }
  changeBasket(id,action){
    if(this.phase!=='shop')return 'O carrinho está disponível durante a compra.';
    const item=this.items.find(product=>product.id===id);
    if(!item)return '';
    if(action==='add'){
      if(item.count>=4)return 'Limite de quatro unidades por produto.';
      item.count++;
      item.need=Math.max(item.need,item.count);
      item.deferred=false;
    }else if(action==='remove'){
      item.count=0;
      item.need=0;
      item.deferred=false;
    }else if(action==='subtract'&&item.count>0){
      item.count--;
      item.need--;
    }else return '';
    this.plan();
    return 'Carrinho atualizado.';
  }
}
