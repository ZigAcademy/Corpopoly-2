import * as THREE from 'three';
import { VAKKEN, type VakSoort } from './content';
import { taal } from './i18n';
import { THEME, WORLD } from './theme';
import { mat, maakBoom, maakStruik, kenneyModel, passIn } from './models';

export const CEL = 2;
export const RING = VAKKEN.length; // 28
/** Kenney-bocht verbindt links (-x) en onder (+z); deze draai laat hem op elke hoek goed aansluiten. */
const BOCHT_DRAAI = Math.PI / 2;

/** Rasterpositie (0..7) van vakje i langs de rand van een 8×8-bord. */
function cel(i: number): [number, number] {
  i = ((i % RING) + RING) % RING;
  if (i <= 7) return [i, 0];
  if (i <= 14) return [7, i - 7];
  if (i <= 21) return [7 - (i - 14), 7];
  return [0, 7 - (i - 21)];
}

export function vakPositie(i: number): THREE.Vector3 {
  const [cx, cz] = cel(i);
  return new THREE.Vector3((cx - 3.5) * CEL, 0, (cz - 3.5) * CEL);
}

const VAK_KLEUR: Record<VakSoort, string> = {
  start: THEME.white,
  halfjaar: THEME.white,
  opdracht: THEME.blue,
  kans: THEME.tint,
  shock: THEME.orange,
  kennis: THEME.navy,
  wijk: '#2F9E8F',
};

/** Het icoon van een vakje als plaatje (voor de uitleg), precies zoals op het bord. */
export function icoonPlaatje(soort: VakSoort): string {
  return tekenIcoon(soort).toDataURL('image/png');
}

function icoonTextuur(soort: VakSoort): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(tekenIcoon(soort));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tekenIcoon(soort: VakSoort): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const fg = soort === 'kans' || soort === 'start' || soort === 'halfjaar' ? THEME.blue : '#fff';
  g.fillStyle = VAK_KLEUR[soort];
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = fg;
  g.strokeStyle = fg;
  g.lineWidth = 10;
  g.lineJoin = 'round';
  if (soort === 'opdracht') {
    g.beginPath();
    g.moveTo(64, 24); g.lineTo(104, 58); g.lineTo(92, 58); g.lineTo(92, 100); g.lineTo(36, 100); g.lineTo(36, 58); g.lineTo(24, 58); g.closePath();
    g.fill();
    g.fillStyle = THEME.blue;
    g.fillRect(56, 72, 16, 28);
  } else if (soort === 'kans') {
    for (const [x, y] of [[64, 42], [86, 64], [64, 86], [42, 64]]) { g.beginPath(); g.arc(x, y, 20, 0, Math.PI * 2); g.fill(); }
  } else if (soort === 'shock') {
    g.beginPath();
    g.moveTo(74, 14); g.lineTo(34, 72); g.lineTo(62, 72); g.lineTo(52, 114); g.lineTo(96, 52); g.lineTo(68, 52); g.closePath();
    g.fill();
  } else if (soort === 'kennis') {
    // gloeilamp
    g.beginPath(); g.arc(64, 52, 28, 0, Math.PI * 2); g.fill();
    g.fillRect(50, 74, 28, 20);
    g.fillRect(54, 98, 20, 8);
  } else if (soort === 'wijk') {
    // twee handen/huisjes: twee kleine huizen naast elkaar
    for (const x of [38, 90]) {
      g.beginPath();
      g.moveTo(x, 34); g.lineTo(x + 26, 58); g.lineTo(x + 18, 58); g.lineTo(x + 18, 96); g.lineTo(x - 18, 96); g.lineTo(x - 18, 58); g.lineTo(x - 26, 58); g.closePath();
      g.fill();
    }
  } else if (soort === 'halfjaar') {
    g.font = '700 30px Poppins, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HALF', 64, 48);
    g.fillText(taal() === 'en' ? 'YEAR' : 'JAAR', 64, 82);
  } else {
    g.font = '700 34px Poppins, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('START', 64, 66);
  }
  return c;
}

export interface Bord {
  groep: THREE.Group;
  markers: THREE.Mesh[];
  /** de dobbelkoepel op het pleintje in het midden (kan tijdens een zoom even weg) */
  middenBoom: THREE.Object3D;
  koepel: Koepel;
}

/** Drukkoepel zoals bij ouderwetse bordspellen: druk erop en de dobbelsteen springt rond onder het glas. */
export interface Koepel {
  groep: THREE.Group;
  /** het deel dat inveert als je drukt (glas en ring) */
  knop: THREE.Group;
  /** hoogte van de vloer onder het glas */
  vloer: number;
  /** straal van de ruimte onder het glas */
  straal: number;
}

function maakKoepel(): Koepel {
  const groep = new THREE.Group();
  const VLOER = 0.34, STRAAL = 0.95;
  // voet: donkerblauw, met een witte bovenkant als speelvloer
  const voet = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.38, 0.28, 40), mat(THEME.navy));
  voet.position.y = 0.14;
  voet.castShadow = true;
  voet.receiveShadow = true;
  const vloer = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.08, 40), mat('#FFFFFF'));
  vloer.position.y = VLOER - 0.04;
  vloer.receiveShadow = true;
  groep.add(voet, vloer);
  const knop = new THREE.Group();
  knop.position.y = VLOER;
  // ring om het glas, in het blauw van het spel
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 10, 48), mat(THEME.blue));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.02;
  // het glas: halve bol, doorzichtig met een glimlicht
  const glas = new THREE.Mesh(
    new THREE.SphereGeometry(1.04, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#DDEBFF', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }),
  );
  glas.renderOrder = 2;
  const glim = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 24, 12, Math.PI * 1.1, Math.PI * 0.35, Math.PI * 0.12, Math.PI * 0.2),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }),
  );
  glim.renderOrder = 3;
  knop.add(ring, glas, glim);
  groep.add(knop);
  groep.userData.koepel = true;
  return { groep, knop, vloer: VLOER, straal: STRAAL };
}

