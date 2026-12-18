import {planLayers} from './plan-layers.js?v=61d27ebca0ad';
// DET 20.1. Symbol centres use drawing coordinates, not site measurements.
// [id, room, category, symbol, x, y, nominal height cm, note]
export const electricalPoints=[
 ["O01", "Bedroom 1", "Outlet", "High 16A", 156, 801, 115, "Headboard wall, behind lining. Check access."],
 ["O02", "Bedroom 1", "Outlet", "16A", 170, 790, 30, "Headboard, upper pair. USB-C noted for group."],
 ["O03", "Bedroom 1", "Outlet", "16A", 170, 801, 30, "Headboard, upper pair. USB-C noted for group."],
 ["O04", "Bedroom 1", "Outlet", "16A", 170, 977, 30, "Headboard, lower pair. USB-C noted for group."],
 ["O05", "Bedroom 1", "Outlet", "16A", 170, 987, 30, "Headboard, lower pair. USB-C noted for group."],
 ["O06", "Bedroom 1", "Outlet", "16A", 312, 1038, 30, "Window return and partition corner"],
 ["O07", "Bedroom 1", "Outlet", "16A", 393, 1018, 30, "Window return and partition corner"],
 ["O08", "Bedroom 2", "Outlet", "16A", 418, 808, 30, "Bedroom 1 partition"],
 ["O09", "Bedroom 2", "Outlet", "16A", 419, 977, 30, "Bedroom 1 partition"],
 ["O10", "Bedroom 2", "Outlet", "16A", 644, 793, 30, "Office partition"],
 ["O11", "Bedroom 2", "Outlet", "16A", 545, 1027, 30, "Window return beside radiator"],
 ["O12", "Bedroom 2", "Outlet", "16A", 557, 1027, 30, "Window return beside radiator"],
 ["O13", "Office", "Outlet", "16A", 758, 705, 30, "Beside office door"],
 ["O14", "Office", "Outlet", "16A", 896, 790, 30, "Living partition, sofa and desk"],
 ["O15", "Office", "Outlet", "16A", 892, 966, 30, "Living partition, sofa and desk"],
 ["O16", "Office", "Outlet", "16A", 775, 1019, 30, "Window wall at desk"],
 ["O17", "Office", "Outlet", "16A", 786, 1019, 30, "Window wall at desk"],
 ["O18", "Living", "Outlet", "High 16A", 922, 571, 115, "Inside bookcase. Check shelf clearance."],
 ["O19", "Living", "Outlet", "High 16A", 1044, 571, 115, "Inside bookcase. Check shelf clearance."],
 ["O20", "Living", "Outlet", "16A", 918, 729, 30, "Office partition near switches"],
 ["O21", "Living", "Outlet", "16A", 918, 741, 30, "Office partition near switches"],
 ["O22", "Living", "Outlet", "16A", 914, 992, 30, "Office partition near window"],
 ["O23", "Living", "Outlet", "16A", 914, 1004, 30, "Office partition near window"],
 ["O24", "Living", "Outlet", "16A", 1356, 764, 30, "Dining wall"],
 ["O25", "Living", "Outlet", "16A", 1355, 775, 30, "Dining wall"],
 ["O26", "Living", "Outlet", "16A", 1047, 1025, 30, "Window return and central pier"],
 ["O27", "Living", "Outlet", "16A", 1065, 1018, 30, "Window return and central pier"],
 ["O28", "Living", "Outlet", "Controlled 16A", 1076, 1018, 30, "C mark, right socket on central pier"],
 ["O29", "Living", "Outlet", "16A", 1327, 1018, 30, "Outer window corner"],
 ["O30", "Living", "Outlet", "16A", 1337, 1018, 30, "Outer window corner"],
 ["O31", "Kitchen", "Outlet", "High 16A", 1117, 274, 115, "Counter, left triple"],
 ["O32", "Kitchen", "Outlet", "High 16A", 1127, 274, 115, "Counter, left triple"],
 ["O33", "Kitchen", "Outlet", "High 16A", 1136, 274, 115, "Counter, left triple"],
 ["O34", "Kitchen", "Outlet", "16A", 1226, 275, 30, "Behind kitchen run beside sink. Verify appliance."],
 ["O35", "Kitchen", "Outlet", "Hood 16A", 1284, 277, "Confirm", "Square symbol and HOTTE label. Verify vertical position."],
 ["O36", "Kitchen", "Outlet", "32A", 1298, 283, "Confirm", "Cooking zone"],
 ["O37", "Kitchen", "Outlet", "20A", 1310, 284, "Confirm", "Cooking zone. Verify oven location."],
 ["O38", "Kitchen", "Outlet", "High 16A", 1362, 275, 115, "Counter, right pair"],
 ["O39", "Kitchen", "Outlet", "High 16A", 1372, 275, 115, "Counter, right pair"],
 ["O40", "Kitchen", "Outlet", "High 16A", 1368, 464, 115, "Peninsula at window wall"],
 ["O41", "Kitchen", "Outlet", "High 16A", 1062, 475, 115, "Tall unit bank. Check appliance cut-outs."],
 ["O42", "Kitchen", "Outlet", "High 16A", 1062, 527, 115, "Tall unit bank. Check appliance cut-outs."],
 ["O43", "Hall", "Outlet", "High 16A", 572, 601, 115, "Below ETEL symbol"],
 ["O44", "Hall", "Outlet", "High 16A", 582, 601, 115, "Below ETEL symbol"],
 ["O45", "Hall", "Outlet", "16A", 755, 685, 30, "Opposite office door"],
 ["O46", "Entry", "Outlet", "16A", 924, 436, 30, "Beside WC and inside closet return"],
 ["O47", "Entry", "Outlet", "16A", 1045, 555, 30, "Beside WC and inside closet return"],
 ["O48", "Bathroom", "Outlet", "High 16A", 925, 307, 115, "Laundry enclosure, WC side"],
 ["O49", "Bathroom", "Outlet", "High 16A", 925, 316, 115, "Laundry enclosure, WC side"],
 ["O50", "Bathroom", "Outlet", "High 16A", 925, 419, 115, "Basin near door. Verify wet-zone clearance."],
 ["O51", "Bathroom", "Outlet", "High 16A", 935, 418, 115, "Basin near door. Verify wet-zone clearance."],
 ["O52", "Shower room", "Outlet", "High 16A", 349, 590, 115, "Basin right. Verify wet-zone clearance."],
 ["O53", "Shower room", "Outlet", "High 16A", 359, 590, 115, "Basin right. Verify wet-zone clearance."],
 ["C01", "Bedroom 1", "Control", "Bedside", 180, 795, 120, "Upper reading light"],
 ["C02", "Bedroom 1", "Control", "Bedside", 184, 977, 120, "Lower reading light"],
 ["C03", "Bedroom 1", "Control", "Two-way", 183, 987, 120, "Window-wall light paired with C05"],
 ["C04", "Bedroom 1", "Control", "Two-way", 335, 701, 120, "Two shower spots paired with C07"],
 ["C05", "Bedroom 1", "Control", "Two-way", 335, 715, 120, "Window-wall light paired with C03"],
 ["C06", "Shower room", "Control", "Basin", 368, 589, 120, "Basin light or mirror box. Verify termination."],
 ["C07", "Shower room", "Control", "Two-way", 537, 688, 120, "Two spots paired with C04"],
 ["C08", "Bedroom 2", "Control", "Door switch", 560, 707, 120, "Wall light on wardrobe return"],
 ["C09", "Office", "Control", "Door switch", 749, 703, 120, "Wall light on bedroom partition"],
 ["C10", "WC", "Control", "Door switch", 895, 420, 120, "WC ceiling light"],
 ["C11", "Bathroom", "Control", "Double switch", 954, 419, 120, "IP65 spot and basin wall light. Verify separate switching."],
 ["C12", "Hall", "Control", "T · push-button", 653, 685, 120, "Corridor group, same lights as C13 and C14"],
 ["C13", "Hall", "Control", "T · dimmer", 816, 559, 120, "Corridor group, shared by C12, C13 and C14"],
 ["C14", "Entry", "Control", "T · dimmer", 955, 436, 120, "Corridor group, shared by C12, C13 and C14"],
 ["C15", "Living", "Control", "Living switch", 918, 704, 120, "Lounge ceiling point"],
 ["C16", "Living", "Control", "Living switch", 918, 715, 120, "Controlled socket on window pier"],
 ["C17", "Kitchen", "Control", "Dimmer", 1365, 550, 120, "Peninsula ceiling point"],
 ["C18", "Living", "Control", "Dining switch", 1364, 559, 120, "Dining ceiling point"],
 ["L01", "Bedroom 1", "Light", "Reading lights", 199, 795, "", "Drawing point or note. Verify mounting and circuit."],
 ["L02", "Bedroom 1", "Light", "Reading lights", 207, 982, "", "Drawing point or note. Verify mounting and circuit."],
 ["L03", "Bedroom 1", "Light", "Window wall", 362, 1021, "", "Drawing point or note. Verify mounting and circuit."],
 ["L04", "Bedroom 2", "Light", "Wall light", 455, 753, "", "Drawing point or note. Verify mounting and circuit."],
 ["L05", "Office", "Light", "Wall light", 666, 887, "", "Drawing point or note. Verify mounting and circuit."],
 ["L06", "Hall", "Light", "Ceiling", 654, 637, "", "Drawing point or note. Verify mounting and circuit."],
 ["L07", "Hall", "Light", "Ceiling", 860, 638, "", "Drawing point or note. Verify mounting and circuit."],
 ["L08", "Hall", "Light", "Ceiling", 860, 469, "", "Drawing point or note. Verify mounting and circuit."],
 ["L09", "Entry", "Light", "Ceiling", 983, 469, "", "Drawing point or note. Verify mounting and circuit."],
 ["L10", "WC", "Light", "Ceiling", 862, 359, "", "Drawing point or note. Verify mounting and circuit."],
 ["L11", "Bathroom", "Light", "IP65 spot", 1010, 351, "", "Drawing point or note. Verify mounting and circuit."],
 ["L12", "Bathroom", "Light", "Basin wall", 923, 389, "", "Drawing point or note. Verify mounting and circuit."],
 ["L13", "Shower room", "Light", "IP65 spot", 187, 621, "", "Drawing point or note. Verify mounting and circuit."],
 ["L14", "Shower room", "Light", "Spot", 455, 643, "", "Drawing point or note. Verify mounting and circuit."],
 ["L15", "Shower room", "Light", "Basin / LED box", 305, 588, "", "Drawing point or note. Verify mounting and circuit."],
 ["L16", "Kitchen", "Light", "LED note", 1250, 275, "", "Drawing point or note. Verify mounting and circuit."],
 ["L17", "Kitchen", "Light", "Peninsula", 1295, 443, "", "Drawing point or note. Verify mounting and circuit."],
 ["L18", "Living", "Light", "Dining", 1266, 702, "", "Drawing point or note. Verify mounting and circuit."],
 ["L19", "Living", "Light", "Lounge", 1058, 861, "", "Drawing point or note. Verify mounting and circuit."],
 ["F01", "Bedroom 1", "Fan", "Ceiling fan", 277, 886, "", "60 × 60 cm OSB reinforcement. Control unspecified."],
 ["F02", "Bedroom 2", "Fan", "Ceiling fan", 531, 887, "", "60 × 60 cm OSB reinforcement. Control unspecified."],
 ["F03", "Office", "Fan", "Ceiling fan", 781, 887, "", "60 × 60 cm OSB reinforcement. Control unspecified."],
 ["S01", "Bedroom 1", "Service", "BSO feed", 324, 1016, "", "External blind supply. Confirm control."],
 ["S02", "Bedroom 2", "Service", "BSO feed", 571, 1015, "", "External blind supply. Confirm control."],
 ["S03", "Office", "Service", "BSO feed", 776, 1004, "", "External blind supply. Confirm control."],
 ["S04", "Living", "Service", "BSO feed", 1066, 1004, "", "External blind supply. Confirm control."],
 ["S05", "Living", "Service", "BSO feed", 1309, 1017, "", "External blind supply. Confirm control."],
 ["S06", "Kitchen", "Service", "BSO feed", 1370, 294, "", "External blind supply. Confirm control."],
 ["S07", "Hall", "Service", "ETEL", 582, 588, "", "Electrical equipment space, preserve access."],
 ["S08", "WC", "Service", "Boiler feed", 892, 272, "", "Power label only."]
];

