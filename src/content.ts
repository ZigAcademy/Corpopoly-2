/**
 * Inhoud van Corpopoly 2.0. De opdrachten, shocks en kanskaarten komen uit 1.0 en
 * zijn omgezet met scripts/zet-kaarten-om.py (zie src/kaarten.ts). De kennisvragen staan hieronder.
 */
import { KAARTEN_V1 } from './kaarten';
export type Pijler = 'sat' | 'fin' | 'comp' | 'dur';

export const PIJLERS: { key: Pijler; naam: string; en: string; kort: string; kortEn: string }[] = [
  { key: 'sat', naam: 'Tevredenheid', en: 'Satisfaction', kort: 'Tevr.', kortEn: 'Satisf.' },
  { key: 'fin', naam: 'Financieel', en: 'Financial', kort: 'Fin.', kortEn: 'Fin.' },
  { key: 'comp', naam: 'Compliance', en: 'Compliance', kort: 'Compl.', kortEn: 'Compl.' },
  { key: 'dur', naam: 'Duurzaamheid', en: 'Sustainability', kort: 'Duurz.', kortEn: 'Sustain.' },
];

export interface Effect {
  pijlers?: Partial<Record<Pijler, number>>;
  geld?: number;
  /** Positief = meer achterstallig onderhoud (0 = op orde, 3 = slecht). */
  onderhoud?: number;
  /** Positief = beter label (stappen richting A). */
  label?: number;
}

export interface Optie {
  titel: string;
  tekst: string;
  effect: Effect;
  /** Waarom deze uitkomst (uit 1.0), getoond na de keuze. */
  uitleg?: string;
  /** Kans dat er later een vervolgkaart komt (het addertje). */
  risico?: { kans: number; vervolg: string; naBeurten: number };
}

export interface Kaart {
  id: string;
  soort: 'opdracht' | 'shock' | 'kans' | 'vervolg';
  /** Thema, bepaalt over welk complex de kaart gaat (duurzaam: slechtste label, anders slechtste onderhoud). */
  categorie?: string;
  /** Illustratie (bestandsnaam zonder .jpg in public/kaartbeelden). */
  beeld?: string;
  /** Kans-duel: effect op het team met de hoogste score (behalve jezelf). */
  koploper?: Effect;
  titel: string;
  tekst: string;
  /** Opdracht en vervolg: keuzes. Kans en shock: vast effect. */
  opties?: Optie[];
  effect?: Effect;
  /** Shock: raakt alle teams. */
  sectorbreed?: boolean;
  /** Gaat over een portiek: alleen bij een flat (niet bij eengezinswoningen). */
  alleenFlat?: boolean;
  spanning?: string;
  /** Engelse teksten (uit 1.0). */
  en?: { titel: string; tekst: string; spanning?: string; opties?: { titel: string; tekst: string; uitleg?: string }[] };
}

export const KAARTEN: Kaart[] = [
  ...KAARTEN_V1,
  { id: 'lekkage', soort: 'kans', categorie: 'kans', beeld: 'shock-2', titel: 'Lekkage na storm', tekst: 'Een dak lekt na een flinke storm.', effect: { geld: -2, onderhoud: 1 }, en: { titel: 'Leak after a storm', tekst: 'A roof leaks after a heavy storm.' } },
  {
    id: 'rente',
    soort: 'shock',
    beeld: 'kans-slecht-2',
    categorie: 'financien',
    sectorbreed: true,
    titel: 'Shock: de rente stijgt',
    tekst: 'De rente op leningen stijgt fors. Dit raakt alle organisaties.',
    effect: { geld: -3, pijlers: { fin: -1 } },
    en: { titel: 'Shock: interest rates rise', tekst: 'Interest on loans rises sharply. This hits every organisation.' },
  },
];

export type VakSoort = 'start' | 'halfjaar' | 'opdracht' | 'kans' | 'shock' | 'kennis' | 'wijk';

/** 28 vakjes rond het bord. Hoeken: Start, Shock, Halfjaar (tweede Start), Wijkproject. */
export const VAKKEN: VakSoort[] = Array.from({ length: 28 }, (_, i): VakSoort => {
  if (i === 0) return 'start';
  if (i === 7) return 'shock';
  if (i === 14) return 'halfjaar';
  if (i === 21) return 'wijk';
  if (i % 7 === 4) return 'kennis';
  if (i % 4 === 2) return 'kans';
  return 'opdracht';
});

