"use client";
import Link from "next/link";
import {posSections,posGroups} from "../lib/pos/navigation.mjs";
import styles from "./pos-navigation.module.css";

export default function PosModuleOverview({pathname}){
  const section=posSections.find(s=>s.href===pathname);
  if(!section)return null;
  if(section.status==="planned")return <div className={styles.overview}>
    <section className="pageIntro"><p className="eyebrow">Horeca OS · Kassa</p><h2>{section.label}</h2><p>{section.description}</p></section>
    <section className={styles.intro}><strong>Nog te bouwen</strong><p>Dit onderdeel is voorbereid in het menu. Er is nog geen operationele functionaliteit, opslag of productie-integratie.</p><Link href="/kassa">Terug naar kassaoverzicht</Link></section>
  </div>;
  return <div className={styles.overview}>
    <section className="pageIntro"><p className="eyebrow">Horeca OS</p><h2>Kassa</h2><p>Alle onderdelen van het eigen kassasysteem op één plek.</p></section>
    <div className={styles.warning}>Ontwikkelomgeving: de betaalmodule is een simulatie. Andere operationele kassafuncties zijn gepland en nog niet klaar voor gebruik. Er worden geen echte betalingen verwerkt.</div>
    {posGroups.filter(g=>g!=="Overzicht").map(group=><section key={group}><h3 className={styles.sectionTitle}>{group}</h3><div className={styles.cards}>{posSections.filter(s=>s.group===group).map(s=><Link key={s.href} href={s.href} className={styles.card}><strong>{s.label}</strong><p>{s.description}</p><span className={s.status==="planned"?styles.label:styles.ready}>{s.status==="planned"?"Nog te bouwen":s.status==="test"?"Testprototype":"Versies bekijken"}</span></Link>)}</div></section>)}
  </div>;
}