// The drawing remains visible behind the markers, including the circuit paths.
// The list is also a keyboard/touch alternative for tightly grouped symbols.
const planLabels={
 "left reading light": "liseuse gauche",
 "right reading light": "liseuse droite",
 "plug-in lamps": "lampes sur prise",
 "bedroom light": "éclairage de la chambre",
 "second bedroom": "chambre 2",
 "bathroom spot": "spot de la salle de bains",
 "shower spots": "spots de la douche",
 "shower mirror": "miroir de la salle d’eau",
 "bathroom mirror": "miroir de la salle de bains",
 "office": "bureau",
 "corridor": "couloir",
 "lounge": "salon",
 "kitchen": "cuisine",
 "dining": "coin repas",
 "Hall": "Couloir",
 "Living": "Séjour",
 "Double switch": "Interrupteur double",
 "Outlet": "Prise",
 "Control": "Commande",
 "Light": "Éclairage",
 "Fan": "Ventilateur",
 "Service": "Équipement",
 "High 16A": "Prise haute 16 A",
 "Headboard wall, behind lining. Check access.": "Mur de la tête de lit derrière le doublage. Vérifier l’accès.",
 "16A": "16 A",
 "Headboard, upper pair. USB-C noted for group.": "Tête de lit, paire haute. USB-C indiqué.",
 "Headboard, lower pair. USB-C noted for group.": "Tête de lit, paire basse. USB-C indiqué.",
 "Window return and partition corner": "Retour de fenêtre et angle de cloison",
 "Bedroom 1 partition": "Cloison chambre 1",
 "Office partition": "Cloison du bureau",
 "Window return beside radiator": "Retour de fenêtre près du radiateur",
 "Beside office door": "Près de la porte du bureau",
 "Living partition, sofa and desk": "Cloison du séjour, canapé et bureau",
 "Window wall at desk": "Mur de la fenêtre au bureau",
 "Inside bookcase. Check shelf clearance.": "Dans la bibliothèque. Vérifier le dégagement.",
 "Office partition near switches": "Cloison du bureau près des interrupteurs",
 "Office partition near window": "Cloison du bureau près de la fenêtre",
 "Dining wall": "Mur du coin repas",
 "Window return and central pier": "Retour de fenêtre et trumeau central",
 "Controlled 16A": "Prise commandée 16 A",
 "C mark, right socket on central pier": "Repère C, prise droite du trumeau central",
 "Outer window corner": "Angle extérieur de la fenêtre",
 "Counter, left triple": "Plan de travail, bloc triple à gauche",
 "Behind kitchen run beside sink. Verify appliance.": "Derrière les meubles près de l’évier. Vérifier l’appareil.",
 "Hood 16A": "Hotte 16 A",
 "Confirm": "À confirmer",
 "Square symbol and HOTTE label. Verify vertical position.": "Symbole carré et mention HOTTE. Vérifier la hauteur.",
 "32A": "32 A",
 "Cooking zone": "Zone de cuisson",
 "20A": "20 A",
 "Cooking zone. Verify oven location.": "Zone de cuisson. Vérifier l’emplacement du four.",
 "Counter, right pair": "Plan de travail, paire de droite",
 "Peninsula at window wall": "Îlot près de la fenêtre",
 "Tall unit bank. Check appliance cut-outs.": "Colonnes. Vérifier les découpes.",
 "Below ETEL symbol": "Sous le symbole ETEL",
 "Opposite office door": "Face à la porte du bureau",
 "Beside WC and inside closet return": "Près des WC et dans le retour du placard",
 "Laundry enclosure, WC side": "Buanderie côté WC",
 "Basin near door. Verify wet-zone clearance.": "Vasque près de la porte. Vérifier les distances de sécurité.",
 "Basin right. Verify wet-zone clearance.": "À droite de la vasque. Vérifier les distances de sécurité.",
 "Bedside": "Chevet",
 "Upper reading light": "Liseuse haute",
 "Lower reading light": "Liseuse basse",
 "Two-way": "Va-et-vient",
 "Window-wall light paired with C05": "Applique côté fenêtre associée à C05",
 "Two shower spots paired with C07": "Deux spots de douche associés à C07",
 "Window-wall light paired with C03": "Applique côté fenêtre associée à C03",
 "Basin light or mirror box. Verify termination.": "Éclairage de vasque ou boîtier du miroir. Vérifier le raccordement.",
 "Two spots paired with C04": "Deux spots associés à C04",
 "Door switch": "Interrupteur près de la porte",
 "Wall light on wardrobe return": "Applique sur le retour de l’armoire",
 "Wall light on bedroom partition": "Applique sur la cloison de la chambre",
 "WC ceiling light": "Plafonnier des WC",
 "IP65 spot and basin wall light. Verify separate switching.": "Spot IP65 et applique de vasque. Vérifier les commandes séparées.",
 "T · push-button": "T · bouton poussoir",
 "Corridor group, same lights as C13 and C14": "Couloir, mêmes lampes que C13 et C14",
 "T · dimmer": "T · variateur",
 "Corridor group, shared by C12, C13 and C14": "Couloir, commande commune à C12, C13 et C14",
 "Living switch": "Interrupteur du séjour",
 "Lounge ceiling point": "Plafonnier du salon",
 "Controlled socket on window pier": "Prise commandée sur le trumeau",
 "Dimmer": "Variateur",
 "Peninsula ceiling point": "Plafonnier de l’îlot",
 "Dining switch": "Interrupteur du coin repas",
 "Dining ceiling point": "Plafonnier du coin repas",
 "Reading lights": "Liseuses",
 "Drawing point or note. Verify mounting and circuit.": "Repère du plan. Vérifier la fixation et le circuit.",
 "Window wall": "Mur de la fenêtre",
 "Wall light": "Applique",
 "Ceiling": "Plafond",
 "IP65 spot": "Spot IP65",
 "Basin wall": "Mur de la vasque",
 "Spot": "Spot",
 "LED note": "Repère LED",
 "Peninsula": "Îlot",
 "Dining": "Coin repas",
 "Lounge": "Salon",
 "Ceiling fan": "Ventilateur de plafond",
 "60 × 60 cm OSB reinforcement. Control unspecified.": "Renfort OSB de 60 × 60 cm. Commande non précisée.",
 "BSO feed": "Alimentation BSO",
 "External blind supply. Confirm control.": "Alimentation du brise-soleil. Confirmer la commande.",
 "ETEL": "ETEL",
 "Electrical equipment space, preserve access.": "Espace technique électrique à laisser accessible.",
 "Boiler feed": "Alimentation chaudière",
 "Power label only.": "Repère d’alimentation uniquement.",
 "Bedroom 1": "Chambre 1",
 "Bedroom 2": "Chambre 2",
 "Office": "Bureau",
 "Living room": "Séjour",
 "Shower room": "Salle d’eau",
 "WC": "WC",
 "Bathroom": "Salle de bains",
 "Kitchen": "Cuisine",
 "Entry": "Entrée"
};
export function planLabel(value){return planLabels[value]??value;}

