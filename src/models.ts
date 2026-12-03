import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as kloonSkelet } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { WORLD, LABEL_COLORS, THEME } from './theme';

/* ------------------------------------------------------------------ */
/* Kenney-modellen (CC0). Optioneel: zonder bestanden valt alles terug  */
/* op eigen modellen in dezelfde vrolijke stijl.                        */
/* ------------------------------------------------------------------ */

const kenney = new Map<string, THREE.Object3D>();
/** Animaties per model (de Mini Characters hebben er tientallen ingebouwd). */
const kenneyAnim = new Map<string, THREE.AnimationClip[]>();
/** Paletvarianten per pack (Kenney 'variation-a/b/c'). */
const varianten = new Map<string, THREE.Texture[]>();

/** Geef een model een willekeurige paletvariant (of laat het origineel). */
function kiesVariant(obj: THREE.Object3D, pack: string): void {
  const lijst = varianten.get(pack);
  if (!lijst?.length) return;
  const i = Math.floor(Math.random() * (lijst.length + 1));
  if (i === lijst.length) return;
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    const mt = m.material as THREE.MeshToonMaterial | undefined;
    if (!m.isMesh || !mt?.map) return;
    const nieuw = mt.clone();
    nieuw.map = lijst[i];
    m.material = nieuw;
  });
}

export async function laadKenney(): Promise<number> {
  let manifest: Record<string, string[]>;
  try {
    const r = await fetch('./kenney/manifest.json', { cache: 'no-store' });
    if (!r.ok) return 0;
    manifest = await r.json();
  } catch {
    return 0;
  }
  const loader = new GLTFLoader();
  const texLoader = new THREE.TextureLoader();
  const taken: Promise<void>[] = [];
  for (const [pack, files] of Object.entries(manifest)) {
    for (const f of files) {
      if (f.endsWith('.png')) {
        taken.push(texLoader.loadAsync(`./kenney/${pack}/${f}`).then((t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.flipY = false;
          t.magFilter = THREE.NearestFilter;
          const lijst = varianten.get(pack) ?? [];
          lijst.push(t);
          varianten.set(pack, lijst);
        }).catch(() => undefined));
        continue;
      }
      taken.push(
        loader
          .loadAsync(`./kenney/${pack}/${f}`)
          .then((g) => {
            g.scene.traverse((o) => {
              const m = o as THREE.Mesh;
              if (m.isMesh) {
                m.castShadow = true;
                m.receiveShadow = true;
                m.material = toonVan(m.material as THREE.MeshStandardMaterial);
              }
            });
            kenney.set(`${pack}/${f.replace(/\.glb$/, '')}`, g.scene);
            if (g.animations.length) kenneyAnim.set(`${pack}/${f.replace(/\.glb$/, '')}`, g.animations);
          })
          .catch(() => undefined),
      );
    }
  }
  await Promise.all(taken);
  return kenney.size;
}

/** Eerste Kenney-model waarvan de naam op een patroon past, als kloon. */
export function kenneyModel(pack: string, ...patronen: RegExp[]): THREE.Object3D | null {
  for (const p of patronen) {
    const kandidaten = [...kenney.entries()].filter(([k]) => k.startsWith(pack + '/') && p.test(k.slice(pack.length + 1)));
    if (kandidaten.length) {
      const bron = kandidaten[Math.floor(Math.random() * kandidaten.length)][1];
      // modellen met een skelet (de poppetjes) apart klonen, anders delen alle kopieen het skelet van het origineel
      // en worden ze op de plek van dat origineel getekend: midden op het bord
      let skelet = false;
      bron.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) skelet = true; });
      return skelet ? kloonSkelet(bron) : bron.clone(true);
    }
  }
  return null;
}

/** Schaal een model zodat de breedste kant `maat` is, en zet de onderkant op y=0. */
export function passIn(obj: THREE.Object3D, maat: number, opHoogte = false): THREE.Group {
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const s = maat / (opHoogte ? size.y : Math.max(size.x, size.z));
  obj.scale.multiplyScalar(s);
  const box2 = new THREE.Box3().setFromObject(obj);
  const c = box2.getCenter(new THREE.Vector3());
  obj.position.x -= c.x;
  obj.position.z -= c.z;
  obj.position.y -= box2.min.y;
  const wrap = new THREE.Group();
  wrap.add(obj);
  return wrap;
}

/* ------------------------------------------------------------------ */
/* Toon-materialen: platte kleurvlakken met een zachte tweede tint.     */
/* ------------------------------------------------------------------ */

