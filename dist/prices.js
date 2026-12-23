// French retail snapshots, in cents. Links are references, never fetched at runtime.
const prices=new Map();
function offer(ids,cents,description,url,estimated=false){
 for(const id of ids.split(' '))prices.set(id,{cents,description,url,estimated});
}

offer("turntable", 29900, "Argon Audio · TT MK2 BT", "https://argonaudio.com/fr-fr/products/tt-mk2-bt");
offer("toaster", 3125, "Tefal · Express 2 fentes inox", "https://www.auchan.fr/tefal-grille-pain-grille-pain-express-2-fentes-inox-noir/pr-C1114583", true);
offer("stroller-yoyo", 46900, "Stokke · YOYO³ dès 6 mois, châssis noir", "https://www.stokke.com/FRA/fr-fr/last-chance/yoyo-strollers-last-chance/yoyo-stroller-6-months.html", true);
offer("projector", 49900, "XGIMI · MoGo 4", "https://fr.xgimi.com/products/mogo-4", true);
offer("tikamoon-magda", 179900, "Tikamoon · Magda", "https://www.tikamoon.com/art-buffet-en-acajou-magda-50s-200-cm-2212.htm");
offer("chair-viola", 9249, "The Masie · 369,95 € les 4", "https://www.themasie.com/fr/acheter-lot-de-4-chaises/225832-pack-4-chaises-de-salle-a-manger-en-metal-et-tissu-viola.html?id_c=790439");
offer("sofa-auron sofa-office", 159900, "Convertible Center · AURON", "https://www.convertiblecenter.fr/products/auron-canape-convertible-4-places-velours-bouclette?variant=54878698373500");
offer("chair-classica desk-chair", 42000, "The Socialite Family · Classica", "https://www.thesocialitefamily.com/fr-fr/products/chaise-classica-velours-roseanna-jacquard-leopard?ean=3701673806506");
offer("cot-mokee", 29900, "Mokee · Mini Cachemire", "https://mokee.fr/products/mini-lit-bebe-60-x-120-cachemire");
offer("chest-storklinta", 16900, "IKEA · STORKLINTA", "https://www.ikea.com/fr/fr/p/storklinta-commode-6-tiroirs-motif-chene-30627547/");
offer("sofa-carmo", 237900, "BoConcept · Carmo", "https://www.boconcept.com/fr-fr/p/carmo/4123002-10:416_sofaleg_1-14:3165/");
// Budget estimate based on upholstered footprint relative to the straight Carmo.
offer("sofa-carmo-chaise", 377000, "BoConcept · Carmo méridienne (estimation)", "https://www.boconcept.com/fr-fr/p/carmo/4123002-10:416_sofaleg_1-14:3165/", true);
offer("rug-beads", 59900, "Benuta · Beads 160 × 230", "https://www.benuta.fr/tapis-de-laine-beads-beige-60005959-21101.html?selected_size=11026");
offer("ikea-angsjon", 32000, "IKEA · ÄNGSJÖN / BACKSJÖN", "https://www.ikea.com/fr/fr/p/aengsjoen-backsjoen-meuble-lavabo-avec-tiroirs-vasque-motif-chene-s29629444/");
offer("light-patraix-0 light-patraix-1", 8498, "Sklum · 169,95 € la paire", "https://www.sklum.com/fr/acheter-suspension/210491-lot-de-2-plafonniers-en-lin-patraix.html");
offer("light-rania-0 light-rania-1", 14600, "Nedgis · 292 € la paire", "https://www.nedgis.com/products/lot-de-2-appliques-murales-rania-blanc-o18cm-h25cm-robin");
offer("sofa-togo", 278942, "Ligne Roset · dès 2 789,42 € hors écotaxe", "https://www.ligne-roset.com/fr/p/canapes/petite-banquette-togo-1178");
offer("rug-birds", 17900, "Bleuu · Oiseaux vintage 100 × 130", "https://bleuu-studio.com/products/tapis-oiseaux-vintage", true);
offer("macbook-pro", 339900, "Apple · MacBook Pro 16″", "https://www.apple.com/fr/shop/buy-mac/macbook-pro/16-pouces", true);
offer("display-pro", 309900, "Apple · Studio Display XDR", "https://www.apple.com/fr/shop/buy-mac/studio-display-xdr", true);
offer("sdb-vanity", 32000, "IKEA · ÄNGSJÖN / BACKSJÖN", "https://www.ikea.com/fr/fr/p/aengsjoen-backsjoen-meuble-lavabo-avec-tiroirs-vasque-motif-chene-s29629444/", true);