export const COMPLEX_NAMEN = [
  ['De Linde', 'Parkzicht', 'Molenhof'],
  ['Het Baken', 'Rietkraag', 'Zonnehof'],
  ['De Wiekslag', 'Kastanjeplein', 'Havenzicht'],
  ['De Akker', 'Torenstraat', 'Beekdal'],
];
export const NIEUWBOUW_NAMEN = ['De Nieuwe Hoven', 'Groenkwartier', 'Buitenhof', 'De Kiem'];

/* ---------------- investeringen (langs Start en aan het eind) ---------------- */
export interface Investering {
  id: string;
  titel: string;
  tekst: string;
  kosten: number;
  /** complex: je kiest een eigen complex; team: geldt voor je hele organisatie */
  doel: 'complex' | 'team';
  effect: Effect;
  /** extra: blijvend effect dat de spelregels kennen */
  bijzonder?: 'schild' | 'nieuwbouw';
  /** hoe vaak per investeringsronde (leeg = onbeperkt) */
  maxPerRonde?: number;
  /** alleen zinvol als het complex hier niet al aan voldoet */
  alleenAls?: 'labelNietA' | 'onderhoudNietGoed';
  en: { titel: string; tekst: string };
}

export const INVESTERINGEN: Investering[] = [
  { id: 'zon', titel: 'Zonnepanelen', tekst: 'Een stap beter label. Zichtbaar op het dak.', kosten: 3, doel: 'complex', effect: { label: 1, pijlers: { dur: 1 } }, alleenAls: 'labelNietA', en: { titel: 'Solar panels', tekst: 'One step better label. Visible on the roof.' } },
  { id: 'isoleren', titel: 'Isoleren', tekst: 'Twee stappen beter label en een lagere energierekening.', kosten: 6, doel: 'complex', effect: { label: 2, pijlers: { dur: 1, sat: 1 } }, alleenAls: 'labelNietA', en: { titel: 'Insulation', tekst: 'Two steps better label and a lower energy bill.' } },
  { id: 'onderhoud', titel: 'Groot onderhoud', tekst: 'Weg met de steiger: minder onderhoudslasten bij elke ronde langs Start.', kosten: 4, doel: 'complex', effect: { onderhoud: -2, pijlers: { comp: 1 } }, alleenAls: 'onderhoudNietGoed', en: { titel: 'Major maintenance', tekst: 'Away with the scaffolding: lower maintenance costs every time you pass Start.' } },
  { id: 'avond', titel: 'Huurdersavond', tekst: 'Bewoners voelen zich gehoord. Ook een buffer: je volgende tegenvaller in tevredenheid is 1 punt kleiner. Eén keer per ronde.', kosten: 2, doel: 'team', effect: { pijlers: { sat: 1 } }, bijzonder: 'schild', maxPerRonde: 1, en: { titel: 'Tenant evening', tekst: 'Residents feel heard. Also a buffer: your next setback in satisfaction is 1 point smaller. Once per round.' } },
  { id: 'slimmer', titel: 'Slimmer werken', tekst: 'Processen en systemen op orde: lagere bedrijfslasten. Eén keer per ronde.', kosten: 3, doel: 'team', effect: { pijlers: { fin: 1 } }, maxPerRonde: 1, en: { titel: 'Work smarter', tekst: 'Processes and systems in order: lower operating costs. Once per round.' } },
  { id: 'aflossen', titel: 'Lening aflossen', tekst: 'Minder schuld en minder rente: je financiële positie wordt sterker. Eén keer per ronde.', kosten: 5, doel: 'team', effect: { pijlers: { fin: 2 } }, maxPerRonde: 1, en: { titel: 'Pay off a loan', tekst: 'Less debt and less interest: your financial position gets stronger. Once per round.' } },
  { id: 'nieuwbouw', titel: 'Nieuwbouw', tekst: 'Een nieuw complex in je wijk: label A, meer huur, maar ook meer om te beheren. Eén keer per spel.', kosten: 10, doel: 'team', effect: { pijlers: { sat: 2 } }, bijzonder: 'nieuwbouw', en: { titel: 'New build', tekst: 'A new complex in your neighbourhood: label A, more rent, but also more to manage. Once per game.' } },
];

