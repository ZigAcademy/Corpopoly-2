/**
 * Balanssimulatie voor Corpopoly 2.0. Gebruikt de echte spelregels uit src/game.ts en src/content.ts,
 * zonder 3D. Bouwen en draaien: npm run sim
 */
import {
  nieuwSpel, score, eindScore, trekKaart, trekKennis, kaart, doelComplex, pasToe, langsStart,
  magInvesteren, investeer, eindafrekening, afspraakBehaald, koploper, REGELS, STANDAARD_NAMEN, betaalbareOpties, isBoekmoment, gaatOverComplex,
  type Team, type Staat,
} from '../src/game';
import { VAKKEN, INVESTERINGEN, WIJKPROJECTEN, PIJLERS, type Effect, type Kaart, type Investering, type Pijler } from '../src/content';

/** Regelvarianten om te testen (niet in het spel zelf). */
export const VARIANT = { eindRoodStraf: false };

type Stijl = 'willekeurig' | 'puntenjager' | 'zuinig' | 'slim' | 'investeerder';
const RND = Math.random;
const pick = <T>(a: T[]) => a[Math.floor(RND() * a.length)];

/* ---------------- waardering ---------------- */
function scoreNa(t: Team, e: Effect): number {
  const p = { ...t.pijlers };
  for (const [k, v] of Object.entries(e.pijlers ?? {})) p[k as Pijler] += v ?? 0;
  const w = PIJLERS.map((x) => p[x.key]);
  return w.reduce((a, b) => a + b, 0) + 2 * Math.min(...w);
}
/** Hoeveel is een effect waard voor een denkend team (score, geld, bezit, risico). */
function waardeer(t: Team, e: Effect, geldGewicht: number, risico = 0): number {
  return scoreNa(t, e) - score(t) + (e.geld ?? 0) * geldGewicht + (e.label ?? 0) * 0.45 - (e.onderhoud ?? 0) * 0.6 - risico;
}
function risicoKosten(t: Team, o: { risico?: { kans: number; vervolg: string } }): number {
  if (!o.risico) return 0;
  const v = kaart(o.risico.vervolg).effect ?? {};
  return o.risico.kans * -(scoreNa(t, v) - score(t) + (v.geld ?? 0) * 0.3 - (v.onderhoud ?? 0) * 0.6);
}
const som = (e: Effect) => Object.values(e.pijlers ?? {}).reduce((a, b) => a + (b ?? 0), 0);

function kiesOptie(stijl: Stijl, t: Team, k: Kaart): number {
  const o = k.opties!;
  const ok = betaalbareOpties(t, o);
  const kandidaten = o.map((_, i) => i).filter((i) => ok[i]);
  const best = (f: (i: number) => number) => kandidaten.reduce((a, b) => (f(b) > f(a) ? b : a));
  switch (stijl) {
    case 'willekeurig': return pick(kandidaten);
    case 'puntenjager': return best((i) => som(o[i].effect) + RND() * 0.01);
    case 'zuinig': return best((i) => (o[i].effect.geld ?? 0) * 10 + som(o[i].effect));
    case 'slim': return best((i) => waardeer(t, o[i].effect, 0.35, risicoKosten(t, o[i])));
    case 'investeerder': return best((i) => waardeer(t, o[i].effect, 0.6, risicoKosten(t, o[i])));
  }
}

/** Waarde van een investering (incl. eindafrekening en lagere lasten), per complex. */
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

interface Statistiek {
  startMomenten: number; startBudget: number[]; kanInvesteren: number; investeringen: number; investeringNaam: Record<string, number>;
  roodBijStart: number; eindGeld: number[]; laps: number[];
}
const nieuweStat = (): Statistiek => ({ startMomenten: 0, startBudget: [], kanInvesteren: 0, investeringen: 0, investeringNaam: {}, roodBijStart: 0, eindGeld: [], laps: [] });

