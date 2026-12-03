import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import './style.css';
import { vernieuwIconen, icoonPlaatje, bouwBord, vakPositie, RING } from './board';
import { ComplexView, LABELS, type ComplexStaat } from './complex';
import { laadKenney, maakPion, pionAnim, tikPion } from './models';
import { figuurPlaatje, schoneNaam } from './figuren';
import { houdWakker, kanVolledigScherm, isVolledigScherm, wisselVolledigScherm } from './wakker';
import { speel, geluidAan, zetGeluid, geluidStatus, type Geluid } from './geluid';
import { VAKKEN, PIJLERS, COMPLEX_NAMEN, KAARTEN, INVESTERINGEN, AFSPRAAK_BONUS, type Kaart, type Effect, type Optie, type Investering, type Wijkproject } from './content';
import {
  nieuwSpel, score, eindScore, zwaksteRij, trekKaart, trekKennis, kaart, doelComplex, gaatOverComplex, pasToe, langsStart, waarde,
  magInvesteren, investeer, reactieWaarde, trekWijkproject, eindafrekening, betaalbareOpties, isBoekmoment, afspraakBehaald, koploper, STANDAARD_NAMEN, STANDAARD_NAMEN_EN, standaardNamen, FIGUREN, type Team, type Staat,
} from './game';
import { WORLD, TEAM_COLORS } from './theme';
import { PERSONAS, kiesOptie, kiesInvestering, doetMeeWijk, KENNIS_GOED, type Stijl } from './bot';
import { verbind, nieuweKamercode, publiceer, luisterNaarActies, luisterNaarSpelers, type Vraag, type Actie, type Staat2 } from './net';
import QRCode from 'qrcode';
import { tl, taal, zetTaal, bijTaalwissel } from './i18n';

const MINDER_BEWEGING = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id: string) => document.getElementById(id)!;
/** rAF, maar met terugval als het tabblad verborgen is (anders staat het spel stil). */
const volgend = (f: () => void) => (document.hidden ? setTimeout(f, 16) : requestAnimationFrame(f));
const wacht = (ms: number) => new Promise((r) => setTimeout(r, MINDER_BEWEGING ? ms * 0.3 : ms));

/* ---------------- renderer, scene, licht ---------------- */
const canvas = $('scene') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(WORLD.sky);
scene.fog = new THREE.Fog(WORLD.sky, 40, 75);
scene.add(new THREE.HemisphereLight('#FFFFFF', '#9CC98A', 1.6));
const zon = new THREE.DirectionalLight('#FFF1D6', 2.2);
zon.position.set(-12, 22, 10);
zon.castShadow = true;
zon.shadow.mapSize.set(2048, 2048);
Object.assign(zon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
zon.shadow.bias = -0.0004;
zon.shadow.normalBias = 0.02;
scene.add(zon);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const OVERZICHT = { pos: new THREE.Vector3(0, 21, 19), doel: new THREE.Vector3(0, 0, 0.8) };
camera.position.copy(OVERZICHT.pos);
const camDoel = OVERZICHT.doel.clone();

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // smalle schermen: verder weg, zodat het hele bord past
  camera.fov = w / h < 1.2 ? 52 : 38;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

/* camera-animatie */
let camTween: { van: THREE.Vector3; naar: THREE.Vector3; dVan: THREE.Vector3; dNaar: THREE.Vector3; t: number; start: number; duur: number; klaar: () => void } | null = null;
let focus = false;
function camNaar(pos: THREE.Vector3, doel: THREE.Vector3, duur = 1.2): Promise<void> {
  return new Promise((klaar) => {
    camTween = { van: camera.position.clone(), naar: pos.clone(), dVan: camDoel.clone(), dNaar: doel.clone(), t: 0, start: performance.now(), duur: MINDER_BEWEGING ? 0.01 : versnel() ? duur * 0.55 : duur, klaar };
  });
}
/** Computerteam aan zet op snel tempo: animaties korter. */
function versnel(): boolean { return botSnel && !!s?.teams[s.actief]?.bot; }
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* ---------------- spel opbouwen ---------------- */
let s: Staat = nieuwSpel(STANDAARD_NAMEN, 6);
let bord: ReturnType<typeof bouwBord>;
let views: ComplexView[][] = [];
let decor: ComplexView[] = [];
let pionnen: THREE.Group[] = [];

const WIJK_MIDDEN = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
/** plekken in een wijk; de vierde is voor nieuwbouw */
const PLEK = [[-1.35, -1.1], [1.35, -1.1], [0, 1.55], [2.2, 0.75]];

/** Laat de pion van een team reageren: juichen bij winst, nee schudden bij verlies. */
function reageer(team: number, w: number) {
  const p = pionnen[team];
  if (!p || w === 0) return;
  p.userData.kijk = true;
  pionAnim(p, w > 0 ? 'emote-yes' : 'emote-no', 3);
}

/**
 * De camera zoomt in op de pion van het team. Iets goeds: springen en juichen.
 * Iets slechts: nee schudden en nukkig de rug toekeren. Daarna terug naar het bord.
 */
async function reactieMoment(team: number, w: number, geluid: Geluid | null | undefined = undefined) {
  const p = pionnen[team];
  if (!p || w === 0) return;
  const klank = geluid === undefined ? (w > 0 ? 'blij' : 'ahh') : geluid;
  if (MINDER_BEWEGING) { if (klank) speel(klank); reageer(team, w); return; }
  // schuin van boven, vanaf de kant van het bord: zo staan andere pionnen op hetzelfde vak niet in de weg
  const naarMidden = new THREE.Vector3(-p.position.x, 0, -p.position.z).normalize();
  // de pion stapt even naar voren, zodat andere pionnen op hetzelfde vak er niet voor staan
  const basis = p.position.clone();
  p.position.add(naarMidden.clone().multiplyScalar(0.3));
  // andere pionnen op hetzelfde vak even weg, zodat je dit poppetje goed ziet
  const buren = pionnen.filter((q) => q !== p && q.visible && q.position.distanceTo(basis) < 1.2);
  buren.forEach((q) => (q.visible = false));
  const camPos = p.position.clone().add(naarMidden.clone().multiplyScalar(3.4)).setY(p.position.y + 2.4);
  focus = true;
  document.body.classList.add('zoom');
  p.userData.kijk = true;
  p.rotation.y = Math.atan2(camPos.x - p.position.x, camPos.z - p.position.z);
  maakZichtVrij(camPos, p.position);
  await camNaar(camPos, p.position.clone().add(new THREE.Vector3(0, 0.35, 0)), versnel() ? 0.6 : 0.9);
  if (w > 0) {
    pionAnim(p, 'jump', 1, 'emote-yes');
    if (klank) speel(klank);
    await wacht(versnel() ? 1300 : 2300);
  } else {
    pionAnim(p, 'emote-no', 2);
    if (klank) speel(klank);
    await wacht(versnel() ? 800 : 1400);
    p.userData.nukkig = true; // draait zich om
    await wacht(versnel() ? 900 : 1600);
    p.userData.nukkig = false;
  }
  pionAnim(p, 'idle');
  p.position.copy(basis);
  buren.forEach((q) => (q.visible = true));
  document.body.classList.remove('zoom');
  await terugNaarOverzicht();
}


/** Ander poppetje voor een team: de pion wordt op dezelfde plek vervangen. */
function wisselFiguur(team: number, figuur: string) {
  const t = s.teams[team];
  if (!t || !FIGUREN.includes(figuur) || s.teams.some((x, i) => i !== team && x.figuur === figuur)) return;
  if (lopen && team === s.actief) return;
  t.figuur = figuur;
  const oud = pionnen[team];
  const p = maakPion(t.kleur, figuur);
  p.position.copy(oud.position);
  p.rotation.copy(oud.rotation);
  p.userData.kijk = true;
  scene.remove(oud);
  scene.add(p);
  pionnen[team] = p;
  pionAnim(p, 'emote-yes', 2);
  publiceerStaat();
}

function pionPlek(teamIdx: number, vak: number): THREE.Vector3 {
  const p = vakPositie(vak);
  const o = [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]][teamIdx];
  return p.add(new THREE.Vector3(o[0], 0.13, o[1]));
}

function plaatsComplex(staat: ComplexStaat, wijk: number, plek: number, kleur: string): ComplexView {
  const v = new ComplexView(staat, kleur);
  v.groep.position.set(WIJK_MIDDEN[wijk][0] + PLEK[plek][0], 0.02, WIJK_MIDDEN[wijk][1] + PLEK[plek][1]);
  scene.add(v.groep);
  return v;
}

/** Zet de wijken en pionnen neer voor de teams in `s`. Lege wijken krijgen complexen van andere verhuurders. */
function bouwWijken() {
  [...views.flat(), ...decor].forEach((v) => scene.remove(v.groep));
  pionnen.forEach((p) => scene.remove(p));
  views = s.teams.map((t) => t.complexen.map((c, j) => plaatsComplex(c, t.wijk, j, t.kleur)));
  pionnen = s.teams.map((t, i) => {
    const p = maakPion(t.kleur, t.figuur);
    p.position.copy(pionPlek(i, 0));
    p.userData.kijk = true;
    scene.add(p);
    return p;
  });
  decor = [];
  for (let w = s.teams.length; w < 4; w++) {
    COMPLEX_NAMEN[w].forEach((naam, j) => {
      const v = plaatsComplex({ naam, soort: j === 2 ? 'rij' : 'flat', onderhoud: 0, label: 3 }, w, j, '#B8BCC6');
      v.toonBord(false);
      decor.push(v);
    });
  }
  werkWijkBij();
  maakBotsvakken();
}

function werkWijkBij() {
  s.teams.forEach((t, i) => views[i].forEach((v) => v.werkBij(false, t.pijlers.sat)));
}

/* ---------------- dobbelsteen ---------------- */
/** Klassieke dobbelsteen (zoals bij Mens-erger-je-niet): ivoorwit, zwarte ogen die iets verzonken lijken. */
function ogenTextuur(n: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FBF7EC';
  g.fillRect(0, 0, 256, 256);
  const P: Record<number, number[][]> = { 1: [[128, 128]], 2: [[72, 72], [184, 184]], 3: [[68, 68], [128, 128], [188, 188]], 4: [[72, 72], [184, 72], [72, 184], [184, 184]], 5: [[68, 68], [188, 68], [128, 128], [68, 188], [188, 188]], 6: [[72, 60], [184, 60], [72, 128], [184, 128], [72, 196], [184, 196]] };
  const r = n === 1 ? 30 : 23;
  for (const [x, y] of P[n]) {
    // licht randje onder het oog (verzonken), dan het zwarte oog met een zacht verloop
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.beginPath(); g.arc(x + 2, y + 3, r + 2, 0, Math.PI * 2); g.fill();
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    gr.addColorStop(0, '#2A2A2A');
    gr.addColorStop(1, '#0B0B0B');
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// BoxGeometry-volgorde: +x, -x, +y, -y, +z, -z
const OGEN = [3, 4, 1, 6, 2, 5];
const dobbel = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.7, 0.7, 4, 0.1), OGEN.map((n) => new THREE.MeshStandardMaterial({ map: ogenTextuur(n), roughness: 0.35 })));
dobbel.castShadow = true;
dobbel.visible = false;
scene.add(dobbel);
const D_HALF = 0.42;
dobbel.scale.setScalar((D_HALF * 2) / 0.7);
const ASSEN = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];

/** Botsvakken voor de dobbelsteen: gebouwen (als kolommen), de boom en de bordrand. */
interface Kolom { min: THREE.Vector2; max: THREE.Vector2 }
let kolommen: Kolom[] = [];
const BOOM = { x: 0, z: 0, r: 0.75 };
const RAND = 7.9;
function maakBotsvakken() {
  kolommen = [...views.flat(), ...decor].map((v) => {
    const b = new THREE.Box3().setFromObject(v.gebouwObject);
    return { min: new THREE.Vector2(b.min.x, b.min.z), max: new THREE.Vector2(b.max.x, b.max.z) };
  });
}

