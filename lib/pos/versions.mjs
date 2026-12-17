// Append a new record for every meaningful release; never edit previous change history.
export const versions = [
  {"version":"POS v0.4.1","date":"2026-12-17","type":"Odoo-testverbinding","ref":"feature/pos-payment-providers","before":"485dc21c13f300a0f771712c3f0fb5a3d0bddfa2","changes":["Eigen scherm voor de afgeschermde, alleen-lezen Odoo-testkoppeling.","Echte brongegevens worden pas getoond bij een geslaagde verbinding; geen fictieve fallback.","Server-to-server HTTPS, eigenaarscontrole met tweestapsverificatie, vaste scope en contractvalidatie."],"status":"Verbinding voorbereid; Odoo-testserver is nog niet geconfigureerd. Geen live gegevens of mutaties."},
  {"version":"POS v0.4.0","date":"2026-12-17","type":"Zichtbare Odoo-proefschermen","ref":"feature/pos-payment-providers","before":"88c17abf8fe514f832a698cee79a66ff7ff88c58","changes":["Interactieve kassa, persoonlijke demo-PIN, kortingen, verwijderingen en logboek.","Ruimtes, tafel-QR-instellingen, routering, reserveringen, wachtlijst en bonprofielen.","Centrale allergenenmatrix en filter voor à la carte, AYCT en AYCS."],"status":"Visuele test met fictieve gegevens; nog niet aangesloten op de echte Odoo-database."},
  {
    "version": "POS v0.3.1",
    "date": "2026-12-16",
    "type": "Back-upreparatie",
    "ref": "backup/pos-20261216-v0.3.1",
    "before": "7c3927eb8ffebb11cb87d3b0b477123b44f63404",
    "changes": [
      "Vastgelopen databaseback-upvergrendeling geïdentificeerd via Dropbox RUN-RESULT-rapporten.",
      "Permanent lockbestand met exclusief OS-bestandshandle in plaats van CreateNew; geen onvoorwaardelijke verwijdering meer.",
      "Afzonderlijke status voor gelijktijdige back-up en vrijgave in finally, ook wanneer statusrapportage mislukt.",
      "Veilige lokale installatieprocedure met broncodekopieën en Windows-proefrun."
    ],
    "status": "Broncodecorrectie; lokale installatie, nieuwe databasekopie en hersteltest nog vereist"
  },
  {
    "version": "POS v0.3.0",
    "date": "2026-12-16",
    "type": "Navigatie en versiebeheer",
    "ref": "backup/pos-20261216-v0.3.0",
    "before": "5f865faf00b13942aab3227d8627dc78185b2f7d",
    "changes": [
      "Kassa als één uitklapbare hoofdmodule, alle kassafuncties daaronder.",
      "Betaalinstellingen blijven alleen voor de eigenaar.",
      "Versiebeheer onder Kassa en Beveiliging; koppeling naar het bestaande back-upoverzicht.",
      "Vaste procedure voor broncodesnapshots, wijzigingslog en herstelcontrole."
    ],
    "status": "Ontwikkelversie; nog geen gevalideerde productie-uitrol"
  },
  {
    "version": "POS v0.2.0",
    "date": "2026-12-16",
    "type": "Aanpassing en verwijdering",
    "ref": "5f865faf00b13942aab3227d8627dc78185b2f7d",
    "before": "972f749f19c777c267420ee6afe7629f241e9d59",
    "changes": [
      "Providerkeuze verwijderd uit de medewerkerskassa.",
      "PAY.nl of Mollie uitsluitend centraal selecteerbaar door de eigenaar.",
      "Medewerkersweergave toont betaalwijze, bedrag en status; geen providerkeuze."
    ],
    "status": "Simulatie; 25 regelcontroles geslaagd"
  },
  {
    "version": "POS v0.1.0",
    "date": "2026-12-16",
    "type": "Toevoeging",
    "ref": "972f749f19c777c267420ee6afe7629f241e9d59",
    "before": "ff03a910480bc5826c39530f90a1186b16bc6f6d",
    "changes": [
      "Eerste betaalprototype met PAY.nl en Mollie.",
      "Testbetalingen, deelbetalingen en bescherming tegen dubbele pogingen.",
      "Geen echte providerverbinding of databasewijzigingen."
    ],
    "status": "Simulatie; 22 regelcontroles geslaagd"
  },
  {
    "version": "Uitgangsversie Horeca OS",
    "date": "2026-10-05",
    "type": "Bestaande basis",
    "ref": "ff03a910480bc5826c39530f90a1186b16bc6f6d",
    "before": null,
    "changes": [
      "Oorspronkelijke productiebasis vóór de kassawijzigingen."
    ],
    "status": "Broncodereferentie van de eerdere productie-uitrol"
  }
];