const verloop = (() => {
  const data = new Uint8Array([150, 210, 255]);
  const t = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const matCache = new Map<string, THREE.Material>();
export function mat(color: string, opts: { transparent?: boolean; opacity?: number } = {}): THREE.MeshToonMaterial {
  const key = color + JSON.stringify(opts);
  let m = matCache.get(key) as THREE.MeshToonMaterial | undefined;
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: verloop, ...opts });
    matCache.set(key, m);
  }
  return m;
}

function toonVan(m: THREE.MeshStandardMaterial): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ color: m.color, map: m.map, gradientMap: verloop, transparent: m.transparent, opacity: m.opacity });
}

function box(w: number, h: number, d: number, color: string | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'string' ? mat(color) : color);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Zadeldak als echt prisma (nok langs x). */
function zadeldak(w: number, d: number, h: number, kleur: string): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(0, h);
  s.lineTo(d / 2, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(g, mat(kleur));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Raam met dik wit kozijn, zoals bij Kenney. */
function raam(x: number, y: number, z: number, w = 0.22, h = 0.26, licht = false): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w + 0.07, h + 0.07, 0.05, WORLD.frame));
  g.add(box(w, h, 0.06, licht ? WORLD.windowLit : WORLD.window, 0, 0, 0.01));
  g.add(box(0.03, h, 0.07, WORLD.frame, 0, 0, 0.012));
  g.position.set(x, y, z);
  return g;
}

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** Vrolijke portiekflat: gekleurde gevel, witte kozijnen, balkonbanden. */
export function maakFlat(verdiepingen: number): THREE.Group {
  const g = new THREE.Group();
  const w = 2.1, d = 1.25, vh = 0.52;
  const h = verdiepingen * vh + 0.1;
  const muur = pick(WORLD.walls);
  const accent = pick(WORLD.roofs);
  g.add(box(w, h, d, muur, 0, h / 2, 0));
  // plint en dakrand
  g.add(box(w + 0.06, 0.12, d + 0.06, WORLD.plinth, 0, 0.06, 0));
  g.add(box(w + 0.12, 0.1, d + 0.12, accent, 0, h + 0.05, 0));
  for (let v = 0; v < verdiepingen; v++) {
    const y = 0.38 + v * vh;
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.5;
      if (v === 0 && i === 1) continue;
      g.add(raam(x, y, d / 2 + 0.02, 0.24, 0.26, Math.random() < 0.15));
    }
    if (v > 0) g.add(box(w * 0.55, 0.06, 0.22, accent, 0.45, y - 0.2, d / 2 + 0.1));
    for (let i = 0; i < 2; i++) g.add(raam(-0.35 + i * 0.7, y, -d / 2 - 0.02, 0.22, 0.24));
  }
  // voordeur met luifel
  g.add(box(0.3, 0.42, 0.06, THEME.navy, -0.25, 0.27, d / 2 + 0.03));
  g.add(box(0.46, 0.05, 0.22, accent, -0.25, 0.52, d / 2 + 0.1));
  g.userData.dakHoogte = h + 0.1;
  g.userData.breedte = w;
  g.userData.diepte = d;
  return g;
}

/** Rij eengezinswoningen, elk huis een eigen kleur, zoals in City Kit (Suburban). */
export function maakRij(aantal: number): THREE.Group {
  const g = new THREE.Group();
  const w = 0.62, d = 0.95, h = 0.62;
  const dakKleur = pick(WORLD.roofs);
  for (let i = 0; i < aantal; i++) {
    const x = (i - (aantal - 1) / 2) * w;
    const muur = WORLD.walls[(i * 2 + Math.floor(Math.random() * 2)) % WORLD.walls.length];
    g.add(box(w - 0.02, h, d, muur, x, h / 2, 0));
    const dak = zadeldak(w + 0.02, d + 0.16, 0.42, dakKleur);
    dak.position.set(x, h, 0);
    g.add(dak);
    g.add(raam(x + 0.12, 0.42, d / 2 + 0.02, 0.2, 0.22, Math.random() < 0.2));
    g.add(box(0.16, 0.32, 0.05, pick(WORLD.doors), x - 0.14, 0.18, d / 2 + 0.02));
    if (i % 2 === 0) g.add(box(0.09, 0.22, 0.09, '#B5584A', x + 0.18, h + 0.32, -0.15));
  }
  // dakkapellen en heggetjes
  for (let i = 0; i < aantal; i++) {
    const x = (i - (aantal - 1) / 2) * w;
    const heg = box(w * 0.42, 0.14, 0.12, '#4FA24A', x + 0.12, 0.07, d / 2 + 0.32);
    g.add(heg);
  }
  g.userData.dakHoogte = h + 0.45;
  g.userData.breedte = aantal * w;
  g.userData.diepte = d;
  return g;
}

