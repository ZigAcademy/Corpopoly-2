import { tl, taal } from './i18n';
import {
  KAARTEN, VAKKEN, COMPLEX_NAMEN, NIEUWBOUW_NAMEN, PIJLERS, AFSPRAKEN, AFSPRAAK_BONUS, KENNIS, WIJKPROJECTEN,
  type Effect, type Wijkproject, type Kaart, type Pijler, type Investering, type Afspraak, type KennisVraag,
} from './content';
import { TEAM_COLORS } from './theme';
import type { ComplexStaat } from './complex';
import type { Stijl } from './bot';

export interface Addertje { kaartId: string; opBeurt: number; complex: number | null }
export interface Moment { titel: string; keuze: string; waarde: number }

export interface Team {
  naam: string;
  kleur: string;
  /** Kenney-poppetje van de pion, bv. 'character-female-b' */
  figuur: string;
  /** kwadrant op het bord (0..3) */
  wijk: number;
  pos: number;
  geld: number;
  pijlers: Record<Pijler, number>;
  complexen: ComplexStaat[];
  addertjes: Addertje[];
  beurten: number;
  afspraak: Afspraak;
  /** buffer tegen de volgende tegenvaller in tevredenheid (huurdersavond) */
  schild: number;
  nieuwbouw: boolean;
  /** moet aan het eind van de beurt investeren (kwam langs Start) */
  investeren: boolean;
  historie: Moment[];
  /** Computertegenstander met deze speelstijl; leeg = mensen spelen dit team. */
  bot?: Stijl;
}

export interface Staat {
  teams: Team[];
  actief: number;
  beurtenPerTeam: number;
  gezien: string[];
  kennisGezien: string[];
  wijkGezien: string[];
}

/** Instelbare spelregels (ook gebruikt door de simulator in scripts/sim.ts). */
export const REGELS = { huurPerComplex: 3, startBudget: 15 };

export const STANDAARD_NAMEN = ['Team Noord', 'Team Oost', 'Team Zuid', 'Team West'];
export const STANDAARD_NAMEN_EN = ['Team North', 'Team East', 'Team South', 'Team West'];
export const standaardNamen = () => (taal() === 'en' ? STANDAARD_NAMEN_EN : STANDAARD_NAMEN).slice();

function schud<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export { FIGUREN } from './figuren';
import { FIGUREN } from './figuren';

export function nieuwSpel(namen: string[], beurtenPerTeam: number, bots: (Stijl | null)[] = [], figuren: string[] = []): Staat {
  const afspraken = schud(AFSPRAKEN);
  const teams: Team[] = namen.map((naam, i) => ({
    naam,
    kleur: TEAM_COLORS[i],
    figuur: figuren[i] ?? FIGUREN[i],
    wijk: i,
    pos: 0,
    geld: REGELS.startBudget,
    pijlers: { sat: 0, fin: 0, comp: 0, dur: 0 },
    complexen: COMPLEX_NAMEN[i].map((cn, j) => ({
      naam: cn,
      soort: j === 2 ? 'rij' : 'flat',
      onderhoud: [1, 2, 0][(i + j) % 3],
      label: [2, 1, 3][(i + j) % 3],
    })),
    addertjes: [],
    beurten: 0,
    afspraak: afspraken[i % afspraken.length],
    schild: 0,
    nieuwbouw: false,
    investeren: false,
    historie: [],
    ...(bots[i] ? { bot: bots[i]! } : {}),
  }));
  return { teams, actief: 0, beurtenPerTeam, gezien: [], kennisGezien: [], wijkGezien: [] };
}

/**
 * Hoe reageert de pion op een effect? Op wat er met de score gebeurt (wat het team ook ziet).
 * Verandert de score niet, en ging het alleen om geld, dan telt het geld.
 */
export function reactieWaarde(t: Team, scoreVoor: number, e: Effect): number {
  const d = score(t) - scoreVoor;
  if (d !== 0) return d;
  const pijlersGeraakt = Object.values(e.pijlers ?? {}).some((v) => v);
  return pijlersGeraakt ? 0 : Math.sign(e.geld ?? 0) * 0.5;
}

/** Score tijdens het spel: som van de pijlers plus twee keer de zwakste pijler. */
export function score(t: Team): number {
  const w = PIJLERS.map((p) => t.pijlers[p.key]);
  return w.reduce((a, b) => a + b, 0) + 2 * Math.min(...w);
}

export function zwaksteRij(t: Team): Pijler {
  return PIJLERS.reduce((a, b) => (t.pijlers[b.key] < t.pijlers[a.key] ? b : a)).key;
}

