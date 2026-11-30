/* Automatisch gemaakt met scripts/zet-kaarten-om.py uit de kaarten van Corpopoly 1.0. Niet met de hand aanpassen:
   pas het script aan (CORRECTIES) en draai het opnieuw.

   Inhoudelijke correcties ten opzichte van 1.0:
   - S: de optietekst "Kost nu 2 munten" kwam uit 1.0 en klopte niet meer; de prijs staat al op de knop.
   - SE5: de Aw houdt toezicht op woningcorporaties; dat staat er nu letterlijk, met de volledige naam.
   - D: zes van de 24 weigeraars betekent 75% instemming, dus boven de 70%. Nu negen weigeraars (62,5%), zodat het dilemma klopt. Optie A heet nu "Overtuigen met compensatie".
   - J7: op 1 juli gaat de huurverhoging al in; het voorstel ligt eerder bij de huurders. Nu "Het is voorjaar" en "voorgesteld".
   - C3: "per direct verplicht" is te stellig (welke organisaties onder de Europese rapportageplicht vallen, is na 2025 gewijzigd). Nu "vraagt binnenkort om".
   - N1: taalfout hersteld. Doorspoelen en desinfecteren is een gangbare eerste maatregel; die optie kreeg Compliance −1 en krijgt nu +1, met een risico dat de legionella terugkomt.
   - N8: een verhuurder kan zelf geen boete opleggen. Optie C is nu "Winst terugvorderen, contract laten doorlopen".
*/
import type { Kaart } from './content';