export function maakSteiger(breedte: number, hoogte: number, diepte: number): THREE.Group {
  const g = new THREE.Group();
  const m = mat(WORLD.scaffold);
  const z = diepte / 2 + 0.14;
  const n = Math.max(2, Math.round(breedte / 0.45));
  for (let i = 0; i <= n; i++) g.add(box(0.04, hoogte, 0.04, m, -breedte / 2 + (i * breedte) / n, hoogte / 2, z));
  for (let y = 0.35; y < hoogte; y += 0.45) {
    g.add(box(breedte, 0.035, 0.04, m, 0, y, z));
    g.add(box(breedte, 0.03, 0.22, mat('#C98C3A'), 0, y - 0.02, z - 0.06));
  }
  // rood-wit afzetlint en een pylon
  for (let i = 0; i < 5; i++) g.add(box(breedte / 5, 0.05, 0.03, i % 2 ? '#FFFFFF' : '#E0453A', -breedte / 2 + breedte / 10 + (i * breedte) / 5, 0.22, z + 0.22));
  const k = kenneyModel('city-kit-roads', /^construction-cone$/);
  if (k) { const c = passIn(k, 0.22, true); c.position.set(breedte / 2 + 0.15, 0, z + 0.2); g.add(c); }
  return g;
}

export function maakZonnepanelen(breedte: number, diepte: number): THREE.Group {
  const g = new THREE.Group();
  const cols = Math.max(2, Math.floor(breedte / 0.38));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < 2; j++) {
      const p = box(0.32, 0.035, 0.26, WORLD.solar, -breedte / 2 + 0.22 + i * 0.36, 0.1, -diepte / 4 + j * 0.32);
      p.rotation.x = -0.35;
      g.add(p);
      const rand = box(0.34, 0.02, 0.28, '#D9E4F5', p.position.x, 0.085, p.position.z);
      rand.rotation.x = -0.35;
      g.add(rand);
    }
  }
  return g;
}

/**
 * Zonnepanelen die precies op het dak liggen: we tasten het dak af met stralen van bovenaf
 * en leggen elk paneel plat op het dakvlak dat naar de voorkant (de camera) kijkt.
 * Geeft null als er geen geschikt dakvlak is; dan valt de aanroeper terug op maakZonnepanelen.
 */
export function maakDakPanelen(gebouw: THREE.Object3D, STAP = 0.24): THREE.Group | null {
  gebouw.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(gebouw);
  const ray = new THREE.Raycaster();
  const omlaag = new THREE.Vector3(0, -1, 0);
  const NAAR_CAMERA = new THREE.Vector3(0.25, 1, 0.9).normalize();
  const treffers: { p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  for (let x = bb.min.x + STAP * 0.75; x <= bb.max.x - STAP * 0.75; x += STAP) {
    for (let z = bb.min.z + STAP * 0.75; z <= bb.max.z - STAP * 0.75; z += STAP) {
      ray.set(new THREE.Vector3(x, bb.max.y + 1, z), omlaag);
      const hit = ray.intersectObject(gebouw, true)[0];
      if (!hit?.face) continue;
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      // alleen dakvlakken die naar de camera kijken (voor of rechts); muren en de achterkant overslaan
      if (n.y < 0.5 || n.dot(NAAR_CAMERA) < 0.65) continue;
      treffers.push({ p: hit.point.clone(), n });
    }
  }
  if (!treffers.length) return null;
  // alleen het bovenste deel van het dak: geen panelen op afdakjes, schuurtjes of de goot
  // (per huis: in een rijtje heeft elk huis zijn eigen nok)
  const plat = treffers.filter((t) => t.n.y > 0.97).length > treffers.length / 2;
  let goed: typeof treffers;
  if (plat) {
    // plat dak (soms met opstapjes): kies het grootste vlakke stuk in de bovenste helft van het gebouw
    const niveaus = new Map<number, typeof treffers>();
    for (const t of treffers) {
      if (t.n.y <= 0.97 || t.p.y < bb.min.y + (bb.max.y - bb.min.y) * 0.5) continue;
      const k = Math.round(t.p.y / 0.04);
      niveaus.set(k, [...(niveaus.get(k) ?? []), t]);
    }
    goed = [...niveaus.values()].reduce((a, b) => (b.length > a.length ? b : a), [] as typeof treffers);
  } else {
    goed = treffers.filter((t) => {
      const top = Math.max(...treffers.filter((u) => Math.abs(u.p.x - t.p.x) < 0.4).map((u) => u.p.y));
      // schuin dak: alleen de schuine vlakken bovenin, geen platte afdakjes
      return t.n.y < 0.97 && t.p.y > top - 0.6;
    });
  }
  // elk paneel heeft buren in hetzelfde dakvlak (dus niet op een nok, schoorsteen of rand)
  const vlak = goed.filter((t) => goed.filter((u) => u !== t && u.p.distanceTo(t.p) < STAP * 1.5 && u.n.dot(t.n) > 0.97).length >= 2);
  if (vlak.length < 2) return null;
  // alle panelen samengevoegd tot twee meshes (randen en glas): weinig draw calls
  const terug = new THREE.Matrix4().copy(gebouw.matrixWorld).invert();
  const kantel = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const een = new THREE.Vector3(1, 1, 1);
  const delen = (dikte: number, maat: number, hoog: number) => mergeGeometries(vlak.map((t) => {
    kantel.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t.n);
    m.compose(t.p.clone().addScaledVector(t.n, hoog), kantel, een);
    return new THREE.BoxGeometry(STAP * maat, dikte, STAP * maat).applyMatrix4(m).applyMatrix4(terug);
  }));
  const g = new THREE.Group();
  const rand = new THREE.Mesh(delen(0.02, 0.94, 0.012), mat('#D9E4F5'));
  const glas = new THREE.Mesh(delen(0.03, 0.82, 0.03), mat(WORLD.solar));
  glas.castShadow = true;
  g.add(rand, glas);
  return g;
}

