"use client";

import { useState, useReducer } from "react";
import { providers, createRegister, remainingCents, activePayment, transition } from "../lib/pos/payment-simulator.mjs";
import styles from "./pos-payment-lab.module.css";

const empty = createRegister();
const channels = {tap:"Pin op deze telefoon",terminal:"Losse betaalterminal",online:"Online betaling / aanbetaling"};
const statuses = {pending:"In behandeling",unknown:"Onzeker – eerst controleren",paid:"Test geslaagd",failed:"Geweigerd",cancelled:"Geannuleerd"};
const euro = n => new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(n/100);
function reducer(state, {location, action}) {
  return {...state, [location]:transition(state[location] || createRegister(), action)};
}

export default function PosPaymentLab({businesses, businessId}) {
  const [location, setLocation] = useState("");
  const [registers, dispatch] = useReducer(reducer,{});
  const [amounts,setAmounts] = useState({});
  const allowed = businessId === "all" ? businesses : businesses.filter(b=>b.id===businessId);
  const selected = allowed.find(b=>b.id===location) || allowed[0];
  if (!selected) return <section className="panel"><h2>Betaalmodule</h2><p>Kies eerst een toegankelijke vestiging.</p></section>;
  const state = registers[selected.id] || empty;
  const pending = activePayment(state);
  const remaining = remainingCents(state);
  const amount = amounts[selected.id] ?? (remaining/100).toFixed(2).replace(".",",");
  const act = action => dispatch({location:selected.id,action});
  const clearAmount = () => setAmounts(prev=>{const next={...prev};delete next[selected.id];return next;});
  const resolve = status => {if(!pending)return;act({type:"result",id:pending.id,provider:pending.provider,amountCents:pending.amountCents,currency:pending.currency,status});clearAmount();};
  return <div className={styles.root}>
    <section className="pageIntro"><p className="eyebrow">Horeca OS POS</p><h2>Betaalproviders</h2><p>Beheer je providerkeuze per vestiging en probeer de afrekenflow.</p></section>
    <div className={styles.warning} role="status"><strong>TESTOMGEVING – uitsluitend simulatie</strong><span>Geen koppeling met betaalaccounts, geen echte kaartbetaling, geen productiegegevens. Instellingen en testtransacties blijven alleen in dit scherm en verdwijnen bij verlaten of herladen.</span></div>
    <section className={styles.panel}>
      <label className={styles.field}>Vestiging<select value={selected.id} onChange={e=>setLocation(e.target.value)}>{allowed.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <h3>Beschikbare betaalproviders</h3>
      <p className={styles.hint}>Beide mogen tegelijk actief zijn. Stel een voorkeur in, maar kies bij het afrekenen eventueel de andere provider.</p>
      <div className={styles.providers}>
      {Object.entries(providers).map(([key,p])=><article key={key} className={styles.provider}>
        <div className={styles.providerTop}><strong>{p.label}</strong><span className={styles.tag}>Niet gekoppeld</span></div>
        <p>{p.app} · telefoon, terminal en online</p>
        <label className={styles.check}><input type="checkbox" checked={state.enabled.includes(key)} disabled={!!pending} onChange={e=>act({type:"enable",provider:key,enabled:e.target.checked})}/> Beschikbaar in testkassa</label>
        <label className={styles.check}><input type="radio" name={"pos-default-"+selected.id} checked={state.preferred===key} disabled={!!pending||!state.enabled.includes(key)} onChange={()=>act({type:"preferred",provider:key})}/> Standaardprovider</label>
        <a href={p.docs} target="_blank" rel="noreferrer">Technische documentatie ↗</a>
      </article>)}
      </div>
    </section>
    <div className={styles.layout}>
      <section className={styles.panel}>
        <h3>Proefrekening · tafel 24</h3><p className={styles.hint}>Fictieve rekening voor het testen van de betaalkeuze.</p>
        <div className={styles.totals}><div><span>Rekening</span><strong>{euro(state.billCents)}</strong></div><div><span>Openstaand</span><strong>{euro(remaining)}</strong></div></div>
        <label className={styles.field}>Betaalwijze<select value={state.channel} disabled={!!pending||remaining===0} onChange={e=>act({type:"channel",channel:e.target.value})}>{Object.entries(channels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        <fieldset className={styles.choose}><legend>Provider voor deze betaling</legend>{state.enabled.map(key=><label key={key} className={styles.choice}><input type="radio" name={"pos-provider-"+selected.id} checked={state.selected===key} disabled={!!pending||remaining===0} onChange={()=>act({type:"select",provider:key})}/><span><strong>{providers[key].label}</strong>{key===state.preferred?" · voorkeur":""}</span></label>)}</fieldset>
        <label className={styles.field}>Bedrag in euro<input value={amount} inputMode="decimal" disabled={!!pending||remaining===0} onChange={e=>setAmounts(prev=>({...prev,[selected.id]:e.target.value}))}/></label>
        <button type="button" className={styles.primary} disabled={!!pending||remaining===0} onClick={()=>act({type:"start",amount})}>Start testbetaling met {providers[state.selected].label}</button>
        {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
        {remaining===0 && <p className={styles.ok}>Proefrekening volledig betaald in de simulatie.</p>}
        <button type="button" className={styles.secondary} disabled={!!pending} onClick={()=>{act({type:"reset"});clearAmount();}}>Nieuwe proefrekening</button>
      </section>
      <section className={styles.panel}>
        <h3>Betaalstatus</h3>
        {pending ? <><div className={styles.pending}><span>{providers[pending.provider].label} · {channels[pending.channel]}</span><strong>{euro(pending.amountCents)}</strong><span>{statuses[pending.status]} · {pending.id}</span></div><p className={styles.hint}>Simuleer een antwoord van de betaalprovider. Bij een onzekere uitkomst blijft de rekening geblokkeerd voor een nieuwe poging.</p><div className={styles.results}>{[["paid","Geslaagd"],["failed","Geweigerd"],["cancelled","Geannuleerd"],["unknown","Onbekend / storing"]].map(([key,label])=><button type="button" className={styles.secondary} key={key} onClick={()=>resolve(key)}>{label} simuleren</button>)}</div></>:<p className={styles.hint}>Geen lopende testbetaling.</p>}
        <h3>Testtransacties</h3>
        {!state.payments.length?<p className={styles.hint}>Nog geen testtransacties.</p>:<div className={styles.history}>{[...state.payments].reverse().map(p=><div key={p.id}><div><strong>{providers[p.provider].label}</strong><small>{p.id} · {channels[p.channel]}</small></div><div><strong>{euro(p.amountCents)}</strong><small>{statuses[p.status]}</small></div></div>)}</div>}
      </section>
    </div>
  </div>;
}
