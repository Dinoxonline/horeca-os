"use client";
import {useState} from "react";
import Link from "next/link";
import {supabase} from "../lib/supabase";
import {allergens,currency} from "../lib/pos/odoo-demo.mjs";
import css from "./pos-odoo-demo.module.css";
const titles={venues:"Restaurantonderdelen",rooms:"Ruimtes",tables:"Tafels",stations:"Keukens en bars",products:"POS-artikelen",plans:"Arrangementen",registers:"Kassa's",concepts:"Reserveringsconcepten"};
const access={legacy:"Bestaand beleid",off:"Uit",direct:"Vrij",staff:"Medewerker",pin:"PIN",pin_staff:"PIN én medewerker"};
const states={unknown:"Onbekend",contains:"Bevat",possible:"Mogelijk / kruiscontact",reviewed_absent:"Geen aanwijzing"};
const Card=({title,children})=><section className={css.card}><h3>{title}</h3>{children}</section>;
export default function PosOdooConnection(){
 const [response,setResponse]=useState(null),[busy,setBusy]=useState(false),[selected,setSelected]=useState([]),[search,setSearch]=useState(""),[plan,setPlan]=useState("");
 const snap=response?.snapshot;
 async function check(){
   setBusy(true);setResponse(null);
   try{
     const {data}=await supabase.auth.getSession();
     if(!data.session?.access_token){setResponse({status:"forbidden",message:"Log opnieuw in."});return}
     const r=await fetch("/api/pos/odoo-test",{headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store"});
     const body=await r.json();setResponse(body);
   }catch{setResponse({status:"unavailable",message:"Verbinding kon niet worden gecontroleerd."})}
   finally{setBusy(false)}
 }
 const venue=id=>snap?.venues.find(x=>x.id===id)?.name||"—";
 const station=id=>snap?.stations.find(x=>x.id===id)?.name||"Niet ingesteld";
 const room=id=>snap?.rooms.find(x=>x.id===id)?.name||"—";
 const activePlan=snap?.plans.find(p=>String(p.id)===plan);
 const visible=snap?.products.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())&&selected.every(k=>p.allergens[k]==="reviewed_absent")&&(!activePlan||activePlan.rules.some(r=>r.product===p.id&&r.pos&&r.mode!=="hidden")))||[];
 return <div className={css.shell}>
   <div className={css.top}><div><span className={css.pill}>Afgeschermde Odoo-test · alleen lezen</span><h2>Odoo-verbinding & kassakoppelingen</h2><p className={css.muted}>Controleer de brongegevens voordat de kassa daadwerkelijk bestellingen, betalingen en reserveringen kan verwerken.</p></div><button className={css.btn+" "+css.primary} disabled={busy} onClick={check}>{busy?"Verbinding controleren…":"Controleer Odoo-verbinding"}</button></div>
   <div className={css.notice}><strong>Geen productieverbinding</strong> Dit scherm kan uitsluitend gegevens uit de afzonderlijke testdatabase ophalen. Er worden geen bestellingen, betalingen of persoonsgegevens geschreven. Geen terugval op demogegevens.</div>
   <Card title="Verbindingsstatus">{!response?<p>{busy?"Beveiligde controle loopt…":"Klik op Controleer Odoo-verbinding om de actuele verbinding te testen."}</p>:response.status==="connected"?<div className={css.ok}><strong>Odoo-testdatabase verbonden</strong><p>Ophaling geslaagd · {snap.captured} UTC · alleen-lezen.</p></div>:<div role="status" className={response.status==="not_configured"?css.notice:css.error}><strong>{response.status==="not_configured"?"Nog niet aangesloten":"Geen verbinding"}</strong><p>{response.message}</p></div>}</Card>
   {snap&&<>
   <div className={css.grid3}>{Object.entries(titles).map(([k,label])=><Card key={k} title={label}><strong className={css.large}>{snap[k].length}</strong></Card>)}</div>
   <Card title="Ruimtes, productiepunten en tafelbeleid">{snap.rooms.map(r=><div className={css.zone} key={r.id}><h4>{r.name} · {venue(r.venue)}</h4><p>{r.routing?"Zone-routing actief":"Productrouting"} · Keuken: {station(r.kitchen)} · Bar: {station(r.bar)}</p><div className={css.tableWrap}><table className={css.table}><thead><tr>{["Tafel","Plaatsen","QR-toegang","Betalen","Afwijkend"].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{snap.tables.filter(t=>t.room===r.id).map(t=><tr key={t.id}><td>{t.number}</td><td>{t.seats}</td><td>{access[t.access]||t.access}</td><td>{t.payment==="each"?"Vooraf":"Achteraf"}</td><td>{t.override||t.event_override?"Ja":"Nee"}</td></tr>)}</tbody></table></div></div>)}</Card>
   <Card title="Arrangementen">{snap.plans.map(p=><div className={css.item} key={p.id}><div><strong>{p.name}</strong><p>{currency(p.adult)} volw. · {currency(p.child)} kind · {p.minutes||"Onbeperkt"}{p.minutes?" min":""} · {p.limit} per {p.interval} min</p><p className={css.muted}>{p.weekend?"Weekend: "+currency(p.weekend_adult)+" / "+currency(p.weekend_child):"Geen weekendtarief"} · {p.rules.length} expliciete artikelregels</p></div><span className={css.tag}>{[p.pos&&"Kassa",p.qr&&"QR",p.booking&&"Reserveren"].filter(Boolean).join(" · ")||"Niet gepubliceerd"}</span></div>)}</Card>
   <Card title="Menukaart en allergenen uit Odoo"><p className={css.muted}>Testgegevens, geen veiligheidsverklaring. Onbekend, mogelijk kruiscontact en bevat worden bij geselecteerde allergenen uitgesloten. Prijzen zijn catalogusprijzen; niet de uiteindelijke afrekenprijzen.</p><div className={css.grid}><label className={css.field}>Zoeken<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Gerecht zoeken"/></label><label className={css.field}>Arrangement<select value={plan} onChange={e=>setPlan(e.target.value)}><option value="">Alle POS-artikelen</option>{snap.plans.map(p=><option key={p.id} value={p.id}>{p.name} (expliciete regels)</option>)}</select></label></div><div className={css.grid3}>{allergens.map(([id,label])=><label className={css.choice} key={id}><input type="checkbox" checked={selected.includes(id)} onChange={e=>setSelected(s=>e.target.checked?[...s,id]:s.filter(k=>k!==id))}/>{label}</label>)}</div><p>{visible.length} van {snap.products.length} artikelen</p><div className={css.tableWrap}><table className={css.table}><thead><tr><th>Artikel</th><th>Catalogusprijs</th><th>Allergeneninformatie</th></tr></thead><tbody>{visible.map(p=><tr key={p.id}><td>{p.name}</td><td>{currency(p.price)}</td><td>{allergens.filter(([id])=>p.allergens[id]!=="reviewed_absent").map(([id,label])=>label+": "+states[p.allergens[id]]).join(" · ")||"Alle 14 categorieën: geen aanwijzing"}</td></tr>)}</tbody></table></div></Card>
   <Card title="Reserveringsconcepten">{snap.concepts.map(c=><div className={css.item} key={c.id}><strong>{c.name} · {venue(c.venue)}</strong><span>{c.online?"Online":"Niet online"} · Wachtlijst {c.waitlist?"aan":"uit"} · Aanbetaling: {c.deposit_mode}</span></div>)}</Card>
   <Card title="Kassa en bonprofielen">{snap.registers.map(r=><div className={css.item} key={r.id}><strong>{r.name}</strong><span>{r.brand||"Standaardnaam"} · {r.receipt_applied?"Bonprofiel toegepast":"Niet toegepast"}</span></div>)}</Card>
   </>}
   <Card title="Overige koppelingen"><p>Social Deal, Google, WordPress, betaalproviders en eigen ERP blijven afzonderlijke integraties. Deze zijn hier nog niet aangesloten.</p><Link className={css.sectionLink} href="/kassa">Terug naar kassaoverzicht</Link></Card>
 </div>
}