function investeerRonde(stijl: Stijl, t: Team, eind: boolean, beurtenOver: number, st: Statistiek) {
  const dezeRonde: string[] = [];
  for (let n = 0; n < 8; n++) {
    const kandidaten: { inv: Investering; ci: number | null; v: number }[] = [];
    for (const inv of INVESTERINGEN) {
      if (inv.doel === 'complex') t.complexen.forEach((_, ci) => { if (magInvesteren(t, inv, ci, dezeRonde)) kandidaten.push({ inv, ci, v: invWaarde(t, inv, ci, beurtenOver) }); });
      else if (magInvesteren(t, inv, null, dezeRonde)) kandidaten.push({ inv, ci: null, v: invWaarde(t, inv, null, beurtenOver) });
    }
    if (!kandidaten.length) return;
    let keuze: (typeof kandidaten)[number] | null = null;
    if (stijl === 'willekeurig') keuze = RND() < 0.6 ? pick(kandidaten) : null;
    else if (stijl === 'zuinig') keuze = eind ? kandidaten.reduce((a, b) => (b.v / b.inv.kosten > a.v / a.inv.kosten ? b : a)) : null;
    else {
      const reserve = eind ? 0 : stijl === 'investeerder' ? 0 : 3;
      const ok = kandidaten.filter((k) => t.geld - k.inv.kosten >= reserve && k.v / k.inv.kosten >= (eind ? 0.05 : 0.18));
      if (stijl === 'puntenjager') keuze = ok.length ? ok.reduce((a, b) => (b.v > a.v ? b : a)) : null;
      else keuze = ok.length ? ok.reduce((a, b) => (b.v / b.inv.kosten > a.v / a.inv.kosten ? b : a)) : null;
    }
    if (!keuze) return;
    investeer(t, keuze.inv, keuze.ci);
    dezeRonde.push(keuze.inv.id);
    st.investeringen++;
    st.investeringNaam[keuze.inv.id] = (st.investeringNaam[keuze.inv.id] ?? 0) + 1;
  }
}