export function setupElectrical(onLocate,{lighting,operate,reset}){
 const get=id=>document.getElementById(id);
 const dialog=get('electrical'),board=get('circuit-map'),list=get('circuit-list');
 const room=get('circuit-room'),kind=get('circuit-kind'),view=get('circuit-view');
 const svg=get('drawing-layers');
 const networks={cold:['Eau froide','#1464cc'],hot:['Eau chaude','#d22834'],waste:['Eaux usées','#8834a6'],soil:['Eaux-vannes','#008463'],heating:['Chauffage','#bf8300'],air:['Ventilation','#e66b10']};
 const routes=new Map();
 function addPath(key,color,width){
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',planLayers[key]);path.setAttribute('stroke',color);path.setAttribute('stroke-width',width);
  svg.append(path);routes.set(key,path);
 }
 addPath('after','#283833',.72);
 addPath('before','#ae5228',.8);
 addPath('wires','#c23e56',.85);
 for(const [key,[name,color]] of Object.entries(networks)){
  addPath(key,color,1.55);
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.id='route-'+key;input.checked=true;
  label.style.setProperty('--route',color);label.append(input,name);get('networks').append(label);
 }
 const labels=document.createElementNS(svg.namespaceURI,'g');
 labels.setAttribute('fill','#23362f');labels.setAttribute('stroke','none');svg.append(labels);
 function toggleLayers(){
  const before=get('layer-before').checked,after=get('layer-after').checked;
  const wires=get('layer-wires').checked,water=get('layer-water').checked;
  get('electric-tools').hidden=!wires;
  get('networks').hidden=!water;
  get('blend-label').hidden=!(before&&after);
  board.classList.toggle('show-points',wires);
  const dim=(water||wires) ? .6 : 1;
  routes.get('before').style.opacity=before?dim*(after?get('blend').value/100:1):0;
  routes.get('after').style.opacity=after?dim:0;
  routes.get('wires').style.opacity=wires?1:0;
  for(const key of Object.keys(networks))routes.get(key).style.opacity=water&&get('route-'+key).checked?1:0;
  const text=get('layer-labels').checked?(after?'labels4':before?'labels2':''):'';
  if(labels.dataset.sheet!==text){labels.innerHTML=planLayers[text]||'';labels.dataset.sheet=text;}
 }
 get('layers').oninput=toggleLayers;
 get('networks').oninput=toggleLayers;
 // Anchor zoom at the cursor or the midpoint of the two fingers.
 let fitted=true;
 function scaleAt(factor,x=view.clientWidth/2,y=view.clientHeight/2){
  fitted=false;
  const width=board.offsetWidth;
  const next=Math.min(view.clientWidth*10,Math.max(Math.min(view.clientWidth,view.clientHeight*1370/890),width*factor));
  const bounds=board.getBoundingClientRect(),frame=view.getBoundingClientRect();
  const left=frame.left+x-bounds.left,top=frame.top+y-bounds.top;
  board.style.width=next+'px';
  view.scrollTo(left*next/width-x,top*next/width-y);
 }
 get('map-minus').onclick=()=>scaleAt(.72);
 get('map-plus').onclick=()=>scaleAt(1.4);
 view.addEventListener('wheel',event=>{
  event.preventDefault();
  const r=view.getBoundingClientRect();
  scaleAt(Math.exp(-Math.max(-180,Math.min(180,event.deltaY))*.002),event.clientX-r.left,event.clientY-r.top);
 },{passive:false});
 const touches=new Map();
 function gesture(){
  const [a,b=a]=touches.values(),rect=view.getBoundingClientRect();
  return {x:(a.clientX+b.clientX)/2-rect.left,y:(a.clientY+b.clientY)/2-rect.top,
   span:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
 }
 view.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button'))return;
  view.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);
 };
 view.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  const from=gesture();touches.set(e.pointerId,e);const to=gesture();
  if(from.span&&to.span)scaleAt(to.span/from.span,from.x,from.y);
  view.scrollBy(from.x-to.x,from.y-to.y);
 };
 view.onlostpointercapture=view.onpointerup=view.onpointercancel=e=>touches.delete(e.pointerId);
 const groups=['Outlet','Control','Light','Fan','Service'];
 const rooms=[...new Set(electricalPoints.map(row=>row[1]))].sort();
 for(const x of rooms)room.add(new Option(planLabel(x),x));
 for(const x of groups.slice(2))kind.add(new Option(planLabel(x)+'s',x));
 const dots=new Map();
 let chosen;
 function showActions(){
  const controls=get('circuit-actions');
  controls.replaceChildren();
  if(!chosen)return;
  const id=chosen[0];
  lighting.options(id).forEach(([name,next],index)=>{
   const button=document.createElement('button');
   const percent=level=>level?Math.round(level*100)+'%':'éteint';
   button.textContent=planLabel(name)+' · '+percent(lighting.level(name))+' → '+percent(next);
   button.onclick=()=>{operate(id,index);showActions();controls.children[index].focus();};
   controls.append(button);
  });
 }
 get('circuit-auto').onclick=()=>{reset();showActions();};
 function select(point,focus){
  chosen=point;showActions();
  get('circuit-3d').disabled=!point||!['Outlet','Control'].includes(point[2]);
  if(!point){get('circuit-info').textContent='Aucun symbole correspondant dans cette pièce.';return;}
  const [id,zone,type,label,x,y,height,note]=point;
  get('circuit-info').textContent=[id,planLabel(zone),planLabel(label),height==='Confirm'?'Hauteur à vérifier':height?height+' cm au-dessus du sol':'',planLabel(note)].filter(Boolean).join(' · ');
  for(const [key,dot] of dots)dot.classList.toggle('chosen',key===id);
  list.value=id;
  if(focus){
   fitted=false;
   board.style.width=Math.max(view.clientWidth,2450)+'px';
   view.scrollTo(board.offsetWidth*(x-75)/1370-view.clientWidth/2,board.offsetHeight*(y-190)/890-view.clientHeight/2);
  }
 }
 for(const row of electricalPoints){
  const [id,zone,type,label,x,y]=row;
  const dot=document.createElement('button');
  dot.title=id+' · '+planLabel(zone)+' · '+planLabel(label);
  dot.setAttribute('aria-label',dot.title);
  dot.className=type;
  dot.style.left=(x-75)/13.7+'%';
  dot.style.top=(y-190)/8.9+'%';
  dot.onclick=()=>{
   get('electric-tools').open=true;
   select(row,false);
   showSidebar(true);
   get('electric-tools').scrollIntoView({block:'nearest'});
  };
  board.append(dot);dots.set(id,dot);
 }
 function refresh(){
  list.replaceChildren();
  const matches=[];
  for(const row of electricalPoints){
   const [id,zone,type,label]=row;
   const show=(!room.value||room.value===zone)&&(!kind.value||kind.value===type||(kind.value==='corridor'&&label.startsWith('T · ')));
   dots.get(id).hidden=!show;
   if(show){matches.push(row);list.add(new Option(id+' · '+planLabel(zone)+' · '+planLabel(label),id));}
  }
  get('circuit-count').textContent=matches.length+' points';
  select(matches.includes(chosen)?chosen:matches[0],false);
 }
 list.onchange=()=>select(electricalPoints.find(p=>p[0]===list.value),false);
 kind.onchange=()=>{if(kind.value==='corridor')room.value='';refresh();};
 room.onchange=refresh;
 function fit(){
  fitted=true;
  board.style.width=Math.floor(Math.min(view.clientWidth,view.clientHeight*1370/890))+'px';
  view.scrollTo(0,0);
 }
 new ResizeObserver(()=>{if(dialog.open&&fitted)fit();}).observe(view);
 get('circuit-fit').onclick=fit;
 get('circuit-find').onclick=()=>{if(chosen){select(chosen,true);if(compact.matches)showSidebar(false);}};
 const compact=matchMedia('(max-width:850px)');
 const sidebar=get('plan-sidebar'),toggle=get('toggle-layers');
 function showSidebar(open){
  sidebar.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
 }
 toggle.onclick=()=>showSidebar(sidebar.hidden);
 compact.onchange=()=>showSidebar(!compact.matches);
 function openLayers(electrical){
  showSidebar(!compact.matches||electrical);
  sidebar.scrollTop=0;
  if(electrical)get('layer-wires').checked=true;
  get('electric-tools').open=electrical||!window.matchMedia('(max-width:650px)').matches;
  dialog.showModal();toggleLayers();refresh();fit();
 }
 get('open-circuit').onclick=()=>openLayers(true);
 get('main-circuit').onclick=get('drawing-shortcut').onclick=get('enlarge-plan').onclick=()=>openLayers(false);
 get('circuit-3d').onclick=()=>{dialog.close();onLocate(chosen[0]);};
 get('close-circuit').onclick=()=>dialog.close();
}

