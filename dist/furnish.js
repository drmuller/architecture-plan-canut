import {insidePolygon} from './play-physics.js?v=d1d182e6a72c';

// Stable factory keys are also used by saved layouts and the design importer.
export const library=[
 ['tikamoon-magda',"Tikamoon Magda 50's",'Storage','200×42','H 81 · Solid mahogany · Approx. details'],
 ['vintage-sideboard','Vintage sideboard','Storage','240×45','H 75 · Estimated · Honey wood'],
 ['chair-viola','The Masie Viola','Seats','46×48','Set of 4 · Nori green · Seat 42 cm'],
 ['sofa-auron','AURON sofa bed','Seats','194×98','H 76 · Kaki bouclé · bed 140×190'],
 ['chair-classica','Classica chair','Seats','47×53','H 84 · seat 46 · leopard velvet'],
 ['print-kusama','Kusama pumpkin print','Decor','2×33','A3 · oak frame · hangs on a wall'],
 ['desk-wall','Wall-to-wall desk','Tables','268×60','H 73 · oak top'],
 ['display-pro','Apple Pro Display XDR','Decor','72×24','On a desk · H 53'],
 ['macbook-pro','MacBook Pro 16″','Decor','36×32','On a desk · open'],
 ['drawer-unit','Drawer unit','Storage','30×50','H 58 · 3 drawers'],
 ['cot-mokee','Mokee Mini cot','Beds','64×125','H 84 · Mattress 60×120'],
 ['rug-birds','Bleuu Oiseaux rug','Decor','100×130','Bordeaux · 1 cm thick'],
 ['chest-storklinta','IKEA STORKLINTA','Storage','140×50','H 75 · 6 drawers'],
 ['baby-stacker','Stacking rings','Decor','19×19','H 27 · Wooden baby toy'],
 ['baby-gym','Baby play gym','Decor','82×82','Padded mat and hanging toys'],
 ['baby-teddies','Teddy bear pair','Decor','60×35','H 47 · Chestnut and honey'],
 ['baby-train','Wooden toy train','Decor','43×11','Three carriages'],
 ['sofa-carmo','BoConcept Carmo','Seats','232×91','H 71 · Seat 42 cm'],
 ['sofa-togo','Ligne Roset Togo','Seats','131×102','H 70 · Seat 38 cm'],
 ['rug-beads','Benuta Beads','Decor','160×230','11–20 mm thick'],
 ['sofa-living','Lounge sofa','Seats','198×99'],['armchair-south','Corduroy chair','Seats','77×89'],
 ['desk','Writing desk','Tables','115×60'],['plant-living','Tall plant','Decor','138×116'],
 ['bed-1','Double bed','Beds','164×204'],['cupboard-entry','PAX 150','Storage','150×61','236 cm high'],
 ['chair-west-0','Dining chair','Seats','50×55'],['oak-table','Dining table','Tables','160×85'],
 ['coffee-table','Glass coffee table','Tables','56×111'],['side-table-lamp','Bedside lamp','Decor','45×45'],
 ['sofa-two','Two-seat sofa','Seats','165×83'],['armchair-north','Lounge chair','Seats','82×83'],
 ['chair-desk','Desk chair','Seats','46×46'],['stool-0','Counter stool','Seats','48×51'],
 ['bed-2','Single bed','Beds','94×204'],['wardrobe-1','PAX 175','Storage','175×61','236 cm high'],
 ['wardrobe-2','PAX 50','Storage','50×61','236 cm high'],['lamp-living','Floor lamp','Decor','38×38'],
 ['rug-living','Large rug','Decor','260×330'],['rug-bedroom','Small rug','Decor','150×220'],
 ['plant-office','Potted plant','Decor','138×117'],['oak-side','Side table','Tables','52×52'],
 ['oak-console','Console','Tables','120×36'],['cupboard-low','Low cabinet','Storage','135×42'],
 ['pax100','PAX 100','Storage','100×61','236 cm high'],
 ['ikea-angsjon','IKEA ÄNGSJÖN / BACKSJÖN','Storage','60×48','Wall-hung oak vanity · Rim 85 cm']
];
export function registerLibrary(factories,builder){
 const extra={
  'tikamoon-magda':builder.magda,
  'vintage-sideboard':builder.vintageSideboard,
  'chair-viola':builder.viola,
  'ikea-angsjon':()=>builder.angsjon(),
  'baby-stacker':builder.stacker,'baby-gym':builder.babyGym,'baby-teddies':builder.teddies,'baby-train':builder.toyTrain,
  'cot-mokee':builder.cot,'rug-birds':builder.birds,'chest-storklinta':builder.storklinta,
  // No single bed stands in the apartment any more; the library still offers one.
  'bed-2':()=>builder.bed(.9,2),
  'desk':()=>builder.table(1.15,.60,.73),
  // The office sofa and desk chair are now the AURON and the Classica; the former
  // models stay in the library under their own ids.
  'sofa-two':()=>builder.sofa(1.65),'chair-desk':builder.chair,
  'sofa-auron':builder.auron,'chair-classica':builder.classica,'print-kusama':()=>builder.kusamaPrint(),
  'desk-wall':()=>builder.wallDesk(),'display-pro':()=>builder.proDisplay(),'macbook-pro':()=>builder.macbook(),'drawer-unit':builder.drawerUnit,
  'sofa-carmo':builder.carmo,'sofa-togo':builder.togo,'rug-beads':builder.beads,
  'oak-table':()=>builder.table(1.6,.85,.7),
  'oak-side':()=>builder.table(.52,.52,.45),
  'oak-console':()=>builder.table(1.2,.36,.78),
  'cupboard-low':()=>builder.woodWardrobe([.45,.45,.45],.42,.84)
 };
 for(const [id,label] of library)if(extra[id])factories.set(id,{label,make:extra[id]});
}

export function fitsFloor(bounds,x,z,angle,outline){
 const c=Math.cos(angle),s=Math.sin(angle);
 for(const u of [bounds.min.x,bounds.max.x])for(const v of [bounds.min.z,bounds.max.z]){
  if(!insidePolygon(x+u*c+v*s,z-u*s+v*c,outline))return false;
 }
 return insidePolygon(x,z,outline);
}

export function measureFloor(a,b){
 return Math.hypot(a.x-b.x,a.z-b.z).toFixed(2)+' m';
}