/** Teken de iconen opnieuw (na een taalwissel: HALF JAAR / HALF YEAR). */
export function vernieuwIconen(b: Bord) {
  b.markers.forEach((m, i) => {
    if (VAKKEN[i] !== 'halfjaar') return;
    const mm = (m.material as THREE.MeshToonMaterial[])[1];
    mm.map?.dispose();
    mm.map = icoonTextuur('halfjaar');
    mm.needsUpdate = true;
  });
}

export function bouwBord(scene: THREE.Scene): Bord {
  const groep = new THREE.Group();
  scene.add(groep);

  // grond
  const gras = new THREE.Mesh(new THREE.CylinderGeometry(26, 27, 0.6, 48), mat(WORLD.grass));
  gras.position.y = -0.32;
  gras.receiveShadow = true;
  groep.add(gras);
  const binnen = new THREE.Mesh(new THREE.BoxGeometry(12, 0.04, 12), mat(WORLD.grassDark));
  binnen.position.y = -0.01;
  binnen.receiveShadow = true;
  groep.add(binnen);

  // weg en stoep (één ring), met vakmarkeringen
  const markers: THREE.Mesh[] = [];
  const asfalt = mat(WORLD.asphalt);
  const stoep = mat(WORLD.sidewalk);
  const lijn = mat(WORLD.roadLine);
  for (let i = 0; i < RING; i++) {
    const p = vakPositie(i);
    const hoek = i % 7 === 0;
    const zijkant = (i > 7 && i < 14) || i > 21;
    const k = hoek ? kenneyModel('city-kit-roads', /^road-bend-sidewalk$/, /^road-bend$/) : kenneyModel('city-kit-roads', /^road-straight$/);
    if (k) {
      const w = passIn(k, CEL);
      w.position.set(p.x, 0, p.z);
      // hoeken: draai de bocht zodat hij de twee aangrenzende zijden verbindt
      if (hoek) w.rotation.y = [0, -Math.PI / 2, Math.PI, Math.PI / 2][i / 7] + BOCHT_DRAAI;
      else if (zijkant) w.rotation.y = Math.PI / 2;
      w.traverse((o) => { o.receiveShadow = true; o.castShadow = false; });
      groep.add(w);
    } else {
      const s = new THREE.Mesh(new THREE.BoxGeometry(CEL, 0.1, CEL), stoep);
      s.position.set(p.x, 0.0, p.z);
      s.receiveShadow = true;
      groep.add(s);
      const a = new THREE.Mesh(new THREE.BoxGeometry(CEL * 0.78, 0.12, CEL * 0.78), asfalt);
      a.position.set(p.x, 0.01, p.z);
      a.receiveShadow = true;
      groep.add(a);
      if (!hoek) {
        for (const off of [-0.55, 0, 0.55]) {
          const d = new THREE.Mesh(new THREE.BoxGeometry(zijkant ? 0.05 : 0.28, 0.13, zijkant ? 0.28 : 0.05), lijn);
          d.position.set(p.x + (zijkant ? 0 : off), 0.012, p.z + (zijkant ? off : 0));
          groep.add(d);
        }
      }
    }
    // vakmarkering: platte schijf met icoon, iets naast het midden
    const soort = VAKKEN[i];
    const schijf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.54, 0.12, 32),
      [mat(VAK_KLEUR[soort]), new THREE.MeshToonMaterial({ map: icoonTextuur(soort) }), mat(VAK_KLEUR[soort])],
    );
    schijf.position.set(p.x, 0.14, p.z);
    schijf.castShadow = true;
    schijf.rotation.y = Math.PI / 2;
    schijf.receiveShadow = true;
    schijf.userData.basisY = 0.14;
    groep.add(schijf);
    markers.push(schijf);
  }

  // bomen langs de buitenrand en in het middenpark
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + Math.random() * 0.05;
    const r = 10.4 + Math.random() * 3.2;
    const b = maakBoom(0.9 + Math.random() * 0.8);
    b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    groep.add(b);
  }
  // pleintje in het midden met de dobbelkoepel
  const plein = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.06, 40), mat(WORLD.sidewalk));
  plein.position.y = 0.02;
  plein.receiveShadow = true;
  groep.add(plein);
  const koepel = maakKoepel();
  groep.add(koepel.groep);
  for (let i = 0; i < 10; i++) {
    const st = maakStruik();
    const a = (i / 10) * Math.PI * 2 + 0.3;
    st.position.set(Math.cos(a) * 1.5, 0.04, Math.sin(a) * 1.5);
    st.scale.multiplyScalar(0.8);
    groep.add(st);
  }
  // paden tussen de wijken
  for (const [w, d] of [[12, 0.5], [0.5, 12]]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), mat(WORLD.path));
    pad.position.y = 0.0;
    pad.receiveShadow = true;
    groep.add(pad);
  }

  return { groep, markers, middenBoom: koepel.groep, koepel };
}