/* ---------------- één spel ---------------- */
export function speel(stijlen: Stijl[], beurten: number, kennisGoed = 0.6, st: Statistiek[] = stijlen.map(nieuweStat)) {
  const s: Staat = nieuwSpel(STANDAARD_NAMEN.slice(0, stijlen.length), beurten);
  const laps = s.teams.map(() => 0);
  const keuzes: Record<string, Record<string, number>> = {};
  let beurtenTotaal = 0;
  while (!s.teams.every((t) => t.beurten >= beurten) && beurtenTotaal < 1000) {
    const ti = s.actief, t = s.teams[ti], stijl = stijlen[ti];
    let bonus = false;
    for (;;) {
      beurtenTotaal++;
      if (!bonus) {
        for (const a of t.addertjes.filter((x) => x.opBeurt <= t.beurten)) {
          t.addertjes.splice(t.addertjes.indexOf(a), 1);
          pasToe(t, kaart(a.kaartId).effect ?? {}, a.complex);
        }
      }
      const n = 1 + Math.floor(RND() * 6);
      for (let i = 0; i < n; i++) {
        t.pos = (t.pos + 1) % VAKKEN.length;
        if (isBoekmoment(t.pos)) {
          laps[ti]++;
          const voor = t.geld;
          langsStart(t);
          st[ti].startMomenten++;
          st[ti].startBudget.push(t.geld);
          if (voor + 0 < 0 || t.geld < 0) st[ti].roodBijStart++;
          if (INVESTERINGEN.some((inv) => magInvesteren(t, inv))) st[ti].kanInvesteren++;
        }
      }
      const soort = VAKKEN[t.pos];
      const keuzeKaart = soort === 'opdracht' ? trekKaart(s, 'opdracht') : soort === 'shock' ? trekKaart(s, 'shock') : null;
      if (keuzeKaart?.opties) {
        const k = keuzeKaart;
        const ci = gaatOverComplex(k) ? doelComplex(t, k) : null;
        const oi = kiesOptie(stijl, t, k);
        const o = k.opties![oi];
        (keuzes[k.id] ??= {})[o.titel] = (keuzes[k.id][o.titel] ?? 0) + 1;
        pasToe(t, o.effect, ci);
        if (o.risico && RND() < o.risico.kans) t.addertjes.push({ kaartId: o.risico.vervolg, opBeurt: t.beurten + o.risico.naBeurten, complex: ci });
      } else if (keuzeKaart) {
        (keuzeKaart.sectorbreed ? s.teams : [t]).forEach((x) => pasToe(x, keuzeKaart.effect ?? {}, null));
      } else if (soort === 'kans') {
        const k = trekKaart(s, 'kans');
        (k.sectorbreed ? s.teams : [t]).forEach((x) => pasToe(x, k.effect ?? {}, x === t ? Math.floor(RND() * t.complexen.length) : null));
        const r = k.koploper ? koploper(s, t) : null;
        if (r && k.koploper) pasToe(r, k.koploper, null);
      } else if (soort === 'kennis') {
        trekKennis(s);
        const rival = koploper(s, t);
        if (RND() < kennisGoed) { pasToe(t, { geld: 2, pijlers: { comp: 1 } }, null); if (rival) rival.geld -= 1; }
        else pasToe(t, { geld: -1 }, null);
      } else if (soort === 'wijk') {
        const WIJK = WIJKPROJECTEN[Math.floor(RND() * WIJKPROJECTEN.length)];
        const mee = s.teams.map((x, i) => {
          const sj = stijlen[i];
          if (sj === 'zuinig') return false;
          if (sj === 'willekeurig') return RND() < 0.5;
          return x.geld >= 5;
        });
        const gelukt = mee.filter(Boolean).length >= Math.ceil(s.teams.length / 2);
        s.teams.forEach((x, i) => {
          if (gelukt) { pasToe(x, WIJK.iedereen, null); if (mee[i]) pasToe(x, { ...WIJK.meebetalers, geld: (WIJK.meebetalers.geld ?? 0) - WIJK.kosten }, null); }
          else pasToe(x, WIJK.teWeinig, null);
        });
      }
      if (t.investeren) { t.investeren = false; investeerRonde(stijl, t, false, beurten - t.beurten, st[ti]); }
      if (!bonus) t.beurten++;
      if (n === 6 && !bonus) { bonus = true; continue; }
      break;
    }
    s.actief = (s.actief + 1) % s.teams.length;
  }
  s.teams.forEach((t) => { for (const a of t.addertjes.splice(0)) pasToe(t, kaart(a.kaartId).effect ?? {}, a.complex); });
  s.teams.forEach((t, i) => investeerRonde(stijlen[i], t, true, 0, st[i]));
  s.teams.forEach((t, i) => {
    st[i].eindGeld.push(t.geld); st[i].laps.push(laps[i]); eindafrekening(t);
    if (VARIANT.eindRoodStraf && t.geld < 0) pasToe(t, { pijlers: { fin: -Math.ceil(-t.geld / 3), comp: -1 } }, null);
  });
  return { s, keuzes };
}

/* ---------------- experimenten ---------------- */
const gem = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const pct = (x: number) => `${Math.round(x * 100)}%`;
const r1 = (x: number) => Math.round(x * 10) / 10;

