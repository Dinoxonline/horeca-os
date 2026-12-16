# Horeca OS POS — centrale betaalproviderkeuze (prototype)

Route: /kassa/betalingen. Alleen zichtbaar voor de eigenaar van de werkruimte. De route bevat een backoffice en een voorbeeldweergave van de medewerkerskassa, niet een live medewerkersroute. Geen netwerkverkeer naar providers, geen databaseopslag, geen echte kaartbetaling.

## Functionele afspraak
- Alleen de eigenaar kiest per vestiging de actieve provider: PAY.nl of Mollie. Beide kunnen beschikbaar blijven voor beheer. PAY.nl is de initiële testvoorkeur.
- Medewerkers zien uitsluitend betaalwijze, bedrag en status; geen providerkeuze of providernaam in de kassainterface. De provider-app kan bij Tap to Pay wel zijn eigen branding tonen.
- Providerkeuze wordt automatisch toegepast op nieuwe betalingen. Een lopende/onzekere poging blokkeert wijziging of retry. Historische pogingen behouden hun oorspronkelijke provider.
- De testweergave geeft de medewerkerscomponent een projectie zonder provideridentiteit of instellingen. Testbediening is alleen voor de eigenaar; geen medewerker mag zelf een betaling bevestigen.

## Productie-eisen (nog niet gerealiseerd)
- Permanente server-side configuratie per vestiging, uitsluitend wijzigbaar door geautoriseerde beheerders met auditlog. Geen providerparameter accepteren vanuit medewerkersclients. Geen client-side role check als enige beveiliging.
- Server kiest provider uit vertrouwde configuratie. Bedrag uit geautoriseerde rekening, transactionele saldoreservering, unieke idempotency key, eurocenten, tenant- en vestigingsscope. Bewaar providerreferentie per poging, verifieer status/bedrag/valuta/account via officiële API, nooit via browserredirect alleen. Webhooks verifiëren en dedupliceren. Onzekere betaling nooit automatisch opnieuw proberen via een andere provider.
- API adapters voor PAY.nl (https://developer.pay.nl/docs/inperson) en Mollie (https://docs.mollie.com/docs/mobile-solutions), testaccounts, Android/iPhone, terminalregistratie en providervoorwaarden valideren.
- Credentials uitsluitend server-side, geen PAN/CVV/PIN opslaan. RLS/rechten, PCI-scope, AVG, fiscale bewaarplicht, back-up/herstel en onafhankelijke beveiligingscontrole vóór livegebruik.
- Geen productiedatabase aanpassen in deze prototypebranch.

## Testen
`node --test tests/pos-payment-simulator.test.mjs`

Tests zijn uitsluitend simulatieregels, geen echte API, geen serverautorisatie of daadwerkelijke betaaltransacties. Instellingen zijn in-memory en verdwijnen bij verlaten/herladen.