/** Gooi met echte (eenvoudige) natuurkunde: zwaartekracht, stuiteren, rollen. De bovenkant bepaalt de worp. */
async function gooi(): Promise<number> {
  dobbel.visible = true;
  const pos = new THREE.Vector3((Math.random() - 0.5) * 6, 3.2, 7.2);
  const doel = new THREE.Vector3((Math.random() - 0.5) * 7, 0, (Math.random() - 0.5) * 6);
  const vel = doel.clone().sub(pos).setY(0).normalize().multiplyScalar(7 + Math.random() * 3).setY(2.5 + Math.random() * 2);
  const omega = new THREE.Vector3((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 30);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6));
  const G = -24, R = D_HALF * 1.15;
  let tijd = 0, stil = 0;
  const tmpQ = new THREE.Quaternion();
  const geluiden: [number, number][] = [];
  const tikOp = (x: number) => geluiden.push([tijd, x]);

  const stapFysica = (dt: number) => {
    vel.y += G * dt;
    pos.addScaledVector(vel, dt);
    // draaien
    const hoek = omega.length() * dt;
    if (hoek > 0) { tmpQ.setFromAxisAngle(omega.clone().normalize(), hoek); q.premultiply(tmpQ); }
    let opGrond = false;
    // grond: hoogte hangt af van hoe scheef de steen ligt (afgeronde kubus ≈ bol, iets kleiner als hij plat ligt)
    if (pos.y < D_HALF) {
      pos.y = D_HALF;
      if (vel.y < 0) {
        vel.y = -vel.y * 0.42;
        if (vel.y < 0.6) vel.y = 0;
        vel.x *= 0.8; vel.z *= 0.8;
        omega.multiplyScalar(0.75);
        // een stuiter geeft een nieuwe draai in de looprichting
        omega.add(new THREE.Vector3(vel.z, 0, -vel.x).multiplyScalar(1.6));
        if (Math.abs(vel.y) > 1) tikOp(Math.min(1, Math.abs(vel.y) / 6));
      }
      opGrond = true;
    }
    if (opGrond && vel.y === 0) {
      vel.x *= Math.exp(-3.2 * dt); vel.z *= Math.exp(-3.2 * dt);
      omega.multiplyScalar(Math.exp(-3.5 * dt));
    }
    // bordrand
    for (const k of ['x', 'z'] as const) {
      if (Math.abs(pos[k]) > RAND - R) { pos[k] = Math.sign(pos[k]) * (RAND - R); vel[k] = -vel[k] * 0.6; omega.multiplyScalar(0.9); tikOp(0.6); }
    }
    // boom in het midden (cilinder)
    const dx = pos.x - BOOM.x, dz = pos.z - BOOM.z, d = Math.hypot(dx, dz);
    if (d < BOOM.r + R && d > 0) {
      const nx = dx / d, nz = dz / d, vn = vel.x * nx + vel.z * nz;
      pos.x = BOOM.x + nx * (BOOM.r + R); pos.z = BOOM.z + nz * (BOOM.r + R);
      if (vn < 0) { vel.x -= 1.6 * vn * nx; vel.z -= 1.6 * vn * nz; omega.add(new THREE.Vector3(-nz, 0, nx).multiplyScalar(vn * 3)); tikOp(0.7); }
    }
    // gebouwen: duw de steen uit de kolom langs de kortste as en kaats terug
    for (const c of kolommen) {
      const minX = c.min.x - R, maxX = c.max.x + R, minZ = c.min.y - R, maxZ = c.max.y + R;
      if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
        const pen = [pos.x - minX, maxX - pos.x, pos.z - minZ, maxZ - pos.z];
        const i = pen.indexOf(Math.min(...pen));
        if (i === 0) { pos.x = minX; if (vel.x > 0) vel.x = -vel.x * 0.6; }
        if (i === 1) { pos.x = maxX; if (vel.x < 0) vel.x = -vel.x * 0.6; }
        if (i === 2) { pos.z = minZ; if (vel.z > 0) vel.z = -vel.z * 0.6; }
        if (i === 3) { pos.z = maxZ; if (vel.z < 0) vel.z = -vel.z * 0.6; }
        omega.add(new THREE.Vector3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8));
        tikOp(0.8);
      }
    }
    const rustig = opGrond && vel.y === 0 && Math.hypot(vel.x, vel.z) < 0.25 && omega.length() < 1.2;
    stil = rustig ? stil + dt : 0;
  };

  // 1. Reken de hele worp vooraf door (de baan hangt niet af van de stand van de steen).

  const frames: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
  const DT = 1 / 120;
  while (!(stil > 0.12 || tijd > 4.5)) {
    stapFysica(DT);
    tijd += DT;
    frames.push({ p: pos.clone(), q: q.clone() });
  }
  // 2. Kies eerlijk een getal en draai de steen bij de start zo dat precies dat getal boven eindigt.
  const n = 1 + Math.floor(Math.random() * 6);
  const laatste = frames[frames.length - 1].q;
  const omhoogLokaal = new THREE.Vector3(0, 1, 0).applyQuaternion(laatste.clone().invert());
  let m = 0, best = -2;
  ASSEN.forEach((as, i) => { const d = as.dot(omhoogLokaal); if (d > best) { best = d; m = i; } });
  const correctie = new THREE.Quaternion().setFromUnitVectors(ASSEN[OGEN.indexOf(n)], ASSEN[m]);
  // 3. Speel de worp af in echte tijd.
  if (!MINDER_BEWEGING) {
    await new Promise<void>((klaar) => {
      const start = performance.now();
      let g = 0;
      const frameStap = () => {
        const t = (performance.now() - start) / 1000;
        const i = Math.min(frames.length - 1, Math.floor(t / DT));
        dobbel.position.copy(frames[i].p);
        dobbel.quaternion.copy(frames[i].q).multiply(correctie);
        while (g < geluiden.length && geluiden[g][0] <= t) tik(geluiden[g++][1]);
        if (i >= frames.length - 1) klaar(); else volgend(frameStap);
      };
      frameStap();
    });
  }
  const eindQ = laatste.clone().multiply(correctie);
  dobbel.position.copy(frames[frames.length - 1].p);
  // 4. Kantel netjes plat op de goede kant.
  const as = ASSEN[OGEN.indexOf(n)].clone().applyQuaternion(eindQ).normalize();
  const plat = new THREE.Quaternion().setFromUnitVectors(as, new THREE.Vector3(0, 1, 0)).multiply(eindQ);
  const t0 = performance.now();
  await new Promise<void>((klaar) => {
    const s2 = () => {
      const f = Math.min(1, (performance.now() - t0) / 180);
      dobbel.quaternion.slerpQuaternions(eindQ, plat, ease(f));
      dobbel.position.y = D_HALF;
      if (f < 1) volgend(s2); else klaar();
    };
    s2();
  });
  return n;
}

/** Klein geluidje bij een stuiter (Web Audio, geen bestanden). */
let laatsteTik = 0;
function tik(sterkte: number) {
  const nu = performance.now();
  if (nu - laatsteTik < 90) return;
  laatsteTik = nu;
  // echte opname van een rollende dobbelsteen; zachter bij kleine stuiters
  speel('dobbel', { volume: Math.min(1, 0.35 + sterkte * 0.65), toon: 0.92 + Math.random() * 0.16 });
}

/* ---------------- UI-hulpjes ---------------- */
const pijlerNaam = (p: { naam: string; en: string }) => tl(p.naam, p.en);
const pijlerKort = (key: string) => { const p = PIJLERS.find((x) => x.key === key)!; return tl(p.kort, p.kortEn); };
const onderhoudWoord = (i: number) => (taal() === 'en' ? ['good', 'fair', 'poor', 'bad'] : ['goed', 'redelijk', 'matig', 'slecht'])[i];
/** Teksten van een kaart in de huidige taal. */
function kt(k: Kaart) { return taal() === 'en' && k.en ? { titel: k.en.titel, tekst: k.en.tekst, spanning: k.en.spanning ?? k.spanning } : { titel: k.titel, tekst: k.tekst, spanning: k.spanning }; }
/** Teksten van een optie in de huidige taal. */
function ot(k: Kaart, o: Optie) { const e = taal() === 'en' ? k.en?.opties?.[k.opties?.indexOf(o) ?? -1] : undefined; return e ?? { titel: o.titel, tekst: o.tekst, uitleg: o.uitleg }; }
/** NL/EN-knoppen voor de menuschermen. */
function taalKnoppen(): string {
  return `<div class="taalkeuze" role="group" aria-label="Taal / Language">${(['nl', 'en'] as const).map((x) => `<button class="kies ${taal() === x ? 'aan' : ''}" data-taal="${x}">${x === 'nl' ? 'Nederlands' : 'English'}</button>`).join('')}</div>`;
}
function koppelTaalKnoppen(el: HTMLElement, herteken: () => void) {
  el.querySelectorAll<HTMLButtonElement>('[data-taal]').forEach((b) => (b.onclick = () => {
    if (b.dataset.taal === taal()) return;
    zetTaal(b.dataset.taal as 'nl' | 'en');
    herteken();
  }));
}
const invT = (inv: Investering) => (taal() === 'en' ? inv.en : inv);
const afsT = (t: Team) => (taal() === 'en' ? t.afspraak.en : t.afspraak);
const wijkT = (w: Wijkproject) => (taal() === 'en' ? { ...w, ...w.en } : w);
/** Effect als leesbare tekst, bijv. 'Tevredenheid +2 en Compliance +1'. */
function effectTekst(e: Effect): string {
  const delen = PIJLERS.filter((p) => e.pijlers?.[p.key]).map((p) => `${pijlerNaam(p)} ${teller(e.pijlers![p.key]!)}`);
  if (e.geld) delen.push(`budget ${teller(e.geld)}`);
  return delen.length > 1 ? `${delen.slice(0, -1).join(', ')} ${tl('en', 'and')} ${delen[delen.length - 1]}` : delen[0] ?? '';
}
const prijsTekst = (g: number) => (g < 0 ? tl(`Kost ${-g}`, `Costs ${-g}`) : g > 0 ? tl(`Levert ${g} op`, `Earns ${g}`) : tl('Kost niets', 'Costs nothing'));

function teller(v: number) { return v > 0 ? `+${v}` : `${v}`; }

function esc(x: string) { return x.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!); }

function renderTeams() {
  const max = Math.max(...s.teams.map(score));
  $('teams').innerHTML = s.teams.map((t, i) => {
    const zw = zwaksteRij(t);
    const ok = afspraakBehaald(t);
    return `<article class="team ${i === s.actief ? 'actief' : ''}" style="--team:${t.kleur}">
      <header><img class="teamfiguur" src="${figuurPlaatje(t.figuur)}" alt="" /><span class="naamblok"><b title="${esc(t.naam)}">${esc(t.naam)}</b>${t.bot ? ` <span class="botlabel" title="${tl('Computertegenstander', 'Computer opponent')}">computer</span>` : spelersPerTeam[i] ? ` <span class="tellabel" title="${tl('Spelers verbonden via de link', 'Players connected via the link')}">${spelersPerTeam[i]} ${tl('verbonden', 'connected')}</span>` : ''}</span><span class="score" title="${tl('Score: som van de pijlers + 2 × zwakste pijler', 'Score: sum of the pillars + 2 × weakest pillar')}">${score(t)}${score(t) === max && max > 0 ? ' ★' : ''}</span></header>
      <div class="pijlers">${PIJLERS.map((p) => `<div class="pijler ${p.key === zw ? 'zwak' : ''}" title="${pijlerNaam(p)}${p.key === zw ? tl(' (zwakste: telt dubbel mee)', ' (weakest: counts double)') : ''}">
        <span>${pijlerKort(p.key)}</span><b class="${t.pijlers[p.key] < 0 ? 'neg' : ''}">${teller(t.pijlers[p.key])}</b></div>`).join('')}</div>
      <footer>
        <div class="rij1">
          <span class="geld ${t.geld < 0 ? 'neg' : ''}" title="${tl('Geld om keuzes te betalen. Sta je rood, dan kost dat punten.', 'Money to pay for choices. Being in the red costs points.')}">Budget <b>${t.geld}</b></span>
          ${t.schild ? `<span class="buffer" title="${tl('Huurdersavond: je volgende tegenvaller in tevredenheid is 1 punt kleiner.', 'Tenant evening: your next setback in satisfaction is 1 point smaller.')}">${tl('Buffer', 'Buffer')}</span>` : ''}
          ${t.addertjes.length ? `<span class="adder" title="${tl('Er ligt iets klaar… een keuze van eerder kan nog terugkomen.', 'Something is waiting… an earlier choice may come back.')}">?</span>` : ''}
          <span class="beurten">${tl('Beurt', 'Turn')} ${t.beurten}/${s.beurtenPerTeam}</span>
        </div>
        <div class="woningen"><span class="kop">${tl('Energielabels', 'Energy labels')}</span>${t.complexen.map((c) => `<i class="lb lb-${LABELS[c.label]} ${c.onderhoud >= 2 ? 'steiger' : ''}" title="${esc(c.naam)}: ${tl('energielabel', 'energy label')} ${LABELS[c.label]}, ${tl('onderhoud', 'maintenance')} ${onderhoudWoord(c.onderhoud)}">${LABELS[c.label]}</i>`).join('')}</div>
        <div class="afspraak ${ok ? 'ok' : ''}" title="${tl('Prestatieafspraak', 'Performance agreement')}: ${esc(afsT(t).tekst)} ${tl('Gehaald aan het eind', 'Met at the end')}: +${AFSPRAAK_BONUS}.">${tl('Afspraak', 'Agreement')}: ${afsT(t).titel} <b>${ok ? tl('✓ op koers', '✓ on track') : '…'}</b></div>
      </footer>
    </article>`;
  }).join('');
  const r = Math.min(s.beurtenPerTeam, Math.min(...s.teams.map((t) => t.beurten)) + 1);
  $('ronde').textContent = tl(`Ronde ${r} van ${s.beurtenPerTeam}`, `Round ${r} of ${s.beurtenPerTeam}`);
  publiceerStaat();
}

function chips(e: Effect): string {
  const out: string[] = [];
  if (e.geld) out.push(`<span class="chip ${e.geld > 0 ? 'pos' : 'neg'}">Budget ${teller(e.geld)}</span>`);
  for (const p of PIJLERS) {
    const v = e.pijlers?.[p.key];
    if (v) out.push(`<span class="chip ${v > 0 ? 'pos' : 'neg'}">${pijlerNaam(p)} ${teller(v)}</span>`);
  }
  if (e.label) out.push(`<span class="chip ${e.label > 0 ? 'pos' : 'neg'}">Label ${e.label > 0 ? `+${e.label} ${e.label === 1 ? tl('stap', 'step') : tl('stappen', 'steps')}` : tl('slechter', 'worse')}</span>`);
  if (e.onderhoud) out.push(`<span class="chip ${e.onderhoud < 0 ? 'pos' : 'neg'}">${tl('Onderhoud', 'Maintenance')} ${e.onderhoud < 0 ? tl('beter', 'better') : tl('slechter', 'worse')}</span>`);
  return out.join('');
}

function beurtPaneel(html: string) { $('beurt').innerHTML = html; }

function knop(id: string): Promise<void> {
  return new Promise((r) => {
    const b = document.getElementById(id) as HTMLButtonElement | null;
    if (!b) return r();
    b.classList.add('cta');
    b.focus();
    const token = uid();
    b.onclick = () => { b.disabled = true; if (huidig?.token === token) { huidig = null; publiceerStaat(); } r(); };
    zetVraag(token, b.parentElement!, `#${id}`, s.actief);
  });
}

function toast(html: string, ms = 2600) {
  const el = $('toast');
  el.innerHTML = html;
  el.classList.add('zicht');
  clearTimeout((el as HTMLElement & { _t?: number })._t);
  (el as HTMLElement & { _t?: number })._t = window.setTimeout(() => el.classList.remove('zicht'), ms);
}

function schud<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

/** Wacht op een klik op een van de knoppen met `selector`; geeft de data-waarde terug. */
/**
 * Wacht op een klik op een van de knoppen met `selector`; geeft de data-waarde terug.
 * De vraag gaat ook naar de teamlaptops: `wie` is het team dat mag kiezen (-1 = elk team voor zichzelf,
 * -2 = alleen het hoofdscherm). Standaard: het team dat aan zet is, of alleen het hoofdscherm bij een menu.
 */
function wachtOpKeuze(el: HTMLElement, selector: string, wie?: number): Promise<string> {
  return new Promise((r) => {
    const knoppen = el.querySelectorAll<HTMLButtonElement>(selector);
    const token = uid();
    knoppen.forEach((b) => (b.onclick = () => { if (huidig?.token === token) { huidig = null; publiceerStaat(); } r(b.dataset.v ?? ''); }));
    // toetsenbord: focus op de hoofdknop, zonder zichtbare focusrand (anders lijkt een knop al gekozen)
    const eerste = [...knoppen].find((b) => !b.disabled && b.classList.contains('cta')) ?? [...knoppen].find((b) => !b.disabled);
    eerste?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    zetVraag(token, el, selector, wie ?? (el.id === 'scherm' ? -2 : s.actief));
  });
}

/* ---------------- meespelen via een link ---------------- */
const uid = () => Math.random().toString(36).slice(2, 10);
const kamer = nieuweKamercode();
const joinLink = () => `${location.origin}${location.pathname}?kamer=${kamer}`;
let online = false;
let spelersPerTeam = [0, 0, 0, 0];
let huidig: { token: string; el: HTMLElement; selector: string; wie: number; vraag: Vraag } | null = null;