function reeks(stijlen: Stijl[], beurten: number, n: number) {
  const st = stijlen.map(nieuweStat);
  const wins = stijlen.map(() => 0), scores = stijlen.map(() => [] as number[]), afspraak = stijlen.map(() => 0);
  const alleKeuzes: Record<string, Record<string, number>> = {};
  const marges: number[] = [];
  for (let g = 0; g < n; g++) {
    // wissel de volgorde zodat de startpositie niet meetelt
    const rot = g % stijlen.length;
    const volgorde = stijlen.map((_, i) => (i + rot) % stijlen.length);
    const stijlenG = volgorde.map((i) => stijlen[i]);
    const stG = volgorde.map((i) => st[i]);
    const { s, keuzes } = speel(stijlenG, beurten, 0.6, stG);
    const es = s.teams.map(eindScore);
    const max = Math.max(...es);
    const winnaars = es.map((x, i) => (x === max ? i : -1)).filter((i) => i >= 0);
    winnaars.forEach((i) => (wins[volgorde[i]] += 1 / winnaars.length));
    s.teams.forEach((t, i) => { scores[volgorde[i]].push(es[i]); if (afspraakBehaald(t)) afspraak[volgorde[i]]++; });
    const gesorteerd = es.slice().sort((a, b) => b - a);
    marges.push(gesorteerd[0] - gesorteerd[1]);
    for (const [k, v] of Object.entries(keuzes)) for (const [o, c] of Object.entries(v)) (alleKeuzes[k] ??= {})[o] = (alleKeuzes[k][o] ?? 0) + c;
  }
  return {
    stijlen: stijlen.map((sj, i) => ({
      stijl: sj, winst: pct(wins[i] / n), score: r1(gem(scores[i])), afspraak: pct(afspraak[i] / n),
      langsStartPerSpel: r1(st[i].startMomenten / n), budgetBijStart: r1(gem(st[i].startBudget)),
      kanInvesterenBijStart: pct(st[i].kanInvesteren / Math.max(1, st[i].startMomenten)),
      investeringenPerSpel: r1(st[i].investeringen / n), roodBijStart: pct(st[i].roodBijStart / Math.max(1, st[i].startMomenten)),
      eindBudget: r1(gem(st[i].eindGeld)), eindRood: pct(st[i].eindGeld.filter((x) => x < 0).length / n),
      geenStartPassage: pct(st[i].laps.filter((x) => x === 0).length / n),
      investeringMix: st[i].investeringNaam,
    })),
    margeMediaan: marges.sort((a, b) => a - b)[Math.floor(marges.length / 2)],
    keuzes: alleKeuzes,
  };
}

const args = process.argv.slice(2);
const N = Number(args[0] ?? 2000);
const uit: Record<string, unknown> = {};
const ALLE: Stijl[] = ['slim', 'puntenjager', 'zuinig', 'investeerder'];

// 1. huidige instellingen
REGELS.huurPerComplex = 3; REGELS.startBudget = 15;
for (const b of [6, 9, 12]) uit[`gemengd_4teams_${b}beurten`] = reeks(ALLE, b, N);
uit['willekeurig_4teams_9'] = reeks(['willekeurig', 'willekeurig', 'willekeurig', 'willekeurig'], 9, N);
uit['slim_spiegel_4teams_9'] = reeks(['slim', 'slim', 'slim', 'slim'], 9, N);
uit['gemengd_2teams_9_slim_vs_punten'] = reeks(['slim', 'puntenjager'], 9, N);
uit['gemengd_2teams_9_slim_vs_zuinig'] = reeks(['slim', 'zuinig'], 9, N);

// 2. sweep huur × startbudget (gemengd, 4 teams, 9 beurten)
const sweep: unknown[] = [];
for (const huur of [2, 3, 4]) for (const start of [10, 12, 15, 18]) {
  REGELS.huurPerComplex = huur; REGELS.startBudget = start;
  const r = reeks(ALLE, 9, Math.round(N / 2));
  const w = reeks(['willekeurig', 'willekeurig', 'willekeurig', 'willekeurig'], 9, Math.round(N / 4));
  sweep.push({ huur, start, ...Object.fromEntries(r.stijlen.map((x) => [x.stijl, `${x.winst} | inv ${x.investeringenPerSpel} | bijStart ${x.budgetBijStart} | eind ${x.eindBudget} | rood ${x.eindRood}`])), willekeurig: `bijStart ${w.stijlen[0].budgetBijStart} | kanInv ${w.stijlen[0].kanInvesterenBijStart} | inv ${w.stijlen[0].investeringenPerSpel} | eindRood ${w.stijlen[0].eindRood}` });
}
uit['sweep'] = sweep;
REGELS.huurPerComplex = 3; REGELS.startBudget = 15;
console.log(JSON.stringify(uit, null, 1));
