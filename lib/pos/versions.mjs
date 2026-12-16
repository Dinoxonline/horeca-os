// Append a new record for every meaningful release; never edit previous change history.
export const versions = [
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
