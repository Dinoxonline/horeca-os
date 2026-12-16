# Horeca OS POS — multi-provider betaalmodule (prototype)

Route: /kassa/betalingen. Alleen zichtbaar voor de eigenaar van de werkruimte. Dit is een geïsoleerde simulatie; geen netwerkverkeer naar betaalproviders, geen opslag in Supabase, geen echte betaalstatus, geen productiegegevens. Er worden geen provider-credentials opgevraagd of opgeslagen.

## Ontwerp
- Eén providerregister: PAY.nl en Mollie, uitbreidbaar met een derde adapter.
- Per vestiging beschikbare providers en een voorkeur. Per betaling keuze en betaalwijze (Tap to Pay, terminal, online).
- Een poging houdt de provider en bedrag in eurocenten vast. Een onbekende of lopende status blokkeert een nieuwe poging. Splitsen van rekeningen kan over meerdere providers.
- Standaard PAY.nl als voorstel; Mollie eveneens selecteerbaar. Deze instellingen zijn in deze versie in-memory, niet definitief.

## Echte integratie (nog niet gerealiseerd)
- PAY.nl: PAY.POS Same Device Inject en Cloud Connect voor compatibele terminals. Browser-to-app kent beperkingen; PWA of native wrapper zo nodig testen. https://developer.pay.nl/docs/inperson
- Mollie: API-to-app voor Tap op iOS/Android, app-to-app alleen Android. https://docs.mollie.com/docs/mobile-solutions
- Accounts, testomgeving, terminalregistratie, specifieke tarieven/voorwaarden en iOS/Android end-to-end validatie nodig. Geen echte betaling zonder expliciete activering na tests.
- Server-only adaptercontract: createAttempt, fetchStatus, refund, reconcile; credentials server-side en gescheiden per vestiging/provider. Bewaar geen PAN, CVV of PIN. Geen live secrets in frontend of GitHub.
- Betaalbedrag uitsluitend uit geautoriseerde serverberekening, niet uit de client. Transactionele reservering van het openstaande saldo, unieke idempotency key, geldbedragen in integer cents, tenant- en vestigingsscope. Database als bron van waarheid; atomische statusovergangen en onveranderlijk transactieregister. Valideer provider, referentie, bedrag, valuta en account bij statuscontrole via officiële API. Browserredirect is nooit bewijs. Webhooks verifiëren en dedupliceren, onzekere uitkomst nooit automatisch door andere provider opnieuw incasseren.
- Tests: verkeerde bedragen, dubbele callbacks, timeouts, storingen, offline, deelbetalingen, annuleringen/refunds, kasafsluiting, audit, uitbetalingsreconciliatie. RLS/rechten, PCI-scope met provider, AVG, fiscale bewaarplicht en back-up/herstel moeten beoordeeld zijn vóór productie.

## Testen
`node --test tests/pos-payment-simulator.test.mjs`
De huidige tests valideren alleen de simulatieregels, geen externe API of echte betaaltransacties.