export const KAARTEN_V1: Kaart[] = [
 {
  "id": "A",
  "soort": "opdracht",
  "categorie": "onderhoud",
  "titel": "De schimmelmelding",
  "tekst": "Een huurder meldt via het portaal schimmel in de slaapkamer. In het gezin woont een baby van vier maanden. Er zit een foto bij, met de boodschap: dit duurt nu al drie weken. De huurder is ongerust en voelt zich niet gehoord.",
  "beeld": "onderhoud-3",
  "opties": [
   {
    "titel": "Direct herstellen, gezin ontzien",
    "tekst": "Snel en grondig, ook al is het duur.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "sat": 2,
      "comp": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Het gezin voelt zich eindelijk gehoord en geholpen. Zorgplicht bij een gezondheidsrisico is direct en aantoonbaar nagekomen."
   },
   {
    "titel": "Regulier inplannen",
    "tekst": "Via de vaste aannemer, geen voorrang.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Er gebeurt tenminste iets, al voelt het traag."
   },
   {
    "titel": "Laten ventileren, zelf oplossen",
    "tekst": "Kosten drukken, bal bij de huurder.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "comp": -1,
      "fin": 1
     },
     "onderhoud": 1,
     "geld": 2
    },
    "uitleg": "De huurder voelt zich afgescheept met een gezondheidsklacht. Bij een baby in huis is 'zelf oplossen' geen zorgvuldige aanpak.",
    "risico": {
     "kans": 0.5,
     "vervolg": "schimmel-krant",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Klanttevredenheid versus kostenbeheersing. Bij een baby komen reputatie en zorgplicht erbij — één bericht op sociale media en het is een mediakwestie.",
  "en": {
   "titel": "The mould report",
   "tekst": "A tenant reports mould in the bedroom via the portal. A four-month-old baby lives with the family. A photo is attached, with the message: this has been going on for three weeks now. The tenant is worried and feels unheard.",
   "spanning": "Customer satisfaction versus cost control. With a baby, reputation and duty of care come on top — one social-media post and it's a media issue.",
   "opties": [
    {
     "titel": "Repair now, spare the family",
     "tekst": "Fast and thorough, even if pricey.",
     "uitleg": "The family finally feels heard and helped. Duty of care for a health risk is met immediately and demonstrably."
    },
    {
     "titel": "Schedule a regular repair",
     "tekst": "Via the usual contractor, no priority.",
     "uitleg": "Something is at least happening, even if it feels slow."
    },
    {
     "titel": "Let them ventilate, DIY",
     "tekst": "Cut costs, ball with the tenant.",
     "uitleg": "The tenant feels brushed off with a health complaint. 'Sort it yourself' isn't a careful approach with a baby in the home."
    }
   ]
  }
 },
 {
  "id": "B",
  "soort": "opdracht",
  "categorie": "wooncrisis",
  "titel": "De zzp'er",
  "tekst": "Een zelfstandige met sterk wisselend inkomen reageert op een sociale huurwoning. Vorig jaar verdiende hij te veel voor de inkomensgrens, dit jaar zit hij er ruim onder. Hij staat al zeven jaar ingeschreven en hoopt eindelijk aan de beurt te zijn.",
  "beeld": "toewijzing-4",
  "opties": [
   {
    "titel": "Toewijzen op actueel inkomen",
    "tekst": "Menselijke maat, met een stevig dossier.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 2,
      "comp": -1
     }
    },
    "uitleg": "Zeven jaar wachten wordt eindelijk beloond. Toewijzen op actueel in plaats van vorig jaar inkomen wijkt af van de standaardtoets."
   },
   {
    "titel": "Extra toetsen, dan beslissen",
    "tekst": "Zorgvuldig, kost tijd.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 2,
      "sat": -1
     }
    },
    "uitleg": "Extra toetsing onderbouwt het besluit waterdicht. Wachten op nog een toets voelt als weer uitstel."
   },
   {
    "titel": "Afwijzen op de regels",
    "tekst": "Veilig, maar teleurstellend.",
    "effect": {
     "pijlers": {
      "comp": 1,
      "sat": -2
     },
     "geld": 2
    },
    "uitleg": "De regels zijn strikt en zonder uitzondering toegepast. Zeven jaar wachten eindigt toch in een afwijzing.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Snelheid versus compliance, en wettelijke kaders versus de menselijke maat. Zeven jaar wachten voelt onrechtvaardig, maar de accountant toetst op de regels, niet op het gevoel.",
  "en": {
   "titel": "The freelancer",
   "tekst": "A self-employed person with strongly fluctuating income applies for a social rental home. Last year he earned too much for the income limit; this year he is well below it. He has been registered for seven years and hopes it is finally his turn.",
   "spanning": "Speed versus compliance, and legal frameworks versus the human dimension. Seven years of waiting feels unfair, but the accountant tests against the rules, not the feeling.",
   "opties": [
    {
     "titel": "Allocate on current income",
     "tekst": "The human measure, with a solid file.",
     "uitleg": "Seven years of waiting is finally rewarded. Allocating on current instead of last year's income departs from the standard test."
    },
    {
     "titel": "Check further, then decide",
     "tekst": "Careful, costs time.",
     "uitleg": "Extra vetting makes the decision watertight. Waiting for another check feels like more delay."
    },
    {
     "titel": "Reject on the rules",
     "tekst": "Safe, but disappointing.",
     "uitleg": "The rules are applied strictly, without exception. Seven years of waiting still ends in a rejection."
    }
   ]
  }
 },
 {
  "id": "C",
  "soort": "opdracht",
  "categorie": "sociaal",
  "titel": "De stille achterstand",
  "tekst": "Een huurder heeft twee maanden huurachterstand en reageert niet op brieven, mails of telefoontjes. De buren zeggen dat ze hem al weken niet hebben gezien. Er hangt iets onrustigs om de woning.",
  "beeld": "sociaal-3",
  "opties": [
   {
    "titel": "Huisbezoek en hulp aanhaken",
    "tekst": "Vroegsignalering met de gemeente.",
    "effect": {
     "geld": -5,
     "pijlers": {
      "sat": 2,
      "comp": 1
     }
    },
    "uitleg": "De huurder krijgt hulp in plaats van alleen een dreigement. Vroegsignalering met de gemeente is precies het beleid dat hoort te gebeuren."
   },
   {
    "titel": "Incassotraject starten",
    "tekst": "Zakelijk, volgens de termijnen.",
    "effect": {
     "pijlers": {
      "fin": 1,
      "sat": -2
     }
    },
    "uitleg": "Het incassotraject haalt de achterstand alsnog binnen. Een incassobrief voelt kil voor iemand die mogelijk in de problemen zit.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   },
   {
    "titel": "Aanmanen en afwachten",
    "tekst": "Goedkoop, maar risico.",
    "effect": {
     "pijlers": {
      "sat": -1,
      "comp": -2,
      "fin": 1
     }
    },
    "uitleg": "Alleen aanmanen lost niets structureel op voor de huurder. Afwachten terwijl er signalen van nood zijn, is geen zorgvuldig handelen.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Financiële continuïteit versus maatschappelijke verantwoordelijkheid. Ontruimen is het duurste én het slechtste scenario, voor iedereen.",
  "en": {
   "titel": "The silent arrears",
   "tekst": "A tenant is two months in arrears and responds to nothing — no letters, emails or calls. The neighbours say they haven't seen him for weeks. Something uneasy hangs around the home.",
   "spanning": "Financial continuity versus social responsibility. Eviction is the most expensive and the worst outcome, for everyone.",
   "opties": [
    {
     "titel": "Home visit, bring in help",
     "tekst": "Early signalling with the municipality.",
     "uitleg": "The tenant gets help instead of just a threat. Early signalling with the municipality is exactly the right policy response."
    },
    {
     "titel": "Start the collections process",
     "tekst": "Businesslike, by the deadlines.",
     "uitleg": "The collections process still recovers the arrears. A collections letter feels cold for someone who may be in real trouble."
    },
    {
     "titel": "Send a reminder and wait",
     "tekst": "Cheap, but risky.",
     "uitleg": "A reminder alone doesn't structurally solve anything for the tenant. Waiting while there are signs of distress isn't careful practice."
    }
   ]
  }
 },
 {
  "id": "D",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "De weigeraar",
  "tekst": "Jullie willen een portiekflat van 24 woningen isoleren en van zonnepanelen voorzien. Voor het project is instemming van 70 procent van de bewoners nodig. Negen huurders weigeren: ze vrezen huurverhoging en gedoe, en vertrouwen de plannen niet.",
  "beeld": "duurzaam-3",
  "opties": [
   {
    "titel": "Overtuigen met compensatie",
    "tekst": "Bewoners tegemoetkomen tot er genoeg instemming is, duur.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "dur": 2,
      "sat": 1
     },
     "label": 2
    },
    "uitleg": "Het hele complex wordt alsnog verduurzaamd. Compensatie haalt de scherpe kantjes van de weerstand."
   },
   {
    "titel": "Faseren en opnieuw in gesprek",
    "tekst": "Rustiger, later resultaat.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "dur": 1,
      "fin": -1
     },
     "label": 1
    },
    "uitleg": "Een deel van het complex wordt alvast verduurzaamd. Vertraging en een tweede gespreksronde kosten extra tijd en geld."
   },
   {
    "titel": "Project schrappen",
    "tekst": "Geld sparen, labels blijven laag.",
    "effect": {
     "pijlers": {
      "dur": -2,
      "sat": 1
     },
     "geld": 2
    },
    "uitleg": "Zonder isolatie en zonnepanelen blijven de energielabels laag. De negen weigerende huurders krijgen hun zin.",
    "risico": {
     "kans": 0.5,
     "vervolg": "energiearmoede",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Betaalbaarheid versus klimaatdoelen. De labels moeten naar A, maar de huurder van nu betaalt de rekening en voelt vooral het gedoe.",
  "alleenFlat": true,
  "en": {
   "titel": "The refuser",
   "tekst": "You want to insulate a block of 24 homes and add solar panels. The project needs consent from 70 percent of residents. Nine tenants refuse: they fear a rent increase and hassle, and don't trust the plans.",
   "spanning": "Affordability versus climate goals. The labels must reach A, but today's tenant pays the bill and mostly feels the hassle.",
   "opties": [
    {
     "titel": "Win them over with compensation",
     "tekst": "Meet residents halfway until enough agree, costly.",
     "uitleg": "The whole complex still gets sustainably upgraded. Compensation takes the edge off the resistance."
    },
    {
     "titel": "Phase it and talk again",
     "tekst": "Calmer, results later.",
     "uitleg": "Part of the complex is upgraded already. Delay and a second round of talks cost extra time and money."
    },
    {
     "titel": "Cancel the project",
     "tekst": "Save money, labels stay low.",
     "uitleg": "Without insulation and solar panels, energy labels stay low. The nine refusing tenants get their way."
    }
   ]
  }
 },
 {
  "id": "E",
  "soort": "opdracht",
  "categorie": "onderhoud",
  "titel": "De verbouwde woning",
  "tekst": "Een vertrekkende huurder zegt de huur op. Bij de voorinspectie blijkt dat hij zonder toestemming een muur heeft doorgebroken en de badkamer heeft verbouwd. Het ziet er strak uit, maar niets is gedocumenteerd of gemeld.",
  "beeld": "onderhoud-2",
  "opties": [
   {
    "titel": "Overnemen, snel opnieuw verhuren",
    "tekst": "Leegstand beperken, pragmatisch.",
    "effect": {
     "geld": 1,
     "pijlers": {
      "fin": 1,
      "comp": -1
     },
     "onderhoud": 1
    },
    "uitleg": "Geen leegstand, meteen weer huurinkomsten. De ongemelde verbouwing wordt zonder controle geaccepteerd."
   },
   {
    "titel": "Herstel in oude staat eisen",
    "tekst": "Netjes, maar weken leegstand.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "comp": 1,
      "fin": -1
     },
     "onderhoud": -1
    },
    "uitleg": "De woning wordt weer volgens het goedgekeurde plan opgeleverd. Weken leegstand tijdens het herstel kosten huurinkomsten."
   },
   {
    "titel": "Coulant afhandelen",
    "tekst": "Goede sfeer, minder streng.",
    "effect": {
     "pijlers": {
      "sat": 1,
      "comp": -1
     },
     "onderhoud": 1
    },
    "uitleg": "De vertrekkende huurder wordt niet op kosten gejaagd. De regel dat verbouwingen gemeld moeten worden, wordt losgelaten."
   }
  ],
  "spanning": "Leegstandsverlies versus kwaliteit. Elke week discussie kost huurinkomsten, terwijl er tien jaar wachtlijst voor de deur staat.",
  "en": {
   "titel": "The renovated home",
   "tekst": "A departing tenant gives notice. During the inspection it turns out he knocked through a wall and rebuilt the bathroom without permission. It looks slick, but nothing is documented or reported.",
   "spanning": "Vacancy loss versus quality. Every week of discussion costs rent income, while there's a ten-year waiting list at the door.",
   "opties": [
    {
     "titel": "Take it over, re-let fast",
     "tekst": "Limit vacancy, pragmatic.",
     "uitleg": "No vacancy, rent income resumes immediately. The unreported renovation is accepted without any check."
    },
    {
     "titel": "Demand full restoration",
     "tekst": "Correct, but weeks of vacancy.",
     "uitleg": "The home is delivered again per the approved plan. Weeks of vacancy during the restoration cost rent income."
    },
    {
     "titel": "Handle it leniently",
     "tekst": "Good vibe, less strict.",
     "uitleg": "The departing tenant isn't hit with extra costs. The rule that renovations must be reported is let go."
    }
   ]
  }
 },
 {
  "id": "J1",
  "soort": "opdracht",
  "categorie": "onderhoud",
  "titel": "Ketels in de kou",
  "tekst": "Half januari vallen de cv-ketels van twaalf woningen definitief uit. De bewoners zitten in de kou en bellen het klantcontactcentrum plat — er moet vandaag nog een besluit komen.",
  "beeld": "onderhoud",
  "opties": [
   {
    "titel": "Warmtepompen",
    "tekst": "Toekomstvast, fors investeren.",
    "effect": {
     "geld": -9,
     "pijlers": {
      "dur": 2,
      "sat": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Warmtepompen zijn de duurzame oplossing voor de lange termijn. Bewoners krijgen een toekomstbestendige, comfortabele oplossing."
   },
   {
    "titel": "Nieuwe cv-ketels",
    "tekst": "Snel en vertrouwd.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 1,
      "dur": -1
     }
    },
    "uitleg": "Snel weer warm water en verwarming, vertrouwd en simpel. Nieuwe cv-ketels houden de organisatie afhankelijk van gas."
   },
   {
    "titel": "Tijdelijke kachels",
    "tekst": "Goedkoop nu, gedoe later.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -1,
      "dur": -1
     }
    },
    "uitleg": "Kachels zijn een noodoplossing, geen echte verwarming. Een tijdelijke lap in plaats van een duurzame keuze."
   }
  ],
  "spanning": "Investeren in de toekomst versus vandaag warmte leveren. Het is midden in de winter en er is geen tijd voor een zorgvuldige afweging.",
  "en": {
   "titel": "Boilers in the cold",
   "tekst": "In mid-January the boilers of twelve homes fail for good. Residents are left in the cold and flood the customer-contact centre with calls — a decision is needed today.",
   "spanning": "Investing in the future versus delivering heat today. It's the dead of winter, with no time for a careful trade-off.",
   "opties": [
    {
     "titel": "Heat pumps",
     "tekst": "Future-proof, big investment.",
     "uitleg": "Heat pumps are the long-term sustainable solution. Residents get a future-proof, comfortable solution."
    },
    {
     "titel": "New gas boilers",
     "tekst": "Fast and familiar.",
     "uitleg": "Hot water and heating are back fast, familiar and simple. New gas boilers keep the organisation dependent on gas."
    },
    {
     "titel": "Temporary heaters",
     "tekst": "Cheap now, hassle later.",
     "uitleg": "Heaters are a stopgap, not real heating. A temporary patch instead of a sustainable choice."
    }
   ]
  }
 },
 {
  "id": "J2",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "Het datalek",
  "tekst": "Een medewerker mailt per ongeluk een lijst met huurdersgegevens — inclusief betalingsachterstanden — naar een extern adres. Binnen een uur is het bekend op kantoor en de klok begint te tikken.",
  "beeld": "digitaal",
  "opties": [
   {
    "titel": "Melden bij de AP",
    "tekst": "Transparant, kost imago even.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 2,
      "sat": -1
     }
    },
    "uitleg": "Melden bij de toezichthouder is precies wat de AVG vereist. Het datalek wordt nu ook extern zichtbaar, wat imago kost."
   },
   {
    "titel": "Intern onderzoeken",
    "tekst": "Voorzichtig, tijd kopen.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "fin": 1
     }
    },
    "uitleg": "Niet meteen melden is een overtreding van de meldplicht."
   },
   {
    "titel": "Stilhouden",
    "tekst": "Riskant; dit kan groot worden.",
    "effect": {
     "pijlers": {
      "comp": -3,
      "sat": -1,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Een datalek verzwijgen is een ernstige overtreding van de AVG. Als het uitkomt, voelt het voor huurders als bedrog.",
    "risico": {
     "kans": 0.5,
     "vervolg": "datalek-onderzoek",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Transparantie versus reputatieschade. Melden is wettelijk het veiligst, maar voelt als jezelf aangeven voordat je het hele verhaal kent.",
  "en": {
   "titel": "The data breach",
   "tekst": "An employee accidentally emails a list of tenant data — including payment arrears — to an external address. Within an hour it's known at the office and the clock starts ticking.",
   "spanning": "Transparency versus reputational damage. Reporting is the legally safest route, but feels like confessing before you know the full story.",
   "opties": [
    {
     "titel": "Report to the DPA",
     "tekst": "Transparent, a small image hit.",
     "uitleg": "Reporting to the regulator is exactly what the GDPR requires. The breach also becomes visible externally now, which costs some image."
    },
    {
     "titel": "Investigate internally",
     "tekst": "Cautious, buy time.",
     "uitleg": "Not reporting right away breaches the notification duty."
    },
    {
     "titel": "Keep it quiet",
     "tekst": "Risky; this could blow up.",
     "uitleg": "Covering up a data breach is a serious GDPR violation. If it comes out, it feels like betrayal to tenants."
    }
   ]
  }
 },
 {
  "id": "J3",
  "soort": "opdracht",
  "categorie": "leefbaarheid",
  "titel": "De speeltuin",
  "tekst": "De bewonerscommissie van een verloederd complex eist al twee jaar een opgeknapte binnentuin met speeltuin. Ze zijn het wachten zat en dreigen naar de lokale krant te stappen.",
  "beeld": "leefbaarheid-1",
  "opties": [
   {
    "titel": "Investeren, samen ontwerpen",
    "tekst": "Bewoners betrekken.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 2
     }
    },
    "uitleg": "Bewoners zien hun wensen terug in het ontwerp."
   },
   {
    "titel": "Sober opknappen",
    "tekst": "Iets doen, budget sparen.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 1
     }
    },
    "uitleg": "Er verandert eindelijk iets, ook al is het minimaal."
   },
   {
    "titel": "Doorschuiven",
    "tekst": "Niets nu, gemor later.",
    "effect": {
     "pijlers": {
      "sat": -1,
      "fin": 1
     }
    },
    "uitleg": "Twee jaar wachten wordt weer verlengd, zonder duidelijk perspectief."
   }
  ],
  "spanning": "Tevredenheid versus budgetdiscipline. Een speeltuin is geen wettelijke plicht, maar twee jaar wachten tast het vertrouwen in jullie aan.",
  "en": {
   "titel": "The playground",
   "tekst": "The residents' committee of a run-down complex has demanded a renovated courtyard with a playground for two years. They're tired of waiting and threaten to go to the local paper.",
   "spanning": "Satisfaction versus budget discipline. A playground isn't a legal duty, but two years of waiting erodes trust in you.",
   "opties": [
    {
     "titel": "Invest, co-design",
     "tekst": "Involve residents.",
     "uitleg": "Residents see their wishes reflected in the design."
    },
    {
     "titel": "A modest refresh",
     "tekst": "Do something, save budget.",
     "uitleg": "Something finally changes, even if minimal."
    },
    {
     "titel": "Postpone",
     "tekst": "Nothing now, grumbling later.",
     "uitleg": "Two years of waiting gets extended again, with no clear outlook."
    }
   ]
  }
 },
 {
  "id": "J4",
  "soort": "opdracht",
  "categorie": "toewijzing",
  "titel": "De schrijnende afwijzing",
  "tekst": "Een alleenstaande moeder reageert op een woning; haar inkomen ligt 800 euro boven de grens. Haar situatie is schrijnend en goed gedocumenteerd, maar de regels zijn glashelder.",
  "beeld": "toewijzing",
  "opties": [
   {
    "titel": "Toewijzen via vrije ruimte",
    "tekst": "Menselijke maat, dossier op orde.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 2,
      "comp": -1
     }
    },
    "uitleg": "Een schrijnend geval krijgt alsnog een woning. De vrije-ruimteregeling wordt gebruikt om van de norm af te wijken."
   },
   {
    "titel": "Afwijzen, warm doorverwijzen",
    "tekst": "Regels volgen, netjes.",
    "effect": {
     "pijlers": {
      "comp": 1,
      "sat": -1
     }
    },
    "uitleg": "De inkomensgrens wordt gewoon toegepast, zoals het hoort. Een afwijzing blijft een afwijzing, ook met een warme verwijzing."
   },
   {
    "titel": "Afwijzen zonder omhaal",
    "tekst": "Snel, maar koud.",
    "effect": {
     "pijlers": {
      "comp": 1,
      "sat": -2
     },
     "geld": 2
    },
    "uitleg": "De regels worden strikt gevolgd. Een kille afwijzing zonder verdere toelichting doet extra pijn.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Menselijke maat versus consequente regels. Één uitzondering voelt rechtvaardig, maar opent de deur voor de volgende twintig grensgevallen.",
  "en": {
   "titel": "The hard rejection",
   "tekst": "A single mother applies for a home; her income is 800 euros over the limit. Her situation is distressing and well documented, but the rules are crystal clear.",
   "spanning": "The human dimension versus consistent rules. One exception feels fair, but opens the door to the next twenty borderline cases.",
   "opties": [
    {
     "titel": "Allocate via free margin",
     "tekst": "Human measure, file in order.",
     "uitleg": "A distressing case still gets a home. The free-margin rule is used to deviate from the norm."
    },
    {
     "titel": "Reject, refer warmly",
     "tekst": "Follow the rules, kindly.",
     "uitleg": "The income limit is simply applied, as it should be. A rejection is still a rejection, even with a warm referral."
    },
    {
     "titel": "Reject flatly",
     "tekst": "Fast, but cold.",
     "uitleg": "The rules are followed strictly. A cold rejection with no further explanation hurts extra."
    }
   ]
  }
 },
 {
  "id": "J5",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "Het onderhoudscontract",
  "tekst": "Een aannemer biedt 15% korting bij een driejarig onderhoudscontract, maar wil deze week tekenen. Er is geen tijd voor een zorgvuldige vergelijking met andere partijen.",
  "beeld": "financien-3",
  "opties": [
   {
    "titel": "Tekenen voor de korting",
    "tekst": "Direct voordeel, minder controle.",
    "effect": {
     "geld": 3,
     "pijlers": {
      "comp": -1
     }
    },
    "uitleg": "Zonder vergelijk tekenen omzeilt het inkoopbeleid."
   },
   {
    "titel": "Meervoudige uitvraag",
    "tekst": "Zorgvuldig, kost tijd.",
    "effect": {
     "pijlers": {
      "comp": 1
     },
     "geld": -2
    },
    "uitleg": "Een zorgvuldige vergelijking van aanbieders hoort bij goed inkoopbeleid."
   },
   {
    "titel": "Kort onderhandelen",
    "tekst": "Iets van beide.",
    "effect": {
     "geld": 2,
     "pijlers": {
      "sat": -1
     }
    }
   }
  ],
  "spanning": "Snel voordeel versus zorgvuldige inkoop. De korting is aantrekkelijk, maar tekenen zonder vergelijk kan later duurder blijken.",
  "en": {
   "titel": "The maintenance contract",
   "tekst": "A contractor offers 15% off for a three-year maintenance contract, but wants to sign this week. There's no time for a careful comparison with other parties.",
   "spanning": "Quick gain versus careful procurement. The discount is tempting, but signing without comparison can prove costlier later.",
   "opties": [
    {
     "titel": "Sign for the discount",
     "tekst": "Immediate gain, less control.",
     "uitleg": "Signing without comparison bypasses procurement policy."
    },
    {
     "titel": "Get three quotes",
     "tekst": "Careful, costs time.",
     "uitleg": "A careful comparison of suppliers is good procurement practice."
    },
    {
     "titel": "Negotiate quickly",
     "tekst": "A bit of both."
    }
   ]
  }
 },
 {
  "id": "J6",
  "soort": "opdracht",
  "categorie": "sociaal",
  "titel": "De statushouders",
  "tekst": "De gemeente vraagt jullie dit kwartaal extra statushouders te huisvesten. De wachtlijst voor reguliere woningzoekenden is al lang en de druk komt van twee kanten.",
  "beeld": "toewijzing-2",
  "opties": [
   {
    "titel": "Volledig toezeggen",
    "tekst": "Afspraken nakomen.",
    "effect": {
     "pijlers": {
      "comp": 2,
      "sat": -1
     },
     "geld": -1
    },
    "uitleg": "De afspraak met de gemeente wordt volledig nagekomen. Reguliere woningzoekenden zien de wachtlijst niet opschieten."
   },
   {
    "titel": "Helft toezeggen, faseren",
    "tekst": "Balans zoeken.",
    "effect": {
     "pijlers": {
      "comp": 1
     },
     "geld": -2
    },
    "uitleg": "Een deel van de afspraak wordt nagekomen, gefaseerd en behapbaar."
   },
   {
    "titel": "Uitstellen dit kwartaal",
    "tekst": "Reguliere lijst eerst.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "sat": 1
     }
    },
    "uitleg": "De afspraak met de gemeente wordt niet nagekomen. Reguliere woningzoekenden krijgen voorrang op de lijst."
   }
  ],
  "spanning": "Verplichtingen aan de gemeente versus je eigen wachtlijst. Elke toezegging aan de ene groep voelt als een belofte gebroken aan de andere.",
  "en": {
   "titel": "The status holders",
   "tekst": "The municipality asks you to house extra status holders this quarter. The waiting list for regular applicants is already long and the pressure comes from both sides.",
   "spanning": "Obligations to the municipality versus your own waiting list. Every commitment to one group can feel like a broken promise to the other.",
   "opties": [
    {
     "titel": "Commit fully",
     "tekst": "Meet the agreements.",
     "uitleg": "The agreement with the municipality is fully honoured. Regular applicants see no progress on the waiting list."
    },
    {
     "titel": "Commit half, phase",
     "tekst": "Seek balance.",
     "uitleg": "Part of the agreement is honoured, phased and manageable."
    },
    {
     "titel": "Postpone this quarter",
     "tekst": "Regular list first.",
     "uitleg": "The agreement with the municipality isn't honoured. Regular applicants get priority on the list."
    }
   ]
  }
 },
 {
  "id": "J7",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "De huurverhoging",
  "tekst": "Het is voorjaar: de inflatie is hoog en jullie investeringsagenda ook. De jaarlijkse huurverhoging moet worden voorgesteld, ergens tussen betaalbaarheid en begroting.",
  "beeld": "financien-2",
  "opties": [
   {
    "titel": "Maximaal verhogen",
    "tekst": "Begroting op orde, huurders morren.",
    "effect": {
     "geld": 3,
     "pijlers": {
      "sat": -2
     }
    },
    "uitleg": "De maximale verhoging raakt huurders direct in de portemonnee.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   },
   {
    "titel": "Gematigd verhogen",
    "tekst": "Redelijk midden.",
    "effect": {
     "geld": 2,
     "pijlers": {
      "sat": -1
     }
    }
   },
   {
    "titel": "Bevriezen dit jaar",
    "tekst": "Huurders blij, minder inkomsten.",
    "effect": {
     "geld": -5,
     "pijlers": {
      "sat": 2
     }
    },
    "uitleg": "Huurders merken dit jaar geen lastenverzwaring."
   }
  ],
  "spanning": "Begrotingsdiscipline versus betaalbaarheid. Wat de organisatie financieel gezond houdt, doet huurders in hun portemonnee pijn.",
  "en": {
   "titel": "The rent increase",
   "tekst": "It's spring: inflation is high and so is your investment agenda. The annual rent increase must be proposed, somewhere between affordability and the budget.",
   "spanning": "Budget discipline versus affordability. What keeps the organisation financially healthy hurts tenants in the wallet.",
   "opties": [
    {
     "titel": "Maximum increase",
     "tekst": "Budget on track, tenants grumble.",
     "uitleg": "The maximum increase hits tenants directly in the wallet."
    },
    {
     "titel": "Moderate increase",
     "tekst": "A fair middle."
    },
    {
     "titel": "Freeze this year",
     "tekst": "Tenants happy, less income.",
     "uitleg": "Tenants feel no extra cost burden this year."
    }
   ]
  }
 },
 {
  "id": "J8",
  "soort": "opdracht",
  "categorie": "toewijzing",
  "titel": "De hennepgeur",
  "tekst": "De wijkbeheerder meldt een sterke hennepgeur en afgeplakte ramen bij een woning. De buren klagen over warmte-overlast en voelen zich onveilig.",
  "beeld": "veiligheid-2",
  "opties": [
   {
    "titel": "Politie + ontbinding",
    "tekst": "Daadkrachtig, kost tijd en geld.",
    "effect": {
     "geld": -4,
     "pijlers": {
      "comp": 1,
      "sat": 1
     }
    },
    "uitleg": "Overlast en een vermoeden van hennepteelt worden serieus en volgens het boekje aangepakt. Buren voelen zich eindelijk gehoord en veiliger."
   },
   {
    "titel": "Waarschuwen en monitoren",
    "tekst": "Kans geven, risico blijft.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "fin": 1
     }
    },
    "uitleg": "Een vermoeden van hennepteelt wordt niet direct doorgezet naar de politie."
   },
   {
    "titel": "Zelf aankijken",
    "tekst": "Wegkijken kan zich wreken.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "sat": -1,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Een duidelijk overlastsignaal wordt genegeerd. Buren blijven met het onveilige gevoel zitten.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Daadkracht versus zorgvuldigheid. Ingrijpen op een vermoeden voelt hard als het onterecht blijkt, maar wachten kan gevaarlijk zijn.",
  "en": {
   "titel": "The cannabis smell",
   "tekst": "The neighbourhood manager reports a strong cannabis smell and blocked-out windows at a home. The neighbours complain of heat nuisance and feel unsafe.",
   "spanning": "Decisiveness versus due care. Acting on a suspicion feels harsh if it turns out unfounded, but waiting can be dangerous.",
   "opties": [
    {
     "titel": "Police + termination",
     "tekst": "Decisive, costs time and money.",
     "uitleg": "A nuisance complaint and a cannabis suspicion are handled seriously and by the book. Neighbours finally feel heard and safer."
    },
    {
     "titel": "Warn and monitor",
     "tekst": "Give a chance, risk remains.",
     "uitleg": "A suspicion isn't escalated straight to the police."
    },
    {
     "titel": "Just watch",
     "tekst": "Looking away can backfire.",
     "uitleg": "A clear nuisance signal is ignored. Neighbours are left with the unsafe feeling."
    }
   ]
  }
 },
 {
  "id": "J9",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "Zonnepanelen met subsidie",
  "tekst": "Een subsidieregeling dekt de helft van een zonnepanelenproject op 100 woningen, maar de aanvraagdeadline is over drie weken. De organisatie zit al bomvol.",
  "beeld": "duurzaam",
  "opties": [
   {
    "titel": "Vol inzetten",
    "tekst": "Alle hens aan dek.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "dur": 2,
      "sat": 1
     },
     "label": 2
    },
    "uitleg": "Honderd woningen krijgen in één keer zonnepanelen. Bewoners profiteren snel van lagere energielasten."
   },
   {
    "titel": "Kleine pilot",
    "tekst": "Voorzichtig starten.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "dur": 1
     },
     "label": 1
    },
    "uitleg": "Een beperkt aantal woningen krijgt alvast zonnepanelen."
   },
   {
    "titel": "Overslaan",
    "tekst": "Focus elders, kans gemist.",
    "effect": {
     "pijlers": {
      "dur": -1,
      "fin": 1
     }
    },
    "uitleg": "De subsidiekans voor verduurzaming gaat voorbij."
   }
  ],
  "spanning": "Een unieke kans versus de beperkte capaciteit van de organisatie. Alles laten vallen voor de subsidie kan ten koste gaan van lopend werk.",
  "en": {
   "titel": "Solar panels with subsidy",
   "tekst": "A subsidy scheme covers half of a solar-panel project on 100 homes, but the application deadline is in three weeks. The organisation is already swamped.",
   "spanning": "A unique opportunity versus the organisation's limited capacity. Dropping everything for the subsidy can come at the cost of ongoing work.",
   "opties": [
    {
     "titel": "Go all in",
     "tekst": "All hands on deck.",
     "uitleg": "A hundred homes get solar panels in one go. Residents quickly benefit from lower energy bills."
    },
    {
     "titel": "Small pilot",
     "tekst": "Start cautiously.",
     "uitleg": "A limited number of homes get solar panels already."
    },
    {
     "titel": "Skip it",
     "tekst": "Focus elsewhere, chance missed.",
     "uitleg": "The subsidy chance for sustainability upgrades passes by."
    }
   ]
  }
 },
 {
  "id": "J10",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "Het legacy-systeem",
  "tekst": "De leverancier van jullie verouderde reparatiesysteem verhoogt de licentiekosten met 40%. Migreren naar het geïntegreerde platform kan, maar kost nu geld en aandacht.",
  "beeld": "digitaal-3",
  "opties": [
   {
    "titel": "Migreren",
    "tekst": "Investeren in de toekomst.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "comp": 1,
      "fin": 1
     }
    },
    "uitleg": "Een modern, ondersteund systeem is makkelijker aantoonbaar in orde. Op termijn zijn de licentiekosten van het geïntegreerde platform lager."
   },
   {
    "titel": "Betalen en doorschuiven",
    "tekst": "Rust nu, kosten blijven.",
    "effect": {
     "geld": -3
    }
   },
   {
    "titel": "Zelf lapmiddel bouwen",
    "tekst": "Goedkoop, fragiel.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "fin": -1
     },
     "geld": 2
    },
    "uitleg": "Een zelfgebouwde workaround is niet officieel ondersteund of gecontroleerd. Een fragiele oplossing leidt later tot extra reparatiekosten."
   }
  ],
  "spanning": "Structurele investering versus kortetermijnrust. Migreren kost nu geld en aandacht, maar uitstellen stapelt het probleem alleen maar op.",
  "en": {
   "titel": "The legacy system",
   "tekst": "The vendor of your outdated repair system raises the licence fee by 40%. Migrating to the integrated platform is possible, but costs money and attention now.",
   "spanning": "A structural investment versus short-term calm. Migrating costs money and attention now, but delaying only piles up the problem.",
   "opties": [
    {
     "titel": "Migrate",
     "tekst": "Invest in the future.",
     "uitleg": "A modern, supported system is easier to demonstrably keep in order. The integrated platform's licence costs are lower in the long run."
    },
    {
     "titel": "Pay and postpone",
     "tekst": "Calm now, costs remain."
    },
    {
     "titel": "Build a workaround",
     "tekst": "Cheap, fragile.",
     "uitleg": "A homemade workaround isn't officially supported or checked. A fragile fix leads to extra repair costs later."
    }
   ]
  }
 },
 {
  "id": "J11",
  "soort": "opdracht",
  "categorie": "zorg",
  "titel": "De verwarde huurder",
  "tekst": "Een huurder met verward gedrag veroorzaakt ernstige overlast in een portiek en de buren dreigen zelf te vertrekken. Zorg lijkt niet in beeld en de situatie loopt op.",
  "beeld": "zorg-2",
  "opties": [
   {
    "titel": "Zorgpartners + gemeente",
    "tekst": "Duurzame oplossing, kost tijd.",
    "effect": {
     "geld": -5,
     "pijlers": {
      "comp": 1,
      "sat": 1
     }
    },
    "uitleg": "De juiste zorgpartijen worden erbij betrokken, zoals het hoort. Buren zien dat er daadwerkelijk iets aan de overlast gedaan wordt."
   },
   {
    "titel": "Juridisch traject",
    "tekst": "Snel rust, hard voor de huurder.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 1
     }
    },
    "uitleg": "De overlast stopt snel voor de buren."
   },
   {
    "titel": "Buren geruststellen, afwachten",
    "tekst": "Uitstel, overlast blijft.",
    "effect": {
     "pijlers": {
      "sat": -1,
      "comp": -1,
      "fin": 1
     }
    },
    "uitleg": "De overlast blijft gewoon doorgaan. Een signaal dat professionele hulp nodig heeft, wordt genegeerd."
   }
  ],
  "spanning": "Zorg voor de huurder versus rust voor de buren. Een juridisch traject werkt sneller, maar lost het onderliggende probleem niet op.",
  "alleenFlat": true,
  "en": {
   "titel": "The confused tenant",
   "tekst": "A tenant with confused behaviour causes serious nuisance in a stairwell and the neighbours threaten to leave. Care seems out of the picture and the situation is escalating.",
   "spanning": "Care for the tenant versus peace for the neighbours. The legal route works faster, but doesn't solve the underlying problem.",
   "opties": [
    {
     "titel": "Care partners + municipality",
     "tekst": "Lasting fix, costs time.",
     "uitleg": "The right care partners are brought in, as it should be. Neighbours see something actually being done about the nuisance."
    },
    {
     "titel": "Legal route",
     "tekst": "Quick calm, hard on the tenant.",
     "uitleg": "The nuisance stops quickly for the neighbours."
    },
    {
     "titel": "Reassure neighbours, wait",
     "tekst": "Delay, nuisance remains.",
     "uitleg": "The nuisance simply continues. A signal that professional care is needed gets ignored."
    }
   ]
  }
 },
 {
  "id": "J12",
  "soort": "opdracht",
  "categorie": "toewijzing",
  "titel": "De woningruil",
  "tekst": "Twee huurders willen woningen ruilen: een oudere dame in een eengezinswoning en een jong gezin in een appartement. Het vergt dubbele toetsing en de nodige administratie.",
  "beeld": "J12-woningruil",
  "opties": [
   {
    "titel": "Meewerken, volledig toetsen",
    "tekst": "Blije huurders, extra werk.",
    "effect": {
     "geld": -4,
     "pijlers": {
      "sat": 1,
      "comp": 1
     }
    },
    "uitleg": "Beide huurders krijgen de woning die beter bij hen past. Een volledige toetsing houdt de ruil aantoonbaar netjes."
   },
   {
    "titel": "Meewerken, licht toetsen",
    "tekst": "Sneller, meer risico.",
    "effect": {
     "pijlers": {
      "sat": 1,
      "comp": -1
     }
    },
    "uitleg": "Beide huurders zijn blij en snel geholpen. Een lichte toetsing laat ruimte voor fouten in het dossier."
   },
   {
    "titel": "Afwijzen",
    "tekst": "Team ontlasten, teleurstelling.",
    "effect": {
     "pijlers": {
      "sat": -1,
      "fin": 1
     }
    },
    "uitleg": "Beide huurders blijven zitten waar ze niet willen wonen."
   }
  ],
  "spanning": "Klanttevredenheid versus teamcapaciteit. Twee blije huurders is mooi, maar volledige dubbele toetsing kost tijd die je ergens anders niet hebt.",
  "alleenFlat": true,
  "en": {
   "titel": "The home swap",
   "tekst": "Two tenants want to swap homes: an older lady in a family house and a young family in an apartment. It requires double checking and a fair bit of admin.",
   "spanning": "Customer satisfaction versus team capacity. Two happy tenants is great, but full double vetting costs time you don't have elsewhere.",
   "opties": [
    {
     "titel": "Cooperate, check fully",
     "tekst": "Happy tenants, extra work.",
     "uitleg": "Both tenants get the home that suits them better. A full check keeps the swap demonstrably in order."
    },
    {
     "titel": "Cooperate, light checks",
     "tekst": "Faster, more risk.",
     "uitleg": "Both tenants are happy and helped quickly. Light vetting leaves room for errors in the file."
    },
    {
     "titel": "Reject",
     "tekst": "Relieve the team, disappoint.",
     "uitleg": "Both tenants stay stuck where they don't want to live."
    }
   ]
  }
 },
 {
  "id": "C1",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "Energieprijzen verdubbelen",
  "tekst": "De energieprijzen exploderen. Huurders in slecht geïsoleerde woningen komen in de knel en de media staan er bovenop — de druk om iets te doen is groot.",
  "beeld": "C1-energieprijzen",
  "opties": [
   {
    "titel": "Noodfonds openen",
    "tekst": "Huurders steunen, kost geld.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 2
     }
    },
    "uitleg": "Huurders krijgen direct financiële verlichting."
   },
   {
    "titel": "Isolatie versnellen",
    "tekst": "Structureel, forse investering.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "dur": 2,
      "sat": 1
     },
     "label": 2
    },
    "uitleg": "Slecht geïsoleerde woningen worden structureel verbeterd. Lagere energierekeningen op de lange termijn."
   },
   {
    "titel": "Verwijzen naar regelingen",
    "tekst": "Zelf niets, huurders in de kou.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Huurders voelen zich aan hun lot overgelaten in de energiecrisis.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Snelle verlichting versus een structurele oplossing. Een noodfonds helpt nu, maar isolatie lost het probleem voor altijd op — als je het kunt betalen.",
  "en": {
   "titel": "Energy prices double",
   "tekst": "Energy prices explode. Tenants in poorly insulated homes get into trouble and the media are all over it — the pressure to act is high.",
   "spanning": "Quick relief versus a structural fix. An emergency fund helps now, but insulation solves the problem for good — if you can afford it.",
   "opties": [
    {
     "titel": "Open a fund",
     "tekst": "Support tenants, costs money.",
     "uitleg": "Tenants get immediate financial relief."
    },
    {
     "titel": "Speed up insulation",
     "tekst": "Structural, big investment.",
     "uitleg": "Poorly insulated homes get structurally improved. Lower energy bills in the long run."
    },
    {
     "titel": "Refer to state schemes",
     "tekst": "Nothing yourself, tenants suffer.",
     "uitleg": "Tenants feel left to fend for themselves in the energy crisis."
    }
   ]
  }
 },
 {
  "id": "C2",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "Cyberaanval",
  "tekst": "Ransomware legt het incassosysteem twee weken plat. Huurders kunnen niet betalen en de administratie loopt vast; de vraag is: melden of stilhouden?",
  "beeld": "digitaal-3",
  "opties": [
   {
    "titel": "Forensisch + melden",
    "tekst": "Transparant en grondig.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "Een grondig onderzoek en melding volgen de meldplicht bij incidenten."
   },
   {
    "titel": "Eigen ICT herstelt",
    "tekst": "Sneller, minder volledig.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": -1
     }
    },
    "uitleg": "Zonder extern forensisch onderzoek blijft de oorzaak onduidelijk."
   },
   {
    "titel": "Stilhouden",
    "tekst": "Riskant.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "fin": 1
     }
    },
    "uitleg": "Een cyberincident verzwijgen is in strijd met de meldplicht.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Transparantie versus snelheid onder crisisdruk. Melden is zorgvuldig, maar zolang het incident loopt weet niemand nog hoe groot het probleem is.",
  "en": {
   "titel": "Cyberattack",
   "tekst": "Ransomware takes the collections system down for two weeks. Tenants can't pay and the administration jams; the question is: report it or keep it quiet?",
   "spanning": "Transparency versus speed under crisis pressure. Reporting is thorough, but while the incident is ongoing nobody yet knows how big the problem is.",
   "opties": [
    {
     "titel": "Forensics + report",
     "tekst": "Transparent and thorough.",
     "uitleg": "A thorough investigation and report follow the incident notification duty."
    },
    {
     "titel": "Own IT fixes it",
     "tekst": "Faster, less complete.",
     "uitleg": "Without external forensics, the cause stays unclear."
    },
    {
     "titel": "Keep it quiet",
     "tekst": "Risky.",
     "uitleg": "Covering up a cyber incident conflicts with the notification duty."
    }
   ]
  }
 },
 {
  "id": "C3",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "Nieuwe eisen voor duurzaamheidsrapportage",
  "tekst": "Nieuwe Europese regelgeving vraagt binnenkort om een duurzaamheidsrapportage. Jullie data over labels en verbruik ligt verspreid over vijf systemen en talloze Excel-bestanden.",
  "beeld": "digitaal-2",
  "opties": [
   {
    "titel": "Dataproject opzetten",
    "tekst": "Alles centraal, herbruikbaar.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "comp": 1,
      "dur": 1
     },
     "label": 1
    },
    "uitleg": "Gecentraliseerde data maakt rapportage aantoonbaar en herhaalbaar. Overzicht van labels en verbruik legt de basis voor gerichter verduurzamen."
   },
   {
    "titel": "Extern laten rapporteren",
    "tekst": "Snel klaar, kost geld.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "De rapportageverplichting wordt op tijd nagekomen."
   },
   {
    "titel": "Minimaal rapporteren",
    "tekst": "Voldoen op papier, risico.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "fin": 1
     }
    },
    "uitleg": "Minimale rapportage voldoet niet echt aan de nieuwe regelgeving.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Structureel oplossen versus snel voldoen aan de deadline. Een dataproject helpt blijvend, maar de wet wacht niet op jullie tempo.",
  "en": {
   "titel": "New sustainability reporting rules",
   "tekst": "New EU regulation will soon require a sustainability report. Your data on labels and consumption is scattered across five systems and countless spreadsheets.",
   "spanning": "A structural fix versus quickly meeting the deadline. A data project helps for good, but the law won't wait for your pace.",
   "opties": [
    {
     "titel": "Set up a data project",
     "tekst": "All central, reusable.",
     "uitleg": "Centralised data makes reporting demonstrable and repeatable. An overview of labels and usage lays the groundwork for targeted sustainability work."
    },
    {
     "titel": "Outsource the report",
     "tekst": "Quick, costs money.",
     "uitleg": "The reporting obligation is met on time."
    },
    {
     "titel": "Report minimally",
     "tekst": "Comply on paper, risk.",
     "uitleg": "Minimal reporting doesn't really meet the new regulation."
    }
   ]
  }
 },
 {
  "id": "C4",
  "soort": "opdracht",
  "categorie": "onderhoud",
  "titel": "Aannemer failliet",
  "tekst": "Midden in de renovatie van 60 woningen gaat de hoofdaannemer failliet. De steigers staan er verlaten bij en de bewoners zitten tussen het stof.",
  "beeld": "nieuwbouw-3",
  "opties": [
   {
    "titel": "Duurdere partij, doorbouwen",
    "tekst": "Bewoners ontzien, duur.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "sat": 1,
      "dur": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Bewoners hoeven niet langer in de bouwput te wonen. De renovatie, inclusief verduurzaming, wordt gewoon afgemaakt."
   },
   {
    "titel": "Pauzeren, opnieuw aanbesteden",
    "tekst": "Goedkoper, bewoners de dupe.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -2,
      "dur": -1
     }
    },
    "uitleg": "Bewoners blijven langer met stilgevallen bouwwerk zitten. De verduurzaming van de woningen loopt vertraging op."
   },
   {
    "titel": "Zelf tijdelijk afronden",
    "tekst": "Improviseren, wisselvallig.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": -1
     }
    },
    "uitleg": "Een geïmproviseerde afronding levert een wisselvallig resultaat op voor bewoners."
   }
  ],
  "spanning": "Bewoners ontzien versus kosten beheersen. Zij zitten nu tussen het stof, maar elke keuze kost meer dan begroot.",
  "en": {
   "titel": "Contractor bankrupt",
   "tekst": "Halfway through renovating 60 homes the main contractor goes bankrupt. The scaffolding stands abandoned and the residents are left amid the dust.",
   "spanning": "Sparing residents versus controlling costs. They're stuck amid the dust right now, but every option costs more than budgeted.",
   "opties": [
    {
     "titel": "Pricier party, keep building",
     "tekst": "Spare residents, costly.",
     "uitleg": "Residents no longer have to live in a stalled building site. The renovation, including sustainability upgrades, still gets finished."
    },
    {
     "titel": "Pause, re-tender",
     "tekst": "Cheaper, residents suffer.",
     "uitleg": "Residents are stuck longer with a stalled site. The homes' sustainability upgrade gets delayed."
    },
    {
     "titel": "Finish it yourself",
     "tekst": "Improvise, patchy.",
     "uitleg": "An improvised finish gives residents a patchy result."
    }
   ]
  }
 },
 {
  "id": "C5",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "Mediastorm om toewijzing",
  "tekst": "Een landelijk dagblad kopt dat jullie toewijzingsalgoritme bepaalde groepen benadeelt. De wethouder stelt vragen en huurdersorganisaties eisen opheldering.",
  "beeld": "C5-mediastorm",
  "opties": [
   {
    "titel": "Onafhankelijk onderzoek",
    "tekst": "Vertrouwen herstellen.",
    "effect": {
     "geld": -4,
     "pijlers": {
      "comp": 2
     }
    },
    "uitleg": "Een onafhankelijk onderzoek toont aantoonbaar aan of het algoritme eerlijk is."
   },
   {
    "titel": "Eigen analyse delen",
    "tekst": "Sneller, minder onafhankelijk.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "fin": 1
     }
    },
    "uitleg": "Een eigen analyse is minder overtuigend dan onafhankelijk onderzoek."
   },
   {
    "titel": "Verweren met persbericht",
    "tekst": "Stelling nemen, riskant.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "comp": -1,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Verdedigend reageren voelt voor huurders als ontkennen in plaats van luisteren. Een persbericht toont niet aan dat het algoritme daadwerkelijk eerlijk is.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Vertrouwen herstellen versus snel reageren. Een onafhankelijk onderzoek overtuigt het meest, maar duurt te lang voor de actualiteit van vandaag.",
  "en": {
   "titel": "Media storm over allocation",
   "tekst": "A national newspaper headlines that your allocation algorithm disadvantages certain groups. The alderman asks questions and tenant organisations demand answers.",
   "spanning": "Restoring trust versus reacting fast. An independent study is the most convincing, but takes too long for today's news cycle.",
   "opties": [
    {
     "titel": "Independent research",
     "tekst": "Restore trust.",
     "uitleg": "An independent investigation demonstrably shows whether the algorithm is fair."
    },
    {
     "titel": "Share your own analysis",
     "tekst": "Faster, less independent.",
     "uitleg": "An in-house analysis is less convincing than an independent one."
    },
    {
     "titel": "Defend with a press release",
     "tekst": "Take a stand, risky.",
     "uitleg": "Defensive messaging feels like denial rather than listening to tenants. A press release doesn't actually demonstrate the algorithm is fair."
    }
   ]
  }
 },
 {
  "id": "C6",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "Verhuurderheffing 2.0",
  "tekst": "Het rijk kondigt onverwacht een nieuwe heffing aan op sociale huurwoningen. Het gat in de begroting is fors — er zal iets moeten sneuvelen.",
  "beeld": "sector-2",
  "opties": [
   {
    "titel": "Bezuinigen op de organisatie",
    "tekst": "Pijn intern, koers behouden.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "De begroting blijft op orde zonder de huurder te raken."
   },
   {
    "titel": "Investeringen temporiseren",
    "tekst": "Duurzaamheid levert in.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "dur": -2
     }
    },
    "uitleg": "Verduurzamingsprojecten worden vertraagd of geschrapt om de heffing op te vangen."
   },
   {
    "titel": "Huren verhogen",
    "tekst": "Huurders betalen mee.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "fin": 1
     }
    },
    "uitleg": "Huurders betalen mee aan een heffing die zij niet veroorzaakt hebben. Extra huurinkomsten dekken het gat in de begroting.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Wie betaalt de onverwachte rekening: de organisatie zelf, de duurzaamheidsagenda, of de huurder? Er is geen optie zonder pijn.",
  "en": {
   "titel": "Landlord levy 2.0",
   "tekst": "The state unexpectedly announces a new levy on social rental homes. The gap in the budget is large — something will have to give.",
   "spanning": "Who pays the unexpected bill: the organisation itself, the sustainability agenda, or the tenant? There's no painless option.",
   "opties": [
    {
     "titel": "Cut in the organisation",
     "tekst": "Internal pain, keep the course.",
     "uitleg": "The budget stays on track without touching the tenant."
    },
    {
     "titel": "Slow down investments",
     "tekst": "Sacrifice sustainability.",
     "uitleg": "Sustainability projects get delayed or cut to absorb the levy."
    },
    {
     "titel": "Raise rents",
     "tekst": "Tenants chip in.",
     "uitleg": "Tenants help pay for a levy they didn't cause. Extra rent income covers the budget gap."
    }
   ]
  }
 },
 {
  "id": "N1",
  "soort": "opdracht",
  "categorie": "onderhoud",
  "titel": "De verborgen legionella",
  "tekst": "Een routinematig watermonster in een complex met veel oudere bewoners toont een verhoogde legionellawaarde. Grondig saneren is ingrijpend; niets doen is levensgevaarlijk.",
  "beeld": "N1-legionella",
  "opties": [
   {
    "titel": "Volledige sanering + tijdelijke evacuatie",
    "tekst": "Grondig en veilig, zwaar voor bewoners.",
    "effect": {
     "geld": -8,
     "pijlers": {
      "sat": -1,
      "comp": 2
     },
     "onderhoud": -1
    },
    "uitleg": "Een gedwongen evacuatie is ingrijpend, ook al is het voor de veiligheid. Volledige sanering pakt het gevaar aantoonbaar en grondig aan."
   },
   {
    "titel": "Doorspoelen en desinfecteren, met controlemetingen",
    "tekst": "Sneller, risico blijft deels.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "comp": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Bewoners blijven binnen terwijl het risico nog niet volledig weg is.",
    "risico": {
     "kans": 0.5,
     "vervolg": "legionella-terug",
     "naBeurten": 2
    }
   },
   {
    "titel": "Waarschuwingsbrief, zelf laten doorspoelen",
    "tekst": "Goedkoop, gevaarlijk onverantwoord.",
    "effect": {
     "pijlers": {
      "comp": -3,
      "sat": -1,
      "fin": 1
     },
     "onderhoud": 1,
     "geld": 2
    },
    "uitleg": "Een levensgevaarlijk risico overlaten aan bewoners zelf is onverantwoord. Bewoners voelen zich niet beschermd tegen een reëel gezondheidsrisico.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-schade",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Veiligheid versus impact op kwetsbare bewoners. Legionella is levensgevaarlijk, maar een evacuatie is zwaar voor juist de mensen die het minst kunnen hebben.",
  "en": {
   "titel": "The hidden legionella",
   "tekst": "A routine water sample in a complex with many older residents shows an elevated legionella reading. A full clean-up is drastic; doing nothing is dangerous.",
   "spanning": "Safety versus the impact on vulnerable residents. Legionella is life-threatening, but an evacuation is hardest on exactly the people least able to bear it.",
   "opties": [
    {
     "titel": "Full remediation + temporary evacuation",
     "tekst": "Thorough and safe, hard on residents.",
     "uitleg": "A forced evacuation is drastic, even though it's for safety. Full remediation tackles the danger demonstrably and thoroughly."
    },
    {
     "titel": "Flush and disinfect, with follow-up tests",
     "tekst": "Faster, some risk remains.",
     "uitleg": "Residents stay inside while the risk isn't fully gone yet."
    },
    {
     "titel": "Warning letter, let them flush it themselves",
     "tekst": "Cheap, dangerously irresponsible.",
     "uitleg": "Leaving a life-threatening risk to residents themselves is irresponsible. Residents don't feel protected from a real health risk."
    }
   ]
  }
 },
 {
  "id": "N2",
  "soort": "opdracht",
  "categorie": "wooncrisis",
  "titel": "Voorrang voor de mantelzorger",
  "tekst": "Een dochter wil met voorrang een woning naast haar dementerende moeder om mantelzorg te bieden. De urgente wachtlijst staat al vol met medische spoedgevallen.",
  "beeld": "zorg-2",
  "opties": [
   {
    "titel": "Mantelzorg-urgentie toekennen",
    "tekst": "Menselijk, precedent voor de lijst.",
    "effect": {
     "geld": -5,
     "pijlers": {
      "sat": 2,
      "comp": -1
     }
    },
    "uitleg": "De dochter kan haar moeder voortaan dagelijks bijstaan. Voorrang toekennen buiten de reguliere urgentieregeling wijkt af van het beleid."
   },
   {
    "titel": "Verwijzen naar reguliere urgentieregeling",
    "tekst": "Consistent, voelt kil.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "comp": 1
     }
    },
    "uitleg": "De dochter krijgt geen voorrang en moet gewoon wachten. Iedereen wordt volgens dezelfde regeling behandeld.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   },
   {
    "titel": "Informeel bemiddelen met de buurvrouw",
    "tekst": "Creatief, buiten de regels om.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 1,
      "comp": -2
     }
    },
    "uitleg": "Een praktische oplossing zonder officiële wachttijd. Bemiddelen buiten de officiële regels om is niet transparant of toetsbaar."
   }
  ],
  "spanning": "Menselijkheid versus consistentie. Voorrang geven voelt goed voor deze dochter, maar ondermijnt het systeem voor iedereen die netjes op zijn beurt wacht.",
  "en": {
   "titel": "Priority for the family carer",
   "tekst": "A daughter wants priority for a home next to her mother, who has dementia, to provide care. The urgent waiting list is already full of medical emergencies.",
   "spanning": "Humanity versus consistency. Giving priority feels right for this daughter, but undermines the system for everyone patiently waiting their turn.",
   "opties": [
    {
     "titel": "Grant carer priority",
     "tekst": "Humane, sets a precedent for the list.",
     "uitleg": "The daughter can now support her mother daily. Granting priority outside the regular urgency scheme departs from policy."
    },
    {
     "titel": "Refer to the regular urgency scheme",
     "tekst": "Consistent, feels cold.",
     "uitleg": "The daughter gets no priority and simply has to wait. Everyone is treated under the same scheme."
    },
    {
     "titel": "Broker an informal deal with the neighbour",
     "tekst": "Creative, bends the rules.",
     "uitleg": "A practical solution without an official waiting period. Brokering outside the official rules isn't transparent or auditable."
    }
   ]
  }
 },
 {
  "id": "N3",
  "soort": "opdracht",
  "categorie": "participatie",
  "titel": "De burenruzie escaleert",
  "tekst": "Twee buren liggen al maanden overhoop om geluidsoverlast; de politie is al drie keer langs geweest. Een van beiden dreigt te vertrekken.",
  "beeld": "N3-burenruzie",
  "opties": [
   {
    "titel": "Professionele mediation inzetten",
    "tekst": "Duurder, structurele kans op rust.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "sat": 1,
      "comp": 1
     }
    },
    "uitleg": "Een neutrale bemiddelaar geeft beide buren evenveel gehoor. Een formeel mediationtraject is een zorgvuldige, aantoonbare aanpak."
   },
   {
    "titel": "Formele waarschuwing aan veroorzaker",
    "tekst": "Kiest partij, risico op willekeur.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -1,
      "comp": 1
     }
    },
    "uitleg": "Er wordt partij gekozen, wat voor één buur onterecht kan voelen. Er wordt tenminste formeel opgetreden tegen de overlast."
   },
   {
    "titel": "Niet ingrijpen, buren laten oplossen",
    "tekst": "Gratis, escalatiegevaar.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "comp": -1,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Beide buren voelen zich in de steek gelaten. Herhaalde politiebezoeken zonder actie van de organisatie is geen zorgvuldig optreden.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Onpartijdigheid versus snel resultaat. Een waarschuwing kiest partij en kan onterecht voelen; mediation is eerlijker maar kost tijd en geld.",
  "en": {
   "titel": "The neighbour feud escalates",
   "tekst": "Two neighbours have been at odds for months over noise; police have visited three times already. One threatens to leave.",
   "spanning": "Impartiality versus a quick result. A warning takes a side and can feel unfair; mediation is fairer but costs time and money.",
   "opties": [
    {
     "titel": "Bring in professional mediation",
     "tekst": "Costlier, real chance of lasting calm.",
     "uitleg": "A neutral mediator gives both neighbours an equal hearing. A formal mediation process is a careful, demonstrable approach."
    },
    {
     "titel": "Formal warning to the offender",
     "tekst": "Takes a side, risk of perceived bias.",
     "uitleg": "A side is taken, which can feel unfair to one neighbour. At least formal action is taken against the nuisance."
    },
    {
     "titel": "Don't intervene, let them sort it out",
     "tekst": "Free, risk of escalation.",
     "uitleg": "Both neighbours feel abandoned. Repeated police visits with no action from the landlord isn't careful handling."
    }
   ]
  }
 },
 {
  "id": "N4",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "Het gasvrije experiment",
  "tekst": "Een pilotwijk van 40 woningen kan als eerste in de regio volledig van het gas af, met een unieke subsidie. De techniek is nieuw; bewoners vrezen hoge stookkosten.",
  "beeld": "duurzaam-4",
  "opties": [
   {
    "titel": "Vol inzetten op de pilot",
    "tekst": "Voorloper, risico bij bewoners.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "dur": 3,
      "sat": -1
     },
     "label": 2
    },
    "uitleg": "Veertig woningen gaan als koploper volledig van het gas af. Bewoners dragen het risico van nieuwe, onbewezen techniek."
   },
   {
    "titel": "Kleinschalig experiment, 10 woningen",
    "tekst": "Voorzichtig leren.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "dur": 1
     },
     "label": 1
    },
    "uitleg": "Een beperkt aantal woningen test de gasvrije techniek alvast."
   },
   {
    "titel": "Wachten op bewezen techniek elders",
    "tekst": "Veilig, kans gemist.",
    "effect": {
     "pijlers": {
      "dur": -1,
      "sat": 1
     }
    },
    "uitleg": "De verduurzamingskans van dit moment wordt niet gepakt. Bewoners lopen geen risico met onbewezen techniek."
   }
  ],
  "spanning": "Voorop lopen versus het risico bij bewoners leggen. Nieuwe techniek kan fantastisch uitpakken, of juist hoge rekeningen opleveren voor mensen die niet kozen om proefkonijn te zijn.",
  "en": {
   "titel": "The gas-free experiment",
   "tekst": "A pilot neighbourhood of 40 homes could be the region's first to go fully gas-free, with a unique subsidy. The technology is new; residents fear high heating bills.",
   "spanning": "Being a front-runner versus placing the risk on residents. New technology can work out brilliantly, or land high bills on people who never chose to be test subjects.",
   "opties": [
    {
     "titel": "Go all-in on the pilot",
     "tekst": "Front-runner, risk lands on residents.",
     "uitleg": "Forty homes go fully gas-free as a front-runner. Residents carry the risk of new, unproven technology."
    },
    {
     "titel": "Small-scale experiment, 10 homes",
     "tekst": "Cautious learning.",
     "uitleg": "A limited number of homes test the gas-free technology already."
    },
    {
     "titel": "Wait for proven technology elsewhere",
     "tekst": "Safe, a missed chance.",
     "uitleg": "The sustainability opportunity of the moment is missed. Residents run no risk with unproven technology."
    }
   ]
  }
 },
 {
  "id": "N5",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "De AI-toewijzingstool",
  "tekst": "Een leverancier biedt een AI-tool die woningtoewijzing sneller en 'objectiever' zou maken. De werking is niet volledig transparant, maar bespaart veel tijd.",
  "beeld": "toewijzing-4",
  "opties": [
   {
    "titel": "Volledig invoeren",
    "tekst": "Snel, uitlegbaarheid onzeker.",
    "effect": {
     "geld": 1,
     "pijlers": {
      "comp": -1,
      "fin": 1
     }
    },
    "uitleg": "Een niet-transparante AI-tool is moeilijk uit te leggen aan een afgewezen woningzoekende. De tool bespaart direct veel tijd en dus geld."
   },
   {
    "titel": "Pilot met menselijke tweede toets",
    "tekst": "Zorgvuldig, kost tijd.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "Een menselijke controle op elke AI-beslissing maakt toewijzingen uitlegbaar."
   },
   {
    "titel": "Afzien, alles handmatig",
    "tekst": "Veilig, trager en duurder.",
    "effect": {
     "pijlers": {
      "comp": 1,
      "fin": -1
     }
    },
    "uitleg": "Handmatige toewijzing blijft volledig uitlegbaar en toetsbaar. Handmatig werken kost meer tijd en dus geld dan een tool."
   }
  ],
  "spanning": "Efficiëntie versus uitlegbaarheid. Een AI-tool bespaart tijd, maar wie legt uit waarom een computer iemand een woning weigerde?",
  "en": {
   "titel": "The AI allocation tool",
   "tekst": "A vendor offers an AI tool that would make housing allocation faster and 'more objective'. It isn't fully transparent, but it saves a lot of admin time.",
   "spanning": "Efficiency versus explainability. An AI tool saves time, but who explains why a computer turned someone down for a home?",
   "opties": [
    {
     "titel": "Roll it out fully",
     "tekst": "Fast, explainability uncertain.",
     "uitleg": "An opaque AI tool is hard to explain to a rejected applicant. The tool saves a lot of time, and so money, right away."
    },
    {
     "titel": "Pilot with a human second check",
     "tekst": "Careful, costs time.",
     "uitleg": "A human check on every AI decision keeps allocations explainable."
    },
    {
     "titel": "Skip it, keep it all manual",
     "tekst": "Safe, slower and pricier.",
     "uitleg": "Manual allocation stays fully explainable and auditable. Manual work costs more time, and so money, than a tool."
    }
   ]
  }
 },
 {
  "id": "N6",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "Renteswap onder water",
  "tekst": "Een jaren geleden afgesloten renteswap staat fors 'onder water' door dalende rente. Vroegtijdig afkopen kost nu veel geld; laten lopen drukt jarenlang op de kasstroom.",
  "beeld": "financien",
  "opties": [
   {
    "titel": "Nu afkopen, pijn in één keer",
    "tekst": "Duur nu, rust later.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "fin": 2
     }
    },
    "uitleg": "De jarenlange financiële last verdwijnt in één keer."
   },
   {
    "titel": "Laten lopen, jaarlijks bijbetalen",
    "tekst": "Uitstel van de pijn.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "fin": -1
     }
    },
    "uitleg": "De renteswap blijft jaarlijks geld kosten."
   },
   {
    "titel": "Herstructureren met de bank",
    "tekst": "Compromis, extra voorwaarden.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "fin": 1,
      "comp": -1
     }
    },
    "uitleg": "Herstructureren verlicht de druk op de kasstroom. De nieuwe voorwaarden van de bank beperken toekomstige vrijheid."
   }
  ],
  "spanning": "Pijn nu versus de rekening vooruitschuiven. Afkopen doet in één klap zeer, maar laten lopen betekent jarenlang op de kasstroom drukken.",
  "en": {
   "titel": "Interest-rate swap underwater",
   "tekst": "An interest-rate swap signed years ago is now deeply 'underwater' as rates fell. Buying it out now is costly; leaving it running drags on cash flow for years.",
   "spanning": "Pain now versus pushing the bill forward. Buying out hurts all at once, but letting it run drags on cash flow for years.",
   "opties": [
    {
     "titel": "Buy it out now, one big hit",
     "tekst": "Costly now, calm later.",
     "uitleg": "The years-long financial burden disappears in one go."
    },
    {
     "titel": "Let it run, pay in annually",
     "tekst": "Delays the pain.",
     "uitleg": "The interest-rate swap keeps costing money every year."
    },
    {
     "titel": "Restructure with the bank",
     "tekst": "Compromise, extra conditions.",
     "uitleg": "Restructuring eases the pressure on cash flow. The bank's new conditions limit future flexibility."
    }
   ]
  }
 },
 {
  "id": "N7",
  "soort": "opdracht",
  "categorie": "veiligheid",
  "titel": "De asbestdaken",
  "tekst": "Op tweehonderd schuurtjes en garages ligt verweerd asbesthoudend dakleer. Er is geen wettelijke saneringsplicht meer, maar de risico's nemen toe.",
  "beeld": "N7-asbestdaken",
  "opties": [
   {
    "titel": "Landelijk saneren, alles ineens",
    "tekst": "Veilig, forse investering.",
    "effect": {
     "geld": -9,
     "pijlers": {
      "comp": 2,
      "dur": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Alle daken worden in één keer veilig en aantoonbaar gesaneerd. Verweerd asbest verdwijnt structureel uit het bezit."
   },
   {
    "titel": "Alleen zichtbaar beschadigde daken",
    "tekst": "Pragmatisch, restrisico blijft.",
    "effect": {
     "geld": -3
    }
   },
   {
    "titel": "Niets doen, wettelijk geen plicht",
    "tekst": "Gratis, risico schuift door.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "sat": -1,
      "fin": 1
     },
     "onderhoud": 1,
     "geld": 2
    },
    "uitleg": "Een toenemend risico laten liggen is geen zorgvuldig beheer. Bewoners lopen risico zonder dat er iets aan gedaan wordt.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-schade",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Geen wettelijke plicht versus een moreel risico. Niets doen mag, maar het risico neemt toe en ooit moet iemand het uitleggen.",
  "en": {
   "titel": "The asbestos roofs",
   "tekst": "Two hundred sheds and garages have weathered asbestos-containing roofing. There's no legal duty to remediate anymore, but the risks are rising.",
   "spanning": "No legal duty versus a moral risk. Doing nothing is allowed, but the risk keeps rising, and someone will eventually have to explain it.",
   "opties": [
    {
     "titel": "Remediate nationwide, all at once",
     "tekst": "Safe, a big investment.",
     "uitleg": "All roofs are remediated at once, safely and demonstrably. Weathered asbestos disappears structurally from the portfolio."
    },
    {
     "titel": "Only visibly damaged roofs",
     "tekst": "Pragmatic, residual risk remains."
    },
    {
     "titel": "Do nothing, no legal duty",
     "tekst": "Free, risk is deferred.",
     "uitleg": "Leaving a growing risk in place isn't careful management. Residents carry a risk that isn't being addressed."
    }
   ]
  }
 },
 {
  "id": "N8",
  "soort": "opdracht",
  "categorie": "toewijzing",
  "titel": "De onderverhuurder",
  "tekst": "Een controle wijst uit dat een huurder zijn sociale huurwoning al een jaar onderverhuurt aan toeristen via een platform, tegen een fors hogere prijs.",
  "beeld": "toewijzing",
  "opties": [
   {
    "titel": "Direct huurcontract ontbinden",
    "tekst": "Streng en duidelijk, hard middel.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 2,
      "sat": -1
     }
    },
    "uitleg": "Onderverhuur zonder toestemming wordt hard en duidelijk aangepakt. Ontbinding is een harde maatregel die weinig ruimte voor uitleg laat."
   },
   {
    "titel": "Waarschuwen, kans op herstel geven",
    "tekst": "Coulant, precedent voor anderen.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "sat": 1
     }
    },
    "uitleg": "Een overtreding krijgt geen directe consequentie. De huurder krijgt een kans om het recht te zetten."
   },
   {
    "titel": "Winst terugvorderen, contract laten doorlopen",
    "tekst": "Snel geld, zwak signaal.",
    "effect": {
     "geld": 2,
     "pijlers": {
      "comp": -1
     }
    },
    "uitleg": "Alleen de winst terugvorderen is een zwak signaal tegen winstgevende onderverhuur."
   }
  ],
  "spanning": "Een streng signaal versus coulance. Ontbinden voorkomt herhaling door anderen, maar terugvorderen levert direct geld op zonder de huurder op straat te zetten.",
  "en": {
   "titel": "The sub-letter",
   "tekst": "An inspection shows a tenant has been sub-letting their social home to tourists via a platform for a year, at a much higher price.",
   "spanning": "A strict signal versus leniency. Terminating deters others, but reclaiming the profit brings in money right away without putting the tenant on the street.",
   "opties": [
    {
     "titel": "Terminate the lease immediately",
     "tekst": "Strict and clear, a hard measure.",
     "uitleg": "Unauthorised sub-letting is tackled firmly and clearly. Termination is a harsh measure that leaves little room for explanation."
    },
    {
     "titel": "Warn them, give a chance to fix it",
     "tekst": "Lenient, sets a precedent.",
     "uitleg": "A violation carries no immediate consequence. The tenant gets a chance to put it right."
    },
    {
     "titel": "Reclaim the profit, let the lease continue",
     "tekst": "Quick cash, a weak signal.",
     "uitleg": "Only reclaiming the profit is a weak signal against profitable sub-letting."
    }
   ]
  }
 },
 {
  "id": "N9",
  "soort": "opdracht",
  "categorie": "sociaal",
  "titel": "Het rouwende gezin",
  "tekst": "Een huurder overlijdt; de inwonende, net-meerderjarige zoon woont er zijn hele leven maar heeft zelf geen inkomen. De familie wil dat hij mag blijven.",
  "beeld": "sociaal-3",
  "opties": [
   {
    "titel": "Contract overzetten op de zoon",
    "tekst": "Menselijk, wijkt af van beleid.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 2,
      "comp": -1
     }
    },
    "uitleg": "De zoon kan in het enige huis blijven wonen dat hij kent. Overzetten zonder eigen inkomen wijkt af van het toewijzingsbeleid."
   },
   {
    "titel": "Tijdelijke overgangsperiode van 6 maanden",
    "tekst": "Compromis, biedt ademruimte.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": 1
     }
    },
    "uitleg": "Het gezin krijgt ademruimte in een moeilijke periode."
   },
   {
    "titel": "Contract beëindigen volgens de regels",
    "tekst": "Consequent, hard voor de zoon.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "comp": 1
     },
     "geld": 2
    },
    "uitleg": "De zoon verliest vlak na het overlijden ook nog zijn huis. Het toewijzingsbeleid wordt consequent toegepast.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Menselijkheid in verdriet versus consequent beleid. Deze zoon zijn hele leven laten blijven voelt logisch, maar het beleid is er niet voor niets.",
  "en": {
   "titel": "The grieving family",
   "tekst": "A tenant passes away; the live-in, just-adult son has lived there his whole life but has no income of his own. The family wants him to stay.",
   "spanning": "Humanity amid grief versus consistent policy. Letting this son, who has lived there his whole life, stay feels only natural, but the policy exists for a reason.",
   "opties": [
    {
     "titel": "Transfer the lease to the son",
     "tekst": "Humane, departs from policy.",
     "uitleg": "The son can stay in the only home he's ever known. Transferring the lease without his own income departs from allocation policy."
    },
    {
     "titel": "A temporary 6-month transition",
     "tekst": "A compromise, some breathing room.",
     "uitleg": "The family gets breathing room in a difficult time."
    },
    {
     "titel": "End the lease per the rules",
     "tekst": "Consistent, hard on the son.",
     "uitleg": "The son loses his home right after the bereavement, too. Allocation policy is applied consistently."
    }
   ]
  }
 },
 {
  "id": "N10",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "Het verwilderde groene dak",
  "tekst": "Twintig complexen kregen vijf jaar geleden groene daken voor de biodiversiteit, maar zonder onderhoudscontract zijn ze nu overwoekerd en lekken enkele daken.",
  "beeld": "duurzaam-2",
  "opties": [
   {
    "titel": "Volledig onderhoudscontract afsluiten",
    "tekst": "Structureel, kost jaarlijks.",
    "effect": {
     "geld": -5,
     "pijlers": {
      "dur": 1,
      "fin": -1
     },
     "label": 1
    },
    "uitleg": "De groene daken blijven structureel bijdragen aan de biodiversiteit. Een jaarlijks onderhoudscontract kost blijvend geld."
   },
   {
    "titel": "Alleen de lekkende daken herstellen",
    "tekst": "Symptoombestrijding.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "dur": -1
     }
    },
    "uitleg": "De overwoekering en het onderliggende probleem blijven bestaan."
   },
   {
    "titel": "Groene daken verwijderen",
    "tekst": "Simpel maar een stap terug.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "dur": -2,
      "fin": 1
     }
    },
    "uitleg": "De investering in biodiversiteit van vijf jaar geleden gaat verloren. Geen onderhoudskosten meer voor de groene daken."
   }
  ],
  "spanning": "Het duurzaamheidsdoel eren versus onvoorziene structurele kosten. De groene daken waren een mooi idee, maar niemand begrootte het onderhoud.",
  "en": {
   "titel": "The overgrown green roof",
   "tekst": "Twenty complexes got green roofs for biodiversity five years ago, but without a maintenance contract they're now overgrown, and some leak.",
   "spanning": "Honouring the sustainability goal versus unforeseen structural costs. The green roofs were a nice idea, but nobody budgeted for the upkeep.",
   "opties": [
    {
     "titel": "Sign a full maintenance contract",
     "tekst": "Structural, costs annually.",
     "uitleg": "The green roofs keep contributing structurally to biodiversity. A yearly maintenance contract costs money on an ongoing basis."
    },
    {
     "titel": "Only fix the leaking roofs",
     "tekst": "Treats the symptom.",
     "uitleg": "The overgrowth and underlying problem remain."
    },
    {
     "titel": "Remove the green roofs",
     "tekst": "Simple, but a step backward.",
     "uitleg": "The five-year-old investment in biodiversity is lost. No more maintenance costs for the green roofs."
    }
   ]
  }
 },
 {
  "id": "N11",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "De chatbot met verkeerd advies",
  "tekst": "Jullie nieuwe klantenservice-chatbot blijkt huurders al weken verkeerd te informeren over betalingsregelingen, wat tot onterechte aanmaningen leidde.",
  "beeld": "digitaal-2",
  "opties": [
   {
    "titel": "Uitzetten, alles handmatig herstellen",
    "tekst": "Grondig, arbeidsintensief.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "sat": 1,
      "comp": 1
     }
    },
    "uitleg": "Elke gedupeerde huurder krijgt het probleem persoonlijk rechtgezet. Onterechte aanmaningen worden volledig en aantoonbaar hersteld."
   },
   {
    "titel": "Bijstellen, alleen actieve klachten oplossen",
    "tekst": "Sneller, minder volledig.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -1
     }
    },
    "uitleg": "Huurders die niet klagen, blijven met een fout dossier zitten."
   },
   {
    "titel": "Stilzwijgend herstellen, geen ruchtbaarheid",
    "tekst": "Risicovol als het uitkomt.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "sat": -1,
      "fin": 1
     }
    },
    "uitleg": "Een bekende fout niet melden aan getroffen huurders is niet transparant. Als het uitkomt, voelt het voor huurders als verzwijgen.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Grondig herstel versus stil de schade beperken. Alles uitzetten en handmatig herstellen is eerlijk naar huurders, maar kost veel capaciteit.",
  "en": {
   "titel": "The chatbot with bad advice",
   "tekst": "Your new customer-service chatbot has been misinforming tenants about payment plans for weeks, leading to unjust reminder notices.",
   "spanning": "Thorough repair versus quietly limiting the damage. Turning it off and fixing everything by hand is fair to tenants, but costs a lot of capacity.",
   "opties": [
    {
     "titel": "Turn it off, fix everything by hand",
     "tekst": "Thorough, labour-intensive.",
     "uitleg": "Every affected tenant gets the issue personally corrected. Unjust reminder notices are fully and demonstrably fixed."
    },
    {
     "titel": "Adjust it, only fix active complaints",
     "tekst": "Faster, less complete.",
     "uitleg": "Tenants who don't complain are left with an incorrect file."
    },
    {
     "titel": "Quietly fix it, no publicity",
     "tekst": "Risky if it comes out.",
     "uitleg": "Not disclosing a known error to affected tenants isn't transparent. If it comes out, it feels like a cover-up to tenants."
    }
   ]
  }
 },
 {
  "id": "N12",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "De lege plint",
  "tekst": "Twintig commerciële ruimtes in de plint van een groot complex staan al twee jaar leeg. Een investeerder biedt een lage maar gegarandeerde huur voor twintig jaar.",
  "beeld": "N12-lege-plint",
  "opties": [
   {
    "titel": "Direct tekenen, lage maar zekere huur",
    "tekst": "Zekerheid, lage opbrengst.",
    "effect": {
     "geld": 3,
     "pijlers": {
      "fin": -1
     }
    },
    "uitleg": "De lage huur levert op termijn minder op dan een betere huurder."
   },
   {
    "titel": "Wachten op een betere huurder",
    "tekst": "Kans op beter, langer leegstandsverlies.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "fin": 1
     }
    },
    "uitleg": "Een betere huurder kan op termijn meer huur opleveren."
   },
   {
    "titel": "Ombouwen tot sociale voorzieningen",
    "tekst": "Maatschappelijke winst, geen huur.",
    "effect": {
     "geld": -4,
     "pijlers": {
      "sat": 2,
      "fin": -1
     }
    },
    "uitleg": "Bewoners krijgen een voorziening waar ze echt iets aan hebben. Sociale voorzieningen leveren geen huurinkomsten op."
   }
  ],
  "spanning": "Financieel rendement versus maatschappelijke waarde. Een lage huur is zeker geld, maar een sociale voorziening levert iets op dat niet in euro's uit te drukken is.",
  "en": {
   "titel": "The empty ground floor",
   "tekst": "Twenty commercial units in a large complex's ground floor have been empty for two years. An investor offers a low but guaranteed rent for twenty years.",
   "spanning": "Financial return versus social value. A low rent is guaranteed money, but a social facility delivers something you can't put a euro sign on.",
   "opties": [
    {
     "titel": "Sign now, low but certain rent",
     "tekst": "Certainty, low return.",
     "uitleg": "The low rent yields less over time than a better tenant would."
    },
    {
     "titel": "Wait for a better tenant",
     "tekst": "Chance of better, longer vacancy loss.",
     "uitleg": "A better tenant could yield more rent over time."
    },
    {
     "titel": "Convert to social facilities",
     "tekst": "Social gain, no rent.",
     "uitleg": "Residents get a facility they actually benefit from. Social facilities generate no rent income."
    }
   ]
  }
 },
 {
  "id": "N13",
  "soort": "opdracht",
  "categorie": "veiligheid",
  "titel": "De keukenbrand",
  "tekst": "Een keukenbrand door een defecte wasdroger richt grote schade aan in een portiek van acht woningen. De verzekering dekt niet alles; bewoners zitten voorlopig in hotels.",
  "beeld": "veiligheid-1",
  "opties": [
   {
    "titel": "Volledig voorschieten, later verhalen",
    "tekst": "Bewoners ontzien, onzeker verhaal.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "sat": 2
     },
     "onderhoud": -1
    },
    "uitleg": "Bewoners hoeven niet te wachten op de verzekering om weer thuis te wonen."
   },
   {
    "titel": "Wachten op de verzekeringsuitkering",
    "tekst": "Veilig financieel, lange hotelperiode.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -2
     }
    },
    "uitleg": "Bewoners zitten onnodig lang in een hotel."
   },
   {
    "titel": "Versneld noodherstel, kort verblijf",
    "tekst": "Snel, duurder per saldo.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 1,
      "fin": -1
     }
    },
    "uitleg": "Bewoners zijn sneller weer thuis dan bij de verzekeringsroute. Versneld herstel is duurder dan de reguliere aanpak."
   }
  ],
  "spanning": "Bewoners snel weer thuis versus financiële onzekerheid. Voorschieten helpt nu, maar niemand weet zeker wat de verzekering straks alsnog vergoedt.",
  "alleenFlat": true,
  "en": {
   "titel": "The kitchen fire",
   "tekst": "A kitchen fire from a faulty dryer causes major damage to a stairwell of eight homes. Insurance doesn't cover everything; residents are in hotels for now.",
   "spanning": "Getting residents home fast versus financial uncertainty. Advancing the cost helps now, but nobody's sure yet what the insurer will ultimately cover.",
   "opties": [
    {
     "titel": "Advance the full cost, claim it back later",
     "tekst": "Spares residents, uncertain recovery.",
     "uitleg": "Residents don't have to wait for insurance to be home again."
    },
    {
     "titel": "Wait for the insurance payout",
     "tekst": "Financially safe, a long hotel stay.",
     "uitleg": "Residents are stuck in a hotel unnecessarily long."
    },
    {
     "titel": "Accelerated emergency repair, short stay",
     "tekst": "Fast, costs more overall.",
     "uitleg": "Residents are home sooner than via the insurance route. Accelerated repair costs more than the regular approach."
    }
   ]
  }
 },
 {
  "id": "N14",
  "soort": "opdracht",
  "categorie": "toewijzing",
  "titel": "De discriminatieklacht",
  "tekst": "Een mysteryonderzoek van een lokale krant suggereert dat woningzoekenden met een niet-Nederlandse achternaam vaker worden afgewezen. Het onderzoek is niet waterdicht, maar de suggestie is er.",
  "beeld": "N14-discriminatieklacht",
  "opties": [
   {
    "titel": "Extern vervolgonderzoek + trainingstraject",
    "tekst": "Grondig, kost tijd en geld.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "comp": 2
     }
    },
    "uitleg": "Onafhankelijk onderzoek en training tonen aantoonbaar de wil om het uit te sluiten."
   },
   {
    "titel": "Eigen interne check, geen extern onderzoek",
    "tekst": "Sneller, minder geloofwaardig.",
    "effect": {
     "geld": -2
    }
   },
   {
    "titel": "De methodologie publiekelijk betwisten",
    "tekst": "Verdedigend, riskant.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "sat": -1,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Het onderzoek weerleggen zonder eigen onderzoek overtuigt niet. Verdedigend reageren op een ernstige suggestie voelt voor huurders ongepast.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Geloofwaardig zelfonderzoek versus je verdedigen. Het onderzoek is niet waterdicht, maar publiekelijk verweer kan defensief overkomen, ook als je gelijk hebt.",
  "en": {
   "titel": "The discrimination complaint",
   "tekst": "A local newspaper's mystery-shopper investigation suggests applicants with a non-Dutch surname are rejected more often. The study isn't airtight, but the suggestion is out there.",
   "spanning": "Credible self-investigation versus defending yourself. The study isn't airtight, but a public rebuttal can look defensive, even if you're right.",
   "opties": [
    {
     "titel": "External follow-up study + training",
     "tekst": "Thorough, costs time and money.",
     "uitleg": "Independent research and training demonstrably show the will to rule it out."
    },
    {
     "titel": "Your own internal check only",
     "tekst": "Faster, less credible."
    },
    {
     "titel": "Publicly dispute the methodology",
     "tekst": "Defensive, risky.",
     "uitleg": "Disputing the study without your own research isn't convincing. Reacting defensively to a serious suggestion feels inappropriate to tenants."
    }
   ]
  }
 },
 {
  "id": "N15",
  "soort": "opdracht",
  "categorie": "zorg",
  "titel": "De verzamelaar",
  "tekst": "Bij een noodzakelijke keuring blijkt een huurder de woning volledig te hebben volgestouwd met spullen. Brandgevaar is reëel, maar de huurder heeft duidelijk hulp nodig, geen straf.",
  "beeld": "N15-verzamelaar",
  "opties": [
   {
    "titel": "Zorgtraject + gefaseerd opruimen",
    "tekst": "Zorgvuldig, traag proces.",
    "effect": {
     "geld": -4,
     "pijlers": {
      "sat": 1,
      "comp": 1
     }
    },
    "uitleg": "De huurder krijgt hulp in plaats van alleen een sanctie. Het brandgevaar wordt alsnog stap voor stap weggenomen."
   },
   {
    "titel": "Ontruiming wegens brandgevaar",
    "tekst": "Snel veilig, hard middel.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 1,
      "sat": -2
     }
    },
    "uitleg": "Het directe brandgevaar wordt onmiddellijk weggenomen. Ontruiming voelt als een straf voor iemand die eigenlijk hulp nodig heeft."
   },
   {
    "titel": "Waarschuwen, zelf laten opruimen",
    "tekst": "Goedkoop, risico blijft.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "fin": 1
     }
    },
    "uitleg": "Een reëel brandgevaar wordt niet actief weggenomen."
   }
  ],
  "spanning": "Veiligheid nu versus zorg en tijd. Brandgevaar vraagt om snel handelen, maar deze huurder heeft duidelijk hulp nodig, geen straf.",
  "en": {
   "titel": "The hoarder",
   "tekst": "A necessary inspection shows a tenant has completely packed the home with belongings. Fire risk is real, but the tenant clearly needs help, not punishment.",
   "spanning": "Safety now versus care and time. Fire risk calls for quick action, but this tenant clearly needs help, not punishment.",
   "opties": [
    {
     "titel": "Care plan + phased clean-up",
     "tekst": "Careful, a slow process.",
     "uitleg": "The tenant gets help instead of just a sanction. The fire risk still gets addressed step by step."
    },
    {
     "titel": "Evict due to fire risk",
     "tekst": "Fast and safe, a hard measure.",
     "uitleg": "The immediate fire risk is removed right away. Eviction feels like a punishment for someone who actually needs help."
    },
    {
     "titel": "Warn them, let them clean up themselves",
     "tekst": "Cheap, risk remains.",
     "uitleg": "A real fire risk isn't actively removed."
    }
   ]
  }
 },
 {
  "id": "N16",
  "soort": "opdracht",
  "categorie": "duurzaam",
  "titel": "Het windpark naast de wijk",
  "tekst": "Een energiecoöperatie vraagt of jullie meedoen in een windpark vlak bij een van jullie wijken. Bewoners zijn verdeeld: lagere energielasten tegenover horizonvervuiling.",
  "beeld": "N16-windpark",
  "opties": [
   {
    "titel": "Volledig instappen als investeerder",
    "tekst": "Grote impact, hoog risico.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "dur": 2
     },
     "label": 2
    },
    "uitleg": "Grootschalige investering levert een fors duurzaam energie-aandeel op."
   },
   {
    "titel": "Alleen meedoen als afnemer",
    "tekst": "Kleiner voordeel, veiliger.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "dur": 1
     },
     "label": 1
    },
    "uitleg": "Afname van windenergie draagt beperkt bij aan verduurzaming."
   },
   {
    "titel": "Niet meedoen",
    "tekst": "Bewoners tevreden, kans gemist.",
    "effect": {
     "pijlers": {
      "dur": -1,
      "sat": 1
     }
    },
    "uitleg": "Een kans om bij te dragen aan duurzame energie gaat voorbij. Bewoners die tegen het windpark waren, zijn tevreden."
   }
  ],
  "spanning": "Duurzaamheidsambitie versus draagvlak bij bewoners. Lagere energielasten klinken goed, maar niet iedereen wil een ander uitzicht ervoor terug.",
  "en": {
   "titel": "The wind farm next door",
   "tekst": "An energy cooperative asks if you'll invest in a wind farm near one of your neighbourhoods. Residents are split: lower energy bills versus a spoiled view.",
   "spanning": "Sustainability ambition versus resident support. Lower energy bills sound good, but not everyone wants a changed view in return.",
   "opties": [
    {
     "titel": "Invest fully",
     "tekst": "Big impact, high risk.",
     "uitleg": "Large-scale investment delivers a substantial share of clean energy."
    },
    {
     "titel": "Join only as an off-taker",
     "tekst": "Smaller upside, safer.",
     "uitleg": "Buying wind energy contributes only modestly to sustainability."
    },
    {
     "titel": "Don't participate",
     "tekst": "Residents pleased, a missed chance.",
     "uitleg": "A chance to contribute to clean energy passes by. Residents who opposed the wind farm are satisfied."
    }
   ]
  }
 },
 {
  "id": "N17",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "Het vergeten systeem",
  "tekst": "Een verouderd, allang 'tijdelijk' extern systeem voor de klantenservice blijkt al maanden onbeveiligd toegankelijk vanaf het internet. Niemand weet hoeveel data al is bekeken.",
  "beeld": "digitaal-3",
  "opties": [
   {
    "titel": "Direct offline halen, groot onderzoek",
    "tekst": "Grondig, ontwricht de dienstverlening.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "comp": 2
     }
    },
    "uitleg": "Een onbeveiligd, maandenlang open systeem wordt grondig en aantoonbaar afgesloten."
   },
   {
    "titel": "Snel patchen, geen verder onderzoek",
    "tekst": "Praktisch, onzekerheid blijft.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": -1
     }
    },
    "uitleg": "Zonder onderzoek blijft onduidelijk hoeveel data al is ingezien."
   },
   {
    "titel": "Laten draaien tot vervanging klaar is",
    "tekst": "Gemakzuchtig, groot risico.",
    "effect": {
     "pijlers": {
      "comp": -3,
      "sat": -1,
      "fin": 1
     },
     "geld": 2
    },
    "uitleg": "Een bekend beveiligingslek laten voortbestaan is een ernstige nalatigheid. Huurdersdata blijft onnodig lang onveilig toegankelijk.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Grondigheid versus dienstverlening laten doorlopen. Het systeem staat al maanden open; offline halen is veilig, maar ontwricht de klantenservice per direct.",
  "en": {
   "titel": "The forgotten system",
   "tekst": "An outdated, long-'temporary' external customer-service system turns out to have been unsecured and reachable from the internet for months. Nobody knows how much data was seen.",
   "spanning": "Thoroughness versus keeping the service running. The system has been exposed for months; taking it offline is safe, but disrupts customer service immediately.",
   "opties": [
    {
     "titel": "Take it offline immediately, full investigation",
     "tekst": "Thorough, disrupts service.",
     "uitleg": "An unsecured system, open for months, is thoroughly and demonstrably shut down."
    },
    {
     "titel": "Patch it quickly, no further investigation",
     "tekst": "Practical, uncertainty remains.",
     "uitleg": "Without investigation, it stays unclear how much data was seen."
    },
    {
     "titel": "Keep it running until the replacement is ready",
     "tekst": "Complacent, big risk.",
     "uitleg": "Letting a known security gap persist is a serious failure. Tenant data stays needlessly exposed for longer."
    }
   ]
  }
 },
 {
  "id": "N18",
  "soort": "opdracht",
  "categorie": "financien",
  "titel": "De erfpachtclausule",
  "tekst": "Bij honderd woningen blijkt de erfpachtcanon dit jaar fors te worden herzien, met terugwerkende kracht tot vijf jaar. De gemeente wijst niet mee.",
  "beeld": "financien-4",
  "opties": [
   {
    "titel": "Bezwaar aantekenen en procederen",
    "tekst": "Kan lonen, kost tijd en onzekerheid.",
    "effect": {
     "geld": -5,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "Een juridisch bezwaar toetst zorgvuldig of de herziening wel klopt."
   },
   {
    "titel": "Betalen en doorberekenen in de huur",
    "tekst": "Snel opgelost, huurders boos.",
    "effect": {
     "geld": 2,
     "pijlers": {
      "sat": -2
     }
    },
    "uitleg": "Huurders draaien direct op voor een canonverhoging die zij niet veroorzaakt hebben.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   },
   {
    "titel": "Betalen uit eigen reserves",
    "tekst": "Huurders ontzien, forse aderlating.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "sat": 1
     }
    },
    "uitleg": "Huurders merken niets van de hogere erfpachtcanon."
   }
  ],
  "spanning": "Juridisch gelijk halen versus de rekening neerleggen. Procederen kost tijd en onzekerheid; ondertussen moet iemand de canon toch echt betalen.",
  "en": {
   "titel": "The ground-lease clause",
   "tekst": "For a hundred homes, the ground-lease fee is being sharply revised this year, retroactive five years. The municipality won't share the cost.",
   "spanning": "Winning the legal argument versus placing the bill. Litigating costs time and certainty; meanwhile someone still has to actually pay the fee.",
   "opties": [
    {
     "titel": "File an objection and litigate",
     "tekst": "Could pay off, costs time and certainty.",
     "uitleg": "A legal objection carefully tests whether the revision is even valid."
    },
    {
     "titel": "Pay and pass it on in the rent",
     "tekst": "Quickly resolved, tenants angry.",
     "uitleg": "Tenants directly bear a fee increase they didn't cause."
    },
    {
     "titel": "Pay from your own reserves",
     "tekst": "Spares tenants, a big hit.",
     "uitleg": "Tenants notice nothing of the higher ground-lease fee."
    }
   ]
  }
 },
 {
  "id": "N19",
  "soort": "opdracht",
  "categorie": "veiligheid",
  "titel": "De onbereikbare lift",
  "tekst": "De enige lift in een seniorencomplex van twaalf verdiepingen is defect en onderdelen zijn zes weken leverbaar. Bewoners boven de vierde verdieping zitten praktisch vast.",
  "beeld": "onderhoud-4",
  "opties": [
   {
    "titel": "Spoedimport van onderdelen",
    "tekst": "Snel opgelost, hoge kosten.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "sat": 2
     },
     "onderhoud": -1
    },
    "uitleg": "Bewoners boven de vierde verdieping zijn snel weer mobiel."
   },
   {
    "titel": "Tijdelijke hulpdienst regelen",
    "tekst": "Redelijke overbrugging.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Bewoners krijgen een redelijke overbrugging tot de lift het weer doet."
   },
   {
    "titel": "Wachten op reguliere levering",
    "tekst": "Goedkoop, zware impact op bewoners.",
    "effect": {
     "pijlers": {
      "sat": -3,
      "fin": 1
     },
     "onderhoud": 1,
     "geld": 2
    },
    "uitleg": "Bewoners boven de vierde verdieping zitten wekenlang vast.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-schade",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Snel en duur versus goedkoop en zwaar voor bewoners. Senioren op de hoge verdiepingen zitten letterlijk vast zolang de lift stilstaat.",
  "alleenFlat": true,
  "en": {
   "titel": "The unreachable elevator",
   "tekst": "The only lift in a twelve-storey senior complex is broken and parts take six weeks to arrive. Residents above the fourth floor are practically stuck.",
   "spanning": "Fast and expensive versus cheap and hard on residents. Seniors on the upper floors are literally stuck as long as the lift is down.",
   "opties": [
    {
     "titel": "Emergency import of parts",
     "tekst": "Fixed fast, expensive.",
     "uitleg": "Residents above the fourth floor are mobile again quickly."
    },
    {
     "titel": "Arrange a temporary help service",
     "tekst": "A reasonable bridge.",
     "uitleg": "Residents get a reasonable bridge until the lift works again."
    },
    {
     "titel": "Wait for the regular delivery",
     "tekst": "Cheap, hard on residents.",
     "uitleg": "Residents above the fourth floor are stuck for weeks."
    }
   ]
  }
 },
 {
  "id": "N20",
  "soort": "opdracht",
  "categorie": "wooncrisis",
  "titel": "Inkomensverlies na scheiding",
  "tekst": "Een huurder is net gescheiden en kan de eengezinswoning niet meer op eigen inkomen betalen, maar wil er voor de kinderen kunnen blijven wonen.",
  "beeld": "wooncrisis-3",
  "opties": [
   {
    "titel": "Tijdelijke huurkorting toekennen",
    "tekst": "Steun nu, precedentwerking.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": 2
     }
    },
    "uitleg": "Het gezin kan in de vertrouwde woning blijven wonen."
   },
   {
    "titel": "Actief bemiddelen naar kleinere woning",
    "tekst": "Lost het structureel op, kost begeleiding.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "De woning wordt weer passend bij het nieuwe inkomen."
   },
   {
    "titel": "Reguliere regels toepassen",
    "tekst": "Consequent, hard voor het gezin.",
    "effect": {
     "pijlers": {
      "sat": -2,
      "comp": 1
     },
     "geld": 2
    },
    "uitleg": "Het gezin moet verhuizen boven op een toch al zware periode. De regels worden voor iedereen gelijk toegepast.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-klacht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Steun in een moeilijke periode versus precedentwerking. Een korting helpt dit gezin nu, maar opent de vraag: wie krijgt straks ook korting?",
  "en": {
   "titel": "Income loss after divorce",
   "tekst": "A tenant has just divorced and can no longer afford the family home on their own income, but wants to stay for the children's sake.",
   "spanning": "Support in a hard time versus setting a precedent. A discount helps this family now, but raises the question: who else gets one next?",
   "opties": [
    {
     "titel": "Grant a temporary rent reduction",
     "tekst": "Support now, sets a precedent.",
     "uitleg": "The family can stay in the home they know."
    },
    {
     "titel": "Actively broker a move to a smaller home",
     "tekst": "A structural fix, needs guidance.",
     "uitleg": "The home becomes a fit again for the new income level."
    },
    {
     "titel": "Apply the regular rules",
     "tekst": "Consistent, hard on the family.",
     "uitleg": "The family has to move on top of an already hard time. The rules are applied equally for everyone."
    }
   ]
  }
 },
 {
  "id": "N21",
  "soort": "opdracht",
  "categorie": "sociaal",
  "titel": "De klokkenluider",
  "tekst": "Een medewerker meldt intern dat een leidinggevende structureel onderhoudsbudget verkeerd labelt om targets te halen. Onderzoek kan het teamvertrouwen schaden; negeren kan groter escaleren.",
  "beeld": "N21-klokkenluider",
  "opties": [
   {
    "titel": "Onafhankelijk onderzoek starten",
    "tekst": "Zuiver, spanning in het team.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "comp": 2,
      "sat": -1
     }
    },
    "uitleg": "Een onafhankelijk onderzoek toont aantoonbaar aan wat er precies gebeurd is. Onderzoek naar een leidinggevende zorgt voor spanning in het team."
   },
   {
    "titel": "Intern, informeel gesprek",
    "tekst": "Snel, minder grondig.",
    "effect": {
     "geld": -2
    }
   },
   {
    "titel": "Melding wegwuiven",
    "tekst": "Rust nu, risico later.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "fin": 1
     }
    },
    "uitleg": "Een concrete melding van fraude wordt genegeerd.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-toezicht",
     "naBeurten": 2
    }
   }
  ],
  "spanning": "Integriteit versus teamvertrouwen. Een onderzoek is zuiver, maar kan het vertrouwen binnen het team juist onder druk zetten.",
  "en": {
   "titel": "The whistleblower",
   "tekst": "An employee reports internally that a manager is systematically mislabelling maintenance budget to hit targets. Investigating may damage team trust; ignoring it may escalate further.",
   "spanning": "Integrity versus team trust. An investigation is the clean choice, but can itself put trust within the team under pressure.",
   "opties": [
    {
     "titel": "Start an independent investigation",
     "tekst": "Clean, tension in the team.",
     "uitleg": "An independent investigation demonstrably shows what actually happened. Investigating a manager creates tension within the team."
    },
    {
     "titel": "An informal internal conversation",
     "tekst": "Fast, less thorough."
    },
    {
     "titel": "Wave off the report",
     "tekst": "Calm now, risk later.",
     "uitleg": "A concrete fraud report is ignored."
    }
   ]
  }
 },
 {
  "id": "N22",
  "soort": "opdracht",
  "categorie": "digitaal",
  "titel": "Het voorspellende algoritme",
  "tekst": "De gemeente vraagt jullie woningdata te delen voor een algoritme dat 'kwetsbare wijken' moet voorspellen. Het doel is goed, maar het risico op stigmatisering van bewoners is reëel.",
  "beeld": "digitaal-4",
  "opties": [
   {
    "titel": "Volledig meewerken, data delen",
    "tekst": "Behulpzaam, privacyrisico.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 1,
      "sat": -1
     }
    },
    "uitleg": "Meewerken aan de gemeente-vraag toont goede samenwerking. Bewoners lopen risico op stigmatisering door het delen van hun data."
   },
   {
    "titel": "Alleen geanonimiseerde, samengevoegde data",
    "tekst": "Balans tussen meewerken en privacy.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "comp": 1
     }
    },
    "uitleg": "Meewerken zonder herleidbare data beschermt de privacy van bewoners."
   },
   {
    "titel": "Niet meewerken",
    "tekst": "Privacy voorop, gemeente teleurgesteld.",
    "effect": {
     "pijlers": {
      "comp": -1,
      "sat": 1
     }
    },
    "uitleg": "De gemeente krijgt niet de gevraagde medewerking. Bewoners lopen geen risico op stigmatisering door hun data."
   }
  ],
  "spanning": "Een goed doel dienen versus het risico van stigmatisering. De gemeente wil helpen, maar data over 'kwetsbare wijken' kan tegen bewoners gebruikt worden.",
  "en": {
   "titel": "The predictive algorithm",
   "tekst": "The municipality asks you to share housing data for an algorithm meant to predict 'vulnerable neighbourhoods'. The goal is good, but the risk of stigmatising residents is real.",
   "spanning": "Serving a good cause versus the risk of stigma. The municipality means well, but data on 'vulnerable neighbourhoods' can end up working against residents.",
   "opties": [
    {
     "titel": "Cooperate fully, share the data",
     "tekst": "Helpful, a privacy risk.",
     "uitleg": "Cooperating with the municipality's request shows good collaboration. Residents risk stigmatisation from their data being shared."
    },
    {
     "titel": "Share only anonymised, aggregated data",
     "tekst": "A balance of cooperation and privacy.",
     "uitleg": "Cooperating without traceable data protects residents' privacy."
    },
    {
     "titel": "Don't cooperate",
     "tekst": "Privacy first, municipality disappointed.",
     "uitleg": "The municipality doesn't get the cooperation it asked for. Residents run no risk of stigmatisation from their data."
    }
   ]
  }
 },
 {
  "id": "S",
  "soort": "shock",
  "categorie": "veiligheid",
  "titel": "Constructieve gebreken",
  "tekst": "Bij een periodieke inspectie blijken de galerijen van een jaren-60-flat constructief onveilig. Dertig woningen hebben per direct herstel nodig. Uitstel is geen optie zonder de veiligheid van bewoners op het spel te zetten.",
  "beeld": "shock-1",
  "opties": [
   {
    "titel": "Direct herstellen",
    "tekst": "Uit eigen middelen.",
    "effect": {
     "geld": -6
    }
   },
   {
    "titel": "Geborgde lening (WSW)",
    "tekst": "Lenen met borging van het WSW.",
    "effect": {
     "geld": -6,
     "pijlers": {
      "comp": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Financiering via het WSW toont zorgvuldige, verantwoorde financiering."
   },
   {
    "titel": "Gefaseerd",
    "tekst": "Galerijen deels afsluiten.",
    "effect": {
     "geld": -3,
     "pijlers": {
      "sat": -2,
      "comp": -2
     }
    },
    "uitleg": "Afgesloten galerijen zijn een langdurig ongemak voor bewoners. Gefaseerd herstel bij een veiligheidsrisico is geen voortvarende aanpak."
   }
  ],
  "alleenFlat": true,
  "en": {
   "titel": "Structural defects",
   "tekst": "A periodic inspection reveals the galleries of a 1960s block are structurally unsafe. Thirty homes need immediate repair. Delay is not an option without risking residents' safety.",
   "opties": [
    {
     "titel": "Repair now",
     "tekst": "From own funds."
    },
    {
     "titel": "Guaranteed loan (WSW)",
     "tekst": "Borrow with a WSW guarantee.",
     "uitleg": "Financing via the WSW shows careful, responsible funding."
    },
    {
     "titel": "Phased",
     "tekst": "Partly close galleries.",
     "uitleg": "Closed-off galleries are a prolonged inconvenience for residents. Phased repair of a safety risk isn't a decisive approach."
    }
   ]
  }
 },
 {
  "id": "S2",
  "soort": "shock",
  "categorie": "onderhoud",
  "titel": "Wateroverlast in het trappenhuis",
  "tekst": "Midden in de nacht barst een hoofdleiding in de kelder van een complex met veertig woningen. Het trappenhuis staat blank en het water blijft stijgen. Bewoners kunnen niet via de voordeur naar buiten.",
  "beeld": "shock-waterlekkage-trappenhuis",
  "opties": [
   {
    "titel": "Noodploeg direct oproepen",
    "tekst": "Snel gestopt, dure nachttarieven.",
    "effect": {
     "geld": -9,
     "pijlers": {
      "sat": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Het probleem wordt dezelfde nacht nog opgelost."
   },
   {
    "titel": "Hoofdkraan dicht, wachten tot ochtend",
    "tekst": "Goedkoper, water blijft een nacht staan.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -2
     }
    },
    "uitleg": "Bewoners zitten een hele nacht met een ondergelopen trappenhuis."
   },
   {
    "titel": "Bewoners vragen zelf te hozen",
    "tekst": "Gratis, kans op schimmel en vervolgschade.",
    "effect": {
     "pijlers": {
      "sat": -3,
      "comp": -1,
      "fin": 1
     },
     "onderhoud": 1
    },
    "uitleg": "Bewoners worden aan hun lot overgelaten bij een acute lekkage. Een waterschade zelf laten oplossen is geen adequaat beheer.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-schade",
     "naBeurten": 2
    }
   }
  ],
  "alleenFlat": true,
  "en": {
   "titel": "Water damage in the stairwell",
   "tekst": "In the middle of the night a main pipe bursts in the basement of a forty-home complex. The stairwell is flooded and the water keeps rising. Residents can't get out through the front door.",
   "opties": [
    {
     "titel": "Call an emergency crew immediately",
     "tekst": "Stopped fast, expensive night rates.",
     "uitleg": "The problem is solved that same night."
    },
    {
     "titel": "Shut off the main valve, wait until morning",
     "tekst": "Cheaper, water sits overnight.",
     "uitleg": "Residents deal with a flooded stairwell all night."
    },
    {
     "titel": "Ask residents to bail it out themselves",
     "tekst": "Free, risk of mould and further damage.",
     "uitleg": "Residents are left to fend for themselves during an acute leak. Letting residents handle water damage themselves isn't adequate management."
    }
   ]
  }
 },
 {
  "id": "S3",
  "soort": "shock",
  "categorie": "veiligheid",
  "titel": "Scheur in het balkon",
  "tekst": "Een bewoner belt in paniek: er was 's nachts een luide knal en er loopt nu een brede scheur door de balkonvloer. Een inspecteur ter plaatse durft niet te garanderen dat het balkon het houdt.",
  "beeld": "shock-balkon-scheur",
  "opties": [
   {
    "titel": "Balkon per direct afsluiten en meteen laten herstellen",
    "tekst": "Veilig, snel ingepland herstel is duur.",
    "effect": {
     "geld": -7,
     "pijlers": {
      "comp": 1
     },
     "onderhoud": -1
    },
    "uitleg": "Een mogelijk onveilig balkon wordt direct en aantoonbaar veiliggesteld."
   },
   {
    "titel": "Alleen afzetten, herstel inplannen bij de volgende ronde",
    "tekst": "Voorzichtig, bewoner zit weken zonder balkon.",
    "effect": {
     "geld": -2,
     "pijlers": {
      "sat": -1
     }
    },
    "uitleg": "De bewoner zit wekenlang zonder bruikbaar balkon."
   },
   {
    "titel": "Bewoner vragen zelf voorzichtig te zijn, later beoordelen",
    "tekst": "Geen kosten nu, onverantwoord risico.",
    "effect": {
     "pijlers": {
      "comp": -2,
      "sat": -1,
      "fin": 1
     },
     "onderhoud": 1
    },
    "uitleg": "Een mogelijk onveilige constructie laten hangen is een ernstig risico. De bewoner krijgt geen zekerheid over de veiligheid van zijn eigen balkon.",
    "risico": {
     "kans": 0.4,
     "vervolg": "adder-schade",
     "naBeurten": 2
    }
   }
  ],
  "alleenFlat": true,
  "en": {
   "titel": "Crack in the balcony",
   "tekst": "A resident calls in a panic: there was a loud bang overnight and now a wide crack runs across the balcony floor. An inspector on site won't guarantee the balcony will hold.",
   "opties": [
    {
     "titel": "Close it off immediately and repair right away",
     "tekst": "Safe, fast-tracked repair is costly.",
     "uitleg": "A potentially unsafe balcony is made safe immediately and demonstrably."
    },
    {
     "titel": "Just cordon it off, schedule repair next round",
     "tekst": "Cautious, resident goes weeks without a balcony.",
     "uitleg": "The resident goes weeks without a usable balcony."
    },
    {
     "titel": "Ask the resident to be careful, assess later",
     "tekst": "No cost now, an irresponsible risk.",
     "uitleg": "Leaving a potentially unsafe structure as-is is a serious risk. The resident gets no certainty about their own balcony's safety."
    }
   ]
  }
 },
 {
  "id": "K1",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Snelle verhuur",
  "tekst": "Een woning is razendsnel opnieuw verhuurd.",
  "beeld": "kans-goed-3",
  "effect": {
   "geld": 3
  },
  "en": {
   "titel": "Quick re-let",
   "tekst": "A home is re-let remarkably fast."
  }
 },
 {
  "id": "K2",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Subsidie eerder binnen",
  "tekst": "Een subsidie wordt eerder uitgekeerd.",
  "beeld": "kans-goed-4",
  "effect": {
   "geld": 2,
   "pijlers": {
    "dur": 1
   }
  },
  "en": {
   "titel": "Subsidy early",
   "tekst": "A subsidy is paid out sooner."
  }
 },
 {
  "id": "K3",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Lovend huurderspanel",
  "tekst": "Het huurderspanel is lovend in de media.",
  "beeld": "kans-goed-1",
  "effect": {
   "pijlers": {
    "sat": 2
   }
  },
  "en": {
   "titel": "Glowing tenant panel",
   "tekst": "The tenant panel praises you in the media."
  }
 },
 {
  "id": "K4",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Meevallende aanbesteding",
  "tekst": "Een aanbesteding pakt goedkoper uit.",
  "beeld": "kans-goed-2",
  "effect": {
   "geld": 3
  },
  "en": {
   "titel": "Favourable tender",
   "tekst": "A tender comes in cheaper."
  }
 },
 {
  "id": "K5",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Schone audit",
  "tekst": "Een controle levert geen bevinding op.",
  "beeld": "kans-goed-3",
  "effect": {
   "pijlers": {
    "comp": 2
   }
  },
  "en": {
   "titel": "Clean audit",
   "tekst": "An inspection finds nothing."
  }
 },
 {
  "id": "K6",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Vrijwilligers in de wijk",
  "tekst": "Bewoners knappen de binnentuin op.",
  "beeld": "kans-goed-4",
  "effect": {
   "pijlers": {
    "sat": 1
   }
  },
  "en": {
   "titel": "Volunteers",
   "tekst": "Residents fix up the courtyard."
  }
 },
 {
  "id": "K7",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Energiedeal",
  "tekst": "Een collectieve energiedeal verlaagt de lasten.",
  "beeld": "kans-goed-1",
  "effect": {
   "geld": 2,
   "pijlers": {
    "dur": 1
   }
  },
  "en": {
   "titel": "Energy deal",
   "tekst": "A collective energy deal lowers costs."
  }
 },
 {
  "id": "K15",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Extra huurtoeslag",
  "tekst": "Meer huurders komen in aanmerking voor toeslag, minder wanbetaling.",
  "beeld": "kans-goed-4",
  "effect": {
   "geld": 2,
   "pijlers": {
    "sat": 1
   }
  },
  "en": {
   "titel": "More rent benefit",
   "tekst": "More tenants qualify for benefit, less non-payment."
  }
 },
 {
  "id": "K16",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Prijs voor duurzaamheid",
  "tekst": "Jullie winnen een regionale prijs voor een verduurzamingsproject.",
  "beeld": "kans-goed-1",
  "effect": {
   "pijlers": {
    "dur": 1,
    "sat": 1
   }
  },
  "en": {
   "titel": "Sustainability award",
   "tekst": "You win a regional award for a greening project."
  }
 },
 {
  "id": "K17",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Stagiair lost achterstand op",
  "tekst": "Een gemotiveerde stagiair ruimt een dossier-achterstand in no-time op.",
  "beeld": "kans-goed-2",
  "effect": {
   "geld": 2,
   "pijlers": {
    "comp": 1
   }
  },
  "en": {
   "titel": "Intern clears backlog",
   "tekst": "A motivated intern clears a case backlog in no time."
  }
 },
 {
  "id": "K8",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Onverwachte lekkage",
  "tekst": "Een leiding breekt; snel herstel nodig.",
  "beeld": "kans-slecht-2",
  "effect": {
   "geld": -2,
   "pijlers": {
    "sat": -1
   }
  },
  "en": {
   "titel": "Unexpected leak",
   "tekst": "A pipe bursts; quick repair needed."
  }
 },
 {
  "id": "K9",
  "soort": "kans",
  "categorie": "kans",
  "titel": "ICT-storing",
  "tekst": "Een storing legt de administratie plat.",
  "beeld": "kans-slecht-3",
  "effect": {
   "geld": -2,
   "pijlers": {
    "comp": -1
   }
  },
  "en": {
   "titel": "IT outage",
   "tekst": "An outage halts the admin."
  }
 },
 {
  "id": "K10",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Vandalisme",
  "tekst": "Vernielingen in een portiek moeten worden hersteld.",
  "beeld": "kans-slecht-3",
  "effect": {
   "geld": -2,
   "pijlers": {
    "sat": -1
   }
  },
  "en": {
   "titel": "Vandalism",
   "tekst": "Damage in a stairwell must be repaired."
  }
 },
 {
  "id": "K11",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Hogere onderhoudskosten",
  "tekst": "De onderhoudskosten vallen tegen.",
  "beeld": "kans-slecht-4",
  "effect": {
   "geld": -3
  },
  "en": {
   "titel": "Higher maintenance",
   "tekst": "Maintenance costs overshoot."
  }
 },
 {
  "id": "K12",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Kritisch krantenartikel",
  "tekst": "Een kritisch artikel zet jullie imago onder druk.",
  "beeld": "kans-slecht-1",
  "effect": {
   "pijlers": {
    "sat": -1,
    "comp": -1
   }
  },
  "en": {
   "titel": "Critical article",
   "tekst": "A critical article pressures your image."
  }
 },
 {
  "id": "K13",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Uitgestelde renovatie",
  "tekst": "Een renovatie loopt vertraging op.",
  "beeld": "kans-slecht-2",
  "effect": {
   "pijlers": {
    "dur": -1,
    "sat": -1
   }
  },
  "en": {
   "titel": "Delayed renovation",
   "tekst": "A renovation runs into delays."
  }
 },
 {
  "id": "K14",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Naheffing",
  "tekst": "Een onverwachte naheffing komt binnen.",
  "beeld": "kans-slecht-3",
  "effect": {
   "geld": -3
  },
  "en": {
   "titel": "Extra tax bill",
   "tekst": "An unexpected levy arrives."
  }
 },
 {
  "id": "K18",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Ziekteverzuim piekt",
  "tekst": "Griep raast door het team; dossiers stapelen zich op.",
  "beeld": "kans-slecht-3",
  "effect": {
   "pijlers": {
    "comp": -1
   }
  },
  "en": {
   "titel": "Sick leave spikes",
   "tekst": "Flu sweeps the team; case files pile up."
  }
 },
 {
  "id": "K19",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Klacht bij de Huurcommissie",
  "tekst": "Een huurder stapt naar de Huurcommissie over servicekosten.",
  "beeld": "kans-slecht-4",
  "effect": {
   "geld": -2,
   "pijlers": {
    "comp": -1
   }
  },
  "en": {
   "titel": "Rent tribunal complaint",
   "tekst": "A tenant takes you to the rent tribunal over service costs."
  }
 },
 {
  "id": "K20",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Sleutel kwijt",
  "tekst": "Een sleutelkluisje wordt opengebroken; sloten moeten vervangen worden.",
  "beeld": "kans-slecht-2",
  "effect": {
   "geld": -2,
   "pijlers": {
    "sat": -1
   }
  },
  "en": {
   "titel": "Lost key box",
   "tekst": "A key safe is broken into; locks must be replaced."
  }
 },
 {
  "id": "D1",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Huurder stapt over",
  "tekst": "Een ontevreden huurder van de koploper stapt over naar jouw organisatie.",
  "beeld": "duel-2",
  "effect": {
   "geld": 2
  },
  "koploper": {
   "geld": -2,
   "pijlers": {
    "sat": -1
   }
  },
  "en": {
   "titel": "Tenant switches over",
   "tekst": "A dissatisfied tenant of the front-runner switches to your organisation."
  }
 },
 {
  "id": "D2",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Talent kiest voor jou",
  "tekst": "Een veelbelovende projectleider kiest voor jullie in plaats van voor de koploper.",
  "beeld": "duel-3",
  "effect": {
   "geld": 2,
   "pijlers": {
    "comp": 1
   }
  },
  "koploper": {
   "pijlers": {
    "comp": -1
   }
  },
  "en": {
   "titel": "Talent picks you",
   "tekst": "A promising project lead chooses your organisation over the front-runner."
  }
 },
 {
  "id": "D3",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Innovatieprijs gewonnen",
  "tekst": "Jullie winnen een regionale prijs, ten koste van het imago van de koploper.",
  "beeld": "duel-4",
  "effect": {
   "pijlers": {
    "sat": 2
   }
  },
  "koploper": {
   "pijlers": {
    "sat": -1
   }
  },
  "en": {
   "titel": "Innovation award won",
   "tekst": "You win a regional award, at the expense of the front-runner's image."
  }
 },
 {
  "id": "D4",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Subsidie binnengehaald",
  "tekst": "Jullie halen een schaarse subsidie binnen die de koploper ook wilde.",
  "beeld": "duel-1",
  "effect": {
   "geld": 3
  },
  "koploper": {
   "geld": -2
  },
  "en": {
   "titel": "Subsidy secured",
   "tekst": "You secure a scarce subsidy the front-runner also wanted."
  }
 },
 {
  "id": "D5",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Concurrent haalt jouw huurder over",
  "tekst": "Een andere organisatie overtuigt een van jullie huurders om over te stappen.",
  "beeld": "duel-2",
  "effect": {
   "geld": -2,
   "pijlers": {
    "sat": -1
   }
  },
  "koploper": {
   "geld": 2
  },
  "en": {
   "titel": "Rival wins over your tenant",
   "tekst": "Another organisation convinces one of your tenants to switch."
  }
 },
 {
  "id": "D6",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Ongunstige vergelijking in de media",
  "tekst": "Een artikel vergelijkt jullie ongunstig met de koploper.",
  "beeld": "duel-3",
  "effect": {
   "pijlers": {
    "sat": -1
   }
  },
  "koploper": {
   "pijlers": {
    "sat": 1
   }
  },
  "en": {
   "titel": "Unfavourable media comparison",
   "tekst": "An article compares you unfavourably with the front-runner."
  }
 },
 {
  "id": "D7",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Convenant als eerste getekend",
  "tekst": "Jullie tekenen als eerste een gunstig convenant met de gemeente.",
  "beeld": "duel-4",
  "effect": {
   "geld": 2,
   "pijlers": {
    "comp": 1
   }
  },
  "koploper": {
   "geld": -2
  },
  "en": {
   "titel": "Covenant signed first",
   "tekst": "You're first to sign a favourable covenant with the municipality."
  }
 },
 {
  "id": "D8",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Personeel vertrekt naar de koploper",
  "tekst": "Een ervaren medewerker vertrekt naar de koploper.",
  "beeld": "duel-1",
  "effect": {
   "geld": -2
  },
  "koploper": {
   "geld": 2,
   "pijlers": {
    "comp": 1
   }
  },
  "en": {
   "titel": "Staff leaves for the front-runner",
   "tekst": "An experienced staff member leaves for the front-runner."
  }
 },
 {
  "id": "SE1",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Rentestijging",
  "tekst": "De marktrente stijgt; lenen wordt sectorbreed duurder.",
  "beeld": "sector-1",
  "effect": {
   "geld": -2
  },
  "sectorbreed": true,
  "en": {
   "titel": "Interest rate rise",
   "tekst": "Market interest rises; borrowing gets more expensive sector-wide."
  }
 },
 {
  "id": "SE2",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Extra rijkssubsidie",
  "tekst": "Een landelijke subsidieronde geeft alle organisaties lucht.",
  "beeld": "sector-2",
  "effect": {
   "geld": 2
  },
  "sectorbreed": true,
  "en": {
   "titel": "Extra state subsidy",
   "tekst": "A national subsidy round gives all organisations breathing room."
  }
 },
 {
  "id": "SE3",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Landelijke woonprotesten",
  "tekst": "Woonprotesten zetten de hele sector onder druk.",
  "beeld": "sector-3",
  "effect": {
   "pijlers": {
    "sat": -1
   }
  },
  "sectorbreed": true,
  "en": {
   "titel": "National housing protests",
   "tekst": "Housing protests put the whole sector under pressure."
  }
 },
 {
  "id": "SE4",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Zachte winter",
  "tekst": "Een zachte winter drukt de energielasten voor iedereen.",
  "beeld": "sector-1",
  "effect": {
   "pijlers": {
    "sat": 1
   }
  },
  "sectorbreed": true,
  "en": {
   "titel": "Mild winter",
   "tekst": "A mild winter lowers energy costs for everyone."
  }
 },
 {
  "id": "SE5",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Strenger Aw-toezicht",
  "tekst": "De Autoriteit woningcorporaties (Aw) scherpt het toezicht op alle woningcorporaties aan.",
  "beeld": "sector-2",
  "effect": {
   "pijlers": {
    "comp": -1
   }
  },
  "sectorbreed": true,
  "en": {
   "titel": "Stricter Aw supervision",
   "tekst": "The Housing Associations Authority (Aw) tightens supervision of all housing associations."
  }
 },
 {
  "id": "SE6",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Meevallende bouwkosten",
  "tekst": "Bouwkosten dalen onverwacht in de hele sector.",
  "beeld": "sector-3",
  "effect": {
   "geld": 2
  },
  "sectorbreed": true,
  "en": {
   "titel": "Lower construction costs",
   "tekst": "Construction costs fall unexpectedly across the sector."
  }
 },
 {
  "id": "SE7",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Nieuwe klimaatnorm",
  "tekst": "Een aangescherpte norm dwingt iedereen te verduurzamen.",
  "beeld": "sector-1",
  "effect": {
   "pijlers": {
    "dur": -1
   }
  },
  "sectorbreed": true,
  "en": {
   "titel": "New climate standard",
   "tekst": "A tightened standard forces everyone to go greener."
  }
 },
 {
  "id": "SE8",
  "soort": "kans",
  "categorie": "kans",
  "titel": "Personeelskrapte",
  "tekst": "Krapte op de arbeidsmarkt vertraagt alle organisaties.",
  "beeld": "sector-2",
  "effect": {
   "pijlers": {
    "comp": -1
   }
  },
  "sectorbreed": true,
  "en": {
   "titel": "Labour shortage",
   "tekst": "A tight labour market slows all organisations."
  }
 },
 {
  "id": "schimmel-krant",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-4",
  "titel": "Het addertje: schimmel in de krant",
  "tekst": "Het gezin staat in de krant. De gemeenteraad stelt vragen.",
  "effect": {
   "pijlers": {
    "sat": -2,
    "comp": -1
   },
   "onderhoud": 1
  },
  "en": {
   "titel": "The catch: mould in the newspaper",
   "tekst": "The family is in the newspaper. The council is asking questions."
  }
 },
 {
  "id": "energiearmoede",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-3",
  "titel": "Het addertje: hoge energierekening",
  "tekst": "Huurders in het oude complex kunnen hun energierekening niet meer betalen.",
  "effect": {
   "pijlers": {
    "sat": -2,
    "dur": -1
   }
  },
  "en": {
   "titel": "The catch: a high energy bill",
   "tekst": "Tenants in the old complex can no longer pay their energy bill."
  }
 },
 {
  "id": "datalek-onderzoek",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-1",
  "titel": "Het addertje: het lek komt uit",
  "tekst": "De gegevens duiken op. Het lek is toch niet gemeld, en dat valt slecht.",
  "effect": {
   "geld": -3,
   "pijlers": {
    "comp": -3,
    "sat": -1
   }
  },
  "en": {
   "titel": "The catch: the leak comes out",
   "tekst": "The data turns up. The leak was never reported after all, and that looks bad."
  }
 },
 {
  "id": "legionella-terug",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-1",
  "titel": "Het addertje: de legionella komt terug",
  "tekst": "Bij de controlemeting is de waarde weer te hoog. Nu moet er alsnog grondig worden gesaneerd.",
  "effect": {
   "geld": -3,
   "pijlers": {
    "sat": -1
   },
   "onderhoud": 1
  },
  "en": {
   "titel": "The catch: the legionella is back",
   "tekst": "The follow-up test is too high again. Now a full clean-up is needed after all."
  }
 },
 {
  "id": "adder-toezicht",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-2",
  "titel": "Het addertje: de toezichthouder kijkt mee",
  "tekst": "Een keuze van eerder komt aan het licht. Je moet uitleggen waarom je het zo hebt aangepakt.",
  "effect": {
   "geld": -1,
   "pijlers": {
    "comp": -2
   }
  },
  "en": {
   "titel": "The catch: the regulator takes a look",
   "tekst": "An earlier choice comes to light. You have to explain why you handled it this way."
  }
 },
 {
  "id": "adder-klacht",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-3",
  "titel": "Het addertje: de klachten stapelen zich op",
  "tekst": "Bewoners voelen zich niet gehoord. Ze stappen naar de huurdersorganisatie en de lokale krant.",
  "effect": {
   "pijlers": {
    "sat": -2,
    "comp": -1
   }
  },
  "en": {
   "titel": "The catch: the complaints pile up",
   "tekst": "Residents feel unheard. They go to the tenant organisation and the local newspaper."
  }
 },
 {
  "id": "adder-schade",
  "soort": "vervolg",
  "categorie": "vervolg",
  "beeld": "kans-slecht-2",
  "titel": "Het addertje: de schade wordt groter",
  "tekst": "Wat niet goed is opgelost, wordt erger. Herstel kost nu meer.",
  "effect": {
   "geld": -2,
   "pijlers": {
    "sat": -1
   },
   "onderhoud": 1
  },
  "en": {
   "titel": "The catch: the damage gets worse",
   "tekst": "What was not fixed properly gets worse. Repairs now cost more."
  }
 }
];
