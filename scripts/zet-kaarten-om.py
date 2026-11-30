"""
Zet de kaarten uit Corpopoly 1.0 om naar de 2.0-opzet en schrijft src/kaarten.ts.

Gebruik:  python3 -I scripts/zet-kaarten-om.py <v1kaarten.json>
(v1kaarten.json = TASK_NL, SHOCK_NL, CHANCE_NL en CAT uit Behind-the-front-door/index.html)

Wat blijft: titel, situatie, spanningsveld en de uitleg per keuze (mx) uit 1.0.
Wat verandert: prijs in budget, effect op een complex, addertjes, en de balans per kaart.
Inhoudelijke correcties staan in CORRECTIES; elke correctie staat ook in de notitie bovenin kaarten.ts.
"""
import json, re, sys, statistics
from pathlib import Path

bron = json.load(open(sys.argv[1], encoding='utf-8'))
CAT = bron['CAT']
CAT.update({'S': 'veiligheid', 'S2': 'onderhoud', 'S3': 'veiligheid'})

# ---------------- inhoudelijke correcties (uit de review van 1.0) ----------------
CORRECTIES = {
    'S': {
        'opties': {1: {'e': 'Lenen met borging van het WSW.'}},
        'notitie': 'S: de optietekst "Kost nu 2 munten" kwam uit 1.0 en klopte niet meer; de prijs staat al op de knop.',
    },
    'SE5': {
        'x': lambda x: x.replace('De Autoriteit scherpt sectorbreed het toezicht aan.', 'De Autoriteit woningcorporaties (Aw) scherpt het toezicht op alle woningcorporaties aan.'),
        'notitie': 'SE5: de Aw houdt toezicht op woningcorporaties; dat staat er nu letterlijk, met de volledige naam.',
    },
    'D': {
        'x': lambda x: x.replace('Zes huurders weigeren', 'Negen huurders weigeren'),
        'opties': {0: {'l': 'Overtuigen met compensatie', 'e': 'Bewoners tegemoetkomen tot er genoeg instemming is, duur.'}, 2: {'u': lambda u: u.replace('De zes weigerende huurders', 'De negen weigerende huurders')}},
        'notitie': 'D: zes van de 24 weigeraars betekent 75% instemming, dus boven de 70%. Nu negen weigeraars (62,5%), zodat het dilemma klopt. Optie A heet nu "Overtuigen met compensatie".',
    },
    'J7': {
        'x': lambda x: x.replace('Het is 1 juli: de inflatie', 'Het is voorjaar: de inflatie').replace('moet worden vastgesteld', 'moet worden voorgesteld'),
        'notitie': 'J7: op 1 juli gaat de huurverhoging al in; het voorstel ligt eerder bij de huurders. Nu "Het is voorjaar" en "voorgesteld".',
    },
    'C3': {
        't': 'Nieuwe eisen voor duurzaamheidsrapportage',
        'x': lambda x: x.replace('verplicht per direct een duurzaamheidsrapportage', 'vraagt binnenkort om een duurzaamheidsrapportage'),
        'notitie': 'C3: "per direct verplicht" is te stellig (welke organisaties onder de Europese rapportageplicht vallen, is na 2025 gewijzigd). Nu "vraagt binnenkort om".',
    },
    'N1': {
        'x': lambda x: x.replace('Een routinematige watermonster', 'Een routinematig watermonster').replace('Ontruimen is ingrijpend; niets doen is levensgevaarlijk.', 'Grondig saneren is ingrijpend; niets doen is levensgevaarlijk.'),
        'opties': {1: {'l': 'Doorspoelen en desinfecteren, met controlemetingen', 'fx': {'comp': 1}}},
        'notitie': 'N1: taalfout hersteld. Doorspoelen en desinfecteren is een gangbare eerste maatregel; die optie kreeg Compliance −1 en krijgt nu +1, met een risico dat de legionella terugkomt.',
    },
    'N8': {
        'opties': {2: {'l': 'Winst terugvorderen, contract laten doorlopen', 'u': lambda u: u.replace('Een boete is een zwak signaal', 'Alleen de winst terugvorderen is een zwak signaal')}},
        'sp': lambda sp: sp.replace('maar een boete int direct geld', 'maar terugvorderen levert direct geld op'),
        'notitie': 'N8: een verhuurder kan zelf geen boete opleggen. Optie C is nu "Winst terugvorderen, contract laten doorlopen".',
    },
}

