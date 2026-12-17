import { NextResponse } from 'next/server';
import { requireBackupOwner } from '../../../../lib/backup-owner';
import { BACKUP_WORKSPACE } from '../../../../lib/backup-status.mjs';
import { getBridgeConfig,fetchOdooSnapshot } from '../../../../lib/pos/odoo-bridge.mjs';

export const dynamic='force-dynamic';
const json=(data,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','Vary':'Authorization','X-Content-Type-Options':'nosniff'}});
export async function GET(request){
 try {
   // Reuse the repository's verified token, MFA and exact workspace-owner check.
   const owner=await requireBackupOwner(request,BACKUP_WORKSPACE);
   if(!owner.userId)return json({status:'forbidden',message:'Alleen de eigenaar met tweestapsverificatie kan de Odoo-testverbinding controleren.'},owner.status||403);
   if(request.nextUrl.search)return json({status:'invalid',message:'Ongeldige aanvraag.'},400);
   const config=getBridgeConfig(process.env);
   if(!config)return json({status:'not_configured',message:'Er is nog geen Odoo-testserver ingesteld. De interactieve proef blijft fictief.'});
   const snapshot=await fetchOdooSnapshot(config);
   return json({status:'connected',snapshot});
 }catch{
   return json({status:'unavailable',message:'De Odoo-testserver is niet bereikbaar of de verbinding is onjuist ingesteld. Geen gegevens ontvangen.'},503);
 }
}