function vraagUit(token: string, el: HTMLElement, selector: string, wie: number): Vraag {
  const knoppen = [...el.querySelectorAll<HTMLButtonElement>(selector)].map((b) => {
    const kop = b.querySelector('b');
    // investering: alleen de uitlegregel (kosten en effectjes gaan apart mee); optie: de tekst en de prijs
    const regels = b.querySelector('.inv-tekst') ? b.querySelectorAll('.inv-tekst > span:not(.chips)') : b.querySelectorAll(':scope > span');
    const sub = kop ? [...regels].map((x) => x.textContent?.trim()).filter(Boolean).join(' · ') : '';
    const kosten = b.querySelector('.kosten')?.textContent;
    const chipLijst = [...b.querySelectorAll<HTMLElement>('.chip')].map((c) => ({ t: c.textContent?.trim() ?? '', pos: c.classList.contains('pos') }));
    return { v: b.dataset.v ?? '', label: ((kosten ? `${tl('Kost', 'Costs')} ${kosten} · ` : '') + (kop?.textContent ?? b.textContent ?? '')).trim(), ...(sub ? { sub } : {}), ...(chipLijst.length ? { chips: chipLijst } : {}), uit: b.disabled };
  });
  const img = el.querySelector<HTMLImageElement>('.kaart-beeld');
  // na een keuze: toon de uitkomst (gekozen optie, effecten, uitleg) op de teamlaptop
  const uitkomst = el.querySelector<HTMLElement>('.uitkomst');
  const uitkomstTekst = uitkomst ? [...uitkomst.children].filter((c) => c.tagName !== 'BUTTON').map((c) => (c as HTMLElement).innerText.trim()).filter(Boolean).join('\n') : '';
  return {
    token, wie, knoppen,
    ...(uitkomst ? { tekst: uitkomstTekst } : {}),
    soort: uitkomst ? `${tl('Uitkomst', 'Outcome')} · ${el.querySelector('.soort')?.textContent?.trim() ?? ''}` : el.querySelector('.soort')?.textContent?.trim() ?? '',
    titel: el.querySelector('h2, h1')?.textContent?.trim() ?? (wie >= 0 ? `${s.teams[wie]?.naam} ${tl('is aan zet', "it's your turn")}` : ''),
    ...(uitkomst ? {} : { tekst: el.querySelector(':scope > p, .kaart-kop ~ p')?.textContent?.trim() ?? '' }),
    beeld: img ? new URL(img.getAttribute('src')!, location.href).href : null,
  };
}

function zetVraag(token: string, el: HTMLElement, selector: string, wie: number) {
  huidig = { token, el, selector, wie, vraag: vraagUit(token, el, selector, wie) };
  publiceerStaat();
}

function publiceerStaat() {
  if (!online) return;
  const menu = document.body.classList.contains('menu') || document.body.classList.contains('film-aan');
  const staat: Staat2 = {
    fase: spelKlaar || document.getElementById('opnieuw') ? 'uitslag' : instelHook ? 'instellen' : menu ? 'menu' : 'spel',
    actief: s.actief,
    beurtenPerTeam: s.beurtenPerTeam,
    teams: s.teams.map((t) => ({
      naam: t.naam, kleur: t.kleur, bot: !!t.bot, geld: t.geld, pijlers: { ...t.pijlers }, score: eindScoreOfScore(t), beurten: t.beurten,
      labels: t.complexen.map((c) => LABELS[c.label]).join(''), afspraak: `${afsT(t).titel}: ${afsT(t).tekst}`, figuur: t.figuur,
    })),
    taal: taal(),
    vraag: huidig?.vraag ?? null,
    bij: Date.now(),
  };
  publiceer(kamer, staat);
}
/** Na de laatste beurt: teamlaptops tonen 'het spel is afgelopen' (en geen poppetjeskiezer meer). */
let spelKlaar = false;
const eindScoreOfScore = (t: Team) => (document.getElementById('opnieuw') ? eindScore(t) : score(t));

/** Tijdens 'Teams instellen' gaan naam- en poppetjeskeuzes van de teamlaptops naar het instelscherm. */
let instelHook: ((a: Actie) => void) | null = null;

function verwerkActie(a: Actie) {
  if ((a.token === 'figuur' || a.token === 'naam') && instelHook) { instelHook(a); return; }
  // poppetje kiezen kan altijd (buiten de beurtvolgorde om)
  if (a.token === 'figuur') { if (!s.teams[a.team]?.bot && a.v.startsWith('figuur-')) wisselFiguur(a.team, a.v.slice(7)); return; }
  if (a.token === 'naam') {
    const t = s.teams[a.team];
    const n = schoneNaam(a.v);
    if (t && !t.bot && n) { t.naam = n; renderTeams(); publiceerStaat(); }
    return;
  }
  if (!huidig || a.token !== huidig.token || huidig.wie === -2) return;
  if (s.teams[a.team]?.bot) return;
  if (huidig.wie >= 0 && a.team !== huidig.wie) return;
  if (huidig.wie === -1) { const m = a.v.match(/-(\d+)$/); if (!m || Number(m[1]) !== a.team) return; }
  const b = [...huidig.el.querySelectorAll<HTMLButtonElement>(huidig.selector)].find((x) => (x.dataset.v ?? '') === a.v);
  if (b && !b.disabled) b.click();
}

async function startOnline() {
  online = await verbind();
  if (!online) return;
  luisterNaarActies(kamer, verwerkActie);
  luisterNaarSpelers(kamer, (per) => { spelersPerTeam = per; renderTeams(); tekenMeedoen(); });
  publiceerStaat();
  const knopEl = document.getElementById('meedoenKnop') as HTMLButtonElement;
  knopEl.hidden = false;
  knopEl.textContent = `${tl('Meedoen', 'Join')} · ${kamer}`;
  knopEl.onclick = () => { $('meedoen').classList.toggle('zicht'); tekenMeedoen(); };
}

/** Blok met QR-code, link en wie er verbonden is (begeleiderscherm). */
async function meedoenBlok(): Promise<string> {
  const qr = await QRCode.toDataURL(joinLink(), { margin: 1, width: 360, color: { dark: '#152330', light: '#ffffff' } });
  return `<div class="meedoen-blok"><img class="qr" src="${qr}" alt="${tl('QR-code om mee te doen', 'QR code to join')}" />
    <div><div class="kamercode">${kamer}</div><p>${tl('Open op de laptop van jullie team', 'On your team laptop, open')}<br><b class="link">${esc(joinLink())}</b><br><small>${tl('of scan de code', 'or scan the code')}</small></p>
    <ul class="verbonden">${s.teams.map((t, i) => `<li style="--team:${t.kleur}"><span class="stip"></span>${esc(t.naam)} <span>${t.bot ? 'computer' : spelersPerTeam[i] ? `${spelersPerTeam[i]} ${tl('verbonden', 'connected')}` : tl('nog niemand', 'nobody yet')}</span></li>`).join('')}</ul></div></div>`;
}
async function tekenMeedoen() {
  const el = $('meedoen');
  if (!el.classList.contains('zicht')) return;
  el.innerHTML = `<div class="scherm-kaart"><h2>${tl('Meedoen met jullie laptop', 'Join with your laptop')}</h2>${await meedoenBlok()}<div class="acties"><button class="cta" id="meedoenSluit">${tl('Sluiten', 'Close')}</button></div></div>`;
  $('meedoenSluit').onclick = () => el.classList.remove('zicht');
}

/* ---------------- volledige schermen (intro, instellen, uitslag) ---------------- */
function toonScherm(html: string): HTMLElement {
  const el = $('scherm');
  el.innerHTML = `<div class="scherm-kaart">${html}</div>`;
  el.classList.add('zicht');
  document.body.classList.add('menu');
  el.scrollTop = 0;
  return el;
}
function verbergScherm() {
  $('scherm').classList.remove('zicht');
  document.body.classList.remove('menu');
}

/** Startscherm: niets beweegt nog, de spelleider kiest wanneer de uitleg begint. */
async function startScherm(): Promise<'film' | 'regels'> {
  const el = toonScherm(`
    <img class="intro-logo" src="./assets/logo/corpopoly-logo.png" alt="Corpopoly" />
    ${taalKnoppen()}
    <p class="lead start-lead">${tl('Jullie team is een vastgoedorganisatie met een eigen wijk. Wie zorgt het best voor huurders, woningen, geld en regels?', 'Your team is a real estate organisation with its own neighbourhood. Who takes the best care of tenants, homes, money and rules?')}</p>
    <p class="hint">${tl('Eerst volgt een korte uitleg in stappen. Klik zelf door, zodat iedereen alles rustig kan lezen.', 'First there is a short explanation in steps. Click through yourself, so everyone has time to read.')}</p>
    <div class="acties"><button class="kies" data-v="regels">${tl('Uitleg overslaan', 'Skip the explanation')}</button><button class="cta" data-v="film">${tl('Start de uitleg', 'Start the explanation')}</button></div>`);
  return new Promise((klaar) => {
    koppelTaalKnoppen(el, () => { startScherm().then(klaar); });
    wachtOpKeuze(el, '.acties button').then((v) => klaar(v as 'film' | 'regels'));
  });
}

async function introScherm() {
  const el = toonScherm(`
    <img class="intro-logo" src="./assets/logo/corpopoly-logo.png" alt="Corpopoly" />
    ${taalKnoppen()}
    ${tl(`<p class="lead">Jullie team is een vastgoedorganisatie met een eigen wijk. Elke beurt maak je een lastige keuze. Er is nooit één goed antwoord: elke keuze heeft een plus én een min.</p>
    <div class="kolommen">
      <section>
        <h2>Zo speel je</h2>
        <ol>
          <li>Gooi de dobbelsteen en loop over de rondweg.</li>
          <li>Op elk vakje wacht iets: een <b>opdracht</b> over een van je complexen, een <b>kans</b>, een <b>kennisduel</b>, een <b>shock</b> voor iedereen of het <b>wijkproject</b>.</li>
          <li>Kom je langs <b>Start</b> of <b>Halfjaar</b>? Je krijgt huur, betaalt onderhoudslasten en mag <b>investeren</b> in je wijk. Dat zie je terug op het bord.</li>
          <li>Je kunt alleen kiezen wat je kunt <b>betalen</b>. Bij elke optie zie je wat die kost.</li>
          <li>Pas op voor het <b>addertje</b>: een makkelijke keuze kan later terugkomen.</li>
          <li>Elk team heeft een <b>prestatieafspraak</b> met de gemeente. Haal je die, dan krijg je +${AFSPRAAK_BONUS}.</li>
          <li>Gooi je een 6? Dan mag je nog een keer.</li>
        </ol>
      </section>
      <section>
        <h2>Hoe win je?</h2>
        <p>Na het laatste aantal beurten volgen een laatste investeringsronde en de eindafrekening. Het team met de hoogste score wint.</p>
        <div class="formule">Score = Tevredenheid + Financieel + Compliance + Duurzaamheid <b>+ 2 × je zwakste pijler</b></div>
        <ul>
          <li>Je zwakste pijler telt dubbel. Alleen goed scoren op één onderdeel loont dus niet.</li>
          <li>Budget telt niet als punten. Maar rood staan kost Financieel en Compliance.</li>
          <li>Eindafrekening: +1 Duurzaamheid per complex met label A of B, en +1 Compliance per complex met goed onderhoud.</li>
          <li>Prestatieafspraak gehaald: +${AFSPRAAK_BONUS}.</li>
        </ul>
      </section>
    </div>`, `<p class="lead">Your team is a real estate organisation with its own neighbourhood. Every turn you make a tough choice. There is never one right answer: every choice has an upside and a downside.</p>
    <div class="kolommen">
      <section>
        <h2>How to play</h2>
        <ol>
          <li>Roll the dice and walk along the ring road.</li>
          <li>Every tile holds something: a <b>task</b> about one of your complexes, a <b>chance</b>, a <b>knowledge duel</b>, a <b>shock</b> for everyone or the <b>neighbourhood project</b>.</li>
          <li>Passing <b>Start</b> or <b>Half year</b>? You collect rent, pay maintenance costs and may <b>invest</b> in your neighbourhood. You will see it on the board.</li>
          <li>You can only choose what you can <b>afford</b>. Each option shows what it costs.</li>
          <li>Watch out for <b>the catch</b>: an easy choice may come back later.</li>
          <li>Each team has a <b>performance agreement</b> with the municipality. Meet it and you get +${AFSPRAAK_BONUS}.</li>
          <li>Roll a 6? Then you go again.</li>
        </ol>
      </section>
      <section>
        <h2>How do you win?</h2>
        <p>After the last turns there is a final investment round and the final settlement. The team with the highest score wins.</p>
        <div class="formule">Score = Satisfaction + Financial + Compliance + Sustainability <b>+ 2 × your weakest pillar</b></div>
        <ul>
          <li>Your weakest pillar counts double. Scoring well on just one thing does not pay off.</li>
          <li>Budget does not count as points. But being in the red costs Financial and Compliance.</li>
          <li>Final settlement: +1 Sustainability per complex with label A or B, and +1 Compliance per complex with good maintenance.</li>
          <li>Performance agreement met: +${AFSPRAAK_BONUS}.</li>
        </ul>
      </section>
    </div>`)}
    <div class="acties"><button class="kies" data-v="film">${tl('Bekijk de uitleg opnieuw', 'Watch the explanation again')}</button><button class="cta" data-v="ok">${tl('Teams instellen', 'Set up teams')}</button></div>`);
  const v = await new Promise<string>((klaar) => {
    koppelTaalKnoppen(el, () => { introScherm().then(() => klaar('ok')); });
    wachtOpKeuze(el, '.acties button').then(klaar);
  });
  if (v === 'film') { verbergScherm(); await uitlegFilm(); return introScherm(); }
}

