"""Maakt docs/kaartenoverzicht.html: alle 2.0-kaarten naast de waarden uit 1.0, om de inhoud na te lopen.
Gebruik: python3 -I scripts/kaartenoverzicht.py scripts/v1kaarten.json
"""
import json, sys, html, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
v1 = json.load(open(sys.argv[1], encoding='utf-8'))
v1_opties = {t['id']: t for t in v1['TASK_NL'] + v1['SHOCK_NL']}
v1_kans = {c['id']: c for c in v1['CHANCE_NL']}
ts = (root / 'src' / 'kaarten.ts').read_text(encoding='utf-8')
kaarten = json.loads(ts[ts.index('= [') + 2: ts.rindex(';')])
notities = re.findall(r'^   - (.+)$', ts.split('*/')[0], re.M)
WENS = json.loads((root / 'docs' / 'afbeeldingen-gewenst.json').read_text(encoding='utf-8')) if (root / 'docs' / 'afbeeldingen-gewenst.json').exists() else {}
P = {'sat': 'Tevr.', 'fin': 'Fin.', 'comp': 'Compl.', 'dur': 'Duurz.'}
e = html.escape


def beeld(k):
    b = k.get('beeld')
    if not b: return ''
    wens = f'<div class="wens">Gewenst: {e(WENS[k["id"]])}</div>' if k['id'] in WENS else ''
    return f'<img class="b" src="../public/kaartbeelden/{b}.jpg" alt=""><div class="bn">{e(b)}</div>{wens}'


def chips(eff):
    out = []
    g = eff.get('geld', 0) if 'geld' in eff else eff.get('coins', 0)
    if g: out.append(f'<span class="c {"p" if g > 0 else "n"}">Budget {g:+d}</span>')
    for k, v in (eff.get('pijlers') or eff.get('fx') or {}).items():
        if v: out.append(f'<span class="c {"p" if v > 0 else "n"}">{P[k]} {v:+d}</span>')
    if eff.get('label'): out.append(f'<span class="c p">Label +{eff["label"]}</span>')
    if eff.get('onderhoud'): out.append(f'<span class="c {"p" if eff["onderhoud"] < 0 else "n"}">Onderhoud {"beter" if eff["onderhoud"] < 0 else "slechter"}</span>')
    return ''.join(out) or '<span class="c">geen effect</span>'


rijen = []
for k in kaarten:
    if k['soort'] == 'vervolg':
        rijen.append(f'<tr class="vervolg"><td>{e(k["id"])}{beeld(k)}</td><td colspan="3"><b>{e(k["titel"])}</b><br>{e(k["tekst"])}<div>{chips(k["effect"])}</div><small>Nieuw in 2.0 (addertje)</small></td></tr>')
        continue
    if k.get('opties'):
        oud = v1_opties.get(k['id'], {})
        opties = ''
        for i, o in enumerate(k['opties']):
            oo = (oud.get('o') or [{}] * 3)[i] if oud else {}
            extra = []
            if o.get('risico'): extra.append(f'addertje {round(o["risico"]["kans"] * 100)}%')
            opties += f'<tr><td>{chr(65 + i)} · {e(o["titel"])}<br><small>{e(o["tekst"])}</small></td><td>{chips({"coins": oo.get("coins", 0), "fx": oo.get("fx", {})}) if oo else ""}</td><td>{chips(o["effect"])} {" ".join(f"<span class=adder>{x}</span>" for x in extra)}</td></tr>'
        vlag = ' <span class="vlag">alleen bij flats</span>' if k.get('alleenFlat') else ''
        gecorr = ' <span class="corr">gecorrigeerd</span>' if any(n.startswith(k['id'] + ':') for n in notities) else ''
        rijen.append(f'<tr class="kop"><td>{e(k["id"])}{beeld(k)}</td><td colspan="3"><b>{e(k["titel"])}</b> <span class="cat">{e(k.get("categorie", ""))}</span>{vlag}{gecorr}<br>{e(k["tekst"])}<br><i>{e(k.get("spanning", ""))}</i></td></tr><tr><td></td><td colspan="3"><table class="opt"><tr><th>Optie</th><th>1.0 (munten)</th><th>2.0</th></tr>{opties}</table></td></tr>')
    else:
        oud = v1_kans.get(k['id'], {})
        extra = ''
        if k.get('koploper'): extra += f'<div>Koploper: {chips(k["koploper"])}</div>'
        if k.get('sectorbreed'): extra += '<div><span class="vlag">raakt alle teams</span></div>'
        rijen.append(f'<tr><td>{e(k["id"])}{beeld(k)}</td><td colspan="3"><b>{e(k["titel"])}</b> <span class="cat">{e(k["soort"])}</span><br>{e(k["tekst"])}<div>1.0: {chips({"coins": oud.get("coins", 0), "fx": oud.get("fx", {})}) if oud else "nieuw"} → 2.0: {chips(k["effect"])}</div>{extra}</td></tr>')

