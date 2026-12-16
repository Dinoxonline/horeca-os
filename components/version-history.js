"use client";
import Link from "next/link";
import {versions} from "../lib/pos/versions.mjs";
import styles from "./pos-navigation.module.css";
const repo="https://github.com/Dinoxonline/horeca-os";
function sourceLink(ref){return repo+"/tree/"+ref;}
function archiveLink(ref){return /^[a-f0-9]{40}$/.test(ref)?repo+"/archive/"+ref+".zip":repo+"/archive/refs/heads/"+ref+".zip";}
export default function VersionHistory(){
  return <div className={styles.overview}>
    <section className="pageIntro"><p className="eyebrow">Horeca OS · Beveiliging</p><h2>Versiebeheer & herstelpunten</h2><p>Vastgelegde wijzigingen aan Horeca OS POS en toegang tot de volledige broncodegeschiedenis.</p></section>
    <div className={styles.intro}><strong>Drie afzonderlijke vormen van herstel</strong><p>GitHub bewaart broncodeversies. Vercel bewaart beschikbare deployments. Database en bestanden hebben aparte back-ups; een broncodeherstel verandert de database niet.</p><div className={styles.links}><a href={repo+"/commits/main/"} target="_blank" rel="noreferrer">Volledige Horeca OS-geschiedenis</a><a href={repo+"/commits/feature/pos-payment-providers/"} target="_blank" rel="noreferrer">Kassa-ontwikkelgeschiedenis</a><a href="https://vercel.com/le-club/horeca-os/deployments" target="_blank" rel="noreferrer">Vercel-deployments</a><Link href="/beveiliging/backups">Database- en bestandsback-ups</Link></div></div>
    <div className={styles.warning}>Herstelpunten bevatten broncode, geen actuele database, betaalgegevens, geheimen of bestanden buiten Git. Geen automatische productieherstelknop: controleer altijd eerst een nieuwe testomgeving. De lijst hieronder bevat de geregistreerde POS-versies; overige commits staan in de volledige GitHub-geschiedenis.</div>
    <div className={styles.versionList}>{versions.map(v=><article key={v.version} className={styles.version}>
      <h3>{v.version} · {v.type}</h3><div className={styles.meta}>{v.date} · {v.status}</div>
      <ul className={styles.notes}>{v.changes.map(c=><li key={c}>{c}</li>)}</ul>
      <div className={styles.links}><a href={sourceLink(v.ref)} target="_blank" rel="noreferrer">Broncode bekijken</a><a href={archiveLink(v.ref)}>Broncode ZIP downloaden</a>{v.before&&<><a href={repo+"/tree/"+v.before} target="_blank" rel="noreferrer">Versie vóór wijziging</a><a href={repo+"/compare/"+v.before+"..."+v.ref} target="_blank" rel="noreferrer">Wijzigingen vergelijken</a></>}</div>
    </article>)}</div>
  </div>;
}