/* ---------------- uitlegfilm: zo werkt het en zo verdien je punten ---------------- */
let filmHerteken: (() => void) | null = null;
/** De uitleg toont kaart A als voorbeeld; die komt dan niet meer in het spel (anders lijkt het een herhaling). */
let filmGezien = false;
const FILM_KAART = 'A';
async function uitlegFilm() {
  const film = $('film');
  let stoppen = false;
  let volgende: (() => void) | null = null;
  /** Is er in deze stap al op 'Volgende' gedrukt (ook tijdens de animatie)? */
  let doorgeklikt = false;
  /** Wachten binnen de animatie van een stap: 'Volgende' doet hier niets (Overslaan wel). */
  const slaap = (ms: number) => new Promise<void>((r) => { const t1 = Date.now(); const iv = setInterval(() => { if (stoppen || Date.now() - t1 >= ms) { clearInterval(iv); r(); } }, 100); });
  const t0 = s.teams[0];
  const markerSoort = (soort: string) => VAKKEN.map((v, i) => (v === soort ? i : -1)).filter((i) => i >= 0);
  let wip: ReturnType<typeof setInterval> | undefined;
  const laatWippen = (soorten: string[]) => {
    clearInterval(wip);
    const idx = soorten.flatMap(markerSoort);
    wip = setInterval(() => idx.forEach((i) => (bord.markers[i].userData.wip = 1)), 650);
  };

  const maakStappen = (): { titel: string; tekst: string; extra?: string; actie?: () => Promise<void>; duur: number }[] => [
    {
      titel: tl('Welkom in de wijk', 'Welcome to the neighbourhood'), duur: 6500,
      tekst: tl('Elk team is een vastgoedorganisatie met een eigen wijk. Wie zorgt het best voor huurders, woningen, geld en regels?', 'Each team is a real estate organisation with its own neighbourhood. Who takes the best care of tenants, homes, money and rules?'),
      actie: async () => { await terugNaarOverzicht(); },
    },
    {
      titel: tl('Dit zijn jullie complexen', 'These are your complexes'), duur: 8000,
      tekst: tl('Boven elk complex hangt een bordje met het energielabel. Zo lees je de wijk:', 'Above each complex hangs a sign with its energy label. This is how you read the neighbourhood:'),
      extra: `<div class="film-uitleg">
        <div class="fu-item"><div class="fu-bord"><i class="lb lb-F">F</i><b>Parkzicht</b><span class="fu-uitroep">!</span></div><span>${tl('Het bordje: label en naam. Het oranje uitroepteken betekent achterstallig onderhoud.', 'The sign: label and name. The orange exclamation mark means overdue maintenance.')}</span></div>
        <div class="fu-item"><div class="fu-schaal">${['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((l) => `<i class="lb lb-${l}">${l}</i>`).join('')}</div><span>${tl('Groen (A) is zuinig, rood (G) is onzuinig.', 'Green (A) is efficient, red (G) is inefficient.')}</span></div>
        <div class="fu-item"><i class="sym steiger fu-steiger"></i><span>${tl('Een steiger: achterstallig onderhoud. Dat kost elke ronde geld.', 'Scaffolding: overdue maintenance. That costs money every round.')}</span></div>
      </div>`,
      actie: async () => { const ci = t0.complexen.findIndex((c) => c.onderhoud >= 2); await zoomOpComplex(0, ci >= 0 ? ci : 0); },
    },
    {
      titel: tl('Gooi en loop', 'Roll and walk'), duur: 3500,
      tekst: tl('Om de beurt gooit een team de dobbelsteen en loopt over de rondweg. Gooi je een 6? Dan mag je nog een keer.', 'Teams take turns rolling the dice and walking along the ring road. Roll a 6? Then you go again.'),
      actie: async () => { await terugNaarOverzicht(); const n = await gooi(); await loop(0, Math.min(n, 4)); dobbel.visible = false; },
    },
    {
      titel: tl('Op elk vakje wacht iets', 'Every tile holds something'), duur: 9500,
      tekst: tl('Waar je pion stopt, gebeurt iets. Het icoon op het vakje vertelt wat:', 'Where your pawn stops, something happens. The icon on the tile tells you what:'),
      extra: `<div class="film-vakken">${([
        ['opdracht', tl('Opdracht', 'Task'), tl('een keuze over een van je complexen', 'a choice about one of your complexes')],
        ['kans', tl('Kans', 'Chance'), tl('een mee- of tegenvaller', 'good or bad luck')],
        ['kennis', tl('Kennisduel', 'Knowledge duel'), tl('een quizvraag', 'a quiz question')],
        ['shock', tl('Shock', 'Shock'), tl('een flinke tegenvaller', 'a big setback')],
        ['wijk', tl('Wijkproject', 'Neighbourhood project'), tl('alle teams kiezen samen', 'all teams decide together')],
      ] as const).map(([soort, naam, uitleg]) => `<div class="fv"><img src="${icoonPlaatje(soort)}" alt="" /><b>${naam}</b><span>${uitleg}</span></div>`).join('')}</div>`,
      actie: async () => { laatWippen(['opdracht', 'kans', 'kennis', 'shock', 'wijk']); },
    },
    {
      titel: tl('Elke keuze heeft een plus én een min', 'Every choice has an upside and a downside'), duur: 9000,
      tekst: tl('Je ziet wat een optie kost, en je kunt alleen kiezen wat je kunt betalen. Wat het oplevert, zie je pas na je keuze. Een makkelijke keuze kan later terugkomen als addertje.', 'You see what an option costs, and you can only choose what you can afford. What it brings, you only see after your choice. An easy choice can come back later as a catch.'),
      actie: async () => {
        clearInterval(wip);
        const k = KAARTEN.find((x) => x.id === FILM_KAART) ?? KAARTEN[0];
        const el = $('kaart');
        el.className = 'kaart soort-opdracht';
        el.innerHTML = `${kaartKop(beeldUrl(k.beeld), tl('Voorbeeld · Opdracht', 'Example · Task'), kt(k).titel)}<p>${kt(k).tekst}</p>
          <div class="opties">${(k.opties ?? []).map((o, i) => `<button class="optie" tabindex="-1"><b>${String.fromCharCode(65 + i)} · ${ot(k, o).titel}</b><span>${ot(k, o).tekst}</span><span class="prijs">${prijsTekst(o.effect.geld ?? 0)}</span></button>`).join('')}</div>`;
        await slaap(4500);
        const o = k.opties?.[0];
        if (o && !stoppen) el.querySelector('.opties')!.outerHTML = `<div class="uitkomst"><div class="gekozen">${ot(k, o).titel}</div><div class="chips">${chips(o.effect)}</div>${ot(k, o).uitleg ? `<p class="uitleg">${ot(k, o).uitleg}</p>` : ''}</div>`;
      },
    },
    {
      titel: tl('Zo verdien je punten', 'How you score points'), duur: 11000,
      tekst: tl('Je score is de som van vier pijlers: Tevredenheid, Financieel, Compliance en Duurzaamheid. Je zwakste pijler telt dubbel mee. Overal een beetje goed wint het van uitblinken op één punt.', 'Your score is the sum of four pillars: Satisfaction, Financial, Compliance and Sustainability. Your weakest pillar counts double. Being decent at everything beats excelling at one thing.'),
      extra: `<div class="film-rekensom">
        <div class="kop"><span></span>${PIJLERS.map((p) => `<span>${pijlerKort(p.key)}</span>`).join('')}<span>${tl('som', 'sum')}</span><span>${tl('zwakste', 'weakest')}</span><span>score</span></div>
        <div class="rij"><b>Team A</b><span class="p">+6</span><span class="n">−2</span><span class="p">+4</span><span>0</span><span class="som">8</span><span class="n">2 × −2</span><span class="tot">= 4</span></div>
        <div class="rij"><b>Team B</b><span class="p">+2</span><span class="p">+1</span><span class="p">+2</span><span class="p">+1</span><span class="som">6</span><span class="p">2 × +1</span><span class="tot win">= 8</span></div></div>`,
      actie: async () => { verbergKaart(); await terugNaarOverzicht(); },
    },
    {
      titel: tl('Investeren in je wijk', 'Investing in your neighbourhood'), duur: 6000,
      tekst: tl('Kom je langs Start of Halfjaar? Je krijgt huur, betaalt onderhoud en mag investeren. Groot onderhoud haalt de steiger weg, zonnepanelen en isoleren verbeteren het label. Dat zie je op het bord.', 'Passing Start or Half year? You collect rent, pay maintenance and may invest. Major maintenance removes the scaffolding; solar panels and insulation improve the label. You will see it on the board.'),
      actie: async () => {
        const ci = Math.max(0, t0.complexen.findIndex((c) => c.onderhoud >= 2));
        await zoomOpComplex(0, ci);
        await slaap(2200);
        const c = t0.complexen[ci];
        c.onderhoud = 0; views[0][ci].werkBij(true, t0.pijlers.sat);
        await slaap(1600);
        c.label = 5; views[0][ci].werkBij(true, t0.pijlers.sat);
      },
    },
    {
      titel: tl('Zo win je', 'How to win'), duur: 9000,
      tekst: tl('Elk team heeft een prestatieafspraak met de gemeente: haal je die, dan krijg je +3. Aan het eind telt je bezit mee: complexen met label A of B en zonder achterstallig onderhoud leveren extra punten op. De hoogste score wint.', 'Each team has a performance agreement with the municipality: meet it and you get +3. At the end your property counts: complexes with label A or B and without overdue maintenance earn extra points. The highest score wins.'),
      actie: async () => { await terugNaarOverzicht(); },
    },
  ];

  const stappen = maakStappen();
  filmGezien = true;
  film.classList.add('zicht');
  document.body.classList.add('film-aan');
  for (let i = 0; i < stappen.length && !stoppen; i++) {
    const st = stappen[i];
    const tekenStap = () => {
    const tt = maakStappen()[i];
    film.innerHTML = `<div class="film-kaart">
      <div class="film-stap">${stappen.map((_, j) => `<i class="${j === i ? 'nu' : j < i ? 'klaar' : ''}"></i>`).join('')}</div>
      <h2>${tt.titel}</h2><p>${tt.tekst}</p>${tt.extra ?? ''}
      <div class="film-knoppen"><button class="kies" id="filmStop">${tl('Overslaan', 'Skip')}</button><button class="cta" id="filmVerder">${i === stappen.length - 1 ? tl('Aan de slag', "Let's go") : tl('Volgende', 'Next')}</button></div></div>`;
    $('filmStop').onclick = () => { stoppen = true; volgende?.(); };
    $('filmVerder').onclick = () => { doorgeklikt = true; volgende?.(); };
    };
    volgende = null;
    doorgeklikt = false;
    tekenStap();
    filmHerteken = tekenStap;
    await st.actie?.();
    if (stoppen) break;
    // geen automatische overgang: iedereen leest in eigen tempo, de spelleider klikt door
    if (!doorgeklikt) await new Promise<void>((r) => { volgende = () => { volgende = null; r(); }; });
  }
  clearInterval(wip);
  filmHerteken = null;
  film.classList.remove('zicht');
  document.body.classList.remove('film-aan');
  verbergKaart();
  // demo-wijzigingen terugdraaien
  s = nieuwSpel(standaardNamen(), 6);
  bouwWijken();
  await terugNaarOverzicht();
}

type Instelling = { namen: string[]; beurten: number; bots: (Stijl | null)[]; figuren: string[] };
/** Teams instellen. Met `vorig` (terug vanaf de prestatieafspraken) staat alles nog zoals het was. */
async function instelScherm(vorig?: Instelling): Promise<Instelling> {
  let aantal = vorig?.namen.length ?? 4;
  let beurten = vorig?.beurten ?? 9;
  const namen = standaardNamen();
  /** per team: null = mensen, anders de index van de computertegenstander in PERSONAS */
  const wie: (number | null)[] = [null, null, null, null];
  const figuren = FIGUREN.slice(0, 4);
  vorig?.namen.forEach((n, i) => {
    namen[i] = n;
    figuren[i] = vorig.figuren[i] ?? figuren[i];
    const b = vorig.bots[i];
    wie[i] = b ? PERSONAS.findIndex((p) => p.stijl === b && p.naam === n) : null;
    if (wie[i] === -1) wie[i] = PERSONAS.findIndex((p) => p.stijl === b);
  });
  /** van welk team staat de poppetjeskiezer open? */
  let kiesVoor: number | null = null;
  const el = toonScherm('');
  const zetComputer = (i: number, p: number | null) => {
    const oud = wie[i];
    wie[i] = p;
    // naam meenemen zolang die niet zelf is aangepast
    const standaard = namen[i] === standaardNamen()[i] || STANDAARD_NAMEN.includes(namen[i]) || (oud != null && namen[i] === PERSONAS[oud].naam);
    if (standaard) namen[i] = p == null ? standaardNamen()[i] : PERSONAS[p].naam;
  };
  // teamlaptops zien de teams zoals ze nu zijn ingesteld en kunnen zelf naam en poppetje kiezen
  instelHook = (a) => {
    if (a.team >= aantal || wie[a.team] != null) return;
    if (a.token === 'figuur') {
      const f = a.v.replace(/^figuur-/, '');
      if (!FIGUREN.includes(f) || figuren.some((x, j) => j !== a.team && j < aantal && x === f)) return;
      figuren[a.team] = f;
    } else {
      const n = schoneNaam(a.v);
      if (!n) return;
      namen[a.team] = n;
    }
    teken();
  };
  const synchroniseer = () => {
    s = nieuwSpel(namen.slice(0, aantal).map((n, i) => n.trim() || standaardNamen()[i]), beurten, wie.slice(0, aantal).map((p) => (p == null ? null : PERSONAS[p].stijl)), figuren.slice(0, aantal));
    publiceerStaat();
  };
  const teken = () => {
    // focus en cursor in een naamveld bewaren als een team iets verandert terwijl de begeleider typt
    const actief = document.activeElement as HTMLInputElement | null;
    const focusI = actief?.matches?.('.teamrij input') ? actief.dataset.i : null;
    const cursor = focusI != null ? actief!.selectionStart : null;
    el.querySelector('.scherm-kaart')!.innerHTML = `
      ${taalKnoppen()}
      <h1>${tl('Teams instellen', 'Set up teams')}</h1>
      ${online ? `<div class="zelfkiezen"><div><h2>${tl('Laat de teams zelf kiezen', 'Let the teams choose')}</h2><p>${tl('Elk team opent de link op een eigen laptop, zodat het hele team meekijkt. Daar kiest het team zijn naam en poppetje. Je ziet het hier meteen verschijnen.', 'Each team opens the link on its own laptop, so the whole team can see. There the team picks its name and character. You will see it appear here right away.')}</p></div><div id="instelMeedoen"></div></div>` : ''}
      <div class="instel">
        <div><h2>${tl('Aantal teams', 'Number of teams')}</h2><div class="knoppenrij">${[2, 3, 4].map((n) => `<button class="kies ${n === aantal ? 'aan' : ''}" data-aantal="${n}">${n}</button>`).join('')}</div></div>
        <div><h2>${tl('Speelduur', 'Game length')}</h2><div class="knoppenrij">${[[6, tl('Kort', 'Short')], [9, tl('Gemiddeld', 'Medium')], [12, tl('Lang', 'Long')]].map(([n, l]) => `<button class="kies ${n === beurten ? 'aan' : ''}" data-beurten="${n}">${l}<small>${n} ${tl('beurten per team', 'turns per team')}</small></button>`).join('')}</div></div>
      </div>
      <h2>Teams</h2>
      <div class="teamrijen">${namen.slice(0, aantal).map((n, i) => `<div class="teamrij" style="--team:${TEAM_COLORS[i]}">
        <button class="figuurknop ${kiesVoor === i ? 'open' : ''}" data-figuurvoor="${i}" title="${tl('Kies een poppetje', 'Choose a character')}" aria-label="${tl('Poppetje van team', 'Character of team')} ${i + 1}"><img src="${figuurPlaatje(figuren[i])}" alt="" /></button>
        <label><span class="stip"></span><input data-i="${i}" value="${esc(n)}" maxlength="30" aria-label="${tl('Naam team', 'Name team')} ${i + 1}" /></label>
        <select data-wie="${i}" aria-label="${tl('Wie speelt team', 'Who plays team')} ${i + 1}">
          <option value="mens" ${wie[i] == null ? 'selected' : ''}>${tl('Mensen', 'People')}</option>
          ${PERSONAS.map((p, j) => `<option value="${j}" ${wie[i] === j ? 'selected' : ''}>Computer: ${p.naam}</option>`).join('')}
        </select>
        ${wie[i] != null ? `<small class="persona">${tl(PERSONAS[wie[i]!].tekst, PERSONAS[wie[i]!].tekstEn)}</small>` : ''}
        ${kiesVoor === i ? `<div class="figuurkeuze" role="group" aria-label="${tl('Kies een poppetje', 'Choose a character')}">${FIGUREN.map((f) => { const bezet = figuren.some((x, j) => j !== i && j < aantal && x === f); return `<button data-figuur="${f}" class="${figuren[i] === f ? 'aan' : ''}" ${bezet ? `disabled title="${tl('Al gekozen door een ander team', 'Already taken by another team')}"` : ''}><img src="${figuurPlaatje(f)}" alt="${f.replace('character-', '')}" /></button>`; }).join('')}</div>` : ''}
      </div>`).join('')}</div>
      <p class="hint">${tl('Je kunt ook hier een naam typen of op een poppetje klikken.', 'You can also type a name here or click a character.')}</p>
      <div class="knoppenrij"><button class="kies" id="soloKnop">${tl('Ik speel alleen tegen de computer', 'I play alone against the computer')}</button></div>
      <p class="hint">${tl(`Reken op ongeveer ${Math.round((aantal * beurten * 1.8) / 5) * 5} minuten spelen. Elk team mag dan ongeveer ${beurten <= 6 ? 'één keer' : beurten <= 9 ? 'twee keer' : 'drie keer'} tussendoor investeren (langs Start of Halfjaar).`, `Expect about ${Math.round((aantal * beurten * 1.8) / 5) * 5} minutes of play. Each team gets to invest about ${beurten <= 6 ? 'once' : beurten <= 9 ? 'twice' : 'three times'} along the way (passing Start or Half year).`)}</p>
      <div class="acties"><button class="cta" id="startSpel">${tl('Start het spel', 'Start the game')}</button></div>`;
    koppelTaalKnoppen(el, () => { namen.forEach((n, i) => { if (STANDAARD_NAMEN.includes(n) || STANDAARD_NAMEN_EN.includes(n)) namen[i] = wie[i] == null ? standaardNamen()[i] : n; }); teken(); });
    if (focusI != null) { const inp = el.querySelector<HTMLInputElement>(`.teamrij input[data-i="${focusI}"]`); inp?.focus(); if (inp && cursor != null) inp.setSelectionRange(cursor, cursor); }
    if (online) meedoenBlok().then((h) => { const m = el.querySelector('#instelMeedoen'); if (m) m.innerHTML = h; });
    synchroniseer();
    el.querySelectorAll<HTMLButtonElement>('[data-figuurvoor]').forEach((b) => (b.onclick = () => { const i = Number(b.dataset.figuurvoor); kiesVoor = kiesVoor === i ? null : i; teken(); }));
    el.querySelectorAll<HTMLButtonElement>('[data-figuur]').forEach((b) => (b.onclick = () => { if (kiesVoor != null) figuren[kiesVoor] = b.dataset.figuur!; kiesVoor = null; teken(); }));
    el.querySelectorAll<HTMLButtonElement>('[data-aantal]').forEach((b) => (b.onclick = () => { aantal = Number(b.dataset.aantal); teken(); }));
    el.querySelectorAll<HTMLButtonElement>('[data-beurten]').forEach((b) => (b.onclick = () => { beurten = Number(b.dataset.beurten); teken(); }));
    el.querySelectorAll<HTMLInputElement>('.teamrij input').forEach((inp) => (inp.oninput = () => { namen[Number(inp.dataset.i)] = inp.value; synchroniseer(); }));
    el.querySelectorAll<HTMLSelectElement>('[data-wie]').forEach((sel) => (sel.onchange = () => { zetComputer(Number(sel.dataset.wie), sel.value === 'mens' ? null : Number(sel.value)); teken(); }));
    el.querySelector<HTMLButtonElement>('#soloKnop')!.onclick = () => {
      zetComputer(0, null);
      for (let i = 1; i < 4; i++) zetComputer(i, (i - 1) % PERSONAS.length);
      teken();
    };
  };
  teken();
  await new Promise<void>((r) => {
    const klik = (e: Event) => { if ((e.target as HTMLElement).id === 'startSpel') { el.removeEventListener('click', klik); r(); } };
    el.addEventListener('click', klik);
  });
  instelHook = null;
  return {
    namen: namen.slice(0, aantal).map((n, i) => n.trim() || standaardNamen()[i]),
    beurten,
    bots: wie.slice(0, aantal).map((p) => (p == null ? null : PERSONAS[p].stijl)),
    figuren: figuren.slice(0, aantal),
  };
}