export function maakBoom(schaal = 1): THREE.Group {
  const k = kenneyModel('city-kit-suburban', /^tree-(large|small)$/) ?? kenneyModel('nature-kit', /^tree_(default|oak|fat|detailed|simple)$/);
  if (k) {
    const b = passIn(k, 0.9 * schaal, true);
    b.rotation.y = Math.random() * Math.PI * 2;
    return b;
  }
  const g = new THREE.Group();
  g.add(box(0.1, 0.35, 0.1, WORLD.trunk, 0, 0.17, 0));
  const kruin = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), mat(pick(WORLD.leaf)));
  kruin.position.y = 0.52;
  kruin.castShadow = true;
  g.add(kruin);
  g.scale.setScalar(schaal);
  return g;
}

export function maakStruik(): THREE.Object3D {
  const k = kenneyModel('nature-kit', /^plant_bush(Small)?$/, /^flower_(red|yellow|purple)[AB]$/);
  if (k) return passIn(k, 0.22 + Math.random() * 0.1, true);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 5), mat(pick(WORLD.leaf)));
  m.position.y = 0.08;
  return m;
}

export function maakBloem(): THREE.Object3D | null {
  const k = kenneyModel('nature-kit', /^flower_(red|yellow|purple)[ABC]$/);
  return k ? passIn(k, 0.16, true) : null;
}

/** Rijtje van drie Kenney-huizen (City Kit Suburban). */
export function maakKenneyRij(aantal = 3): THREE.Group | null {
  if (!kenneyModel('city-kit-suburban', /^building-type-/)) return null;
  const g = new THREE.Group();
  const breed = 1.0;
  let hoogte = 0;
  for (let i = 0; i < aantal; i++) {
    const model = kenneyModel('city-kit-suburban', /^building-type-[a-u]$/)!;
    kiesVariant(model, 'city-kit-suburban');
    const h = passIn(model, breed);
    h.position.x = (i - (aantal - 1) / 2) * (breed + 0.04);
    g.add(h);
    hoogte = Math.max(hoogte, new THREE.Box3().setFromObject(h).max.y);
  }
  const bb = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
  g.userData.dakHoogte = hoogte;
  g.userData.breedte = bb.x;
  g.userData.diepte = bb.z;
  return g;
}

/* Kenney gebruikt één paletplaatje (512×512). De grijze gevelvlakjes
   kleuren we per gebouw om naar een vrolijke pasteltint. */
