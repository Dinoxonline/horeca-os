"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {posSections,posGroups,isPosPath} from "../lib/pos/navigation.mjs";
import styles from "./pos-navigation.module.css";

export default function PosNavigation({pathname}){
  const active=isPosPath(pathname);
  const [open,setOpen]=useState(active);
  useEffect(()=>{setOpen(isPosPath(pathname));},[pathname]);
  return <div className={styles.group}>
    <button type="button" className={`nav ${styles.toggle} ${active?"active":""}`} aria-expanded={open} aria-controls="pos-navigation" onClick={()=>setOpen(value=>!value)}>
      <span>Kassa</span><span aria-hidden="true">{open?"−":"+"}</span>
    </button>
    <div id="pos-navigation" hidden={!open} className={styles.children}>
      {posGroups.map(group=><div key={group} className={styles.category}>
        {group!=="Overzicht"&&<span className={styles.categoryTitle}>{group}</span>}
        {posSections.filter(s=>s.group===group).map(s=><Link className={`nav ${styles.link} ${pathname===s.href?"active":""}`} key={s.href} href={s.href} aria-current={pathname===s.href?"page":undefined}>{s.label}</Link>)}
      </div>)}
    </div>
  </div>;
}
