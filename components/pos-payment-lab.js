"use client";

import {useState,useReducer} from "react";
import {providers,createRegister,activePayment,remainingCents,transition,staffTransition,staffView} from "../lib/pos/payment-simulator.mjs";
import styles from "./pos-payment-lab.module.css";

const empty=createRegister();
const channels={tap:"Pin op deze telefoon",terminal:"Losse betaalterminal",online:"Online betaling / aanbetaling"};
const statuses={pending:"In behandeling",unknown:"Onzeker – eerst controleren",paid:"Test geslaagd",failed:"Geweigerd",cancelled:"Geannuleerd"};
const euro=n=>new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(n/100);
function reducer(state,{location,action,source}){
  const current=state[location]||createRegister();
  return {...state,[location]:source==="staff"?staffTransition(current,action):transition(current,action)};
}

function Backoffice({state,act}){
  const pending=activePayment(state);
  return <>
    <section className={styles.panel}>
      <h3>Betaalproviders beheren</h3>
      <p className={styles.hint}>Alleen de eigenaar kiest de actieve betaalprovider per vestiging. Medewerkers kiezen uitsluitend de betaalwijze. De ingestelde provider wordt automatisch gebruikt.</p>
      <div className={styles.providers}>
      {Object.entries(providers).map(([key,p])=><article key={key} className={styles.provider}>
        <div className={styles.providerTop}><strong>{p.label}</strong><span className={styles.tag}>Niet gekoppeld</span></div>
        <p>{p.app} · telefoon, terminal en online</p>
        <label className={styles.check}><input type="checkbox" checked={state.enabled.includes(key)} disabled={!!pending} onChange={e=>act({type:"enable",provider:key,enabled:e.target.checked})}/> Beschikbaar voor beheerder</label>
        <label className={styles.check}><input type="radio" name="pos-default-provider" checked={state.preferred===key} disabled={!!pending||!state.enabled.includes(key)} onChange={()=>act({type:"preferred",provider:key})}/> Actieve provider voor nieuwe betalingen</label>
        <a href={p.docs} target="_blank" rel="noreferrer">Technische documentatie ↗</a>
      </article>)}
      </div>
      {pending&&<p className={styles.hint}>Een lopende of onzekere betaling moet eerst worden gecontroleerd voordat je de provider kunt veranderen.</p>}
      {state.error&&<p className={styles.error} role="alert">{state.error}</p>}
    </section>
    <section className={styles.panel}>
      <h3>Transactieoverzicht – alleen backoffice</h3>
      {!state.payments.length?<p className={styles.hint}>Nog geen testtransacties.</p>:<div className={styles.history}>{[...state.payments].reverse().map(p=><div key={p.id}><div><strong>{providers[p.provider].label}</strong><small>{p.id} · {channels[p.channel]}</small></div><div><strong>{euro(p.amountCents)}</strong><small>{statuses[p.status]}</small></div></div>)}</div>}
    </section>
  </>;
}

