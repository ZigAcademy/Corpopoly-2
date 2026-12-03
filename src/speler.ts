/**
 * Spelerscherm voor een team (meestal een laptop waar het hele team op meekijkt): openen via de link met ?kamer=CODE.
 * Je kiest je team, ziet je eigen stand, en als jouw team aan zet is kies je hier.
 */
import './speler.css';
import { verbind, volgStaat, meldAan, stuurActie, type Staat2, type Vraag } from './net';
import { FIGUREN, figuurPlaatje, schoneNaam } from './figuren';
import { houdWakker } from './wakker';

houdWakker();

const params = new URLSearchParams(location.search);
const kamer = (params.get('kamer') ?? '').toUpperCase();
const opslagSleutel = `corpopoly2-team-${kamer}`;
let mijnTeam: number | null = (() => { try { const v = localStorage.getItem(opslagSleutel); return v == null ? null : Number(v); } catch { return null; } })();
let staat: Staat2 | null = null;
let verstuurd: string | null = null;
let afmelden: (() => void) | null = null;
/** staat de poppetjeskiezer open (tijdens het spel dichtgeklapt) */
let figuurOpen = false;
/** naam die de speler aan het typen is (blijft staan als het scherm ververst) */
let naamConcept: string | null = null;
let naamFocus = false;

const PIJLERS: [string, string, string][] = [['sat', 'Tevr.', 'Satisf.'], ['fin', 'Fin.', 'Fin.'], ['comp', 'Compl.', 'Compl.'], ['dur', 'Duurz.', 'Sustain.']];
/** Het spelerscherm volgt de taal van het grote scherm; tot die bekend is, de taal van de browser. */
const tl = (nl: string, en: string) => ((staat?.taal ?? (navigator.language.startsWith('nl') ? 'nl' : 'en')) === 'en' ? en : nl);
const esc = (x: string) => x.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const teller = (v: number) => (v > 0 ? `+${v}` : `${v}`);

document.body.className = 'speler';
document.body.innerHTML = `<main id="app" aria-live="polite"></main>`;
const app = document.getElementById('app')!;