const GEVEL_VLAKKEN: [number, number, number, number][] = [
  [0, 256, 64, 128],   // blauwgrijs
  [128, 256, 64, 128], // lichtgrijs-lila
];
const herkleurCache = new Map<string, THREE.Texture>();
function herkleur(map: THREE.Texture, kleur: string): THREE.Texture {
  const key = map.uuid + kleur;
  const hit = herkleurCache.get(key);
  if (hit) return hit;
  const img = map.image as CanvasImageSource & { width: number; height: number };
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const f = img.width / 512;
  for (const [x, y, w, h] of GEVEL_VLAKKEN) {
    const grad = g.createLinearGradient(0, y * f, 0, (y + h) * f);
    const basis = new THREE.Color(kleur);
    grad.addColorStop(0, '#' + basis.clone().offsetHSL(0, 0, 0.04).getHexString());
    grad.addColorStop(1, '#' + basis.clone().offsetHSL(0, 0, -0.08).getHexString());
    g.fillStyle = grad;
    g.fillRect(x * f, y * f, w * f, h * f);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = map.colorSpace;
  t.flipY = map.flipY;
  t.magFilter = map.magFilter;
  t.minFilter = map.minFilter;
  herkleurCache.set(key, t);
  return t;
}

function geefGevelKleur(obj: THREE.Object3D, kleur: string): void {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mt = m.material as THREE.MeshToonMaterial;
    if (!mt.map) return;
    const nieuw = mt.clone();
    nieuw.map = herkleur(mt.map, kleur);
    m.material = nieuw;
  });
}

/** Flat uit City Kit (Commercial): één breed pand, of twee smalle naast elkaar. */
export function maakKenneyFlat(): THREE.Group | null {
  if (!kenneyModel('city-kit-commercial', /^building-/)) return null;
  const g = new THREE.Group();
  const binnen = new THREE.Group();
  g.add(binnen);
  if (Math.random() < 0.55) {
    binnen.add(passIn(kenneyModel('city-kit-commercial', /^building-[ijkln]$/)!, 2.1));
  } else {
    for (let i = 0; i < 2; i++) {
      const h = passIn(kenneyModel('city-kit-commercial', /^building-[abdfgh]$/)!, 1.04);
      h.position.x = (i - 0.5) * 1.06;
      binnen.add(h);
    }
  }
  geefGevelKleur(binnen, pick(WORLD.walls));
  const box = new THREE.Box3().setFromObject(g);
  const size = box.getSize(new THREE.Vector3());
  // te hoge panden iets platter, zodat ze de rest van het bord niet verbergen
  if (size.y > 2.6) binnen.scale.y = 2.6 / size.y;
  const bb = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
  g.userData.dakHoogte = bb.y;
  g.userData.breedte = bb.x;
  g.userData.diepte = bb.z;
  return g;
}

export function maakSuburbanDetail(patroon: RegExp, maat: number): THREE.Object3D | null {
  const k = kenneyModel('city-kit-suburban', patroon);
  return k ? passIn(k, maat) : null;
}

export function maakAuto(): THREE.Object3D | null {
  const k = kenneyModel('car-kit', /^(sedan|hatchback-sports|suv|taxi|van)$/);
  return k ? passIn(k, 0.75) : null;
}

/** Bordje boven een complex: energielabel en naam. */
export function maakLabelBord(): { sprite: THREE.Sprite; zet: (label: string, naam: string, waarschuwing: boolean) => void } {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  sprite.scale.set(1.5, 0.56, 1);
  const zet = (label: string, naam: string, waarschuwing: boolean) => {
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 96);
    g.fillStyle = 'rgba(21,35,48,0.18)';
    g.beginPath(); g.roundRect(6, 20, 246, 70, 20); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.roundRect(4, 14, 246, 70, 20); g.fill();
    g.fillStyle = LABEL_COLORS[label] ?? '#999';
    g.beginPath(); g.roundRect(12, 22, 54, 54, 14); g.fill();
    g.fillStyle = '#fff';
    g.font = '700 38px Poppins, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 39, 51);
    g.fillStyle = THEME.navy;
    g.font = '600 24px Poppins, sans-serif';
    g.textAlign = 'left';
    g.fillText(naam, 76, 50, waarschuwing ? 128 : 166);
    if (waarschuwing) {
      g.fillStyle = THEME.orange;
      g.beginPath(); g.arc(226, 48, 18, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff';
      g.font = '700 26px Poppins, sans-serif';
      g.textAlign = 'center';
      g.fillText('!', 226, 50);
    }
    t.needsUpdate = true;
  };
  return { sprite, zet };
}

interface PionAnim { mixer: THREE.AnimationMixer; acties: Map<string, THREE.AnimationAction>; huidig: THREE.AnimationAction | null; daarna: string }