/** Prestatieafspraken tonen. Geeft 'terug' als de spelleider terug wil naar Teams instellen. */
async function afsprakenScherm(): Promise<'ok' | 'terug'> {
  const el = toonScherm(`
    <h1>${tl('Prestatieafspraken', 'Performance agreements')}</h1>
    <p class="lead">${tl(`Elk team heeft met de gemeente en de huurders één afspraak gemaakt. Haal je die aan het eind van het spel, dan krijg je +${AFSPRAAK_BONUS} punten.`, `Each team has made one agreement with the municipality and the tenants. Meet it by the end of the game and you get +${AFSPRAAK_BONUS} points.`)}</p>
    <div class="afspraken">${s.teams.map((t) => `<div class="afspraak-kaart" style="--team:${t.kleur}"><div class="wie"><span class="stip"></span>${esc(t.naam)}</div><b>${afsT(t).titel}</b><p>${afsT(t).tekst}</p></div>`).join('')}</div>
    ${online ? `<h2>${tl('Doe mee met jullie laptop', 'Join with your laptop')}</h2><div id="meedoenHier">${await meedoenBlok()}</div>` : ''}
    <div class="acties"><button class="kies" data-v="terug">${tl('Terug naar teams instellen', 'Back to team setup')}</button><button class="cta" data-v="ok">${tl('Begin!', 'Start!')}</button></div>`);
  const ververs = setInterval(async () => { const h = document.getElementById('meedoenHier'); if (h) h.innerHTML = await meedoenBlok(); else clearInterval(ververs); }, 2000);
  const v = await wachtOpKeuze(el, '.acties button');
  clearInterval(ververs);
  if (v === 'terug') return 'terug';
  verbergScherm();
  return 'ok';
}

