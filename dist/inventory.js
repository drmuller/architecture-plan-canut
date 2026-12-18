import {priceReference} from './prices.js?v=4cb8b4ac6b8a';

// Store money as integer cents. A blank price is unknown, distinct from free.
export function priceCents(text){
 const value=text.trim().replace(',','.');
 if(!value)return null;
 if(!/^\d{1,7}(\.\d{1,2})?$/.test(value))throw new Error('Saisissez un prix entre 0 et 9 999 999,99 avec deux décimales maximum.');
 const [euros,cents='']=value.split('.');
 return Number(euros)*100+Number(cents.padEnd(2,'0'));
}

export function inventoryTotals(rows){
 const result={count:0,owned:0,total:0,remaining:0,missing:0,missingToBuy:0};
 for(const {owned,cents} of rows){
  result.count++;
  if(owned)result.owned++;
  if(cents==null){
   result.missing++;
   if(!owned)result.missingToBuy++;
  }else{
   result.total+=cents;
   if(!owned)result.remaining+=cents;
  }
 }
 return result;
}

export function setupInventory(getItems,commit){
 const get=id=>document.getElementById(id);
 const dialog=get('inventory'),list=get('inventory-list'),search=get('inventory-search');
 const money=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
 const euros=cents=>money.format(cents/100);
 let rows=[];
 function refresh(){
  const totals=inventoryTotals(rows);
  get('inventory-owned').textContent=totals.owned+' / '+totals.count;
  get('inventory-buy').textContent=totals.count-totals.owned;
  get('inventory-value').textContent=euros(totals.total);
  get('inventory-cost').textContent=euros(totals.remaining);
  get('inventory-note').textContent=totals.missing?
   totals.missing+' sans prix · '+totals.missingToBuy+' à acheter sans prix. Seuls les prix renseignés sont comptés.':'Tous les prix sont renseignés.';
  const query=search.value.trim().toLowerCase();
  let visible=0;
  for(const row of rows){
   row.element.hidden=!row.label.toLowerCase().includes(query)||(get('inventory-needed').checked&&row.owned);
   if(!row.element.hidden)visible++;
  }
  get('inventory-empty').hidden=visible>0;
  get('inventory-save').disabled=rows.some(row=>row.invalid);
 }
 function makeRow(item){
  const element=get('inventory-row').content.firstElementChild.cloneNode(true);
  const label=item.label,owned=element.querySelector('input[type=checkbox]'),price=element.querySelector('input[type=text]');
  const reference=priceReference(item);
  const row={element,label,id:item.id,owned:item.purchase?.owned??false,cents:item.purchase?item.purchase.cents:reference?.cents??null};
  element.dataset.item=item.id;
  const title=element.querySelector('span');
  title.textContent=label;
  if(reference){
   const source=document.createElement('a');
   source.href=reference.url;
   source.target='_blank';
   source.rel='noopener noreferrer';
   source.textContent=(reference.estimated?'Estimation · ':'')+reference.description;
   source.title='Prix de référence · '+euros(reference.cents);
   title.append(source);
  }
  owned.setAttribute('aria-label','Déjà en ma possession · '+label);
  owned.checked=row.owned;
  owned.onchange=()=>{row.owned=owned.checked;refresh();};
  price.setAttribute('aria-label','Prix en euros · '+label);
  price.value=row.cents===null?'':(row.cents/100).toFixed(2).replace('.',',');
  price.oninput=()=>{
   try{row.cents=priceCents(price.value);price.setCustomValidity('');}
   catch(error){row.cents=null;price.setCustomValidity(error.message);}
   row.invalid=!price.validity.valid;refresh();
  };
  return row;
 }
 get('inventory-open').onclick=()=>{
  search.value='';get('inventory-needed').checked=false;
  rows=getItems().sort((a,b)=>a.label.localeCompare(b.label,'fr-FR',{numeric:true})).map(makeRow);
  list.replaceChildren(...rows.map(row=>row.element));
  refresh();dialog.showModal();list.scrollTop=0;
 };
 search.oninput=refresh;
 get('inventory-needed').onchange=refresh;
 get('inventory-cancel').onclick=()=>dialog.close();
 get('inventory-save').onclick=()=>{
  commit(new Map(rows.map(({id,owned,cents})=>[id,{owned,cents}])));
  dialog.close();
 };
 dialog.onclose=()=>{rows=[];list.replaceChildren();};
}