/**
 * Speel een animatie van een pion: 'idle', 'walk', 'sprint', 'jump', 'emote-yes', 'emote-no', 'interact-right'...
 * Met `keer` speelt hij zo vaak en gaat daarna terug naar `daarna` (standaard idle).
 */
export function pionAnim(p: THREE.Object3D, naam: string, keer = 0, daarna = 'idle', tempo = 1) {
  const anim = p.userData.anim as PionAnim | undefined;
  const a = anim?.acties.get(naam);
  if (!anim || !a) return;
  if (anim.huidig === a && !keer) { a.timeScale = tempo; return; }
  a.reset();
  a.timeScale = tempo;
  a.setLoop(THREE.LoopRepeat, keer || Infinity);
  a.clampWhenFinished = !!keer;
  a.play();
  if (anim.huidig && anim.huidig !== a) a.crossFadeFrom(anim.huidig, 0.2, false);
  anim.huidig = a;
  anim.daarna = daarna;
}

/** Laat alle animaties van pionnen een stapje verder lopen. */
export function tikPion(p: THREE.Object3D, dt: number) {
  (p.userData.anim as PionAnim | undefined)?.mixer.update(dt);
}

/** Pion: rond cartoonfiguurtje in teamkleur, met grote ogen. */
export function maakPion(kleur: string, naam: string): THREE.Group {
  const sleutel = kenney.has(`mini-characters/${naam}`) ? `mini-characters/${naam}` : [...kenney.keys()].find((x) => x.startsWith('mini-characters/character-'));
  // SkeletonUtils-kloon: een gewone kloon deelt het skelet en kan dan niet los bewegen
  const k = sleutel ? kloonSkelet(kenney.get(sleutel)!) : null;
  if (k) {
    const g = new THREE.Group();
    const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 28), mat(kleur));
    voet.position.y = 0.05;
    voet.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 8, 28), mat('#FFFFFF'));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.1;
    const fig = passIn(k, 0.62, true);
    fig.position.y = 0.1;
    g.add(voet, ring, fig);
    g.userData.lijf = fig;
    g.userData.ring = ring;
    const clips = kenneyAnim.get(sleutel!) ?? [];
    if (clips.length) {
      const mixer = new THREE.AnimationMixer(k);
      const acties = new Map(clips.map((c) => [c.name, mixer.clipAction(c)]));
      const anim: PionAnim = { mixer, acties, huidig: null, daarna: 'idle' };
      mixer.addEventListener('finished', (e) => { if (e.action === anim.huidig) pionAnim(g, anim.daarna); });
      g.userData.anim = anim;
      pionAnim(g, 'idle');
      mixer.update(Math.random() * 1.3); // niet alle pionnen tegelijk in de maat
    }
    return g;
  }
  const g = new THREE.Group();
  const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 24), mat(kleur));
  voet.position.y = 0.03;
  const lijf = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.16, 6, 16), mat(kleur));
  lijf.position.y = 0.28;
  const hoofd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), mat('#FFE0C2'));
  hoofd.position.y = 0.6;
  const pet = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(kleur));
  pet.position.y = 0.62;
  const klep = box(0.2, 0.025, 0.12, kleur, 0, 0.64, 0.13);
  for (const m of [voet, lijf, hoofd, pet]) { m.castShadow = true; }
  g.add(voet, lijf, hoofd, pet, klep);
  for (const x of [-0.055, 0.055]) {
    const oog = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat('#152330'));
    oog.position.set(x, 0.6, 0.135);
    g.add(oog);
  }
  g.userData.lijf = lijf;
  return g;
}

export function maakPoppetje(): THREE.Group {
  const k = kenneyModel('mini-characters', /^character-(male|female)-[a-g]$/, /^character-worker$/);
  if (k) {
    const g = passIn(k, 0.27, true);
    g.userData.fase = Math.random() * 10;
    return g;
  }
  const g = new THREE.Group();
  const kleur = pick(['#E8574B', '#3E7CC8', '#F2B33D', '#2F9E8F', '#8E5CC8', '#F27BA5']);
  const lijf = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.08, 3, 8), mat(kleur));
  lijf.position.y = 0.1;
  const hoofd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(pick(['#FFE0C2', '#E7B48F', '#A86E4A', '#7A4B32'])));
  hoofd.position.y = 0.22;
  lijf.castShadow = hoofd.castShadow = true;
  g.add(lijf, hoofd);
  g.userData.fase = Math.random() * 10;
  return g;
}