/* ---------------- prestatieafspraken met de gemeente ---------------- */
export interface Afspraak { id: string; titel: string; tekst: string; en: { titel: string; tekst: string } }
export const AFSPRAKEN: Afspraak[] = [
  { id: 'labels', titel: 'Verduurzamen', tekst: 'Aan het eind hebben minstens twee complexen label C of beter.', en: { titel: 'Make it sustainable', tekst: 'At the end, at least two complexes have label C or better.' } },
  { id: 'steigers', titel: 'Onderhoud op orde', tekst: 'Aan het eind staat geen enkel complex in de steigers.', en: { titel: 'Maintenance in order', tekst: 'At the end, no complex is under scaffolding.' } },
  { id: 'tevreden', titel: 'Tevreden huurders', tekst: 'Aan het eind is je Tevredenheid minstens +4.', en: { titel: 'Satisfied tenants', tekst: 'At the end, your Satisfaction is at least +4.' } },
  { id: 'bouwen', titel: 'Bijbouwen', tekst: 'Je bouwt tijdens het spel een nieuw complex.', en: { titel: 'Build more', tekst: 'You build a new complex during the game.' } },
  { id: 'gezond', titel: 'Financieel gezond', tekst: 'Aan het eind is je budget minstens 8.', en: { titel: 'Financially healthy', tekst: 'At the end, your budget is at least 8.' } },
];
export const AFSPRAAK_BONUS = 3;

/* ---------------- kennisduel ---------------- */
export interface KennisVraag {
  id: string;
  vraag: string;
  goed: string;
  fout: string[];
  uitleg: string;
  /** bevat bedragen of percentages die elk jaar veranderen: jaarlijks bijwerken */
  jaarlijks?: boolean;
  /** vragen over hetzelfde onderwerp (zelfde soort antwoord): in één spel liefst maar één ervan */
  groep?: string;
  en: { vraag: string; goed: string; fout: string[]; uitleg: string };
}

/**
 * Kennisduel-vragen, overgenomen uit Corpopoly 1.0 (KD1–KD16).
 * Gecontroleerd op 27-11-2026 in Tims notebook "Evolution and Governance of Dutch Social Housing" (41 bronnen).
 * Aangepast: KD2 (twee gelijke antwoorden), KD4 (95%), KD6 (bod jaarlijks, afspraken mogen meerjarig), KD9 (ook middenhuur).
 * Vervangen (niet in de bronnen): KD12 Volkshuisvestingsfonds en KD16 energielabel in het WWS.
 * De antwoorden worden in het spel geschud.
 */
