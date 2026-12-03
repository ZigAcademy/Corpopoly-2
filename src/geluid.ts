/**
 * Geluid op het grote scherm: korte echte opnames (Kenney, CC0), alleen op spelmomenten.
 * Geen achtergrondlus. Start pas na de eerste klik of toets (regels van de browser).
 * Aan/uit wordt onthouden in de browser. De teamlaptops laden dit niet.
 */

export type Geluid =
  | 'dobbel' | 'stap' | 'kaart' | 'kaart-schuif' | 'munten' | 'bouw'
  | 'blij' | 'goed' | 'feest' | 'wijk-goed' | 'winnaar'
  | 'ahh' | 'fout' | 'wijk-mis' | 'addertje' | 'shock';

/** Sommige geluiden hebben varianten, zodat herhaling minder opvalt. */
const VARIANTEN: Partial<Record<Geluid, string[]>> = {
  dobbel: ['dobbel-1', 'dobbel-2', 'dobbel-3'],
  stap: ['stap-0', 'stap-1', 'stap-2'],
  bouw: ['bouw-0', 'bouw-1', 'bouw-2'],
};

/** Basisvolume per geluid: alles bewust zacht, de deuntjes iets duidelijker. */
const VOLUME: Record<Geluid, number> = {
  dobbel: 0.45, stap: 0.1, kaart: 0.4, 'kaart-schuif': 0.25, munten: 0.4, bouw: 0.3,
  blij: 0.45, goed: 0.45, feest: 0.4, 'wijk-goed': 0.4, winnaar: 0.5,
  ahh: 0.5, fout: 0.45, 'wijk-mis': 0.45, addertje: 0.45, shock: 0.35,
};

const ALLE = Object.keys(VOLUME).flatMap((n) => VARIANTEN[n as Geluid] ?? [n]);

let aan = (() => { try { return localStorage.getItem('corpopoly2-geluid') !== '0'; } catch { return true; } })();
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<string, AudioBuffer>();
const laatst = new Map<string, number>();

function extensie(): string {
  try { return new Audio().canPlayType('audio/ogg; codecs=vorbis') ? 'ogg' : 'm4a'; } catch { return 'm4a'; }
}

async function laad() {
  if (!ctx) return;
  const ext = extensie();
  await Promise.all(ALLE.map(async (f) => {
    try {
      const r = await fetch(`./geluid/${f}.${ext}`);
      if (!r.ok) return;
      buffers.set(f, await ctx!.decodeAudioData(await r.arrayBuffer()));
    } catch { /* dit geluid ontbreekt; het spel werkt gewoon door */ }
  }));
}

/** Maak het geluid wakker bij de eerste interactie (browsers staan eerder afspelen niet toe). */
function wek() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = aan ? 1 : 0;
      master.connect(ctx.destination);
      void laad();
    } else if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  } catch { /* geen geluidskaart: stil spelen */ }
}
addEventListener('pointerdown', wek, { capture: true });
addEventListener('keydown', wek, { capture: true });

/** Speel een geluid. `volume` vermenigvuldigt het basisvolume, `toon` verandert de toonhoogte iets. */
export function speel(naam: Geluid, opties: { volume?: number; toon?: number; vertraging?: number } = {}) {
  if (!aan || !ctx || !master) return;
  const lijst = VARIANTEN[naam] ?? [naam];
  const bestand = lijst[Math.floor(Math.random() * lijst.length)];
  const buf = buffers.get(bestand);
  if (!buf) return;
  // hetzelfde geluid niet vlak achter elkaar opstapelen
  const nu = performance.now() + (opties.vertraging ?? 0) * 1000;
  if (nu - (laatst.get(naam + (opties.vertraging ?? 0)) ?? -1e9) < 70) return;
  laatst.set(naam + (opties.vertraging ?? 0), nu);
  try {
    const bron = ctx.createBufferSource();
    bron.buffer = buf;
    bron.playbackRate.value = opties.toon ?? 1;
    const g = ctx.createGain();
    g.gain.value = VOLUME[naam] * (opties.volume ?? 1);
    bron.connect(g).connect(master);
    bron.start(ctx.currentTime + (opties.vertraging ?? 0));
    logboek.push(`${(performance.now() / 1000).toFixed(1)}s ${naam}`);
    if (logboek.length > 200) logboek.shift();
  } catch { /* niet erg */ }
}

export function geluidAan(): boolean { return aan; }

/** Voor testen: laatste afgespeelde geluiden en de staat van de geluidsmotor. */
const logboek: string[] = [];
export function geluidStatus() { return { aan, staat: ctx?.state ?? 'nog niet gestart', geladen: buffers.size, van: ALLE.length, gespeeld: logboek.slice(-40) }; }

export function zetGeluid(ja: boolean) {
  aan = ja;
  try { localStorage.setItem('corpopoly2-geluid', ja ? '1' : '0'); } catch { /* niet erg */ }
  if (ctx && master) master.gain.setTargetAtTime(ja ? 1 : 0, ctx.currentTime, 0.05);
}