CORRECTIES_EN = {
    'S': {'opties': {1: {'e': 'Borrow with a WSW guarantee.'}}},
    'SE5': {'x': lambda x: x.replace('The Authority tightens supervision across the sector.', 'The Housing Associations Authority (Aw) tightens supervision of all housing associations.')},
    'D': {'x': lambda x: x.replace('Six tenants refuse', 'Nine tenants refuse'),
          'opties': {0: {'l': 'Win them over with compensation', 'e': 'Meet residents halfway until enough agree, costly.'}, 2: {'u': lambda u: u.replace('The six refusing tenants', 'The nine refusing tenants')}}},
    'J7': {'x': lambda x: x.replace("It's 1 July: inflation", "It's spring: inflation").replace('must be set', 'must be proposed')},
    'C3': {'t': 'New sustainability reporting rules', 'x': lambda x: x.replace('requires a sustainability report immediately', 'will soon require a sustainability report')},
    'N1': {'x': lambda x: x.replace('Evacuating is drastic', 'A full clean-up is drastic'), 'opties': {1: {'l': 'Flush and disinfect, with follow-up tests'}}},
    'N8': {'opties': {2: {'l': 'Reclaim the profit, let the lease continue', 'u': lambda u: u.replace('A fine is a weak signal', 'Only reclaiming the profit is a weak signal')}},
           'sp': lambda sp: sp.replace('but a fine collects money right away', 'but reclaiming the profit brings in money right away')},
}

VERVOLG_EN = {
    'schimmel-krant': ('The catch: mould in the newspaper', 'The family is in the newspaper. The council is asking questions.'),
    'energiearmoede': ('The catch: a high energy bill', 'Tenants in the old complex can no longer pay their energy bill.'),
    'datalek-onderzoek': ('The catch: the leak comes out', 'The data turns up. The leak was never reported after all, and that looks bad.'),
    'legionella-terug': ('The catch: the legionella is back', 'The follow-up test is too high again. Now a full clean-up is needed after all.'),
    'adder-toezicht': ('The catch: the regulator takes a look', 'An earlier choice comes to light. You have to explain why you handled it this way.'),
    'adder-klacht': ('The catch: the complaints pile up', 'Residents feel unheard. They go to the tenant organisation and the local newspaper.'),
    'adder-schade': ('The catch: the damage gets worse', 'What was not fixed properly gets worse. Repairs now cost more.'),
}

EN_PER_ID = {t['id']: t for t in bron.get('TASK_EN', []) + bron.get('SHOCK_EN', []) + bron.get('CHANCE_EN', [])}


def engels(cid):
    t = EN_PER_ID.get(cid)
    if not t: return None
    c = CORRECTIES_EN.get(cid, {})
    e = {'titel': c.get('t', t['t']), 'tekst': c['x'](t['x']) if 'x' in c else t['x']}
    sp = t.get('sp')
    if sp: e['spanning'] = c['sp'](sp) if 'sp' in c else sp
    if t.get('o'):
        e['opties'] = []
        for i, o in enumerate(t['o']):
            oc = c.get('opties', {}).get(i, {})
            opt = {'titel': re.sub(r'^[A-D] · ', '', oc.get('l', o['l'])), 'tekst': oc.get('e', o['e'])}
            u = ' '.join(v for v in (o.get('mx') or {}).values() if v)
            if 'u' in oc: u = oc['u'](u)
            if u: opt['uitleg'] = u
            e['opties'].append(opt)
    return e


FLAT = re.compile(r'portiek|galerij|\bflat|flatgebouw|\blift\b|trappenhuis|appartement|balkon', re.I)

VERVOLG_SPECIFIEK = {('A', 2): 'schimmel-krant', ('J2', 2): 'datalek-onderzoek', ('D', 2): 'energiearmoede', ('N1', 1): 'legionella-terug'}

