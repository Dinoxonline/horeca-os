import test from "node:test";
import assert from "node:assert/strict";
import {makeDemo,productList,conflicts,effective,canDiscount,allergens,demoSlugs} from "../lib/pos/odoo-demo.mjs";
test("separate room/table rules",()=>{const d=makeDemo(),t=d.tables.find(t=>t.id===31);assert.equal(effective(d,t).payment,"each");t.payment="later";assert.equal(effective(d,t).payment,"later");assert.equal(effective(d,d.tables.find(t=>t.id===32)).payment,"each")});
test("cross-kitchen routing can follow table overrides",()=>{const d=makeDemo(),t=d.tables[0];assert.equal(effective(d,t).kitchen,"Keuken CC");t.kitchen="Keuken GC";assert.equal(effective(d,t).kitchen,"Keuken GC")});
test("14 categories and unknown is treated as conflict",()=>{const d=makeDemo();assert.equal(allergens.length,14);assert(conflicts(d.products.find(p=>p.id==="kip"),["milk"]));assert(conflicts(d.products.find(p=>p.id==="tempura"),["peanut"]))});
test("allergen and arrangement filters compose",()=>{const d=makeDemo(),normal=productList(d,"",["milk"]),ayct=productList(d,"taste",["milk","peanut"]);assert(!normal.some(p=>p.id==="bief"));assert(!ayct.some(p=>p.id==="tempura"));assert(!ayct.some(p=>p.id==="bief"));assert(ayct.some(p=>p.id==="salade"))});
test("discount bounded both by percent and amount",()=>{const d=makeDemo(),e=d.employees[0];assert(canDiscount(e,10,5));assert(!canDiscount(e,10,5.01));assert(!canDiscount(e,11,1));assert(!canDiscount(e,-1,0));assert(!canDiscount(e,NaN,0))});
test("fresh demo does not share state",()=>{const a=makeDemo(),b=makeDemo();a.tables[0].payment="each";assert.equal(b.tables[0].payment,"inherit");assert.equal(demoSlugs.length,11)});
