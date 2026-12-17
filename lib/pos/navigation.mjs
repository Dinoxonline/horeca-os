// Shared owner-only POS catalog. Planned modules are not operational.
export const posSections = [
  {
    "slug": "",
    "label": "Overzicht",
    "description": "Eén centrale plek voor alle kassafuncties.",
    "group": "Overzicht",
    "status": "overview",
    "href": "/kassa",
    "view": "posOverview"
  },
  {
    "slug": "kassascherm",
    "label": "Kassascherm",
    "description": "Bestellingen opnemen en afrekenen op eigen computers, tablets en telefoons.",
    "group": "Bediening",
    "status": "demo",
    "href": "/kassa/kassascherm",
    "view": "posSection"
  },
  {
    "slug": "tafels",
    "label": "Ruimtes & tafels",
    "description": "Twee restaurants, beide binnenruimtes, beide terrassen en tijdelijke evenementruimtes.",
    "group": "Bediening",
    "status": "demo",
    "href": "/kassa/tafels",
    "view": "posSection"
  },
  {
    "slug": "bestellingen",
    "label": "Bestellingen & rekeningen",
    "description": "Openstaande bestellingen, tafelrekeningen, verplaatsen, splitsen en samenvoegen.",
    "group": "Bediening",
    "status": "demo",
    "href": "/kassa/bestellingen",
    "view": "posSection"
  },
  {
    "slug": "keuken-bar",
    "label": "Keuken & bar",
    "description": "Keukenschermen, bestelstatussen en flexibele aansturing van beide keukens en bars.",
    "group": "Bediening",
    "status": "demo",
    "href": "/kassa/keuken-bar",
    "view": "posSection"
  },
  {
    "slug": "menu",
    "label": "Menukaarten & artikelen",
    "description": "Verkoopartikelen, categorieën, prijzen, keuzes, toeslagen en afzonderlijke menukaarten. Koppeling met bestaand product- en receptbeheer.",
    "group": "Restaurantbeheer",
    "status": "demo",
    "href": "/kassa/menu",
    "view": "posSection"
  },
  {
    "slug": "arrangementen",
    "label": "AYCT / AYCE / AYCS",
    "description": "All You Can Taste, Eat, Share en Drink; tijdslimieten, bestelrondes, maximaal twee gerechten per persoon per tien minuten en toeslagen.",
    "group": "Restaurantbeheer",
    "status": "demo",
    "href": "/kassa/arrangementen",
    "view": "posSection"
  },
  {
    "slug": "qr-bestellen",
    "label": "QR-bestellen",
    "description": "Tafelgebonden QR-codes, activering door medewerkers, menukaarten en bestelrondes voor gasten.",
    "group": "Restaurantbeheer",
    "status": "demo",
    "href": "/kassa/qr-bestellen",
    "view": "posSection"
  },
  {
    "slug": "reserveringen",
    "label": "Reserveringen",
    "description": "Reserveringsagenda's, capaciteit, aanbetalingen, reserveringstypes en koppeling met beide websites.",
    "group": "Restaurantbeheer",
    "status": "demo",
    "href": "/kassa/reserveringen",
    "view": "posSection"
  },
  {
    "slug": "wachtlijst",
    "label": "Digitale wachtlijst",
    "description": "Wachtlijst per restaurant, vrije tafels, gastmeldingen en acceptatietermijnen.",
    "group": "Restaurantbeheer",
    "status": "demo",
    "href": "/kassa/wachtlijst",
    "view": "posSection"
  },
  {
    "slug": "evenementen",
    "label": "Evenementen & tickets",
    "description": "Tijdelijke verkooppunten, afwijkende menukaarten, ticketverkoop en toegang. Hergebruik het bestaande evenementendossier en de Eventin-koppeling waar mogelijk.",
    "group": "Restaurantbeheer",
    "status": "planned",
    "href": "/kassa/evenementen",
    "view": "posSection"
  },
  {
    "slug": "transacties",
    "label": "Transacties & refunds",
    "description": "Pin, contant, deelbetalingen, terugbetalingen en controleerbare betaalstatussen.",
    "group": "Financieel",
    "status": "planned",
    "href": "/kassa/transacties",
    "view": "posSection"
  },
  {
    "slug": "dagafsluiting",
    "label": "Omzet & dagafsluiting",
    "description": "Omzet per restaurant, btw, kasverschillen, betaalrapporten en financieel transactieregister.",
    "group": "Financieel",
    "status": "planned",
    "href": "/kassa/dagafsluiting",
    "view": "posSection"
  },
  {
    "slug": "betalingen",
    "label": "Betaalinstellingen",
    "description": "Centrale keuze tussen PAY.nl en Mollie per restaurant. Uitsluitend voor de eigenaar; medewerkers kiezen geen provider.",
    "group": "Instellingen",
    "status": "test",
    "href": "/kassa/betalingen",
    "view": "posPayments"
  },
  {
    "slug": "apparaten",
    "label": "Apparaten & printers",
    "description": "Eigen Windows-, Android- en Apple-apparaten, kassaschermen, printers en betaalterminals registreren.",
    "group": "Instellingen",
    "status": "demo",
    "href": "/kassa/apparaten",
    "view": "posSection"
  },
  {
    "slug": "rechten",
    "label": "Kassarechten",
    "description": "Kassamedewerkers, managergoedkeuring, bevoegdheden per vestiging en apparaatbeveiliging.",
    "group": "Instellingen",
    "status": "demo",
    "href": "/kassa/rechten",
    "view": "posSection"
  },
  {
    "slug": "koppelingen",
    "label": "Kassakoppelingen & API",
    "description": "Controleer de werkelijke Odoo-testverbinding en brongegevens. Social Deal, Google en andere API’s volgen afzonderlijk.",
    "group": "Instellingen",
    "status": "connection",
    "href": "/kassa/koppelingen",
    "view": "posSection"
  },
  {
    "slug": "versiebeheer",
    "label": "Versiebeheer & back-ups",
    "description": "Wijzigingslogboek, broncodeherstelpunten, downloadbare versies en het centrale gegevensback-upoverzicht.",
    "group": "Instellingen",
    "status": "versions",
    "href": "/kassa/versiebeheer",
    "view": "posVersions"
  }
];
export const posRouteViews = Object.fromEntries(posSections.map(section=>[section.href,section.view]));
export const isPosPath = pathname=>posSections.some(section=>section.href===pathname);
export const posGroups = [...new Set(posSections.map(section=>section.group))];

