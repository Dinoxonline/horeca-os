# Horeca OS — wijzigingsbeheer, versies en back-ups

Deze afspraken gelden voor alle modules, niet alleen voor Kassa. Iedere toevoeging, wijziging, verwijdering, migratie of herstel wordt afzonderlijk en begrijpelijk vastgelegd.

## Verplicht vóór iedere wijziging
1. Lees de huidige branch/commit en relevante broncode. Leg het doel en de oude toestand vast.
2. Behoud de vorige commit als herstelpunt; maak voor een release een aparte backup/ branch of onveranderlijke tag, nooit overschrijven. Maak ook een broncode-export (ZIP of Git-bundle met checksum) voor onafhankelijke opslag.
3. Werk op een feature-branch, nooit rechtstreeks op productie. Leg de wijziging in een afzonderlijke beschrijvende commit vast; noteer datum, module, toevoeging/wijziging/verwijdering, reden en oude referentie in het wijzigingsregister. Bewaar eerdere logregels. Gebruik de volledige Git-geschiedenis als compleet register.
4. Maak na de wijziging een nieuwe versie en broncodeherstelpunt, controleer de kopie en bewaar de verwijzing. Test in een preview voordat een productie-uitrol wordt goedgekeurd. Registreer de daadwerkelijke test- en uitrolstatus; claim geen geslaagde back-up als de kopie niet geverifieerd is.
5. Als database, instellingen of bestanden veranderen: vooraf een gecontroleerde, afzonderlijke gegevensback-up; na de wijziging een nieuwe gegevensback-up en hersteltest waar nodig. Registreer de run-id's en successtatus. Geen gegevenswijziging als er geen betrouwbaar herstelpunt is. Geheime waarden en klant- of betaalgegevens nooit in GitHub of broncode-artefacten.

## Herstel
- Code: herstel naar een nieuwe branch/commit, vergelijk en test; daarna expliciet goedgekeurde uitrol. Geen force push en geen geschiedenis wissen. De vorige en herstelde versies blijven bestaan.
- Data: nooit zomaar een oude volledige database over de productieomgeving zetten. Dit kan latere transacties en bestellingen verliezen. Herstel eerst geïsoleerd, controleer volledigheid en reconcilieer met de betaalprovider, behoud alle audit- en financiële registraties.
- Gegevensback-ups hebben een eigen schema en historie. Zie docs/backup-history-and-restore.md. Codeherstel is geen gegevensherstel.
- Voor live POS: geteste onafhankelijke versleutelde database- en bestandsback-up met Auth/Storage-afhankelijkheden, versiepassende configuratie en herstelprocedure. Geen geheime sleutels in de repository. Herstel van betalingen uitsluitend op basis van geverifieerde providertransacties.

## Status bij invoering
- POS v0.2.0 is vastgezet in backup/pos-20261216-v0.2.0. POS v0.3.0 krijgt een afzonderlijke backup/pos-20261216-v0.3.0 referentie.
- De databaseback-upregistratie op 16 december 2026 toont mislukte recente pogingen en als laatste gemelde gecontroleerde kopie 1 oktober 2026. Volledig herstel is niet bewezen. Geen productiedatabase wijzigen totdat betrouwbaar herstel is vastgesteld.
- Broncodearchieven in GitHub zijn geen onafhankelijke offsiteback-up. De bestaande versleutelde lokale/Dropbox-back-upvoorziening moet worden gecontroleerd en voor codekopieën worden uitgebreid. Een afzonderlijke gecontroleerde externe kopie is nog niet gerealiseerd.
- Het overzicht in de app gebruikt een vastgelegd POS-versieregister en links naar de volledige GitHub-geschiedenis en Vercel. Geen automatische productierestore. Nieuwe versies moeten aan het register worden toegevoegd.

## Back-upincident 16 december 2026
- Zie docs/BACKUP-INCIDENT-20261216.md voor de bevestigde oorzaak, lokale installatie en verificatie. Deze correctie krijgt herstelpunt backup/pos-20261216-v0.3.1. De voorafgaande v0.3.0 blijft behouden. Geen productie- of databaseherstel zonder bewijs van geslaagde export en geïsoleerde hersteltest.