// DET symbols are offset from walls for readability. Project each bank
// onto its finished room face, with small jamb corrections at openings.
export function electricalMounts({X,Z,sde,eastFace}){
 const mounts=new Map(),right=Math.PI/2;
 function bank(ids,rotation,face,along=[]){
  ids.split(' ').forEach((id,i)=>{
   const row=electricalPoints.find(p=>p[0]===id);
   const vertical=Math.abs(rotation)===right;
   const t=along[i]??(vertical?Z(row[5]):X(row[4]));
   const y=row[6]==='Confirm'?(id==='O35'?2.1:.30):row[6]/100;
   const east=face===eastFace;
   mounts.set(id,{row,x:east?eastFace(t):vertical?face:t,y,z:vertical?t:face,
    rotation:east?rotation+Math.atan(eastFace(1)-eastFace(0)):rotation});
  });
 }
 bank('O01 C01 C02 C03',right,0,[Z(783)]);
 bank('O02 O03 O04 O05',right,.20);
 bank('O06 O11 O12 O16 O17 O26 O27 O28 O29 O30',Math.PI,Z(1049));
 bank('O07',-right,X(420.5)-.05);
 bank('O08 O09',right,X(420.5)+.05);
 bank('O10',-right,X(669.5)-.05);
 bank('O14 O15',-right,X(927.5)-.05);
 bank('C04 C05',right,2.08,[Z(731),Z(741)]);
 bank('C08 C09 O13',0,Z(710)+.05,[X(560),X(757),X(767)]);
 bank('O18 O19',0,Z(576)+.055,[X(947),X(1044)]);
 bank('O20 O21 O22 O23 C15 C16',right,X(927.5)+.05,[,,,,Z(719),Z(729)]);
 bank('O24 O25 C17 C18',-right,eastFace);
 bank('O40',-right,eastFace,[2.28]); // clear the kitchen window jamb
 bank('O31 O32 O33 O34 O35 O36 O37 O38 O39',0,0,[X(1154),X(1164),X(1174)]);
 bank('O41 O42',right,X(1076)+.06);
 bank('O43 O44',0,Z(600)+.10,[X(577),X(587)]);
 bank('O45 C12',Math.PI,Z(710)-.05,[X(759),X(666)]);
 bank('C13',right,X(827),[Z(560)]);
 bank('O46 C14',0,Z(435)+.035,[X(948),X(957)]);
 bank('O47',Math.PI,Z(576)-.035);
 bank('O48 O49 O50 O51',right,X(936)+.035,[Z(307),Z(317),Z(408),Z(418)]);
 bank('O52 O53 C06',0,sde.mid+.013,[2.32,2.415,2.51]);
 bank('C07',Math.PI,sde.south-.013,[X(547)]);
 bank('C10',Math.PI,Z(435)-.035,[X(919)]);
 bank('C11',Math.PI,Z(435)-.035,[X(972)]);
 return mounts;
}