export const KENNIS: KennisVraag[] = [
  { id: 'KD1', vraag: 'Wat betekent de afkorting DAEB, de kern van het sociale huurwerk van woningcorporaties?', goed: 'Diensten van Algemeen Economisch Belang', fout: ['Duurzame Aanpak Energiebesparing', 'Directe Aanpak Extra Bouwopgave', 'Dienstverlening Aan Elke Bewoner'], uitleg: 'DAEB is de Europese term waaronder sociale huisvesting als staatssteun is toegestaan.', en: { vraag: "What does the abbreviation DAEB stand for, the core of housing associations' social housing work?",  goed: "Services of General Economic Interest (Diensten van Algemeen Economisch Belang)",  fout: ["Sustainable Approach to Energy Saving", "Direct Approach to Extra Building", "Service to Every Resident"],  uitleg: "DAEB is the European term under which social housing is allowed as state aid." } },
  { id: 'KD2', groep: 'aw', vraag: 'Wat is de rol van de Autoriteit woningcorporaties (Aw)?', goed: 'Onafhankelijk toezicht houden op onder meer governance, integriteit en financiën', fout: ['De koepelorganisatie van alle woningcorporaties zijn', 'De huurtoeslag uitbetalen', 'Namens gemeenten sociale huurwoningen bouwen'], uitleg: 'De Aw valt onder de Inspectie Leefomgeving en Transport en controleert of woningcorporaties zich aan de regels houden. De koepel is Aedes; de huurtoeslag loopt via de Belastingdienst.', en: { vraag: "What is the role of the Autoriteit woningcorporaties (Aw)?",  goed: "Independent oversight of governance, integrity and finances, among other things",  fout: ["Being the umbrella organisation of all housing associations", "Paying out rent benefit", "Building social housing on behalf of municipalities"],  uitleg: "The Aw is part of the Human Environment and Transport Inspectorate and checks whether housing associations follow the rules. The umbrella organisation is Aedes; rent benefit is paid by the Tax Administration." } },
  { id: 'KD3', groep: 'wsw', vraag: 'Wat doet het Waarborgfonds Sociale Woningbouw (WSW) voor woningcorporaties?', goed: 'Het geeft borging waardoor woningcorporaties goedkoper kunnen lenen', fout: ['Het bouwt woningen namens woningcorporaties', 'Het keurt nieuwbouwplannen goed', 'Het int de huur bij wanbetaling'], uitleg: 'Door de borging, met achtervang van Rijk en gemeenten, is lenen voor woningcorporaties veel goedkoper.', en: { vraag: "What does the Social Housing Guarantee Fund (WSW) do for housing associations?",  goed: "It provides guarantees so housing associations can borrow more cheaply",  fout: ["It builds homes on behalf of housing associations", "It approves new-build plans", "It collects rent in case of arrears"],  uitleg: "Thanks to the guarantee, backed by central government and municipalities, borrowing is much cheaper for housing associations." } },
  { id: 'KD4', vraag: 'Wat houdt de regel "passend toewijzen" in?', goed: 'Minstens 95% van de huishoudens met recht op huurtoeslag krijgt een woning onder de aftoppingsgrens', fout: ['Elke woning moet passen bij de gezinsgrootte', 'Huurders mogen zelf kiezen welke woning bij hen past', 'Woningen moeten qua energielabel passen bij het inkomen'], uitleg: 'Er is 5% ruimte voor uitzonderingen. Zo komen mensen met een laag inkomen niet in een te dure woning terecht.', en: { vraag: "What does the 'passend toewijzen' (suitable allocation) rule mean?",  goed: "At least 95% of households entitled to rent benefit get a home below the capping limit",  fout: ["Every home must fit the household size", "Tenants may choose whichever home suits them", "Homes must match the income in terms of energy label"],  uitleg: "There is 5% room for exceptions. This keeps people on a low income out of homes that are too expensive." } },
  { id: 'KD5', vraag: 'Wat gebeurde er per 2023 met de landelijke verhuurderheffing?', goed: 'Ze werd afgeschaft, in ruil voor afspraken over investeringen', fout: ['Ze werd verdubbeld', 'Ze gold voortaan alleen nog voor niet-DAEB-bezit', 'Ze werd omgezet in een verplichte huurkorting'], uitleg: 'De heffing verdween als onderdeel van de Nationale Prestatieafspraken over nieuwbouw, verduurzaming en betaalbaarheid.', en: { vraag: "What happened to the national landlord levy as of 2023?",  goed: "It was abolished, in exchange for agreements on investments",  fout: ["It was doubled", "It only applied to non-DAEB property from then on", "It was turned into a mandatory rent reduction"],  uitleg: "The levy was scrapped as part of the National Performance Agreements on new build, sustainability and affordability." } },
  { id: 'KD6', vraag: 'Tussen wie worden lokale prestatieafspraken over de volkshuisvesting gemaakt?', goed: 'Gemeente, woningcorporatie én huurdersorganisatie samen', fout: ['Alleen tussen woningcorporatie en Rijk', 'Alleen tussen huurders en woningcorporatie', 'Alleen tussen gemeente en Rijk'], uitleg: 'Elk jaar overleggen zij en doet de woningcorporatie een bod. De afspraken zelf mogen ook voor meerdere jaren gelden.', en: { vraag: "Between whom are local performance agreements on housing made?",  goed: "Municipality, housing association and tenant organisation together",  fout: ["Only between the housing association and central government", "Only between tenants and the housing association", "Only between the municipality and central government"],  uitleg: "Every year they consult and the housing association makes an offer. The agreements themselves may cover several years." } },
  { id: 'KD7', groep: 'huursom', vraag: 'Wat is de "huursombenadering" bij de jaarlijkse huurverhoging?', goed: 'De gemiddelde huurstijging over alle woningen van de woningcorporatie samen is begrensd', fout: ['Elke individuele huur mag onbeperkt stijgen', 'Alleen nieuwbouwhuren mogen stijgen', 'Per woning mag de huur nooit meer stijgen dan de inflatie'], uitleg: 'Er is een plafond voor de totale stijging. Binnen dat plafond kan een woningcorporatie schuiven tussen woningen.', en: { vraag: "What is the 'rent sum approach' for the annual rent increase?",  goed: "The average rent increase across all of the housing association's homes is capped",  fout: ["Each individual rent may rise without limit", "Only new-build rents may rise", "Per home, the rent may never rise more than inflation"],  uitleg: "There is a ceiling on the total increase. Within that ceiling a housing association can shift between homes." } },
  { id: 'KD8', groep: 'markt', vraag: 'Waarom moeten woningcorporaties sinds de Woningwet 2015 hun DAEB- en niet-DAEB-bezit scheiden?', goed: 'Om oneerlijke concurrentie met marktpartijen te voorkomen', fout: ['Om minder vennootschapsbelasting te betalen', 'Omdat de Aw dat makkelijker vindt controleren', 'Om sneller te kunnen bouwen'], uitleg: 'Staatssteun voor sociale taken mag niet weglekken naar commerciële activiteiten.', en: { vraag: "Why have housing associations had to separate their DAEB and non-DAEB property since the Housing Act 2015?",  goed: "To prevent unfair competition with market parties",  fout: ["To pay less corporate tax", "Because the Aw finds it easier to check", "To be able to build faster"],  uitleg: "State aid for social tasks must not leak into commercial activities." } },
  { id: 'KD9', groep: 'wws', vraag: 'Waar bepaalt het woningwaarderingsstelsel (WWS), het puntensysteem, vooral de hoogte van?', goed: 'De maximale huur van sociale huurwoningen, en sinds juli 2024 ook van middenhuurwoningen', fout: ['De hoogte van de huurtoeslag', 'De urgentie op de wachtlijst', 'De energieprestatie van een woning'], uitleg: 'Sinds de Wet betaalbare huur (1 juli 2024) geldt het WWS ook voor middenhuur: woningen met 144 tot en met 186 punten.', en: { vraag: "What does the Housing Valuation System (WWS), the points system, mainly determine?",  goed: "The maximum rent of social rental homes, and since July 2024 of mid-rent homes too",  fout: ["The amount of rent benefit", "Priority on the waiting list", "A home's energy performance"],  uitleg: "Since the Affordable Rent Act (1 July 2024), the WWS also applies to mid-rent: homes with 144 up to and including 186 points." } },
  { id: 'KD10', vraag: 'Wat bepaalt vooral of een huishouden recht heeft op huurtoeslag?', goed: 'Een combinatie van inkomen, huurprijs en huishoudsamenstelling', fout: ['Alleen de hoogte van de huur', 'Alleen de leeftijd van de aanvrager', 'Alleen het vermogen van de aanvrager'], uitleg: 'Inkomen, huur en huishoudsamenstelling bepalen samen het recht op en de hoogte van huurtoeslag.', en: { vraag: "What mainly determines whether a household is entitled to rent benefit?",  goed: "A combination of income, rent and household composition",  fout: ["Only the amount of the rent", "Only the age of the applicant", "Only the assets of the applicant"],  uitleg: "Income, rent and household composition together determine entitlement to and the amount of rent benefit." } },
  { id: 'KD11', groep: 'wsw', vraag: 'Hoe financieren woningcorporaties vooral hun nieuwbouw?', goed: 'Met eigen leningen, goedkoper dankzij WSW-borging', fout: ['Met een rijkssubsidie voor elke woning', 'Volledig uit de huurinkomsten van dat jaar', 'Uitsluitend via de gemeente'], uitleg: 'Sinds de brutering in 1995 krijgen woningcorporaties geen directe bouwsubsidies meer. Ze lenen zelf, geborgd door het WSW.', en: { vraag: "How do housing associations mainly finance their new build?",  goed: "With their own loans, cheaper thanks to the WSW guarantee",  fout: ["With a government subsidy for every home", "Entirely from that year's rental income", "Exclusively through the municipality"],  uitleg: "Since the 1995 'brutering' (balance-sheet settlement), housing associations no longer receive direct building subsidies. They borrow themselves, guaranteed by the WSW." } },
  { id: 'KD12', groep: 'huursom', vraag: 'Hoeveel mag de huursom van een woningcorporatie in 2026 maximaal stijgen?', goed: '3,6%', fout: ['4,5%', '6,0%', '1,0%'], uitleg: 'Dat volgt uit de Nationale Prestatieafspraken. In 2025 was het nog 4,5%.', jaarlijks: true, en: { vraag: "By how much may a housing association's rent sum rise at most in 2026?",  goed: "3.6%",  fout: ["4.5%", "6.0%", "1.0%"],  uitleg: "This follows from the National Performance Agreements. In 2025 it was still 4.5%." } },
  { id: 'KD13', groep: 'aw', vraag: 'Wat gebeurt er doorgaans als een woningcorporatie structureel zwak scoort, bijvoorbeeld op financiële continuïteit?', goed: 'Verscherpt toezicht en eventueel ingrijpen door de Aw', fout: ['Niets, de Aw kijkt alleen naar incidenten', 'Een automatische fusie met een andere woningcorporatie', 'Een boete van de gemeente'], uitleg: 'Structurele zwakte leidt tot verscherpt toezicht. Gemeenten houden geen toezicht op de financiën en leggen geen boetes op.', en: { vraag: "What usually happens when a housing association scores structurally weak, for example on financial continuity?",  goed: "Enhanced supervision and possibly intervention by the Aw",  fout: ["Nothing, the Aw only looks at incidents", "An automatic merger with another housing association", "A fine from the municipality"],  uitleg: "Structural weakness leads to enhanced supervision. Municipalities do not supervise the finances and do not impose fines." } },
  { id: 'KD14', groep: 'markt', vraag: 'Wat is een "markttoets" bij bepaalde nieuwbouwplannen van woningcorporaties?', goed: 'Onderzoek of marktpartijen een niet-DAEB-project ook willen en kunnen uitvoeren', fout: ['Een onderzoek naar de woonwensen van bewoners', 'Een taxatie van de grondprijs', 'Een peiling onder de gemeenteraad'], uitleg: 'Dit voorkomt oneerlijke concurrentie met de markt bij niet-DAEB-projecten, zoals middenhuur.', en: { vraag: "What is a 'market test' for certain new-build plans of housing associations?",  goed: "Research into whether market parties want to and can carry out a non-DAEB project",  fout: ["Research into residents' housing wishes", "A valuation of the land price", "A poll among the municipal council"],  uitleg: "This prevents unfair competition with the market for non-DAEB projects, such as mid-rent." } },
  { id: 'KD15', groep: 'wsw', vraag: 'Waarom kunnen woningcorporaties relatief goedkoop lenen vergeleken met commerciële verhuurders?', goed: 'Dankzij WSW-borging met achtervang van Rijk en gemeenten', fout: ['Omdat ze geen belasting betalen', 'Omdat ze verplicht bij één huisbank moeten lenen', 'Omdat woningen als onderpand altijd meer waard worden'], uitleg: 'Door die achtervang zijn de leningen voor banken vrijwel risicoloos. Belasting betalen woningcorporaties wel: ze zijn vennootschapsbelastingplichtig.', en: { vraag: "Why can housing associations borrow relatively cheaply compared with commercial landlords?",  goed: "Thanks to the WSW guarantee backed by central government and municipalities",  fout: ["Because they pay no tax", "Because they must borrow from a single house bank", "Because homes as collateral always increase in value"],  uitleg: "Thanks to that backing, the loans are almost risk-free for banks. Housing associations do pay tax: they are liable for corporate tax." } },
  { id: 'KD16', groep: 'wws', vraag: 'Tussen welke huurprijzen ligt in 2026 de aanvangshuur van gereguleerde middenhuur?', goed: 'Tussen € 932,93 en € 1.228,07', fout: ['Tussen € 713,02 en € 932,93', 'Tussen € 1.228,07 en € 1.500,00', 'Tussen € 500,00 en € 713,02'], uitleg: 'Dat zijn woningen met 144 tot en met 186 WWS-punten. Daarboven begint de vrije sector.', jaarlijks: true, en: { vraag: "Between which rents does the starting rent of regulated mid-rent lie in 2026?",  goed: "Between €932.93 and €1,228.07",  fout: ["Between €713.02 and €932.93", "Between €1,228.07 and €1,500.00", "Between €500.00 and €713.02"],  uitleg: "These are homes with 144 up to and including 186 WWS points. Above that, the free sector begins." } },
];