/* ---------------- kaarten ---------------- */
const beeldUrl = (b?: string) => (b ? `./kaartbeelden/${b}.jpg` : null);
function hashStr(x: string) { let h = 0; for (const c of x) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

/** Kop van een kaart: afbeelding links, soort en titel rechts. */
function kaartKop(beeld: string | null, soortTekst: string, titel: string, extra = ''): string {
  return `<div class="kaart-kop">${beeld ? `<img class="kaart-beeld" src="${beeld}" alt="" />` : ''}<div><div class="soort">${soortTekst}</div><h2 id="kaartTitel">${titel}</h2>${extra}</div></div>`;
}

/**
 * Onthulling: de kaart draait eerst groot open in het midden (klik om over te slaan),
 * daarna vliegt de afbeelding naar zijn plek naast de titel op het kaartpaneel.
 */
async function onthul(el: HTMLElement, klasse: string, html: string, beeld: string | null, label: string, titel: string) {
  if (!beeld || MINDER_BEWEGING) { el.className = klasse; el.innerHTML = html; return; }
  const o = $('onthulling');
  o.innerHTML = `<div class="onthul-kaart"><img src="${beeld}" alt="" /><div class="onthul-label">${label}</div><div class="onthul-titel">${titel}</div></div>`;
  o.classList.add('zicht');
  speel('kaart');
  if (klasse.includes('soort-shock')) speel('shock', { vertraging: 0.25 });
  if (klasse.includes('soort-vervolg')) speel('addertje', { vertraging: 0.25 });
  const groot = o.querySelector('img')!;
  await groot.decode().catch(() => undefined);
  await new Promise<void>((r) => { const tm = setTimeout(r, versnel() ? 1300 : 3200); o.onclick = () => { clearTimeout(tm); r(); }; });
  el.className = klasse + ' direct';
  el.innerHTML = html;
  const doel = el.querySelector<HTMLImageElement>('.kaart-beeld');
  if (doel) {
    doel.style.opacity = '0';
    const van = groot.getBoundingClientRect(), naar = doel.getBoundingClientRect();
    speel('kaart-schuif');
    const vlieg = groot.cloneNode() as HTMLImageElement;
    vlieg.className = 'vlieg';
    Object.assign(vlieg.style, { left: `${van.left}px`, top: `${van.top}px`, width: `${van.width}px`, height: `${van.height}px` });
    document.body.appendChild(vlieg);
    o.classList.remove('zicht');
    await new Promise((r) => volgend(() => r(null)));
    Object.assign(vlieg.style, { left: `${naar.left}px`, top: `${naar.top}px`, width: `${naar.width}px`, height: `${naar.height}px` });
    await new Promise((r) => setTimeout(r, 470));
    doel.style.opacity = '';
    vlieg.remove();
  } else {
    o.classList.remove('zicht');
  }
  el.classList.remove('direct');
}
/* ---------------- computertegenstanders ---------------- */
/** Tempo van de computer (ms), zodat spelers kunnen meelezen. 'Snel' haalt de wachttijden flink omlaag. */
let botSnel = (() => { try { return localStorage.getItem('corpopoly2-botsnel') === '1'; } catch { return false; } })();
const BOT = {
  get lezen() { return botSnel ? 1500 : 4000; },
  get verder() { return botSnel ? 1000 : 3000; },
  get kort() { return botSnel ? 600 : 1600; },
};
function tempoKnop() {
  const b = document.getElementById('tempo') as HTMLButtonElement | null;
  if (!b) return;
  b.hidden = !s.teams.some((t) => t.bot);
  b.textContent = tl(`Computer: ${botSnel ? 'snel' : 'normaal'} tempo`, `Computer: ${botSnel ? 'fast' : 'normal'} pace`);
  b.onclick = () => {
    botSnel = !botSnel;
    try { localStorage.setItem('corpopoly2-botsnel', botSnel ? '1' : '0'); } catch { /* niet erg */ }
    tempoKnop();
  };
}
const actiefTeam = () => s.teams[s.actief];
/** Laat de computer na een pauze op een knop drukken; de knop licht eerst oranje op. */
function botKlik(el: HTMLElement, v: string, ms: number) {
  // leestijd naar hoeveelheid tekst: ongeveer 270 woorden per minuut (snel tempo: ruim 3x zo snel)
  const nieuw = el.querySelector<HTMLElement>('.uitkomst') ?? el;
  const woorden = (nieuw.innerText || '').split(/\s+/).filter(Boolean).length;
  ms = Math.min(25000, Math.max(ms, (botSnel ? 600 : 1500) + woorden * (botSnel ? 80 : 220)));
  setTimeout(() => {
    const b = el.querySelector<HTMLButtonElement>(`button[data-v="${v}"]`);
    if (!b || b.disabled) return;
    b.classList.add('bot-keuze');
    setTimeout(() => b.click(), 650);
  }, ms);
}
/** Kleine regel op de kaart zodat iedereen ziet dat de computer aan zet is. */
function botRegel(t: Team, wat: string): string {
  return t.bot ? `<p class="botregel">${esc(t.naam)} (computer) ${wat}…</p>` : '';
}

/** Toon een kaart. Bij keuzes: geef de gekozen optie terug. */
async function toonKaart(k: Kaart, t: Team, complex: number | null, rivaal: Team | null = null): Promise<Optie | null> {
  const el = $('kaart');
  const c = complex != null ? t.complexen[complex] : null;
  const soortNaam = (taal() === 'en' ? { opdracht: 'Task', kans: 'Chance', shock: 'Shock', vervolg: 'The catch' } : { opdracht: 'Opdracht', kans: 'Kans', shock: 'Shock', vervolg: 'Het addertje' })[k.soort];
  const tk = kt(k);
  const opties = k.opties ? schud(k.opties) : null;
  const betaalbaar = opties ? betaalbareOpties(t, opties) : [];
  const prijs = (o: Optie) => prijsTekst(o.effect.geld ?? 0);
  const soortTekst = `${soortNaam}${k.sectorbreed ? tl(' · raakt alle teams', ' · affects all teams') : ''}`;
  const gaatOver = c ? `<div class="gaat-over" style="--team:${t.kleur}">${tl('Gaat over', 'About')}: <b>${esc(c.naam)}</b> · label ${LABELS[c.label]} · ${tl('onderhoud', 'maintenance')} ${onderhoudWoord(c.onderhoud)}</div>` : '';
  const html = `${kaartKop(beeldUrl(k.beeld), soortTekst, tk.titel, gaatOver)}
    <p>${tk.tekst}</p>
    ${tk.spanning ? `<p class="spanning">${tk.spanning}</p>` : ''}
    ${opties ? `<div class="opties">${opties.map((o, i) => `<button class="optie" data-v="${i}" ${betaalbaar[i] ? '' : 'disabled'}><b>${String.fromCharCode(65 + i)} · ${ot(k, o).titel}</b><span>${ot(k, o).tekst}</span><span class="prijs ${betaalbaar[i] ? '' : 'te-duur'}">${betaalbaar[i] ? prijs(o) : `${prijs(o)} · ${tl('te duur, je budget is', 'too expensive, your budget is')} ${t.geld}`}</span></button>`).join('')}</div>`
      : `<div class="chips">${chips(k.effect ?? {})}</div>
        ${rivaal && k.koploper ? `<p class="spanning">${tl('Koploper', 'Leader')} <b>${esc(rivaal.naam)}</b>:</p><div class="chips">${chips(k.koploper)}</div>` : ''}
        <button class="cta" data-v="ok">${tl('Verder', 'Continue')}</button>`}
    ${botRegel(t, opties ? tl('denkt na', 'is thinking') : tl('leest de kaart', 'is reading the card'))}`;
  await onthul(el, `kaart soort-${k.soort}`, html, beeldUrl(k.beeld), soortTekst, tk.titel);
  if (t.bot) botKlik(el, opties ? String(kiesOptie(t.bot, t, opties, betaalbaar)) : 'ok', opties ? BOT.lezen : BOT.verder);
  // 'Verder' (kaart zonder keuze) drukt de spelleider op het grote scherm; kiezen doet het team
  const v = await wachtOpKeuze(el, opties ? '.optie:not(:disabled)' : 'button', opties ? undefined : -2);
  if (opties) markeerKeuze(el, v, t);
  return opties ? opties[Number(v)] : null;
}

/** Laat de opties staan, met de gekozen optie duidelijk gemarkeerd in de teamkleur. */
function markeerKeuze(el: HTMLElement, v: string, t: Team, goedV?: string) {
  el.querySelector('.botregel')?.remove();
  const lijst = el.querySelector<HTMLElement>('.opties');
  if (!lijst) return;
  lijst.classList.add('beslist');
  lijst.style.setProperty('--team', t.kleur);
  lijst.querySelectorAll<HTMLButtonElement>('.optie').forEach((b) => {
    b.disabled = true;
    b.classList.remove('bot-keuze');
    const gekozen = b.dataset.v === v;
    b.classList.toggle('gekozen-optie', gekozen);
    b.classList.toggle('niet-gekozen', !gekozen);
    if (goedV != null && b.dataset.v === goedV) b.classList.add('goed-antwoord');
    if (gekozen) b.insertAdjacentHTML('afterbegin', `<em class="gekozen-door">${tl('Gekozen door', 'Chosen by')} ${esc(t.naam)}</em>`);
  });
}

async function toonUitkomst(k: Kaart, o: Optie, addertje: boolean, gebufferd: boolean) {
  const el = $('kaart');
  const tx = ot(k, o);
  el.querySelector('.botregel')?.remove();
  el.querySelector('.opties')!.insertAdjacentHTML('afterend', `<div class="uitkomst"><div class="gekozen">${tl('Gevolg van', 'Result of')} ${tx.titel}</div><div class="chips">${chips(o.effect)}</div>
    ${tx.uitleg ? `<p class="uitleg">${tx.uitleg}</p>` : ''}
    ${gebufferd ? `<p class="tip">${tl('Je huurdersavond werkte als buffer: 1 punt minder verlies aan tevredenheid.', 'Your tenant evening worked as a buffer: 1 point less lost in satisfaction.')}</p>` : ''}
    ${addertje ? `<p class="adder-tip">${tl('Er ligt iets klaar… Deze keuze kan later nog terugkomen.', 'Something is waiting… This choice may come back later.')}</p>` : ''}
    <button class="cta" data-v="ok">${tl('Verder', 'Continue')}</button></div>`);
  toonOnderin(el);
  if (actiefTeam().bot) botKlik(el, 'ok', BOT.verder);
  await wachtOpKeuze(el, '.uitkomst button', -2);
}

/** Scroll het kaartpaneel zo dat de uitkomst (en de Verder-knop) in beeld is. */
function toonOnderin(el: HTMLElement) {
  requestAnimationFrame(() => el.querySelector('.uitkomst')?.scrollIntoView({ block: 'nearest', behavior: MINDER_BEWEGING ? 'auto' : 'smooth' }));
}

function verbergKaart() { $('kaart').className = 'kaart verborgen'; }

/* ---------------- camera bij een complex ---------------- */
async function zoomOpComplex(team: number, idx: number) {
  const v = views[team][idx];
  const p = v.groep.position.clone();
  focus = true;
  views.flat().forEach((x) => x.toonBord(x === v));
  const camPos = p.clone().add(new THREE.Vector3(4.2, 4.4 + v.dakHoogte * 0.6, 7.2));
  const doel = p.clone().add(new THREE.Vector3(1.6, v.dakHoogte * 0.45, 0));
  maakZichtVrij(camPos, p, v);
  await camNaar(camPos, doel, 1.3);
}
/** Gebouwen die tijdens een zoom tussen camera en doel staan, tijdelijk verbergen. */
let verborgen: THREE.Object3D[] = [];
function maakZichtVrij(camPos: THREE.Vector3, doel: THREE.Vector3, behalve?: ComplexView) {
  herstelZicht();
  const ax = camPos.x, az = camPos.z, bx = doel.x, bz = doel.z;
  const lengte2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
  for (const v of [...views.flat(), ...decor]) {
    if (v === behalve || !v.groep.visible) continue;
    const px = v.groep.position.x, pz = v.groep.position.z;
    // positie langs de lijn camera → doel (0 = camera, 1 = doel)
    const t = ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / lengte2;
    if (t >= 0.97) continue;
    const bijCamera = Math.hypot(px - ax, pz - az) < 2.6;
    const tt = Math.max(0, t);
    const afstand = Math.hypot(px - (ax + tt * (bx - ax)), pz - (az + tt * (bz - az)));
    if ((t > -0.4 && afstand < 1.9) || bijCamera) { v.groep.visible = false; verborgen.push(v.groep); }
  }
  // de boom in het middenpark staat soms precies in de weg
  const m = bord.middenBoom;
  const tm = ((m.position.x - ax) * (bx - ax) + (m.position.z - az) * (bz - az)) / lengte2;
  if (tm > 0 && tm < 0.97 && Math.hypot(m.position.x - (ax + tm * (bx - ax)), m.position.z - (az + tm * (bz - az))) < 1.6) { m.visible = false; verborgen.push(m); }
}
function herstelZicht() { verborgen.forEach((g) => (g.visible = true)); verborgen = []; }

async function terugNaarOverzicht() { focus = false; herstelZicht(); views.flat().forEach((x) => x.toonBord(true)); await camNaar(OVERZICHT.pos, OVERZICHT.doel, 1.1); }

/* ---------------- lopen ---------------- */
let lopen = false;
/** Start of Halfjaar: waar het team het laatst langs kwam */
let boekNaam: 'start' | 'halfjaar' = 'start';
const boekTekst = () => (boekNaam === 'start' ? 'Start' : tl('Halfjaar', 'Half year'));
async function loop(team: number, stappen: number) {
  lopen = true;
  const t = s.teams[team];
  const p = pionnen[team];
  p.userData.kijk = false;
  pionAnim(p, 'sprint', 0, 'idle', versnel() ? 1.6 : 1.1);
  for (let i = 0; i < stappen; i++) {
    const van = p.position.clone();
    t.pos = (t.pos + 1) % RING;
    const naar = pionPlek(team, t.pos);
    const duur = MINDER_BEWEGING ? 60 : versnel() ? 150 : 260;
    const start = performance.now();
    await new Promise<void>((r) => {
      const stap = () => {
        const f = Math.min(1, (performance.now() - start) / duur);
        p.position.lerpVectors(van, naar, f);
        p.position.y = naar.y;
        p.lookAt(naar.x, p.position.y, naar.z);
        if (f < 1) volgend(stap); else r();
      };
      stap();
    });
    bord.markers[t.pos].userData.wip = 1;
    speel('stap', { toon: 0.9 + Math.random() * 0.2 });
    if (isBoekmoment(t.pos)) {
      boekNaam = VAKKEN[t.pos] === 'start' ? 'start' : 'halfjaar';
      pionAnim(p, 'jump', 1, 'sprint', versnel() ? 1.6 : 1.1);
      const u = langsStart(t);
      speel('munten');
      renderTeams();
      toast(tl(`<b>${esc(t.naam)} komt langs ${boekTekst()}</b><br>Huur +${u.huur} · onderhoudslasten −${u.lasten}`, `<b>${esc(t.naam)} passes ${boekTekst()}</b><br>Rent +${u.huur} · maintenance costs −${u.lasten}`) + `${u.extra.map((x) => `<br>${x}`).join('')}<br>${tl('Aan het eind van de beurt mag je investeren.', 'At the end of the turn you may invest.')}`, 4600);
      await wacht(700);
    }
  }
  pionAnim(p, 'idle');
  p.userData.kijk = true;
  lopen = false;
}

/* ---------------- investeren ---------------- */
let botComplex: number | null = null;
async function kiesComplex(t: Team, inv: Investering): Promise<number | null> {
  const el = $('kaart');
  el.innerHTML = `<div class="soort">${tl('Investeren', 'Invest')} · ${invT(inv).titel}</div><h2 id="kaartTitel">${tl('Welk complex?', 'Which complex?')}</h2>
    <div class="opties">${t.complexen.map((c, i) => `<button class="optie" data-v="${i}" ${magInvesteren(t, inv, i) ? '' : 'disabled'}>
      <b><i class="lb lb-${LABELS[c.label]}">${LABELS[c.label]}</i> ${esc(c.naam)}</b><span>${tl('Onderhoud', 'Maintenance')} ${onderhoudWoord(c.onderhoud)}${magInvesteren(t, inv, i) ? '' : tl(' · niet nodig', ' · not needed')}</span></button>`).join('')}</div>
    <button class="terug" data-v="terug">${tl('Terug', 'Back')}</button>`;
  if (t.bot && botComplex != null) botKlik(el, String(botComplex), BOT.kort);
  const v = await wachtOpKeuze(el, 'button');
  return v === 'terug' ? null : Number(v);
}

async function investeringsRonde(ti: number, eind: boolean) {
  const t = s.teams[ti];
  t.investeren = false;
  const el = $('kaart');
  const dezeRonde: string[] = [];
  for (;;) {
    el.className = 'kaart soort-invest';
    el.innerHTML = `<div class="soort">${eind ? tl('Laatste ronde', 'Final round') : tl(`Langs ${boekTekst()}`, `Passing ${boekTekst()}`)} · ${tl('investeren', 'investing')}</div>
      <h2 id="kaartTitel">${esc(t.naam)} ${tl('mag investeren', 'may invest')}</h2>
      <p>${eind ? tl('Het spel is bijna klaar. Wat je nu doet, telt mee in de eindafrekening.', 'The game is almost over. What you do now counts in the final settlement.') : (boekNaam === 'halfjaar' ? tl('Een half jaar verder: de huur is binnen en het onderhoud betaald. Investeer in je wijk, of houd je budget vast.', 'Half a year on: the rent is in and maintenance is paid. Invest in your neighbourhood, or hold on to your budget.') : tl('Het boekjaar is voorbij. Investeer in je wijk, of houd je budget vast.', 'The financial year is over. Invest in your neighbourhood, or hold on to your budget.'))}</p>
      <div class="budgetregel" style="--team:${t.kleur}">Budget: <b>${t.geld}</b></div>
      <div class="investeringen">${INVESTERINGEN.map((inv, i) => `<button class="inv" data-v="${i}" ${magInvesteren(t, inv, null, dezeRonde) ? '' : 'disabled'}>
        <span class="kosten">${inv.kosten}</span><span class="inv-tekst"><b>${invT(inv).titel}</b><span>${invT(inv).tekst}</span><span class="chips">${chips(inv.effect)}</span></span></button>`).join('')}</div>
      <div class="klaarbalk"><button class="cta" data-v="klaar">${tl('Klaar met investeren', 'Done investing')}</button></div>
      ${botRegel(t, tl('kiest een investering', 'is choosing an investment'))}`;
    if (t.bot) {
      const k = kiesInvestering(t.bot, t, eind, eind ? 0 : s.beurtenPerTeam - t.beurten, dezeRonde);
      botComplex = k?.ci ?? null;
      botKlik(el, k ? String(INVESTERINGEN.indexOf(k.inv)) : 'klaar', BOT.lezen);
    }
    const v = await wachtOpKeuze(el, 'button');
    if (v === 'klaar') break;
    const inv = INVESTERINGEN[Number(v)];
    let ci: number | null = null;
    if (inv.doel === 'complex') {
      ci = await kiesComplex(t, inv);
      if (ci == null) continue;
    }
    const res = investeer(t, inv, ci);
    [0, 0.2, 0.4].forEach((v) => speel('bouw', { vertraging: v, toon: 0.95 + Math.random() * 0.1 }));
    dezeRonde.push(inv.id);
    reageer(ti, 1);
    // paneel direct bijwerken, zodat het budget klopt tijdens de animatie
    const br = el.querySelector('.budgetregel b');
    if (br) br.textContent = String(t.geld);
    el.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true));
    if (inv.bijzonder === 'nieuwbouw' && res != null) {
      const nv = plaatsComplex(t.complexen[res], t.wijk, 3, t.kleur);
      nv.groei();
      speel('feest', { vertraging: 0.7 });
      views[ti].push(nv);
      maakBotsvakken();
    }
    renderTeams();
    const doel = inv.bijzonder === 'nieuwbouw' ? res : ci;
    if (doel != null) {
      await zoomOpComplex(ti, doel);
      views[ti][doel].werkBij(true, t.pijlers.sat);
    } else {
      views[ti].forEach((x) => x.werkBij(true, t.pijlers.sat));
    }
    toast(`<b>${invT(inv).titel}</b>${doel != null ? ` · ${esc(t.complexen[doel].naam)}` : ''}`);
    await wacht(versnel() ? 500 : 1100);
  }
  verbergKaart();
  if (focus) await terugNaarOverzicht();
}

/* ---------------- kennisduel ---------------- */
async function kennisDuel(ti: number) {
  const t = s.teams[ti];
  const q0 = trekKennis(s);
  const q = taal() === 'en' ? { ...q0, ...q0.en } : q0;
  const rival = koploper(s, t);
  const opties = schud([q.goed, ...q.fout]);
  const el = $('kaart');
  const beeld = beeldUrl(`duel-${(hashStr(q.id) % 4) + 1}`);
  const duelNaam = tl('Kennisduel', 'Knowledge duel');
  await onthul(el, 'kaart soort-kennis', `${kaartKop(beeld, duelNaam, q.vraag)}
    <p class="spanning">${tl('Goed: budget +2 en Compliance +1', 'Correct: budget +2 and Compliance +1')}${rival ? tl(`, en je pakt 1 budget af van de koploper (${esc(rival.naam)})`, `, and you take 1 budget from the leader (${esc(rival.naam)})`) : ''}. ${tl('Fout: budget −1.', 'Wrong: budget −1.')}</p>
    <div class="opties">${opties.map((o, i) => `<button class="optie" data-v="${i}"><b>${String.fromCharCode(65 + i)} · ${o}</b></button>`).join('')}</div>
    ${botRegel(t, tl('denkt na', 'is thinking'))}`, beeld, duelNaam, q.vraag);
  if (t.bot) {
    const goedIdx = opties.indexOf(q.goed);
    const fout = opties.map((_, i) => i).filter((i) => i !== goedIdx);
    botKlik(el, String(Math.random() < KENNIS_GOED ? goedIdx : fout[Math.floor(Math.random() * fout.length)]), BOT.lezen);
  }
  const kv = await wachtOpKeuze(el, '.optie');
  const keuze = opties[Number(kv)];
  const goed = keuze === q.goed;
  markeerKeuze(el, kv, t, String(opties.indexOf(q.goed)));
  const effect: Effect = goed ? { geld: 2, pijlers: { comp: 1 } } : { geld: -1 };
  pasToe(t, effect, null);
  if (goed && rival) rival.geld -= 1;
  t.historie.push({ titel: duelNaam, keuze: goed ? tl('Goed antwoord', 'Correct answer') : tl('Fout antwoord', 'Wrong answer'), waarde: goed ? 1.5 : -0.25 });
  renderTeams();
  el.querySelector('.opties')!.insertAdjacentHTML('afterend', `<div class="uitkomst"><div class="gekozen ${goed ? '' : 'fout'}">${goed ? tl('Goed!', 'Correct!') : tl('Helaas, niet goed.', 'Sorry, that is not right.')}</div>
    ${goed ? '' : `<p>${tl('Het goede antwoord', 'The right answer')}: <b>${q.goed}</b>.</p>`}<p>${q.uitleg}</p>
    <div class="chips">${chips(effect)}${goed && rival ? `<span class="chip neg">${esc(rival.naam)}: budget −1</span>` : ''}</div>
    <button class="cta" data-v="ok">${tl('Verder', 'Continue')}</button></div>`);
  toonOnderin(el);
  if (t.bot) botKlik(el, 'ok', BOT.verder);
  await wachtOpKeuze(el, '.uitkomst button', -2);
  verbergKaart();
  if (goed && rival) reageer(s.teams.indexOf(rival), -1);
  await reactieMoment(ti, goed ? 1 : -1, goed ? 'goed' : 'fout');
}

