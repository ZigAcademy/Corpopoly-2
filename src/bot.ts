/**
 * Computertegenstanders. Elke tegenstander heeft een eigen speelstijl; dezelfde stijlen als in de
 * balanssimulatie (scripts/sim.ts), zodat je tegen herkenbare aanpakken speelt.
 */
import { PIJLERS, INVESTERINGEN, type Effect, type Optie, type Investering, type Pijler } from './content';
import { score, magInvesteren, kaart, type Team } from './game';
import { REGELS } from './game';

export type Stijl = 'slim' | 'investeerder' | 'puntenjager' | 'zuinig';

export interface Persona { stijl: Stijl; naam: string; tekst: string; tekstEn: string }

export const PERSONAS: Persona[] = [
  { stijl: 'slim', naam: 'Woonstichting De Rekenaar', tekst: 'Weegt alles af: punten, geld, risico en de zwakste pijler.', tekstEn: 'Weighs everything: points, money, risk and the weakest pillar.' },
  { stijl: 'investeerder', naam: 'Bouwvereniging Vooruit', tekst: 'Investeert zoveel mogelijk in de wijk en let op elke euro.', tekstEn: 'Invests as much as possible in the neighbourhood and watches every euro.' },
  { stijl: 'puntenjager', naam: 'Woonbedrijf Hoog Spel', tekst: 'Kiest wat de meeste punten oplevert en kijkt niet naar geld.', tekstEn: 'Picks whatever earns the most points and ignores money.' },
  { stijl: 'zuinig', naam: 'Stichting Spaarzaam Wonen', tekst: 'Houdt het geld vast en kiest het liefst de goedkoopste weg.', tekstEn: 'Holds on to money and prefers the cheapest route.' },
];

function scoreNa(t: Team, e: Effect): number {
  const p = { ...t.pijlers };
  for (const [k, v] of Object.entries(e.pijlers ?? {})) p[k as Pijler] += v ?? 0;
  const w = PIJLERS.map((x) => p[x.key]);
  return w.reduce((a, b) => a + b, 0) + 2 * Math.min(...w);
}

function waardeer(t: Team, e: Effect, geldGewicht: number, risico = 0): number {
  return scoreNa(t, e) - score(t) + (e.geld ?? 0) * geldGewicht + (e.label ?? 0) * 0.45 - (e.onderhoud ?? 0) * 0.6 - risico;
}

function risicoKosten(t: Team, o: Optie): number {
  if (!o.risico) return 0;
  const v = kaart(o.risico.vervolg).effect ?? {};
  return o.risico.kans * -(scoreNa(t, v) - score(t) + (v.geld ?? 0) * 0.3 - (v.onderhoud ?? 0) * 0.6);
}

const som = (e: Effect) => Object.values(e.pijlers ?? {}).reduce((a, b) => a + (b ?? 0), 0);

/** Kies een optie (index in `opties`), alleen uit de betaalbare. Een klein beetje toeval maakt het menselijker. */
export function kiesOptie(stijl: Stijl, t: Team, opties: Optie[], betaalbaar: boolean[]): number {
  const kandidaten = opties.map((_, i) => i).filter((i) => betaalbaar[i]);
  const ruis = () => Math.random() * 0.3;
  const f = (i: number): number => {
    const o = opties[i];
    switch (stijl) {
      case 'puntenjager': return som(o.effect) + ruis();
      case 'zuinig': return (o.effect.geld ?? 0) * 10 + som(o.effect) + ruis();
      case 'investeerder': return waardeer(t, o.effect, 0.6, risicoKosten(t, o)) + ruis();
      default: return waardeer(t, o.effect, 0.35, risicoKosten(t, o)) + ruis();
    }
  };
  return kandidaten.reduce((a, b) => (f(b) > f(a) ? b : a));
}

function invWaarde(t: Team, inv: Investering, ci: number | null, beurtenOver: number): number {
  let v = scoreNa(t, inv.effect) - score(t);
  if (ci != null) {
    const c = t.complexen[ci];
    if (inv.effect.label) { const na = Math.min(6, c.label + inv.effect.label); if (na >= 5 && c.label < 5) v += 1; v += 0.2; }
    if (inv.effect.onderhoud) { const na = Math.max(0, c.onderhoud + inv.effect.onderhoud); if (na === 0) v += 1; v += (c.onderhoud - na) * 0.3 * Math.max(0, beurtenOver / 4); }
  }
  if (inv.bijzonder === 'nieuwbouw') v += 1 + REGELS.huurPerComplex * 0.3 * (beurtenOver / 4) + (t.afspraak.id === 'bouwen' ? 3 : 0);
  if (inv.bijzonder === 'schild') v += 0.5;
  if (t.afspraak.id === 'labels' && inv.effect.label) v += 0.7;
  if (t.afspraak.id === 'steigers' && inv.effect.onderhoud) v += 0.8;
  return v;
}

/** Volgende investering, of null als het team klaar is. */
export function kiesInvestering(stijl: Stijl, t: Team, eind: boolean, beurtenOver: number, dezeRonde: string[]): { inv: Investering; ci: number | null } | null {
  const kandidaten: { inv: Investering; ci: number | null; v: number }[] = [];
  for (const inv of INVESTERINGEN) {
    if (inv.doel === 'complex') t.complexen.forEach((_, ci) => { if (magInvesteren(t, inv, ci, dezeRonde)) kandidaten.push({ inv, ci, v: invWaarde(t, inv, ci, beurtenOver) }); });
    else if (magInvesteren(t, inv, null, dezeRonde)) kandidaten.push({ inv, ci: null, v: invWaarde(t, inv, null, beurtenOver) });
  }
  if (!kandidaten.length) return null;
  if (stijl === 'zuinig') return eind ? kandidaten.reduce((a, b) => (b.v / b.inv.kosten > a.v / a.inv.kosten ? b : a)) : null;
  const reserve = eind || stijl === 'investeerder' ? 0 : 3;
  const ok = kandidaten.filter((k) => t.geld - k.inv.kosten >= reserve && k.v / k.inv.kosten >= (eind ? 0.05 : 0.18));
  if (!ok.length) return null;
  return stijl === 'puntenjager' ? ok.reduce((a, b) => (b.v > a.v ? b : a)) : ok.reduce((a, b) => (b.v / b.inv.kosten > a.v / a.inv.kosten ? b : a));
}

/** Doet een computerteam mee aan het wijkproject? */
export function doetMeeWijk(stijl: Stijl, t: Team, kosten: number): boolean {
  if (stijl === 'zuinig') return false;
  return t.geld >= kosten + 2;
}

/** Kans dat een computerteam een kennisvraag goed heeft. */
export const KENNIS_GOED = 0.65;