export function afspraakBehaald(t: Team): boolean {
  switch (t.afspraak.id) {
    case 'labels': return t.complexen.filter((c) => c.label >= 4).length >= 2;
    case 'steigers': return t.complexen.every((c) => c.onderhoud < 2);
    case 'tevreden': return t.pijlers.sat >= 4;
    case 'bouwen': return t.nieuwbouw;
    case 'gezond': return t.geld >= 8;
    default: return false;
  }
}

/** Eindscore: score plus de bonus voor een behaalde prestatieafspraak. */
export function eindScore(t: Team): number {
  return score(t) + (afspraakBehaald(t) ? AFSPRAAK_BONUS : 0);
}

export function trekKaart(s: Staat, soort: Kaart['soort']): Kaart {
  const pool = KAARTEN.filter((k) => k.soort === soort);
  let vrij = pool.filter((k) => !s.gezien.includes(k.id));
  if (!vrij.length) {
    s.gezien = s.gezien.filter((id) => !pool.some((k) => k.id === id));
    vrij = pool;
  }
  const k = vrij[Math.floor(Math.random() * vrij.length)];
  s.gezien.push(k.id);
  return k;
}

/** Kennisvraag die dit spel nog niet voorkwam; liefst ook over een onderwerp dat nog niet aan bod kwam. */
export function trekKennis(s: Staat): KennisVraag {
  const groepenGezien = new Set(KENNIS.filter((k) => s.kennisGezien.includes(k.id)).map((k) => k.groep ?? k.id));
  let vrij = KENNIS.filter((k) => !s.kennisGezien.includes(k.id) && !groepenGezien.has(k.groep ?? k.id));
  if (!vrij.length) vrij = KENNIS.filter((k) => !s.kennisGezien.includes(k.id));
  if (!vrij.length) { s.kennisGezien = []; vrij = KENNIS; }
  const k = vrij[Math.floor(Math.random() * vrij.length)];
  s.kennisGezien.push(k.id);
  return k;
}

/** Een wijkproject dat dit spel nog niet voorkwam (en niet over hetzelfde gaat als een gespeelde opdracht). */
export function trekWijkproject(s: Staat): Wijkproject {
  let vrij = WIJKPROJECTEN.filter((w) => !s.wijkGezien.includes(w.id) && !(w.nietNa && s.gezien.includes(w.nietNa)));
  if (!vrij.length) vrij = WIJKPROJECTEN.filter((w) => !s.wijkGezien.includes(w.id));
  if (!vrij.length) { s.wijkGezien = []; vrij = WIJKPROJECTEN; }
  const w = vrij[Math.floor(Math.random() * vrij.length)];
  s.wijkGezien.push(w.id);
  return w;
}

export function kaart(id: string): Kaart {
  return KAARTEN.find((k) => k.id === id)!;
}

/** Gaat deze kaart over een gebouw? Financiële en digitale kaarten niet. */
export function gaatOverComplex(k: Kaart): boolean {
  return !['financien', 'digitaal'].includes(k.categorie ?? '');
}

/** Het complex waar een kaart over gaat: het complex met de meeste zorgen. */
export function doelComplex(t: Team, k: Kaart): number {
  const sleutel = (c: ComplexStaat) => (k.categorie === 'duurzaam' ? -c.label : c.onderhoud) + Math.random() * 0.5;
  const kandidaten = t.complexen.map((_, i) => i).filter((i) => !k.alleenFlat || t.complexen[i].soort === 'flat');
  const lijst = kandidaten.length ? kandidaten : t.complexen.map((_, i) => i);
  return lijst.reduce((a, b) => (sleutel(t.complexen[b]) > sleutel(t.complexen[a]) ? b : a));
}

/** Pas een effect toe. Geeft terug of de huurdersavond-buffer is gebruikt. */
export function pasToe(t: Team, e: Effect, complex: number | null): boolean {
  let gebufferd = false;
  if (e.geld) t.geld += e.geld;
  for (const [k, v] of Object.entries(e.pijlers ?? {})) {
    let w = v ?? 0;
    if (k === 'sat' && w < 0 && t.schild > 0) { w += 1; t.schild--; gebufferd = true; }
    t.pijlers[k as Pijler] += w;
  }
  if (complex != null) {
    const c = t.complexen[complex];
    if (e.onderhoud) c.onderhoud = Math.max(0, Math.min(3, c.onderhoud + e.onderhoud));
    if (e.label) c.label = Math.max(0, Math.min(6, c.label + e.label));
  }
  return gebufferd;
}