/* ---------------- wijkproject ---------------- */
async function wijkProject(w: Wijkproject = trekWijkproject(s)) {
  const el = $('kaart');
  const mee = new Set<number>();
  s.teams.forEach((t, i) => { if (t.bot && doetMeeWijk(t.bot, t, w.kosten)) mee.add(i); });
  const alleenComputer = s.teams.every((t) => t.bot);
  const beeld = beeldUrl('leefbaarheid-1');
  const wt = wijkT(w);
  const nodig = Math.ceil(s.teams.length / 2);
  const spanning = tl(
    `Doen minstens ${nodig} van de ${s.teams.length} teams mee, dan krijgt iedereen ${effectTekst(w.iedereen)}, ook wie niet meebetaalde. De meebetalers krijgen er ${effectTekst(w.meebetalers)} bij. Lukt het niet, dan krijgen de meebetalers hun geld terug, maar ${wt.mislukt}: iedereen ${effectTekst(w.teWeinig)}.`,
    `If at least ${nodig} of the ${s.teams.length} teams join in, everyone gets ${effectTekst(w.iedereen)}, even those who did not pay. Those who paid also get ${effectTekst(w.meebetalers)}. If it fails, those who paid get their money back, but ${wt.mislukt}: everyone ${effectTekst(w.teWeinig)}.`);
  const wijkLabel = tl('Wijkproject · alle teams', 'Neighbourhood project · all teams');
  const teken = () => {
    el.innerHTML = `${kaartKop(beeld, wijkLabel, wt.titel)}
      <p>${wt.tekst}</p><p class="spanning">${spanning}</p>
      <div class="wijkkeuzes">${s.teams.map((t, i) => `<div class="wk" style="--team:${t.kleur}"><span class="stip"></span><span class="wk-naam">${esc(t.naam)}${t.bot ? ' <span class="botlabel">computer</span>' : ''}</span>
        ${t.bot ? `<span class="wk-bot ${mee.has(i) ? 'ja' : 'nee'}">${mee.has(i) ? tl('doet mee', 'joins in') : tl('doet niet mee', 'stays out')}</span>`
          : `<button class="kies ${mee.has(i) ? 'aan' : ''}" data-v="mee-${i}" ${t.geld < w.kosten ? `disabled title="${tl('Te weinig budget', 'Not enough budget')}"` : ''}>${tl('Meedoen', 'Join in')}</button><button class="kies ${mee.has(i) ? '' : 'aan'}" data-v="niet-${i}">${tl('Niet', 'No')}</button>`}</div>`).join('')}</div>
      <button class="cta" data-v="klaar">${tl('Keuzes vastleggen', 'Confirm choices')}</button>`;
  };
  teken();
  await onthul(el, 'kaart soort-wijk', el.innerHTML, beeld, wijkLabel, wt.titel);
  if (alleenComputer) botKlik(el, 'klaar', BOT.lezen);
  for (;;) {
    const v = await wachtOpKeuze(el, 'button', -1);
    if (v === 'klaar') break;
    const [wat, i] = v.split('-');
    if (wat === 'mee') mee.add(Number(i)); else mee.delete(Number(i));
    teken();
  }
  const gelukt = mee.size >= nodig;
  const voor = s.teams.map(score);
  s.teams.forEach((t, i) => {
    if (gelukt) {
      pasToe(t, w.iedereen, null);
      if (mee.has(i)) pasToe(t, { ...w.meebetalers, geld: (w.meebetalers.geld ?? 0) - w.kosten }, null);
    } else {
      pasToe(t, w.teWeinig, null);
    }
    t.historie.push({ titel: wt.titel, keuze: mee.has(i) ? tl('Meebetaald', 'Contributed') : tl('Niet meebetaald', 'Did not contribute'), waarde: waarde(gelukt ? w.iedereen : w.teWeinig) + (gelukt && mee.has(i) ? 0.25 : 0) });
  });
  werkWijkBij();
  renderTeams();
  s.teams.forEach((t, i) => reageer(i, reactieWaarde(t, voor[i], gelukt ? w.iedereen : w.teWeinig)));
  speel(gelukt ? 'wijk-goed' : 'wijk-mis');
  el.querySelectorAll<HTMLButtonElement>('.wijkkeuzes button').forEach((b) => (b.disabled = true));
  el.querySelector<HTMLButtonElement>('button[data-v="klaar"]')!.outerHTML = `<div class="uitkomst"><div class="gekozen ${gelukt ? '' : 'fout'}">${gelukt ? tl(`Gelukt! ${mee.size} van de ${s.teams.length} teams betalen mee.`, `Success! ${mee.size} of the ${s.teams.length} teams contribute.`) : tl(`Niet gelukt: maar ${mee.size} van de ${s.teams.length} teams doen mee (${nodig} nodig).`, `Not enough: only ${mee.size} of the ${s.teams.length} teams join in (${nodig} needed).`)}</div>
    <p>${gelukt ? tl('Iedereen', 'Everyone') : tl(`Jammer, ${wt.mislukt}. Iedereen`, `Too bad, ${wt.mislukt}. Everyone`)}:</p><div class="chips">${chips(gelukt ? w.iedereen : w.teWeinig)}</div>
    ${gelukt && mee.size ? `<p>${tl('De meebetalers ook', 'Contributors also')}:</p><div class="chips">${chips({ ...w.meebetalers, geld: (w.meebetalers.geld ?? 0) - w.kosten })}</div>` : ''}
    <button class="cta" data-v="ok">${tl('Verder', 'Continue')}</button></div>`;
  toonOnderin(el);
  if (alleenComputer) botKlik(el, 'ok', BOT.verder);
  await wachtOpKeuze(el, 'button[data-v="ok"]', -2);
  verbergKaart();
}

/* ---------------- addertjes ---------------- */
async function verwerkAddertjes(team: number, alles = false) {
  const t = s.teams[team];
  const nu = t.addertjes.filter((a) => alles || a.opBeurt <= t.beurten);
  for (const a of nu) {
    t.addertjes.splice(t.addertjes.indexOf(a), 1);
    const k = kaart(a.kaartId);
    if (a.complex != null) await zoomOpComplex(team, a.complex);
    await toonKaart(k, t, a.complex);
    const voor = score(t);
    pasToe(t, k.effect ?? {}, a.complex);
    t.historie.push({ titel: kt(k).titel, keuze: tl('Het addertje kwam terug', 'The catch came back'), waarde: waarde(k.effect ?? {}) });
    if (a.complex != null) views[team][a.complex].werkBij(true, t.pijlers.sat);
    renderTeams();
    verbergKaart();
    if (focus) await terugNaarOverzicht();
    await reactieMoment(team, reactieWaarde(t, voor, k.effect ?? {}), null);
  }
}

/* ---------------- een beurt ---------------- */
async function beurt(bonus = false) {
  const team = s.actief;
  const t = s.teams[team];
  renderTeams();
  if (!bonus) await verwerkAddertjes(team);
  beurtPaneel(`<div class="aanzet" style="--team:${t.kleur}"><span class="stip"></span>${esc(t.naam)} ${tl('is aan zet', "it's your turn")}${bonus ? ` <span class="bonus">${tl('extra beurt', 'extra turn')}</span>` : ''}</div><button id="gooi" data-v="gooi">${tl('Gooi de dobbelsteen', 'Roll the dice')}</button>`);
  if (t.bot) setTimeout(() => (document.getElementById('gooi') as HTMLButtonElement | null)?.click(), botSnel ? 400 : 1300);
  await knop('gooi');
  pionAnim(pionnen[team], 'interact-right', 1);
  beurtPaneel(`<div class="aanzet" style="--team:${t.kleur}"><span class="stip"></span>${esc(t.naam)} ${tl('gooit', 'rolls')}…</div>`);
  const n = await gooi();
  beurtPaneel(`<div class="aanzet" style="--team:${t.kleur}"><span class="stip"></span>${esc(t.naam)} ${tl('gooit', 'rolls')} <b class="worp">${n}</b></div>`);
  await wacht(350);
  await loop(team, n);
  await wacht(250);
  dobbel.visible = false;

  const soort = VAKKEN[t.pos];
  // opdrachten en shocks met keuzes werken hetzelfde: zoom op het complex, kies, zie het effect
  const keuzeKaart = soort === 'opdracht' ? trekKaart(s, 'opdracht') : soort === 'shock' ? trekKaart(s, 'shock') : null;
  if (keuzeKaart?.opties) {
    const k = keuzeKaart;
    const ci = gaatOverComplex(k) ? doelComplex(t, k) : null;
    if (ci != null) await zoomOpComplex(team, ci);
    const o = (await toonKaart(k, t, ci))!;
    const voor = score(t);
    const gebufferd = pasToe(t, o.effect, ci);
    const reactie = reactieWaarde(t, voor, o.effect);
    let addertje = false;
    if (o.risico && Math.random() < o.risico.kans) {
      t.addertjes.push({ kaartId: o.risico.vervolg, opBeurt: t.beurten + o.risico.naBeurten, complex: ci });
      addertje = true;
    }
    t.historie.push({ titel: kt(k).titel, keuze: ot(k, o).titel, waarde: waarde(o.effect) });
    if (ci != null) views[team][ci].werkBij(true, t.pijlers.sat);
    renderTeams();
    await toonUitkomst(k, o, addertje, gebufferd);
    verbergKaart();
    if (focus) await terugNaarOverzicht();
    await reactieMoment(team, reactie);
  } else if (keuzeKaart) {
    // shock zonder keuze: raakt alle teams
    await toonKaart(keuzeKaart, t, null);
    const geraakt = keuzeKaart.sectorbreed ? s.teams : [t];
    const voorS = geraakt.map(score);
    geraakt.forEach((tt) => pasToe(tt, keuzeKaart.effect ?? {}, null));
    verbergKaart();
    geraakt.forEach((tt, j) => reageer(s.teams.indexOf(tt), reactieWaarde(tt, voorS[j], keuzeKaart.effect ?? {})));
  } else if (soort === 'kans') {
    const k = trekKaart(s, 'kans');
    const ci = Math.floor(Math.random() * t.complexen.length);
    const opComplex = !!(k.effect?.onderhoud || k.effect?.label);
    const rivaal = k.koploper ? koploper(s, t) : null;
    if (opComplex) await zoomOpComplex(team, ci);
    await toonKaart(k, t, opComplex ? ci : null, rivaal);
    const voorK = s.teams.map(score);
    for (const tt of k.sectorbreed ? s.teams : [t]) pasToe(tt, k.effect ?? {}, tt === t ? ci : null);
    if (rivaal && k.koploper) pasToe(rivaal, k.koploper, null);
    const rk = (i: number, e: Effect) => reactieWaarde(s.teams[i], voorK[i], e);
    views[team][ci].werkBij(true, t.pijlers.sat);
    renderTeams();
    verbergKaart();
    if (focus) await terugNaarOverzicht();
    s.teams.forEach((tt, i) => { if (k.sectorbreed && tt !== t) reageer(i, rk(i, k.effect ?? {})); });
    if (rivaal && k.koploper) reageer(s.teams.indexOf(rivaal), rk(s.teams.indexOf(rivaal), k.koploper));
    await reactieMoment(team, rk(team, k.effect ?? {}));
  } else if (soort === 'kennis') {
    await kennisDuel(team);
  } else if (soort === 'wijk') {
    await wijkProject();
  }
  werkWijkBij();
  renderTeams();
  if (t.investeren) await investeringsRonde(team, false);
  if (!bonus) t.beurten++;
  renderTeams();

  if (n === 6 && !bonus) {
    speel('feest');
    pionAnim(pionnen[team], 'jump', 3);
    toast(tl(`<b>Zes gegooid!</b><br>${esc(t.naam)} mag nog een keer.`, `<b>You rolled a six!</b><br>${esc(t.naam)} goes again.`), 2400);
    return beurt(true);
  }
  if (s.teams.every((x) => x.beurten >= s.beurtenPerTeam)) return eindfase();
  s.actief = (s.actief + 1) % s.teams.length;
  beurt();
}

/* ---------------- einde ---------------- */
async function eindfase() {
  beurtPaneel(`<div class="aanzet">${tl('Laatste ronde: elk team mag nog één keer investeren', 'Final round: every team may invest one more time')}</div>`);
  toast(tl('<b>De laatste beurt is gespeeld</b><br>Elk team mag nog één keer investeren.', '<b>The last turn has been played</b><br>Every team may invest one more time.'), 3500);
  await wacht(1200);
  for (let i = 0; i < s.teams.length; i++) {
    s.actief = i;
    renderTeams();
    await investeringsRonde(i, true);
  }
  // addertjes die nog openstaan, komen alsnog uit
  for (let i = 0; i < s.teams.length; i++) {
    if (!s.teams[i].addertjes.length) continue;
    s.actief = i;
    renderTeams();
    toast(tl(`<b>Nog een addertje voor ${esc(s.teams[i].naam)}</b><br>Een keuze van eerder komt alsnog terug.`, `<b>One more catch for ${esc(s.teams[i].naam)}</b><br>An earlier choice comes back after all.`), 3000);
    await wacht(900);
    await verwerkAddertjes(i, true);
  }
  // eindafrekening van het bezit
  const afr = s.teams.map((t) => eindafrekening(t));
  spelKlaar = true;
  renderTeams();
  const el = toonScherm(`
    <h1>${tl('Eindafrekening', 'Final settlement')}</h1>
    <p class="lead">${tl('Je bezit telt mee: +1 Duurzaamheid per complex met label A of B, en +1 Compliance per complex met goed onderhoud.', 'Your property counts: +1 Sustainability per complex with label A or B, and +1 Compliance per complex with good maintenance.')}</p>
    <div class="afspraken">${s.teams.map((t, i) => `<div class="afspraak-kaart" style="--team:${t.kleur}"><div class="wie"><span class="stip"></span>${esc(t.naam)}</div>
      <div class="chips">${chips(afr[i]) || `<span class="chip">${tl('Geen extra punten', 'No extra points')}</span>`}</div>
      <p>${tl('Prestatieafspraak', 'Performance agreement')} <b>${afsT(t).titel}</b>: ${afspraakBehaald(t) ? `<span class="ok">${tl('gehaald', 'met')}, +${AFSPRAAK_BONUS}</span>` : tl('niet gehaald', 'not met')}</p></div>`).join('')}</div>
    <div class="acties"><button class="cta" data-v="ok">${tl('Naar de uitslag', 'To the results')}</button></div>`);
  await wachtOpKeuze(el, 'button');
  eindScherm();
}