function StaffPreview({view,amount,setAmount,onChannel,onStart,onResolve,onReset}){
  const {pending,remaining}=view;
  return <div className={styles.layout}>
    <section className={styles.panel}>
      <h3>Tafel 24 · proefrekening</h3>
      <div className={styles.totals}><div><span>Rekening</span><strong>{euro(view.billCents)}</strong></div><div><span>Openstaand</span><strong>{euro(remaining)}</strong></div></div>
      <label className={styles.field}>Betaalwijze<select value={view.channel} disabled={!!pending||remaining===0} onChange={e=>onChannel(e.target.value)}>{view.channels.map(k=><option key={k} value={k}>{channels[k]}</option>)}</select></label>
      <label className={styles.field}>Bedrag in euro<input value={amount} inputMode="decimal" disabled={!!pending||remaining===0} onChange={e=>setAmount(e.target.value)}/></label>
      <button type="button" className={styles.primary} disabled={!!pending||remaining===0} onClick={onStart}>{view.channel==="tap"?"Pin op deze telefoon":"Afrekenen"}</button>
      {view.error&&<p role="alert" className={styles.error}>{view.error}</p>}
      {remaining===0&&<p className={styles.ok}>Proefrekening volledig betaald in de simulatie.</p>}
      {pending&&<div className={styles.pending}><span>{channels[pending.channel]}</span><strong>{euro(pending.amountCents)}</strong><span>{statuses[pending.status]} · {pending.id}</span></div>}
      <h3>Betalingen</h3>
      {!view.payments.length?<p className={styles.hint}>Nog geen testtransacties.</p>:<div className={styles.history}>{[...view.payments].reverse().map(p=><div key={p.id}><div><strong>{channels[p.channel]}</strong><small>{p.id}</small></div><div><strong>{euro(p.amountCents)}</strong><small>{statuses[p.status]}</small></div></div>)}</div>}
    </section>
    <section className={styles.panel}>
      <h3>Testbediening – alleen voor beheerder</h3>
      <p className={styles.hint}>Dit onderdeel is uitsluitend voor de eigenaar die de afrekenflow test. Een echte medewerker kan nooit zelf een betaalstatus bevestigen.</p>
      {pending?<div className={styles.results}>{[["paid","Geslaagd"],["failed","Geweigerd"],["cancelled","Geannuleerd"],["unknown","Onbekend / storing"]].map(([key,label])=><button type="button" key={key} className={styles.secondary} onClick={()=>onResolve(key)}>{label} simuleren</button>)}</div>:<p className={styles.hint}>Geen lopende testbetaling.</p>}
      <button type="button" className={styles.secondary} disabled={!!pending} onClick={onReset}>Nieuwe proefrekening</button>
    </section>
  </div>;
}

export default function PosPaymentLab({businesses,businessId}){
  const [location,setLocation]=useState("");
  const [screen,setScreen]=useState("admin");
  const [registers,dispatch]=useReducer(reducer,{});
  const [amounts,setAmounts]=useState({});
  const allowed=businessId==="all"?businesses:businesses.filter(b=>b.id===businessId);
  const selected=allowed.find(b=>b.id===location)||allowed[0];
  if(!selected)return <section className="panel"><h2>Betaalmodule</h2><p>Kies eerst een toegankelijke vestiging.</p></section>;
  const state=registers[selected.id]||empty;
  const view=staffView(state);
  const amount=amounts[selected.id]??(remainingCents(state)/100).toFixed(2).replace(".",",");
  const act=(action,source="admin")=>dispatch({location:selected.id,action,source});
  const clearAmount=()=>setAmounts(prev=>{const next={...prev};delete next[selected.id];return next;});
  const resolve=status=>{const pending=activePayment(state);if(!pending)return;act({type:"result",id:pending.id,provider:pending.provider,amountCents:pending.amountCents,currency:pending.currency,status});clearAmount();};
  return <div className={styles.root}>
    <section className="pageIntro"><p className="eyebrow">Horeca OS POS</p><h2>{screen==="admin"?"Betaalinstellingen":"Voorbeeld medewerkerskassa"}</h2><p>{screen==="admin"?"Centrale providerkeuze per vestiging.":"Afrekenen zonder providerkeuze."}</p></section>
    <div className={styles.warning} role="status"><strong>TESTOMGEVING – uitsluitend simulatie</strong><span>Geen gekoppelde betaalaccounts of echte betalingen. Instellingen en testtransacties verdwijnen bij herladen. Deze hele testroute is alleen voor de eigenaar.</span></div>
    <section className={styles.panel}>
      <label className={styles.field}>Vestiging<select value={selected.id} onChange={e=>setLocation(e.target.value)}>{allowed.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <div className={styles.results} aria-label="Beheerder: wissel testweergave">
        <button type="button" className={screen==="admin"?styles.primary:styles.secondary} aria-pressed={screen==="admin"} onClick={()=>setScreen("admin")}>Backoffice</button>
        <button type="button" className={screen==="staff"?styles.primary:styles.secondary} aria-pressed={screen==="staff"} onClick={()=>setScreen("staff")}>Medewerkerskassa bekijken</button>
      </div>
    </section>
    {screen==="admin"?<Backoffice state={state} act={act}/>:<StaffPreview view={view} amount={amount} setAmount={value=>setAmounts(prev=>({...prev,[selected.id]:value}))} onChannel={channel=>act({type:"channel",channel},"staff")} onStart={()=>act({type:"start",amount},"staff")} onResolve={resolve} onReset={()=>{act({type:"reset"});clearAmount();}}/>}
  </div>;
}