/** Waarde van een effect voor de nabespreking (pijlers, plus budget licht meegeteld). */
export function waarde(e: Effect): number {
  return Object.values(e.pijlers ?? {}).reduce((a, b) => a + (b ?? 0), 0) + (e.geld ?? 0) * 0.25;
}

export interface StartUitslag { huur: number; lasten: number; extra: string[]; effect: Effect }

/** Langs Start: huur ontvangen, onderhoudslasten betalen, en het budget telt mee voor Financieel. */
export function langsStart(t: Team): StartUitslag {
  const huur = t.complexen.length * REGELS.huurPerComplex;
  const lasten = t.complexen.reduce((a, c) => a + c.onderhoud, 0);
  const effect: Effect = { geld: huur - lasten, pijlers: {} };
  const extra: string[] = [];
  const na = t.geld + huur - lasten;
  if (na < 0) {
    effect.pijlers = { fin: -1, comp: -1 };
    extra.push(tl('Je staat rood. De toezichthouder stuurt een brief: Financieel −1, Compliance −1.', 'You are in the red. The regulator sends a letter: Financial −1, Compliance −1.'));
  } else if (na >= 15) {
    effect.pijlers = { fin: 1 };
    extra.push(tl('Gezond budget: Financieel +1.', 'Healthy budget: Financial +1.'));
  }
  pasToe(t, effect, null);
  t.investeren = true;
  return { huur, lasten, extra, effect };
}

/** Kan dit team deze investering nu doen (eventueel op dit complex)? `dezeRonde`: ids die al gekocht zijn in deze ronde. */
export function magInvesteren(t: Team, inv: Investering, complex: number | null = null, dezeRonde: string[] = []): boolean {
  if (t.geld < inv.kosten) return false;
  if (inv.maxPerRonde != null && dezeRonde.filter((x) => x === inv.id).length >= inv.maxPerRonde) return false;
  if (inv.bijzonder === 'nieuwbouw' && t.nieuwbouw) return false;
  if (complex != null) {
    const c = t.complexen[complex];
    if (inv.alleenAls === 'labelNietA' && c.label >= 6) return false;
    if (inv.alleenAls === 'onderhoudNietGoed' && c.onderhoud === 0) return false;
  } else if (inv.doel === 'complex') {
    return t.complexen.some((_, i) => magInvesteren(t, inv, i, dezeRonde));
  }
  return true;
}

/** Voer een investering uit. Bij nieuwbouw komt er een complex bij (index wordt teruggegeven). */
export function investeer(t: Team, inv: Investering, complex: number | null): number | null {
  t.geld -= inv.kosten;
  pasToe(t, inv.effect, complex);
  if (inv.bijzonder === 'schild') t.schild++;
  t.historie.push({ titel: tl('Investering', 'Investment'), keuze: taal() === 'en' ? inv.en.titel : inv.titel, waarde: waarde(inv.effect) + 1 });
  if (inv.bijzonder === 'nieuwbouw') {
    t.nieuwbouw = true;
    t.complexen.push({ naam: NIEUWBOUW_NAMEN[t.wijk], soort: 'nieuw', onderhoud: 0, label: 6 });
    return t.complexen.length - 1;
  }
  return complex;
}

/** Regel B: je kunt alleen een optie kiezen die je kunt betalen. Lukt geen enkele, dan alleen de goedkoopste. */
export function betaalbareOpties(t: Team, opties: { effect: Effect }[]): boolean[] {
  const ok = opties.map((o) => t.geld + (o.effect.geld ?? 0) >= 0);
  if (ok.some(Boolean)) return ok;
  const max = Math.max(...opties.map((o) => o.effect.geld ?? 0));
  return opties.map((o) => (o.effect.geld ?? 0) === max);
}

/** Is dit vak een betaalmoment (Start of Halfjaar)? */
export function isBoekmoment(pos: number): boolean {
  return VAKKEN[pos] === 'start' || VAKKEN[pos] === 'halfjaar';
}

/** Eindafrekening van het bezit: goede labels en goed onderhoud tellen mee. */
export function eindafrekening(t: Team): Effect {
  const dur = t.complexen.filter((c) => c.label >= 5).length;
  const comp = t.complexen.filter((c) => c.onderhoud === 0).length;
  const e: Effect = { pijlers: { dur, comp } };
  pasToe(t, e, null);
  return e;
}

/** Het team met de hoogste score, behalve `zelf` (doelwit van een kennisduel). */
export function koploper(s: Staat, zelf: Team): Team | null {
  const anderen = s.teams.filter((t) => t !== zelf);
  if (!anderen.length) return null;
  return anderen.reduce((a, b) => (score(b) > score(a) ? b : a));
}
