# Back-upincident 16 december 2026 — achtergebleven lockbestand

## Bevestigde bevindingen
- De Hourly-runs 20261216T202320Z-c14e43ed en 20261216T211947Z-14da5ece rapporteren beide dat automatic-backup.lock al bestaat. Geen databasecomponent gemaakt; statusrapportage wel geslaagd.
- Laatste gecontroleerde databasekopie in de registratietabel: 1 oktober 2026. De bijbehorende PARTIAL.dump.age bestaat in Dropbox. Dit is geen volledige herstelbare projectkopie.
- De database-back-uprol is actief en heeft geen ingestelde geldigheidsdatum. Dat bevestigt niet dat de lokaal opgeslagen inloggegevens nog werken.
- De Supabase-organisatie heeft plan Free. Geen nieuwe abonnementen of projecten besteld.
- De oorzaak van het oorspronkelijke achterblijven van het bestand is niet bewezen. De eerdere CreateNew-logica maakt volgende uitvoeringen afhankelijk van het verwijderen van het bestand.

## Correctie
Run-HorecaBackup.ps1 gebruikt nu OpenOrCreate met FileShare.None. Een bestand zonder open handle mag opnieuw worden gebruikt. Een werkelijk draaiende back-up behoudt zijn exclusieve handle. Bij een sharing/lock violation wordt BACKUP_ALREADY_RUNNING gemeld. De handle wordt ook vrijgegeven als de rapportage faalt. Het lockbestand blijft permanent bestaan; verwijder het niet om een actieve taak te omzeilen.

## Lokale installatie en verificatie
De geplande Windows-taak gebruikt een lokaal script en lokaal opgeslagen versleutelde toegangsgegevens. Een Vercel-deployment verandert dat niet. Controleer in Windows Taakplanner welke Run-HorecaBackup.ps1 wordt aangeroepen. Bewaar eerst de bestaande lokale runner en checksum; gebruik het nieuwe script alleen na controle van de paden. Vervang het bestand alleen als er geen actieve back-up is (exclusief lockhandle). Bewaar de versie voor en na wijziging. Voer vervolgens met het bestaande Windows-account eerst CheckOnly en daarna Hourly uit. Controleer in het nieuwe RUN-RESULT:
- ok=true, statusReported=true, application-database-core aanwezig;
- copyVerified=true, bestandsgrootte groter dan nul, SHA-256 gelijk;
- versleuteld .age-archief en bijpassende manifest daadwerkelijk in Dropbox;
- overeenkomende nieuwe geslaagde registratie in Horeca OS.
Een geslaagde partiële export bewijst nog niet dat het hele project herstelbaar is.

## Volledige hersteltest — geblokkeerd totdat de nieuwe export bewezen is
Gebruik een geïsoleerde Supabase-omgeving of lokale Supabase-stack, nooit productie. Test Auth/Storage-afhankelijkheden, schema, RLS en data. De oude partiële dump bevat niet alles; een volledige projectkopie en afzonderlijke versleutelde bestandsexports blijven nodig. Geen productieherstel uitvoeren; reconciliatie van financiële gegevens is verplicht voordat live POS vrijgegeven kan worden.

## Uitrolstatus
De broncodepatch is voorbereid op de featurebranch. Het geïnstalleerde Windows-script, echte export en herstel zijn nog niet gevalideerd. Geen productiegegevens gewijzigd.