pagina = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Corpopoly 2.0 · kaartenoverzicht</title>
<style>
body{{font-family:Poppins,system-ui,sans-serif;color:#152330;background:#fff;margin:0;padding:24px;max-width:1100px;margin:auto;line-height:1.45}}
h1{{color:#1F5AFF;margin:0 0 4px}} h2{{color:#1F5AFF;margin-top:28px}}
table{{border-collapse:collapse;width:100%}} td,th{{vertical-align:top;padding:6px 8px;text-align:left}}
tr.kop td{{border-top:2px solid #D6E0FF;padding-top:14px}} tr.vervolg td{{border-top:1px solid #D6E0FF;background:#F6F7FB}}
table.opt td,table.opt th{{border-bottom:1px solid #EAF0FF;font-size:14px}} table.opt th{{color:#595959;font-weight:600;font-size:12px}}
.c{{display:inline-block;border-radius:999px;padding:1px 8px;margin:2px 3px 2px 0;font-size:12px;background:#EAF0FF}} .c.p{{background:#E3F4E9;color:#1E8A4C}} .c.n{{background:#FBE5E3;color:#C8372D}}
.cat{{font-size:12px;color:#595959}} .vlag{{font-size:11px;background:#EAF0FF;color:#1F5AFF;border-radius:6px;padding:1px 6px}} .corr{{font-size:11px;background:#FF9000;color:#152330;border-radius:6px;padding:1px 6px}}
.adder{{font-size:11px;background:#152330;color:#fff;border-radius:6px;padding:1px 6px}} i{{color:#595959}} small{{color:#595959}}
ul li{{margin-bottom:6px}} img.b{{width:96px;height:96px;border-radius:10px;display:block;margin-top:4px}} .bn{{font-size:10px;color:#595959}} .wens{{font-size:11px;background:#FF9000;color:#152330;border-radius:6px;padding:2px 5px;margin-top:3px;max-width:96px}} td:first-child{{width:104px}}
</style></head><body>
<h1>Corpopoly 2.0 · kaartenoverzicht</h1>
<p>Alle kaarten uit 1.0, omgezet naar 2.0. Teksten en spanningsvelden zijn van 1.0; prijs, effecten op complexen, addertjes en balans zijn nieuw. Bij elke optie staan de oude waarden (munten) naast de nieuwe (budget).</p>
<h2>Afbeeldingen die nog gewenst zijn ({len(WENS)})</h2><ul>{''.join(f'<li><b>{e(k)}</b>: {e(v)}</li>' for k, v in WENS.items())}</ul>
<h2>Inhoudelijke correcties</h2><ul>{''.join(f"<li>{e(n)}</li>" for n in notities)}</ul>
<h2>Kaarten ({len(kaarten)})</h2><table>{''.join(rijen)}</table>
</body></html>'''
(root / 'docs').mkdir(exist_ok=True)
(root / 'docs' / 'kaartenoverzicht.html').write_text(pagina, encoding='utf-8')
print('docs/kaartenoverzicht.html geschreven')