/* ---------------- wijkproject: samenwerken of meeliften? ---------------- */
export interface Wijkproject {
  id: string;
  titel: string;
  tekst: string;
  /** waarom de buurt teleurgesteld is als het niet lukt */
  mislukt: string;
  kosten: number;
  /** als minstens de helft meedoet: voor iedereen, ook wie niet meebetaalde */
  iedereen: Effect;
  /** extra voor de meebetalers (naast budget −kosten) */
  meebetalers: Effect;
  /** als te weinig teams meedoen: voor iedereen (meebetalers krijgen hun geld terug) */
  teWeinig: Effect;
  /** komt niet als deze opdrachtkaart al gespeeld is (zelfde onderwerp) */
  nietNa?: string;
  en: { titel: string; tekst: string; mislukt: string };
}

/** Elk wijkproject komt hooguit één keer per spel voor. */
export const WIJKPROJECTEN: Wijkproject[] = [
  {
    id: 'speeltuin', nietNa: 'J3', kosten: 3,
    titel: 'Wijkproject: een nieuwe speeltuin',
    tekst: 'Alle organisaties in de wijk kunnen meebetalen aan een speeltuin. Elk team kiest: meedoen (budget −3) of niet.',
    mislukt: 'de buurt is teleurgesteld',
    iedereen: { pijlers: { sat: 2 } }, meebetalers: { pijlers: { comp: 1 } }, teWeinig: { pijlers: { sat: -1 } },
    en: { titel: 'Neighbourhood project: a new playground', tekst: 'All organisations in the neighbourhood can chip in for a playground. Each team chooses: join in (budget −3) or not.', mislukt: 'the neighbourhood is disappointed' },
  },
  {
    id: 'groen', kosten: 2,
    titel: 'Wijkproject: groen in de wijk',
    tekst: 'Bewoners willen de binnentuinen vergroenen en een buurtmoestuin. Elk team kiest: meedoen (budget −2) of niet.',
    mislukt: 'de tegels blijven liggen en het wordt \'s zomers heet in de wijk',
    iedereen: { pijlers: { dur: 1, sat: 1 } }, meebetalers: { pijlers: { dur: 1 } }, teWeinig: { pijlers: { sat: -1 } },
    en: { titel: 'Neighbourhood project: a greener neighbourhood', tekst: 'Residents want greener courtyards and a community vegetable garden. Each team chooses: join in (budget −2) or not.', mislukt: 'the paving stays and the neighbourhood gets hot in summer' },
  },
  {
    id: 'wijkbeheerder', kosten: 3,
    titel: 'Wijkproject: samen een wijkbeheerder',
    tekst: 'Eén wijkbeheerder voor alle organisaties pakt overlast en vervuiling aan. Elk team kiest: meedoen (budget −3) of niet.',
    mislukt: 'de overlast blijft en de gemeente spreekt alle organisaties erop aan',
    iedereen: { pijlers: { sat: 1, comp: 1 } }, meebetalers: { pijlers: { sat: 1 } }, teWeinig: { pijlers: { comp: -1 } },
    en: { titel: 'Neighbourhood project: a shared caretaker', tekst: 'One caretaker for all organisations tackles nuisance and litter. Each team chooses: join in (budget −3) or not.', mislukt: 'the nuisance continues and the municipality holds every organisation to account' },
  },
  {
    id: 'inkoop', kosten: 3,
    titel: 'Wijkproject: samen inkopen',
    tekst: 'De organisaties kopen onderhoud en materialen samen in. Hoe meer er meedoen, hoe groter de korting. Elk team kiest: meedoen (budget −3) of niet.',
    mislukt: 'iedereen blijft los inkopen tegen de hoge prijs',
    iedereen: { pijlers: { fin: 1 } }, meebetalers: { pijlers: { fin: 1 }, geld: 2 }, teWeinig: { pijlers: { fin: -1 } },
    en: { titel: 'Neighbourhood project: joint purchasing', tekst: 'The organisations buy maintenance and materials together. The more join in, the bigger the discount. Each team chooses: join in (budget −3) or not.', mislukt: 'everyone keeps buying separately at the high price' },
  },
  {
    id: 'warmtenet', kosten: 4,
    titel: 'Wijkproject: een warmtenet',
    tekst: 'De gemeente wil een warmtenet aanleggen als genoeg organisaties aansluiten. Elk team kiest: meedoen (budget −4) of niet.',
    mislukt: 'het warmtenet komt er niet en de wijk blijft op gas',
    iedereen: { pijlers: { dur: 1 } }, meebetalers: { pijlers: { dur: 1, fin: 1 } }, teWeinig: { pijlers: { dur: -1 } },
    en: { titel: 'Neighbourhood project: a heat network', tekst: 'The municipality wants to build a heat network if enough organisations connect. Each team chooses: join in (budget −4) or not.', mislukt: 'the heat network is not built and the neighbourhood stays on gas' },
  },
];
