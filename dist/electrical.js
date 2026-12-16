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
export function setupElectrical(){
 const get=id=>document.getElementById(id);
 const dialog=get('electrical'),board=get('circuit-map'),list=get('circuit-list');
 const room=get('circuit-room'),kind=get('circuit-kind'),view=get('circuit-view');
 const groups=['Outlet','Control','Light','Fan','Service'];
 const rooms=[...new Set(electricalPoints.map(row=>row[1]))].sort();
 for(const x of rooms)room.add(new Option(x,x));
 for(const x of groups.slice(2))kind.add(new Option(x+'s',x));
 const dots=new Map();
 let chosen;
 function select(point,focus){
  chosen=point;
  if(!point){get('circuit-info').textContent='No matching symbols in this room.';return;}
  const [id,zone,type,label,x,y,height,note]=point;
  get('circuit-info').textContent=[id,zone,label,height==='Confirm'?'Height to verify':height?height+' cm above floor':'',note].filter(Boolean).join(' · ');
  for(const [key,dot] of dots)dot.classList.toggle('chosen',key===id);
  list.value=id;
  if(focus){
   board.style.width=Math.max(view.clientWidth,2450)+'px';
   view.scrollTo(board.offsetWidth*(x-75)/1370-view.clientWidth/2,board.offsetHeight*(y-190)/890-view.clientHeight/2);
  }
 }
 for(const row of electricalPoints){
  const [id,zone,type,label,x,y]=row;
  const dot=document.createElement('button');
  dot.title=id+' · '+zone+' · '+label;
  dot.setAttribute('aria-label',dot.title);
  dot.className=type;
  dot.style.left=(x-75)/13.7+'%';
  dot.style.top=(y-190)/8.9+'%';
  dot.onclick=()=>select(row,true);
  board.append(dot);dots.set(id,dot);
 }
 function refresh(){
  list.replaceChildren();
  board.style.width='100%';
  const matches=[];
  for(const row of electricalPoints){
   const [id,zone,type,label]=row;
   const show=(!room.value||room.value===zone)&&(!kind.value||kind.value===type||(kind.value==='corridor'&&label.startsWith('T · ')));
   dots.get(id).hidden=!show;
   if(show){matches.push(row);list.add(new Option(id+' · '+zone+' · '+label,id));}
  }
  get('circuit-count').textContent=matches.length+' points';
  select(matches.includes(chosen)?chosen:matches[0],false);
 }
 list.onchange=()=>select(electricalPoints.find(p=>p[0]===list.value),true);
 kind.onchange=()=>{if(kind.value==='corridor')room.value='';refresh();};
 room.onchange=refresh;
 get('circuit-fit').onclick=()=>board.style.width='100%';
 get('circuit-find').onclick=()=>select(chosen,true);
 get('open-circuit').onclick=()=>{dialog.showModal();refresh();};
 get('close-circuit').onclick=()=>dialog.close();
}
