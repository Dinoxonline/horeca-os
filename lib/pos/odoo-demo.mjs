export const allergens=[["gluten","Gluten"],["crustaceans","Schaaldieren"],["egg","Ei"],["fish","Vis"],["peanut","Pinda"],["soy","Soja"],["milk","Melk (incl. lactose)"],["nuts","Noten"],["celery","Selderij"],["mustard","Mosterd"],["sesame","Sesam"],["sulphite","Sulfiet"],["lupin","Lupine"],["molluscs","Weekdieren"]];
export const policyOptions=[["open","Vrij bestellen"],["staff","Medewerker geeft toestemming"],["pin","Tafel-PIN"],["pin_staff","PIN én medewerker"],["closed","QR uit"]];
export const locations=["Caribbean Corner","Grandcafé Het Plein"];
export const stations=["Keuken CC","Keuken GC","Bar CC","Bar GC"];
export const demoSlugs=["kassascherm","tafels","bestellingen","keuken-bar","menu","arrangementen","qr-bestellen","reserveringen","wachtlijst","apparaten","rechten"];
export const demoEvidence={
 kassascherm:"Odoo: native kassa, persoonlijke login en servercorrecties beproefd.",
 tafels:"Odoo: vier zones, tafelrouting en QR-overrides beproefd.",
 bestellingen:"Odoo: open orderregels, kortingen en productieoverdracht beproefd.",
 "keuken-bar":"Odoo: routering en productiestatus per keuken en bar beproefd.",
 menu:"Odoo: allergenenmodule geïnstalleerd; praktijkgegevens en volledige acceptatietest ontbreken.",
 arrangementen:"Odoo: arrangementprijs, inbegrepen artikelen, gastlimieten beproefd.",
 "qr-bestellen":"Odoo: tafeltoegang, QR-order en voorafbetalingsregels beproefd met testgegevens.",
 reserveringen:"Odoo: reserveringscheck-in, tafelplanning en fictieve aanbetalingen beproefd.",
 wachtlijst:"Odoo: wachtlijst en tafelplanning in pilot; volledige praktijkacceptatie ontbreekt.",
 apparaten:"Odoo: bonprofielen en logo per kassa beproefd; printers en apparaatgoedkeuring nog niet live.",
 rechten:"Odoo: persoonlijke PIN, servercontrole, limieten, managergoedkeuring en log beproefd."
};
const statuses=(present=[],possible=[])=>Object.fromEntries(allergens.map(([id])=>[id,present.includes(id)?"contains":possible.includes(id)?"possible":"reviewed_absent"]));
export function makeDemo(){
 const rooms=[
 {id:"cc-in",name:"CC · Binnen",restaurant:locations[0],kitchen:stations[0],bar:stations[2],qr:"staff",payment:"later"},
 {id:"cc-out",name:"CC · Terras",restaurant:locations[0],kitchen:stations[0],bar:stations[2],qr:"pin_staff",payment:"later"},
 {id:"gc-in",name:"GC · Binnen",restaurant:locations[1],kitchen:stations[1],bar:stations[3],qr:"staff",payment:"later"},
 {id:"gc-out",name:"GC · Terras",restaurant:locations[1],kitchen:stations[1],bar:stations[3],qr:"open",payment:"each"}];
 const tables=rooms.flatMap((r,i)=>[1,2,3].map((n)=>({id:i*10+n,room:r.id,seats:n===3?6:4,qr:"inherit",payment:"inherit",kitchen:"inherit",bar:"inherit",pin:"2468"})));
 const products=[
 {id:"ribs",name:"Spareribs (demo)",category:"Vlees",price:8.5,restaurant:locations[0],kind:"kitchen",reviewed:true,allergens:statuses(["soy","mustard"])},
 {id:"bief",name:"Biefstuk (demo)",category:"Vlees",price:12.5,restaurant:locations[1],kind:"kitchen",reviewed:true,allergens:statuses(["milk"])},
 {id:"tempura",name:"Tempura (demo)",category:"Vis",price:7.5,restaurant:locations[1],kind:"kitchen",reviewed:true,allergens:statuses(["gluten","crustaceans","egg"],["peanut"])},
 {id:"salade",name:"Groene salade (demo)",category:"Vega",price:6,restaurant:locations[0],kind:"kitchen",reviewed:true,allergens:statuses(["mustard"])},
 {id:"kip",name:"Kipgerecht (demo)",category:"Vlees",price:9,restaurant:locations[0],kind:"kitchen",reviewed:false,allergens:{}},
 {id:"limonade",name:"Limonade (demo)",category:"Drank",price:3.5,restaurant:locations[1],kind:"bar",reviewed:true,allergens:statuses()},
 ];
 return {version:1,rooms,tables,products,arrangements:[
 {id:"taste",name:"All You Can Taste",price:39.5,minutes:150,limit:2,interval:10,items:["ribs","tempura","salade","kip"]},
 {id:"share",name:"All You Can Share",price:36.5,minutes:150,limit:2,interval:10,items:["bief","tempura","salade"]}],
 bookings:[{id:"b1",name:"Demo-reservering Jansen",restaurant:locations[0],table:1,guests:2,date:"2026-12-17",time:"18:00",arrangement:"taste",deposit:20,state:"confirmed"}],
 waitlist:[{id:"w1",name:"Demo-gast De Vries",guests:4,restaurant:locations[1],status:"Wacht",table:null}],
 employees:[{id:"e1",name:"Demo bediening",pin:"123456",order:true,discount:true,max:10,maxAmount:5,remove:false,price:false,qr:true,manager:false},
 {id:"e2",name:"Demo shiftleider",pin:"654321",order:true,discount:true,max:25,maxAmount:30,remove:true,price:false,qr:true,manager:true}],
 orders:[],tickets:[],audit:[],sessions:{},registers:[
 {id:"cc",name:"CC-kassa",brand:locations[0],address:"Demo-adres Zoetermeer",header:"Welkom",footer:"Bedankt voor uw bezoek",logo:"CC",printer:"Star (demo)"},
 {id:"gc",name:"GC-kassa",brand:locations[1],address:"Demo-adres Zoetermeer",header:"Welkom",footer:"Tot ziens",logo:"GC",printer:"Netwerkprinter (demo)"}]};
}
export const effective=(data,t)=>{const r=data.rooms.find(x=>x.id===t.room);return {...r,table:t.id,qr:t.qr==="inherit"?r.qr:t.qr,payment:t.payment==="inherit"?r.payment:t.payment,kitchen:t.kitchen==="inherit"?r.kitchen:t.kitchen,bar:t.bar==="inherit"?r.bar:t.bar}};
export const conflicts=(p,selected)=>selected.some(a=>!p.reviewed||p.allergens[a]!=="reviewed_absent");
export const productList=(data,plan,selected=[])=>data.products.filter(p=>(!plan||data.arrangements.find(a=>a.id===plan)?.items.includes(p.id)||p.kind==="bar")&&!conflicts(p,selected));
export const canDiscount=(employee,percent,amount)=>!!employee?.discount&&Number.isFinite(percent)&&percent>=0&&percent<=employee.max&&amount<=employee.maxAmount;
export const currency=v=>new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(v);