function teken() {
  if (!kamer) { app.innerHTML = `<section class="blok"><h1>Corpopoly 2.0</h1><p>${tl('Open de link van de spelleider op de laptop van jullie team.', 'Open the link from the game leader on your team laptop.')}</p></section>`; return; }
  if (!staat) { app.innerHTML = `<section class="blok"><h1>${tl('Kamer', 'Room')} ${esc(kamer)}</h1><p>${tl('Verbinden…', 'Connecting…')}</p><p class="klein">${tl('Lukt het niet? Controleer de kamercode op het grote scherm.', 'Not working? Check the room code on the big screen.')}</p></section>`; return; }

  // team kiezen
  if (mijnTeam == null || !staat.teams[mijnTeam] || staat.teams[mijnTeam].bot) {
    app.innerHTML = `<section class="blok"><h1>${tl('Kies je team', 'Choose your team')}</h1><p class="klein">${tl('Kamer', 'Room')} ${esc(kamer)}</p>
      <div class="teamkeuze">${staat.teams.map((t, i) => t.bot ? '' : `<button data-team="${i}" style="--team:${t.kleur}"><span class="stip"></span>${esc(t.naam)}</button>`).join('')}</div></section>`;
    app.querySelectorAll<HTMLButtonElement>('[data-team]').forEach((b) => (b.onclick = async () => {
      mijnTeam = Number(b.dataset.team);
      try { localStorage.setItem(opslagSleutel, String(mijnTeam)); } catch { /* niet erg */ }
      afmelden?.();
      afmelden = await meldAan(kamer, mijnTeam);
      teken();
    }));
    return;
  }

  const t = staat.teams[mijnTeam];
  const v = staat.vraag;
  const voorMij = v && v.token !== verstuurd && (v.wie === mijnTeam || (v.wie === -1 && v.knoppen.some((k) => k.v.endsWith(`-${mijnTeam}`))));
  const actief = staat.teams[staat.actief];

  app.innerHTML = `
    <header class="kop" style="--team:${t.kleur}">
      <div>${t.figuur ? `<img class="mijnfiguur" src="${figuurPlaatje(t.figuur)}" alt="" />` : '<span class="stip"></span>'}<b>${esc(t.naam)}</b></div><div class="score">${t.score}</div>
    </header>
    <div class="pijlers">${PIJLERS.map(([k, n, ne]) => `<div><span>${tl(n, ne)}</span><b class="${(t.pijlers[k] ?? 0) < 0 ? 'neg' : ''}">${teller(t.pijlers[k] ?? 0)}</b></div>`).join('')}</div>
    <div class="regel"><span>Budget <b class="${t.geld < 0 ? 'neg' : ''}">${t.geld}</b></span><span>Labels <b>${esc(t.labels)}</b></span><span>${tl('Beurt', 'Turn')} ${t.beurten}/${staat.beurtenPerTeam}</span></div>
    <p class="afspraak">${tl('Afspraak', 'Agreement')}: ${esc(t.afspraak)}</p>
    <button class="figuurwissel" id="anderTeam">${tl('Verkeerd team? Kies een ander team', 'Wrong team? Choose another team')}</button>
    ${staat.fase === 'instellen' ? naamBlok(t.naam) : ''}
    ${figuurBlok(t.figuur ?? '', staat.fase === 'instellen' || staat.fase === 'menu' || figuurOpen)}
    ${staat.fase === 'menu' || staat.fase === 'instellen' ? `<section class="blok"><p>${tl('Wacht op de spelleider…', 'Waiting for the game leader…')}</p></section>`
      : staat.fase === 'uitslag' ? `<section class="blok"><h2>${tl('Het spel is afgelopen', 'The game is over')}</h2><p>${tl('Kijk op het grote scherm voor de uitslag en de nabespreking.', 'Look at the big screen for the results and the debrief.')}</p></section>`
      : voorMij ? kaart(v!, true)
      : verstuurd && v && v.token === verstuurd ? `<section class="blok"><p>${tl('Je keuze is verstuurd. Kijk op het grote scherm.', 'Your choice has been sent. Look at the big screen.')}</p></section>`
      : `<section class="blok wacht" style="--team:${actief?.kleur}"><p><b>${esc(actief?.naam ?? '')}</b> ${tl('is aan zet', 'is playing')}${actief?.bot ? ' (computer)' : ''}.</p>${v && v.titel ? kaart(v, false) : ''}</section>`}`;

  app.querySelectorAll<HTMLButtonElement>('[data-figuur]').forEach((b) => (b.onclick = () => {
    stuurActie(kamer, { team: mijnTeam!, token: 'figuur', v: `figuur-${b.dataset.figuur}` });
    if (navigator.vibrate) navigator.vibrate(30);
    figuurOpen = false;
    b.classList.add('aan');
  }));
  const ni = app.querySelector<HTMLInputElement>('#teamnaam');
  if (ni) {
    ni.oninput = () => { naamConcept = ni.value; };
    ni.onfocus = () => { naamFocus = true; };
    ni.onblur = () => { naamFocus = false; };
    if (naamFocus) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
  }
  const nf = app.querySelector<HTMLFormElement>('#naamform');
  if (nf) nf.onsubmit = (e) => {
    e.preventDefault();
    const n = schoneNaam(naamConcept ?? '');
    if (n) stuurActie(kamer, { team: mijnTeam!, token: 'naam', v: n });
    naamConcept = null;
    naamFocus = false;
    ni?.blur();
    if (navigator.vibrate) navigator.vibrate(30);
  };
  const at = app.querySelector<HTMLButtonElement>('#anderTeam');
  if (at) at.onclick = () => {
    afmelden?.();
    afmelden = null;
    mijnTeam = null;
    try { localStorage.removeItem(opslagSleutel); } catch { /* niet erg */ }
    teken();
  };
  const fk = app.querySelector<HTMLButtonElement>('#figuurOpen');
  if (fk) fk.onclick = () => { figuurOpen = !figuurOpen; teken(); };
  app.querySelectorAll<HTMLButtonElement>('[data-v]').forEach((b) => (b.onclick = () => {
    if (!v) return;
    verstuurd = v.token;
    stuurActie(kamer, { team: mijnTeam!, token: v.token, v: b.dataset.v! });
    if (navigator.vibrate) navigator.vibrate(30);
    teken();
  }));
}