VERVOLG = {
    'schimmel-krant': {'titel': 'Het addertje: schimmel in de krant', 'tekst': 'Het gezin staat in de krant. De gemeenteraad stelt vragen.', 'effect': {'pijlers': {'sat': -2, 'comp': -1}, 'onderhoud': 1}},
    'energiearmoede': {'titel': 'Het addertje: hoge energierekening', 'tekst': 'Huurders in het oude complex kunnen hun energierekening niet meer betalen.', 'effect': {'pijlers': {'sat': -2, 'dur': -1}}},
    'datalek-onderzoek': {'titel': 'Het addertje: het lek komt uit', 'tekst': 'De gegevens duiken op. Het lek is toch niet gemeld, en dat valt slecht.', 'effect': {'geld': -3, 'pijlers': {'comp': -3, 'sat': -1}}},
    'legionella-terug': {'titel': 'Het addertje: de legionella komt terug', 'tekst': 'Bij de controlemeting is de waarde weer te hoog. Nu moet er alsnog grondig worden gesaneerd.', 'effect': {'geld': -3, 'pijlers': {'sat': -1}, 'onderhoud': 1}},
    'adder-toezicht': {'titel': 'Het addertje: de toezichthouder kijkt mee', 'tekst': 'Een keuze van eerder komt aan het licht. Je moet uitleggen waarom je het zo hebt aangepakt.', 'effect': {'geld': -1, 'pijlers': {'comp': -2}}},
    'adder-klacht': {'titel': 'Het addertje: de klachten stapelen zich op', 'tekst': 'Bewoners voelen zich niet gehoord. Ze stappen naar de huurdersorganisatie en de lokale krant.', 'effect': {'pijlers': {'sat': -2, 'comp': -1}}},
    'adder-schade': {'titel': 'Het addertje: de schade wordt groter', 'tekst': 'Wat niet goed is opgelost, wordt erger. Herstel kost nu meer.', 'effect': {'geld': -2, 'pijlers': {'sat': -1}, 'onderhoud': 1}},
}

# Afbeelding per kaart (map public/kaartbeelden). Uit 1.0 de best passende variant van het thema,
# of een eigen afbeelding (bestandsnaam begint met het kaart-id).
BEELD = {
    'A': 'onderhoud-3', 'B': 'toewijzing-4', 'C': 'sociaal-3', 'D': 'duurzaam-3', 'E': 'onderhoud-2',
    'J1': 'onderhoud', 'J2': 'digitaal', 'J3': 'leefbaarheid-1', 'J4': 'toewijzing', 'J5': 'financien-3',
    'J6': 'toewijzing-2', 'J7': 'financien-2', 'J8': 'veiligheid-2', 'J9': 'duurzaam', 'J10': 'digitaal-3',
    'J11': 'zorg-2', 'J12': 'J12-woningruil', 'C1': 'C1-energieprijzen', 'C2': 'digitaal-3', 'C3': 'digitaal-2',
    'C4': 'nieuwbouw-3', 'C5': 'C5-mediastorm', 'C6': 'sector-2', 'N1': 'N1-legionella', 'N2': 'zorg-2',
    'N3': 'N3-burenruzie', 'N4': 'duurzaam-4', 'N5': 'toewijzing-4', 'N6': 'financien', 'N7': 'N7-asbestdaken',
    'N8': 'toewijzing', 'N9': 'sociaal-3', 'N10': 'duurzaam-2', 'N11': 'digitaal-2', 'N12': 'N12-lege-plint',
    'N13': 'veiligheid-1', 'N14': 'N14-discriminatieklacht', 'N15': 'N15-verzamelaar', 'N16': 'N16-windpark', 'N17': 'digitaal-3',
    'N18': 'financien-4', 'N19': 'onderhoud-4', 'N20': 'wooncrisis-3', 'N21': 'N21-klokkenluider', 'N22': 'digitaal-4',
    'S': 'shock-1', 'S2': 'shock-waterlekkage-trappenhuis', 'S3': 'shock-balkon-scheur',
}
# Alle kaarten hebben nu een passende afbeelding (eigen afbeeldingen gemaakt in november 2026).
GEEN_GOEDE_AFBEELDING = {}


def hash_str(s):
    h = 0
    for ch in s: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return h


def variant(naam, id_, n=4): return f"{naam}-{hash_str(id_) % n + 1}"


GELD_W = 0.4  # wisselkoers budget -> punten, gelijk aan de simulator


def som(fx): return sum(fx.values())


