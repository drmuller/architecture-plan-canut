// Store money as integer cents. A blank price is unknown, distinct from free.
export function priceCents(text){
 const value=text.trim().replace(',','.');
 if(!value)return null;
 if(!/^\d{1,7}(\.\d{1,2})?$/.test(value))throw new Error('Enter a price from 0 to 9,999,999.99 with at most two decimals.');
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
   totals.missing+' unpriced · '+totals.missingToBuy+' still to buy. Totals include entered prices only.':'All items priced.';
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
  const row={element,label,id:item.id,owned:item.purchase?.owned??false,cents:item.purchase?.cents??null};
  element.dataset.item=item.id;
  element.querySelector('span').textContent=label;
  owned.setAttribute('aria-label','Already own '+label);
  owned.checked=row.owned;
  owned.onchange=()=>{row.owned=owned.checked;refresh();};
  price.setAttribute('aria-label','Price in euros for '+label);
  price.value=row.cents===null?'':(row.cents/100).toFixed(2);
  price.oninput=()=>{
   try{row.cents=priceCents(price.value);price.setCustomValidity('');}
   catch(error){row.cents=null;price.setCustomValidity(error.message);}
   row.invalid=!price.validity.valid;refresh();
  };
  return row;
 }
 get('inventory-open').onclick=()=>{
  search.value='';get('inventory-needed').checked=false;
  rows=getItems().sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true})).map(makeRow);
  list.replaceChildren(...rows.map(row=>row.element));
  refresh();dialog.showModal();list.scrollTop=0;
 };
 search.oninput=refresh;
 get('inventory-needed').onchange=refresh;
 get('inventory-cancel').onclick=()=>dialog.close();
 get('inventory-save').onclick=()=>{
  commit(new Map(rows.map(({id,owned,cents})=>[id,owned||cents!==null?{owned,cents}:undefined])));
  dialog.close();
 };
 dialog.onclose=()=>{rows=[];list.replaceChildren();};
}