function eindScherm() {
  const rang = s.teams.slice().sort((a, b) => eindScore(b) - eindScore(a));
  const podiumVolgorde = [rang[1], rang[0], rang[2]].filter(Boolean) as Team[];
  const hoogte = (t: Team) => (t === rang[0] ? 150 : t === rang[1] ? 110 : 80);
  const gelijk = rang.length > 1 && eindScore(rang[0]) === eindScore(rang[1]);
  const moment = (t: Team, beste: boolean) => {
    if (!t.historie.length) return '–';
    const m = t.historie.reduce((a, b) => (beste ? (b.waarde > a.waarde ? b : a) : (b.waarde < a.waarde ? b : a)));
    return `${esc(m.titel)}: <i>${esc(m.keuze)}</i>`;
  };
  beurtPaneel('');
  speel('winnaar');
  toonScherm(`
    <h1>${tl('Uitslag', 'Results')}</h1>
    ${gelijk ? `<p class="lead">${tl('Gelijkspel aan kop! Bespreek samen wie de beste keuzes maakte.', 'A tie at the top! Discuss together who made the best choices.')}</p>` : `<p class="lead"><b>${esc(rang[0].naam)}</b> ${tl(`wint met ${eindScore(rang[0])} punten.`, `wins with ${eindScore(rang[0])} points.`)}</p>`}
    <div class="podium">${podiumVolgorde.map((t) => `<div class="trede" style="--team:${t.kleur}; --h:${hoogte(t)}px"><div class="naam">${esc(t.naam)}</div><div class="blok"><span>${rang.indexOf(t) + 1}</span><b>${eindScore(t)}</b></div></div>`).join('')}</div>
    <table class="uitslag">
      <thead><tr><th>Team</th>${PIJLERS.map((p) => `<th>${pijlerNaam(p)}</th>`).join('')}<th>${tl('Zwakste ×2', 'Weakest ×2')}</th><th>${tl('Afspraak', 'Agreement')}</th><th>${tl('Totaal', 'Total')}</th></tr></thead>
      <tbody>${rang.map((t) => { const min = Math.min(...PIJLERS.map((p) => t.pijlers[p.key])); return `<tr style="--team:${t.kleur}"><td><span class="stip"></span>${esc(t.naam)}</td>${PIJLERS.map((p) => `<td class="${p.key === zwaksteRij(t) ? 'zwak' : ''}">${teller(t.pijlers[p.key])}</td>`).join('')}<td>${teller(2 * min)}</td><td>${afspraakBehaald(t) ? `+${AFSPRAAK_BONUS}` : '–'}</td><td><b>${eindScore(t)}</b></td></tr>`; }).join('')}</tbody>
    </table>
    <h2>${tl('Opvallende keuzes', 'Notable choices')}</h2>
    <div class="momenten">${rang.map((t) => `<div class="moment" style="--team:${t.kleur}"><div class="wie"><span class="stip"></span>${esc(t.naam)}</div><p><span class="pos">${tl('Leverde het meest op', 'Paid off the most')}</span>${moment(t, true)}</p><p><span class="neg">${tl('Kostte het meest', 'Cost the most')}</span>${moment(t, false)}</p></div>`).join('')}</div>
    <h2>${tl('Nabespreking', 'Debrief')}</h2>
    <ol class="vragen">${(taal() === 'en' ? [
      'Which choice paid off most for you, and why?',
      'Which catch did you not see coming? How do you spot such a risk in your own work?',
      'What was your weakest pillar? What could you have done differently?',
      'What will you take back to your own work?',
    ] : [
      'Welke keuze leverde jullie het meest op, en waarom?',
      "Welk addertje zagen jullie niet aankomen? Hoe herken je zo'n risico in je eigen werk?",
      'Wat was jullie zwakste pijler? Wat had je anders kunnen doen?',
      'Wat neem je mee naar je eigen werk?',
    ]).map((x) => `<li>${x}</li>`).join('')}</ol>
    <div class="acties"><button class="cta" id="opnieuw">${tl('Nieuw spel', 'New game')}</button></div>`);
  $('opnieuw').onclick = () => location.reload();
  publiceerStaat();
}

/* ---------------- animatielus ---------------- */
const klok = new THREE.Clock();
function frame() {
  const dt = Math.min(0.05, klok.getDelta());
  const t = klok.elapsedTime;
  if (camTween) {
    // op echte tijd, zodat een trage of verborgen tab de camera niet ophoudt
    camTween.t = (performance.now() - camTween.start) / 1000 / camTween.duur;
    const f = ease(Math.min(1, camTween.t));
    camera.position.lerpVectors(camTween.van, camTween.naar, f);
    camDoel.lerpVectors(camTween.dVan, camTween.dNaar, f);
    if (camTween.t >= 1) { const k = camTween.klaar; camTween = null; k(); }
  } else if (!focus && !MINDER_BEWEGING) {
    // menu: langzaam rond het bord draaien; tijdens het spel: rustig zweven
    const menu = document.body.classList.contains('menu');
    const a = menu ? t * 0.06 : Math.sin(t * 0.12) * 0.08;
    camera.position.set(Math.sin(a) * OVERZICHT.pos.z, OVERZICHT.pos.y + Math.sin(t * 0.2) * 0.3, Math.cos(a) * OVERZICHT.pos.z);
  }
  camera.lookAt(camDoel);
  [...views.flat(), ...decor].forEach((v) => v.tik(dt, t));
  bord?.markers.forEach((m, i) => {
    const w = m.userData.wip ?? 0;
    m.position.y = m.userData.basisY + Math.sin((1 - w) * Math.PI) * 0.12 * (w > 0 ? 1 : 0);
    if (w > 0) m.userData.wip = Math.max(0, w - dt * 2.5);
    const actief = !document.body.classList.contains('menu') && s.teams[s.actief]?.pos === i;
    m.scale.setScalar(actief ? 1.08 + Math.sin(t * 4) * 0.04 : 1);
  });
  const menuNu = document.body.classList.contains('menu');
  pionnen.forEach((p, i) => {
    tikPion(p, dt);
    // de ring onder de pion van het actieve team pulseert
    const ring = p.userData.ring as THREE.Object3D | undefined;
    if (ring) ring.scale.setScalar(i === s.actief && !menuNu ? 1.15 + Math.sin(t * 5) * 0.15 : 1);
    // stilstaande pionnen draaien rustig naar de camera
    if (p.userData.kijk && !(lopen && i === s.actief)) {
      const doel = Math.atan2(camera.position.x - p.position.x, camera.position.z - p.position.z) + (p.userData.nukkig ? Math.PI : 0);
      let d = doel - p.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      p.rotation.y += d * Math.min(1, dt * (p.userData.nukkig ? 8 : 4));
    }
  });
  renderer.render(scene, camera);
  volgend(frame);
}


/** Vaste teksten in index.html (legenda, knoppen) in de huidige taal. */
const LEGENDA = {
  nl: `<summary>Uitleg</summary>
      <h3>In het teampaneel</h3>
      <ul>
        <li><i class="sym budget">€</i><span><b>Budget</b>: geld om keuzes te betalen. Sta je rood, dan kost dat punten.</span></li>
        <li><span class="schaal">SCHAAL</span><span><b>Energielabels</b> van je drie complexen. Groen (A) is zuinig, rood (G) is onzuinig. Een oranje stip: achterstallig onderhoud.</span></li>
        <li><i class="sym zwak"></i><span><b>Stippellijn</b>: je zwakste pijler. Die telt dubbel mee in je score.</span></li>
        <li><i class="sym bufferlabel">Buffer</i><span><b>Buffer</b>: na een huurdersavond is je volgende tegenvaller in tevredenheid 1 punt kleiner.</span></li>
      </ul>
      <h3>Op het bord</h3>
      <ul>
        <li><i class="sym vak-start">S</i><span><b>Start en Halfjaar</b>: huur ontvangen, onderhoud betalen en investeren.</span></li>
        <li><i class="sym vak-kennis"></i><span><b>Kennisduel</b>: goed antwoord? Je pakt 1 budget af van de koploper.</span></li>
        <li><i class="sym vak-wijk"></i><span><b>Wijkproject</b>: alle teams kiezen samen: meebetalen of niet.</span></li>
      </ul>
      <h3>In de wijk</h3>
      <ul>
        <li><i class="sym steiger"></i><span><b>Steiger</b>: achterstallig onderhoud. Kost geld bij elke ronde langs Start.</span></li>
        <li><i class="sym zon"></i><span><b>Zonnepanelen</b>: energielabel A of B.</span></li>
        <li><i class="sym rook"></i><span><b>Rook</b>: slecht label (E, F of G).</span></li>
        <li><i class="sym mens"></i><span><b>Bewoners buiten</b>: hoe meer, hoe tevredener.</span></li>
      </ul>`,
  en: `<summary>Guide</summary>
      <h3>In the team panel</h3>
      <ul>
        <li><i class="sym budget">€</i><span><b>Budget</b>: money to pay for choices. Being in the red costs points.</span></li>
        <li><span class="schaal">SCHAAL</span><span><b>Energy labels</b> of your three complexes. Green (A) is efficient, red (G) is inefficient. An orange dot: overdue maintenance.</span></li>
        <li><i class="sym zwak"></i><span><b>Dotted line</b>: your weakest pillar. It counts double in your score.</span></li>
        <li><i class="sym bufferlabel">Buffer</i><span><b>Buffer</b>: after a tenant evening, your next setback in satisfaction is 1 point smaller.</span></li>
      </ul>
      <h3>On the board</h3>
      <ul>
        <li><i class="sym vak-start">S</i><span><b>Start and Half year</b>: collect rent, pay maintenance and invest.</span></li>
        <li><i class="sym vak-kennis"></i><span><b>Knowledge duel</b>: right answer? You take 1 budget from the leader.</span></li>
        <li><i class="sym vak-wijk"></i><span><b>Neighbourhood project</b>: all teams decide together: contribute or not.</span></li>
      </ul>
      <h3>In the neighbourhood</h3>
      <ul>
        <li><i class="sym steiger"></i><span><b>Scaffolding</b>: overdue maintenance. Costs money every time you pass Start.</span></li>
        <li><i class="sym zon"></i><span><b>Solar panels</b>: energy label A or B.</span></li>
        <li><i class="sym rook"></i><span><b>Smoke</b>: poor label (E, F or G).</span></li>
        <li><i class="sym mens"></i><span><b>Residents outside</b>: the more, the happier.</span></li>
      </ul>`,
};
/** Knop rechtsboven: geluid aan of uit (onthouden in de browser). */
function tekenGeluidKnop() {
  const b = document.getElementById('geluidKnop') as HTMLButtonElement | null;
  if (!b) return;
  const aan = geluidAan();
  const luidspreker = '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>';
  const golven = '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  const kruis = '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">${luidspreker}${aan ? golven : kruis}</svg><span>${aan ? tl('Geluid aan', 'Sound on') : tl('Geluid uit', 'Sound off')}</span>`;
  b.setAttribute('aria-pressed', String(aan));
  b.title = tl('Geluidseffecten aan of uit', 'Sound effects on or off');
  b.onclick = () => { zetGeluid(!geluidAan()); tekenGeluidKnop(); if (geluidAan()) speel('goed', { volume: 0.6 }); };
}

/** Knop rechtsboven: volledig scherm aan of uit. */
function tekenSchermKnop() {
  const b = document.getElementById('schermKnop') as HTMLButtonElement | null;
  if (!b || !kanVolledigScherm()) return;
  b.hidden = false;
  const vol = isVolledigScherm();
  const icoon = vol
    ? '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">${icoon}</svg><span>${vol ? tl('Scherm verkleinen', 'Exit full screen') : tl('Volledig scherm', 'Full screen')}</span>`;
  b.setAttribute('aria-pressed', String(vol));
  b.title = tl('Volledig scherm; het scherm gaat niet op slot of in slaap', 'Full screen; the screen will not lock or sleep');
  b.onclick = () => void wisselVolledigScherm();
}
document.addEventListener('fullscreenchange', () => { tekenSchermKnop(); resize(); });
houdWakker();

function vertaalVast() {
  const schaal = LABELS.map((l) => `<i class="lb lb-${l}">${l}</i>`).join('');
  const leg = $('legenda');
  leg.innerHTML = LEGENDA[taal()].replace('SCHAAL', schaal);
  document.title = tl('Corpopoly 2.0 · prototype', 'Corpopoly 2.0 · prototype');
  const tk = $('taalKnop') as HTMLButtonElement;
  tk.textContent = taal() === 'en' ? 'Nederlands' : 'English';
  tk.onclick = () => zetTaal(taal() === 'en' ? 'nl' : 'en');
  tekenGeluidKnop();
  tekenSchermKnop();
  const mk = document.getElementById('meedoenKnop');
  if (mk && !mk.hidden) mk.textContent = `${tl('Meedoen', 'Join')} · ${kamer}`;
}

/* ---------------- start ---------------- */
addEventListener('keydown', (e) => {
  if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'INPUT') (document.getElementById('gooi') as HTMLButtonElement | null)?.click();
});
await document.fonts.ready;
await laadKenney();
bord = bouwBord(scene);
bouwWijken();
frame();
vertaalVast();
bijTaalwissel(() => { vertaalVast(); filmHerteken?.(); vernieuwIconen(bord); if (!document.body.classList.contains('menu') && !document.body.classList.contains('film-aan')) renderTeams(); tempoKnop(); publiceerStaat(); });
startOnline();
// handig voor testen in de console
Object.assign(window, {
  spel: () => s, testGooi: gooi, dobbelsteen: dobbel, testWijk: wijkProject, testKennis: kennisDuel,
  testPion: (i: number, anim?: string) => {
    const p = pionnen[i];
    focus = true;
    if (anim) pionAnim(p, anim, 3);
    const uit = new THREE.Vector3(p.position.x, 0, p.position.z).normalize().multiplyScalar(3.6).setY(1.8);
    return camNaar(p.position.clone().add(uit), p.position.clone().add(new THREE.Vector3(0, 0.35, 0)), 0.6);
  },
  testOverzicht: terugNaarOverzicht,
  testPionnen: () => pionnen,
  testReactie: reactieMoment,
  testInvest: investeringsRonde,
  testAdder: (ti: number, id: string, ci: number | null = 0) => { s.teams[ti].addertjes.push({ kaartId: id, opBeurt: 0, complex: ci }); return verwerkAddertjes(ti); },
  testZoom: zoomOpComplex,
  testViews: () => views,
  testLabels: (label: number) => { s.teams.forEach((t, i) => t.complexen.forEach((c, j) => { c.label = label; views[i][j]?.werkBij(false, t.pijlers.sat); })); },
  testGeluid: geluidStatus,
});
if ((await startScherm()) === 'film') { verbergScherm(); await uitlegFilm(); }
await introScherm();
let keuze: Instelling | undefined;
for (;;) {
  keuze = await instelScherm(keuze);
  s = nieuwSpel(keuze.namen, keuze.beurten, keuze.bots, keuze.figuren);
  if (filmGezien) s.gezien.push(FILM_KAART);
  bouwWijken();
  renderTeams();
  tempoKnop();
  if ((await afsprakenScherm()) === 'ok') break;
}
toast(tl('<b>Welkom in de wijk!</b><br>Complexen in de steigers hebben achterstallig onderhoud. Dat kost elke ronde geld.', '<b>Welcome to the neighbourhood!</b><br>Complexes in scaffolding have overdue maintenance. That costs money every round.'), 5000);
setTimeout(() => (document.getElementById('legenda') as HTMLDetailsElement).removeAttribute('open'), 45000);
beurt();
