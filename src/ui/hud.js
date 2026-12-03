import {distance,length} from '../simulation/navigation.js';
import {drawStoreMap} from './store-map.js';

const byId=id=>document.getElementById(id);
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=cents=>currency.format(cents/100);
const canvas=byId('map'),ctx=canvas.getContext('2d');

const labels={arrival:'Retire seu carrinho',identify:'Identifique-se',shop:'Siga a rota',paid:'Compra aprovada',finished:'Compra concluída'};
let signature, timeout;
export function notify(message){
  if(!message)return;
  clearTimeout(timeout);byId('toast').textContent=message;
  timeout=setTimeout(()=>{byId('toast').textContent='';},2900);
}
export function updateHud(session,demo,actions){
  const next=session.next, checkout=session.phase==='shop'&&!next;
  byId('stage').textContent=checkout?'Autoatendimento':next?.name??labels[session.phase];
  byId('hint').textContent={
    arrival:'Entre pela porta automática e siga a linha até a estação.',
    identify:'Use token, QR de demonstração ou inicie como visitante.',
    shop:next?`Corredor ${next.aisle} · 2ª prateleira · ${next.need-next.count} a coletar · ${length(session.path).toFixed(1)} m`:'Siga para o terminal e confirme o pagamento.',
    paid:'Comprovante digital emitido. Siga até a entrada para sair.',
    finished:`Subtotal ${money(session.subtotal)} · Descontos ${money(session.savings)} · ${Math.round(session.elapsed)} s · ${session.walked.toFixed(1)} m`
  }[session.phase];
  byId('progress').textContent=`${session.count} / ${session.goal} itens`;
  byId('total').textContent=money(session.subtotal-session.savings);
  byId('cart-total').textContent=money(session.subtotal-session.savings);
  byId('meter').style.width=(session.goal?session.count/session.goal*100:0)+'%';
  const near=distance(session.position,session.target)<=1.36;
  const button=byId('interact');
  button.hidden=demo||!near||['identify','finished'].includes(session.phase);
  const action={arrival:'Retirar carrinho',shop:next?'Coletar produto':'Pagar',paid:'Concluir'}[session.phase];
  if(!button.hidden)button.replaceChildren(action+' ',Object.assign(document.createElement('kbd'),{textContent:next?'F':'E'}));
  byId('demo').textContent=demo?'Controle manual':'Demonstração';
  drawStoreMap(ctx,session,{x:0,y:0,width:canvas.width,height:canvas.height});
  const stamp=JSON.stringify([session.phase,next?.id,...session.items.map(i=>[i.need,i.count,i.deferred])]);
  if(stamp===signature)return;
  signature=stamp;
  const list=byId('list'), bar=byId('actions'), identity=byId('identity');
  list.replaceChildren();bar.replaceChildren();identity.replaceChildren();
  const bought=session.items.filter(item=>item.count>0);
  const basket=byId('basket');
  basket.hidden=!bought.length;
  byId('empty').hidden=!!bought.length;
  const body=basket.tBodies[0];
  body.replaceChildren();
  for(const item of bought){
    const row=body.insertRow();
    for(const value of [item.name,item.count,money(item.cents),money(item.cents*item.count)])
      row.insertCell().textContent=value;
  }
  byId('discount').textContent=session.savings?'Descontos '+money(session.savings):'';
  if(!['arrival','identify'].includes(session.phase)){
    for(const item of session.items.filter(item=>item.need>0)){
      const li=document.createElement('li');
      li.className=item===next?'active':item.count===item.need?'done':'';
      const name=document.createElement('span'),qty=document.createElement('span');
      name.textContent=item.name;qty.textContent=item.count+'/'+item.need;
      li.append(name,qty);list.append(li);
    }
  }
  const add=(parent,text,callback)=>{
    const button=document.createElement('button');button.textContent=text;
    button.addEventListener('click',callback);parent.append(button);
  };
  if(session.phase==='identify')for(const method of ['Token','QR','Visitante'])add(identity,method,()=>actions.identify(method));
  if(session.phase==='shop'){
    if(next)for(const [title,key] of [['Reordenar','order'],['Adiar','skip'],['Remover','remove']])add(bar,title,()=>actions.edit(key));
    add(bar,'Oferta · Suco',()=>actions.edit('offer'));
  }
}