def waarde(o):
    v = som(o['effect'].get('pijlers', {})) + GELD_W * o['effect'].get('geld', 0) + 0.45 * o['effect'].get('label', 0) - 0.6 * o['effect'].get('onderhoud', 0)
    if o.get('risico'):
        e = VERVOLG[o['risico']['vervolg']]['effect']
        v += o['risico']['kans'] * (som(e.get('pijlers', {})) + GELD_W * e.get('geld', 0) - 0.6 * e.get('onderhoud', 0))
    return v


def heeft_plus(e): return any(v > 0 for v in e.get('pijlers', {}).values()) or e.get('geld', 0) > 0 or e.get('label', 0) > 0 or e.get('onderhoud', 0) < 0
def heeft_min(e): return any(v < 0 for v in e.get('pijlers', {}).values()) or e.get('geld', 0) < 0 or e.get('label', 0) < 0 or e.get('onderhoud', 0) > 0


def zet_om(t, soort):
    cid = t['id']
    cat = CAT.get(cid, 'overig')
    corr = CORRECTIES.get(cid, {})
    titel = corr.get('t', t['t'])
    tekst = corr['x'](t['x']) if 'x' in corr else t['x']
    sp = t.get('sp')
    if sp and 'sp' in corr: sp = corr['sp'](sp)
    opties = []
    for i, o in enumerate(t['o']):
        oc = corr.get('opties', {}).get(i, {})
        label = re.sub(r'^[A-D] · ', '', oc.get('l', o['l']))
        fx = {k: v for k, v in (oc.get('fx', o['fx'])).items() if v}
        geld = round(o['coins'] * 1.5)
        e = {}
        if geld: e['geld'] = geld
        if fx: e['pijlers'] = dict(fx)
        # effect op het complex
        if cat in ('onderhoud', 'veiligheid'):
            if geld < 0 and (fx.get('comp', 0) > 0 or som(fx) >= 1): e['onderhoud'] = -1
            elif geld >= 0 and (fx.get('comp', 0) < 0 or fx.get('sat', 0) < 0): e['onderhoud'] = 1
        if cat == 'duurzaam' and fx.get('dur', 0) > 0:
            e['label'] = min(2, fx['dur'])
        opt = {'titel': label, 'tekst': oc.get('e', o['e']), 'effect': e}
        uitleg = ' '.join(v for v in (o.get('mx') or {}).values() if v)
        if 'u' in oc: uitleg = oc['u'](uitleg)
        if uitleg: opt['uitleg'] = uitleg
        # addertje
        sleutel = (cid, i)
        if sleutel in VERVOLG_SPECIFIEK:
            opt['risico'] = {'kans': 0.5, 'vervolg': VERVOLG_SPECIFIEK[sleutel], 'naBeurten': 2}
        elif geld >= 0 and (fx.get('comp', 0) <= -2 or fx.get('sat', 0) <= -2):
            vervolg = 'adder-schade' if cat in ('onderhoud', 'veiligheid') else ('adder-toezicht' if fx.get('comp', 0) <= fx.get('sat', 0) else 'adder-klacht')
            opt['risico'] = {'kans': 0.4, 'vervolg': vervolg, 'naBeurten': 2}
        opties.append(opt)

    # plus én min per optie, passend bij de situatie
    for o in opties:
        e = o['effect']
        p = e.setdefault('pijlers', {})
        if not heeft_min(e):
            if e.get('geld', 0) > 0: p['sat'] = p.get('sat', 0) - 1          # geld binnenhalen merken huurders
            else: e['geld'] = e.get('geld', 0) - 2                            # iets goeds doen kost geld
        if not heeft_plus(e) and e.get('geld', 0) >= 0:
            # niets uitgeven en geen voordeel: je bespaart in elk geval geld
            if 'fin' in p: e['geld'] = e.get('geld', 0) + 2
            else: p['fin'] = 1
        # een optie die geld kost zonder voordeel blijft gewoon de goedkopere, zwakkere keuze
        for k in [k for k, v in p.items() if v == 0]: del p[k]
        if not p: del e['pijlers']

    # balans: de beste optie mag niet duidelijk winnen van de tweede. Dan wordt hij duurder
    # (de volgorde duur/goedkoop uit 1.0 blijft zo behouden). De zwakste optie, vaak de
    # 'goedkope' keuze, levert iets op als hij ver achterblijft: verleidelijk als je krap zit.
    vs = sorted(((waarde(o), i) for i, o in enumerate(opties)), reverse=True)
    (v1, i1), (v2, _) = vs[0], vs[1]
    if v1 - v2 > 0.6:
        stap = min(3, round((v1 - v2 - 0.3) / GELD_W))
        e = opties[i1]['effect']; e['geld'] = max(-9, e.get('geld', 0) - stap)
    vz, iz = vs[-1]
    ez = opties[iz]['effect']
    if v2 - vz > 2 and ez.get('geld', 0) >= 0:
        ez['geld'] = min(3, ez.get('geld', 0) + 2)
    for o in opties:
        if o['effect'].get('geld') == 0: del o['effect']['geld']

    kaart = {'id': cid, 'soort': soort, 'categorie': cat, 'titel': titel, 'tekst': tekst, 'beeld': BEELD.get(cid, cat), 'opties': opties}
    if sp: kaart['spanning'] = sp
    if FLAT.search(tekst): kaart['alleenFlat'] = True
    en = engels(cid)
    if en: kaart['en'] = en
    return kaart