// Comparable pieces for furniture without a confirmed reference or finish.
offer("vintage-sideboard", 49900, "IKEA · STOCKHOLM 2025", "https://www.ikea.com/fr/fr/p/stockholm-2025-buffet-plaque-chene-10586604/", true);
offer("cupboard-low", 17900, "IKEA · VIHALS", "https://www.ikea.com/fr/fr/p/vihals-buffet-blanc-30491718/", true);
offer("print-kusama", 1999, "IKEA · RÖDALM (cadre seul)", "https://www.ikea.com/fr/fr/p/roedalm-cadre-motif-chene-60566401/", true);
offer("desk-wall", 39900, "IKEA · MITTZON", "https://www.ikea.com/fr/fr/p/mittzon-bureau-plaque-chene-blanc-s19529124/", true);
offer("drawer-unit", 7999, "IKEA · ALEX", "https://www.ikea.com/fr/fr/p/alex-caisson-a-tiroirs-blanc-00473546/", true);
offer("baby-stacker", 999, "IKEA · UPPSTÅ", "https://www.ikea.com/fr/fr/p/uppsta-pyramide-danneaux-multicolore-00513892/", true);
offer("baby-gym", 3999, "IKEA · GULLIGAST", "https://www.ikea.com/fr/fr/p/gulligast-portique-bebe-multicolore-90484258/", true);
offer("baby-teddies", 5998, "IKEA · 2 × DJUNGELSKOG", "https://www.ikea.com/fr/fr/p/djungelskog-peluche-ours-brun-00402813/", true);
offer("baby-train", 699, "IKEA · LILLABO", "https://www.ikea.com/fr/fr/p/lillabo-set-pour-train-3-pieces-60320094/", true);
offer("sofa-living", 57900, "IKEA · KIVIK", "https://www.ikea.com/fr/fr/p/kivik-canape-3-places-tibbleby-beige-gris-s49440597/", true);
offer("armchair-south", 19900, "IKEA · STRANDMON", "https://www.ikea.com/fr/fr/p/strandmon-fauteuil-a-oreilles-tibbleby-beige-fonce-60646592/", true);
offer("desk", 8999, "IKEA · MICKE", "https://www.ikea.com/fr/fr/p/micke-bureau-blanc-80213074/", true);
offer("plant-living", 4999, "IKEA · STRELITZIA", "https://www.ikea.com/fr/fr/p/strelitzia-plante-naturelle-20466253/", true);
offer("bed-1", 19900, "IKEA · MALM", "https://www.ikea.com/fr/fr/p/malm-cadre-de-lit-haut-blanc-s29598334/", true);
offer("chair-west-0 chair-east-0 chair-east-1 chair-east-2 chair-west-1 chair-west-2", 6999, "IKEA · LISABO", "https://www.ikea.com/fr/fr/p/lisabo-chaise-frene-00457235/", true);
offer("oak-table", 12900, "IKEA · LISABO", "https://www.ikea.com/fr/fr/p/lisabo-table-plaque-frene-70294339/", true);
offer("dining-table", 54900, "IKEA · STRANDTORP", "https://www.ikea.com/fr/fr/p/strandtorp-table-extensible-brun-80388587/", true);
offer("coffee-table", 7999, "IKEA · VITTSJÖ", "https://www.ikea.com/fr/fr/p/vittsjoe-table-basse-beige-clair-verre-30604348/", true);
offer("side-table-lamp", 1999, "IKEA · ÅRSTID", "https://www.ikea.com/fr/fr/p/arstid-lampe-de-table-pied-laiton-blanc-30321373/", true);
offer("sofa-two", 47900, "IKEA · KIVIK", "https://www.ikea.com/fr/fr/p/kivik-canape-2-places-tibbleby-beige-gris-s09440599/", true);
offer("armchair-north", 19900, "IKEA · EKENÄSET", "https://www.ikea.com/fr/fr/p/ekenaeset-fauteuil-motif-chene-kilanda-beige-clair-10624328/", true);
offer("chair-desk", 9995, "IKEA · MILLBERGET", "https://www.ikea.com/fr/fr/p/millberget-chaise-pivotante-murum-noir-70489394/", true);
offer("stool-0 stool-1 stool-2", 9999, "IKEA · BERGMUND", "https://www.ikea.com/fr/fr/p/bergmund-chaise-de-bar-hauteur-plateau-motif-chene-gunnared-gris-moyen-s19384705/", true);
offer("bed-2", 14900, "IKEA · MALM", "https://www.ikea.com/fr/fr/p/malm-cadre-de-lit-haut-blanc-00249487/", true);
offer("lamp-living", 4999, "IKEA · LAUTERS", "https://www.ikea.com/fr/fr/p/lauters-lampadaire-frene-blanc-30405042/", true);
offer("rug-living", 14900, "IKEA · STOENSE", "https://www.ikea.com/fr/fr/p/stoense-tapis-poils-ras-blanc-casse-20426808/", true);
offer("rug-bedroom", 9995, "IKEA · LOHALS", "https://www.ikea.com/fr/fr/p/lohals-tapis-tisse-a-plat-naturel-50277393/", true);
offer("plant-office", 3499, "IKEA · DYPSIS LUTESCENS", "https://www.ikea.com/fr/fr/p/dypsis-lutescens-plante-naturelle-areca-46804005/", true);
offer("oak-side", 6999, "IKEA · UGGLERUM", "https://www.ikea.com/fr/fr/p/ugglerum-table-dappoint-brun-00627983/", true);
offer("oak-console", 5499, "IKEA · HOLMERUD", "https://www.ikea.com/fr/fr/p/holmerud-table-dappoint-motif-chene-40541421/", true);

// PAX frames 50/75/100 cm (€85/95/110), FORSAND hinged doors (€55 each),
// office side unit (€75). The narrow front is budgeted as one standard door.
const paxURL='https://www.ikea.com/fr/fr/cat/armoires-pax-19086/';
function pax(id,frames,doors,extra=0){
 const euros=frames.reduce((sum,n)=>sum+n,0)+doors*55+extra;
 offer(id,euros*100,'IKEA · PAX + FORSAND'+(extra?' + étagères':''),paxURL,true);
}
pax('wardrobe-1',[110,95],4);
pax('wardrobe-2',[85],1);
pax('pax100',[110],2);
pax('cupboard-entry',[110,85],3);
pax('wardrobe-office',[110,85],3,75);

export function priceReference(item){
 const id=item.of||item.id.split('~')[0];
 const reference=prices.get(id);
 if(!reference)return null;
 // Allocate the odd cent to the last piece of each pack, using stable copy IDs.
 const lastViola=id==='chair-viola'&&Number(item.id.split('~')[1])%4===0;
 if(lastViola||id==='light-patraix-1')return {...reference,cents:reference.cents-1};
 return reference;
}
