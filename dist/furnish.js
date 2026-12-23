import {insidePolygon} from './play-physics.js?v=72cf5b32286e';

// Stable factory keys are also used by saved layouts and the design importer.
export const library=[
 ['turntable','Platine vinyle Argon Audio TT MK2 BT','Decor','42×36','H 12,5 cm · Noir · Capot ouvrant'],
 ['projector','Vidéoprojecteur portable','Decor','9.5×9.5','H 20,49 cm · Au sol ou sur un meuble'],
 ['tikamoon-magda',"Tikamoon Magda 50's",'Storage','200×42','H 81 · Acajou massif · Détails approximatifs'],
 ['vintage-sideboard','Enfilade vintage','Storage','240×45','H 75 · Dimensions estimées · Bois miel'],
 ['chair-viola','The Masie Viola','Seats','46×48','Lot de 4 · Vert nori · Assise 42 cm'],
 ['sofa-auron','Canapé-lit AURON','Seats','194×98','H 76 · Bouclette kaki · Lit 140×190'],
 ['chair-classica','Chaise Classica','Seats','47×53','H 84 · Assise 46 · Velours léopard'],
 ['print-kusama','Affiche citrouille de Kusama','Decor','2×33','A3 · Cadre en chêne · À suspendre'],
 ['desk-wall','Bureau mural','Tables','268×60','H 73 · Plateau en chêne'],
 ['display-pro','Apple Pro Display XDR','Decor','72×24','Sur un bureau · H 53'],
 ['macbook-pro','MacBook Pro 16″','Decor','36×32','Sur un bureau · Ouvert'],
 ['drawer-unit','Caisson','Storage','30×50','H 58 · 3 tiroirs'],
 ['cot-mokee','Lit bébé Mokee Mini','Beds','64×125','H 84 · Matelas 60×120'],
 ['rug-birds','Tapis Oiseaux Bleuu','Decor','100×130','Bordeaux · Épaisseur 1 cm'],
 ['chest-storklinta','IKEA STORKLINTA','Storage','140×50','H 75 · 6 tiroirs'],
 ['baby-stacker','Anneaux à empiler','Decor','19×19','H 27 · Jouet en bois'],
 ['baby-gym','Tapis d’éveil','Decor','82×82','Tapis rembourré et jouets suspendus'],
 ['baby-teddies','Duo d’ours en peluche','Decor','60×35','H 47 · Brun et miel'],
 ['baby-train','Train en bois','Decor','43×11','Trois wagons'],
 ['sofa-carmo-chaise','BoConcept Carmo · Méridienne droite','Seats','288×170','H 71 · Assise 42 cm · Droite vue de face'],
 ['sofa-carmo','BoConcept Carmo','Seats','232×91','H 71 · Assise 42 cm'],
 ['sofa-togo','Ligne Roset Togo','Seats','131×102','H 70 · Assise 38 cm'],
 ['rug-beads','Benuta Beads','Decor','160×230','Épaisseur 11 à 20 mm'],
 ['sofa-living','Canapé de salon','Seats','198×99'],['armchair-south','Fauteuil en velours côtelé','Seats','77×89'],
 ['desk','Bureau','Tables','115×60'],['plant-living','Grande plante','Decor','138×116'],
 ['bed-1','Lit double','Beds','164×204'],['cupboard-entry','PAX 150','Storage','150×61','Hauteur 236 cm'],
 ['chair-west-0','Chaise de salle à manger','Seats','50×55'],['oak-table','Table à manger','Tables','160×85'],
 ['coffee-table','Table basse en verre','Tables','56×111'],['side-table-lamp','Lampe de chevet','Decor','45×45'],
 ['sofa-two','Canapé deux places','Seats','165×83'],['armchair-north','Fauteuil','Seats','82×83'],
 ['chair-desk','Chaise de bureau','Seats','46×46'],['stool-0','Tabouret de bar','Seats','48×51'],
 ['bed-2','Lit simple','Beds','94×204'],['wardrobe-1','PAX 175','Storage','175×61','Hauteur 236 cm'],
 ['wardrobe-2','PAX 50','Storage','50×61','Hauteur 236 cm'],['lamp-living','Lampadaire','Decor','38×38'],
 ['rug-living','Grand tapis','Decor','260×330'],['rug-bedroom','Petit tapis','Decor','150×220'],
 ['plant-office','Plante en pot','Decor','138×117'],['oak-side','Table d’appoint','Tables','52×52'],
 ['oak-console','Console','Tables','120×36'],['cupboard-low','Meuble bas','Storage','135×42'],
 ['pax100','PAX 100','Storage','100×61','Hauteur 236 cm'],
 ['ikea-angsjon','IKEA ÄNGSJÖN / BACKSJÖN','Storage','60×48','Meuble vasque suspendu en chêne · Bord à 85 cm'],
 ['toaster','Grille-pain','Decor','30×17','H 19 cm · 2 fentes · Inox · Sur un plan de travail'],
 ['stroller-yoyo','Poussette Babyzen YOYO 6+','Decor','44×86','H 106 cm · Taupe · Châssis noir']
];
export function registerLibrary(factories,builder){
 const extra={
  turntable:builder.turntable,
  toaster:builder.toaster,
  'stroller-yoyo':builder.yoyo,
  projector:builder.projector,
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
  'sofa-carmo':builder.carmo,'sofa-carmo-chaise':()=>builder.carmo(true),'sofa-togo':builder.togo,'rug-beads':builder.beads,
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