kaarten = [zet_om(t, 'opdracht') for t in bron['TASK_NL']] + [zet_om(t, 'shock') for t in bron['SHOCK_NL']]

# kanskaarten: duels raken de koploper (in score), sectorgebeurtenissen raken iedereen
for c in bron['CHANCE_NL']:
    e = {}
    g = round(c.get('coins', 0) * 1.5)
    if g: e['geld'] = g
    fx = {k: v for k, v in (c.get('fx') or {}).items() if v}
    if fx: e['pijlers'] = fx
    if c.get('duel'): beeld = variant('duel', c['id'])
    elif c['id'].startswith('SE'): beeld = variant('sector', c['id'], 3)
    else: beeld = variant('kans-goed' if c.get('good') else 'kans-slecht', c['id'])
    corr = CORRECTIES.get(c['id'], {})
    k = {'id': c['id'], 'soort': 'kans', 'categorie': 'kans', 'titel': corr.get('t', c['t']), 'tekst': corr['x'](c['x']) if 'x' in corr else c['x'], 'beeld': beeld, 'effect': e}
    if c.get('duel'):
        ke = {}
        tg = round((c.get('targetCoins') or 0) * 1.5)
        if tg: ke['geld'] = tg
        tfx = {kk: v for kk, v in (c.get('targetFx') or {}).items() if v}
        if tfx: ke['pijlers'] = tfx
        k['koploper'] = ke
    if c['id'].startswith('SE'):
        k['sectorbreed'] = True
    en = engels(c['id'])
    if en: k['en'] = en
    kaarten.append(k)

for vid, v in VERVOLG.items():
    kaarten.append({'id': vid, 'soort': 'vervolg', 'categorie': 'vervolg', 'beeld': variant('kans-slecht', vid), **v, 'en': {'titel': VERVOLG_EN[vid][0], 'tekst': VERVOLG_EN[vid][1]}})

notities = [c['notitie'] for c in CORRECTIES.values()]
uit = Path(__file__).resolve().parent.parent / 'src' / 'kaarten.ts'
uit.write_text(
    "/* Automatisch gemaakt met scripts/zet-kaarten-om.py uit de kaarten van Corpopoly 1.0. Niet met de hand aanpassen:\n"
    "   pas het script aan (CORRECTIES) en draai het opnieuw.\n\n"
    "   Inhoudelijke correcties ten opzichte van 1.0:\n"
    + ''.join(f"   - {n}\n" for n in notities)
    + "*/\nimport type { Kaart } from './content';\n\nexport const KAARTEN_V1: Kaart[] = "
    + json.dumps(kaarten, ensure_ascii=False, indent=1)
    + ";\n",
    encoding='utf-8',
)
print(f"{len(kaarten)} kaarten geschreven naar {uit.name}")
Path(uit.parent.parent / 'docs' / 'afbeeldingen-gewenst.json').write_text(json.dumps(GEEN_GOEDE_AFBEELDING, ensure_ascii=False, indent=1), encoding='utf-8')
spreiding = []
for k in kaarten:
    if k.get('opties'):
        vs = sorted((waarde(o) for o in k['opties']), reverse=True)
        spreiding.append(vs[0] - vs[1])
print(f"voorsprong beste optie op de tweede: mediaan {statistics.median(spreiding):.2f}, max {max(spreiding):.2f}")