/** Teamnaam aanpassen (voor het spel begint). */
function naamBlok(huidig: string): string {
  return `<form class="blok" id="naamform"><h2>${tl('Jullie teamnaam', 'Your team name')}</h2>
    <div class="naamrij"><input id="teamnaam" maxlength="30" autocomplete="off" value="${esc(naamConcept ?? huidig)}" aria-label="${tl('Teamnaam', 'Team name')}" /><button type="submit">${tl('Opslaan', 'Save')}</button></div></form>`;
}

/** Poppetje kiezen: open in het menu, tijdens het spel achter een knop. */
function figuurBlok(mijn: string, open: boolean): string {
  if (!staat || mijnTeam == null) return '';
  const bezet = new Set(staat.teams.filter((_, i) => i !== mijnTeam).map((x) => x.figuur));
  if (!open) return `<button class="figuurwissel" id="figuurOpen">${tl('Ander poppetje kiezen', 'Choose another character')}</button>`;
  return `<section class="blok"><h2>${tl('Kies je poppetje', 'Choose your character')}</h2>
    <div class="figuren">${FIGUREN.map((f) => `<button data-figuur="${f}" class="${f === mijn ? 'aan' : ''}" ${bezet.has(f) ? 'disabled' : ''} aria-label="${f.replace('character-', '')}"><img src="${figuurPlaatje(f)}" alt="" /></button>`).join('')}</div>
    ${staat.fase !== 'menu' ? `<button class="figuurwissel" id="figuurOpen">${tl('Sluiten', 'Close')}</button>` : ''}</section>`;
}

function kaart(v: Vraag, kiezen: boolean): string {
  // een ander team moet gooien: daar is niets te tonen
  if (!kiezen && v.knoppen.length === 1 && v.knoppen[0].v === 'gooi') return '';
  // bij het wijkproject zie je alleen je eigen keuzeknoppen
  const knoppen = v.wie === -1 ? v.knoppen.filter((k) => k.v.endsWith(`-${mijnTeam}`)) : v.knoppen;
  const titel = v.knoppen.length === 1 && v.knoppen[0].v === 'gooi' ? tl('Jullie zijn aan zet', "It's your turn") : v.titel;
  return `<section class="kaart">
    ${v.beeld ? `<img src="${v.beeld}" alt="" />` : ''}
    ${v.soort ? `<div class="soort">${esc(v.soort)}</div>` : ''}
    ${titel ? `<h2>${esc(titel)}</h2>` : ''}
    ${v.tekst ? `<p class="${(v.soort.startsWith('Uitkomst') || v.soort.startsWith('Outcome')) ? 'uitkomst' : ''}">${esc(v.tekst).replace(/\n/g, '<br>')}</p>` : ''}
    ${kiezen ? `<div class="knoppen">${knoppen.map((k) => `<button data-v="${esc(k.v)}" ${k.uit ? 'disabled' : ''}><b>${esc(k.v.startsWith('mee-') ? tl('Meedoen', 'Join in') : k.v.startsWith('niet-') ? tl('Niet meedoen', 'Do not join') : k.v === 'gooi' ? tl('Gooi de dobbelsteen', 'Roll the dice') : k.label)}</b>${k.sub ? `<span>${esc(k.sub)}</span>` : ''}${k.chips?.length ? `<span class="chips">${k.chips.map((c) => `<i class="chip ${c.pos ? 'pos' : 'neg'}">${esc(c.t)}</i>`).join('')}</span>` : ''}</button>`).join('')}</div>` : ''}
  </section>`;
}

(async () => {
  teken();
  if (!kamer) return;
  const ok = await verbind();
  if (!ok) { app.innerHTML = `<section class="blok"><h1>${tl('Geen verbinding', 'No connection')}</h1><p>${tl('Controleer je internet en probeer het opnieuw.', 'Check your internet connection and try again.')}</p></section>`; return; }
  if (mijnTeam != null) afmelden = await meldAan(kamer, mijnTeam);
  volgStaat(kamer, (st) => {
    staat = st;
    document.documentElement.lang = st?.taal ?? 'nl';
    teken();
  });
})();