// DET 20.1. Multiple controls can operate one circuit. Manual settings
// override the solar clock only for the circuits the visitor has used.
export function createLighting(){
 const circuits={
  C01:'left reading light',C02:'right reading light',C03:'bedroom light',C04:'shower spots',
  C05:'bedroom light',C06:'shower mirror',C07:'shower spots',C08:'second bedroom',
  C09:'office',C10:'WC',C11:'bathroom spot',C12:'corridor',C13:'corridor',C14:'corridor',
  C15:'lounge',C16:'plug-in lamps',C17:'kitchen',C18:'dining'
 };
 const manual=new Map(),memory=new Map();
 let auto=0;
 const level=name=>manual.get(name)??auto;
 function options(id){
  const name=circuits[id];
  if(!name)return [];
  // A faint automatic dusk glow should brighten on the first press.
  const active=key=>manual.has(key)?level(key)>0:auto>=.5;
  const toggle=key=>[key,active(key)?0:memory.get(key)??1];
  if(id==='C11')return [toggle(name),toggle('bathroom mirror')];
  if(['C13','C14','C17'].includes(id)){
   const current=active(name)?level(name):0;
   return [[name,current>.8?.6:current>.4?.25:current>.02?0:1]];
  }
  return [toggle(name)];
 }
 function press(id,index=0){
  const [name,value]=options(id)[index];
  manual.set(name,value);
  if(value)memory.set(name,value);
  return [name,value];
 }
 return {level,options,press,setAuto(value){auto=value;},reset(){manual.clear();memory.clear();}};
}
