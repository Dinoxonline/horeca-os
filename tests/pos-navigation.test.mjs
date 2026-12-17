import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {posSections,posRouteViews,isPosPath} from "../lib/pos/navigation.mjs";
import {versions} from "../lib/pos/versions.mjs";
const shell=readFileSync(new URL("../components/horeca-os-app.js",import.meta.url),"utf8");
test("all POS sections have unique routes under Kassa",()=>{assert.equal(new Set(posSections.map(s=>s.href)).size,posSections.length);assert.equal(posRouteViews["/kassa"],"posOverview");for(const s of posSections){assert.ok(s.href==="/kassa"||s.href.startsWith("/kassa/"));assert.ok(isPosPath(s.href));assert.ok(existsSync(new URL("../app/(dashboard)"+s.href+"/page.js",import.meta.url)));}});
test("one owner-only POS navigation, no separate payment link",()=>{assert.match(shell,/featureVisibility\.posOverview && <PosNavigation pathname=\{pathname\}/);assert.doesNotMatch(shell,/Kassa – betalingen \(test\)/);for(const view of ["posOverview","posSection","posPayments","posVersions"])assert.ok(shell.includes(view+': activeWorkspace?.role === "owner"'));});
test("payment and versions are real routes; Odoo demos clearly distinguished",()=>{assert.equal(posRouteViews["/kassa/betalingen"],"posPayments");assert.equal(posRouteViews["/kassa/versiebeheer"],"posVersions");assert.equal(posSections.filter(s=>s.status==="test").length,1);assert.equal(posSections.find(s=>s.slug==="arrangementen").status,"demo");assert.equal(posSections.find(s=>s.slug==="transacties").status,"planned");assert.equal(posSections.filter(s=>s.status==="demo").length,11);});
test("version history retains explicit removal and previous revision",()=>{assert.equal(new Set(versions.map(v=>v.version)).size,versions.length);const v=versions.find(v=>v.version==="POS v0.2.0");assert.ok(v.changes.some(c=>c.includes("verwijderd")));assert.equal(v.before,"972f749f19c777c267420ee6afe7629f241e9d59");assert.ok(versions[0].before);});

