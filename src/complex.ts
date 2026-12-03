import * as THREE from 'three';
import { WORLD } from './theme';
import { maakFlat, maakRij, maakSteiger, maakZonnepanelen, maakDakPanelen, maakLabelBord, maakPoppetje, maakStruik, maakBloem, maakAuto, maakKenneyRij, maakKenneyFlat, mat } from './models';

export const LABELS = ['G', 'F', 'E', 'D', 'C', 'B', 'A'];

export interface ComplexStaat {
  naam: string;
  soort: 'flat' | 'rij' | 'nieuw';
  /** 0 = op orde … 3 = slecht */
  onderhoud: number;
  /** index in LABELS (0 = G, 6 = A) */
  label: number;
}

/** 3D-weergave van één complex. Verandert zichtbaar mee met de staat. */
export class ComplexView {
  readonly groep = new THREE.Group();
  private gebouw: THREE.Object3D;
  private steiger: THREE.Group;
  private panelen: THREE.Group;
  private bord: ReturnType<typeof maakLabelBord>;
  private bewoners = new THREE.Group();
  private rook: THREE.Mesh[] = [];
  private hoogte: number;
  private puls = 0;
  private groeiT = 1;

  constructor(public staat: ComplexStaat, teamKleur: string) {
    let breedte: number;
    let diepte: number;
    const k = staat.soort === 'rij' ? maakKenneyRij() : staat.soort === 'nieuw' ? maakKenneyRij(1) : maakKenneyFlat();
    if (k) {
      this.gebouw = k; this.hoogte = k.userData.dakHoogte; breedte = k.userData.breedte; diepte = k.userData.diepte;
    } else {
      const g = staat.soort === 'flat' ? maakFlat(3 + Math.floor(Math.random() * 2)) : maakRij(staat.soort === 'nieuw' ? 2 : 4);
      this.gebouw = g; this.hoogte = g.userData.dakHoogte; breedte = g.userData.breedte; diepte = g.userData.diepte;
    }
    this.groep.add(this.gebouw);

    // erf met een rand in teamkleur: zo zie je wiens bezit het is
    const erf = new THREE.Mesh(new THREE.BoxGeometry(breedte + 0.5, 0.05, diepte + 0.95), mat('#95D67A'));
    erf.position.set(0, 0.0, 0.17);
    erf.receiveShadow = true;
    const rand = new THREE.Mesh(new THREE.BoxGeometry(breedte + 0.66, 0.06, diepte + 1.11), mat(teamKleur));
    rand.position.set(0, -0.01, 0.17);
    rand.receiveShadow = true;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.5), mat(WORLD.path));
    pad.position.set(staat.soort === 'flat' ? -0.25 : 0, 0.005, diepte / 2 + 0.3);
    this.groep.add(rand, erf, pad);

    // groen in de tuin
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? maakBloem() ?? maakStruik() : maakStruik();
      s.position.set((i < 2 ? -1 : 1) * (breedte / 2 + 0.05), 0.02, -diepte / 2 + 0.2 + (i % 2) * (diepte * 0.6));
      this.groep.add(s);
    }
    const auto = maakAuto();
    if (auto && Math.random() < 0.7) {
      auto.position.set(breedte / 2 - 0.1, 0.02, diepte / 2 + 0.75);
      auto.rotation.y = Math.PI / 2;
      auto.scale.multiplyScalar(0.75);
      this.groep.add(auto);
    }

    this.steiger = maakSteiger(breedte + 0.1, this.hoogte, diepte);
    this.groep.add(this.steiger);
    // panelen volgen de echte dakvorm; ze hangen aan het gebouw, zodat ze meeveren bij een verandering
    const opDak = maakDakPanelen(this.gebouw, staat.soort === 'flat' ? 0.24 : 0.15) ?? maakDakPanelen(this.gebouw, 0.1);
    if (opDak) {
      this.panelen = opDak;
      this.gebouw.add(this.panelen);
    } else {
      this.panelen = maakZonnepanelen(breedte * 0.9, diepte);
      this.panelen.position.y = staat.soort === 'flat' ? this.hoogte - 0.05 : this.hoogte - 0.25;
      if (staat.soort !== 'flat') { this.panelen.position.z = 0.22; this.panelen.rotation.x = -0.35; }
      this.groep.add(this.panelen);
    }

    this.bord = maakLabelBord();
    this.bord.sprite.position.y = this.hoogte + 0.65;
    this.groep.add(this.bord.sprite);

    for (let i = 0; i < 6; i++) {
      const p = maakPoppetje();
      p.position.set(-breedte / 2 + 0.1 + Math.random() * (breedte - 0.2), 0.03, diepte / 2 + 0.3 + Math.random() * 0.3);
      p.rotation.y = Math.random() * Math.PI * 2;
      this.bewoners.add(p);
    }
    this.groep.add(this.bewoners);

    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mat('#9AA0A8', { transparent: true, opacity: 0.6 }).clone());
      r.userData.fase = i / 3;
      this.rook.push(r);
      this.groep.add(r);
    }
    this.werkBij(false);
  }

  get dakHoogte(): number { return this.hoogte; }

  get gebouwObject(): THREE.Object3D { return this.gebouw; }

  toonBord(ja: boolean): void { this.bord.sprite.visible = ja; }

  /** Nieuwbouw: het complex groeit uit de grond. */
  groei(): void { this.groeiT = 0; this.groep.scale.set(1, 0.01, 1); }

  /** Pas de zichtbare staat aan. `tevredenheid` bepaalt hoeveel bewoners buiten staan. */
  werkBij(metPuls = true, tevredenheid = 0): void {
    const s = this.staat;
    this.steiger.visible = s.onderhoud >= 2;
    this.panelen.visible = s.label >= 5;
    this.rook.forEach((r) => (r.visible = s.label <= 2 && s.onderhoud >= 1));
    this.bord.zet(LABELS[s.label], s.naam, s.onderhoud >= 2);
    const zichtbaar = Math.max(1, Math.min(6, 2 + Math.round(tevredenheid / 2)));
    this.bewoners.children.forEach((c, i) => (c.visible = i < zichtbaar));
    if (metPuls) this.puls = 1;
  }

  tik(dt: number, t: number): void {
    if (this.groeiT < 1) {
      this.groeiT = Math.min(1, this.groeiT + dt * 0.8);
      const f = this.groeiT;
      // veert door tot iets boven 1 en zakt terug
      const y = f < 1 ? 1 - Math.pow(1 - f, 3) + Math.sin(f * Math.PI) * 0.15 : 1;
      this.groep.scale.set(1, Math.max(0.01, y), 1);
    }
    for (const r of this.rook) {
      if (!r.visible) continue;
      const f = (t * 0.35 + r.userData.fase) % 1;
      r.position.set(0.5 + f * 0.3, this.hoogte + 0.1 + f * 1.2, -0.2);
      r.scale.setScalar(0.6 + f * 1.4);
      (r.material as THREE.MeshToonMaterial).opacity = 0.55 * (1 - f);
    }
    // bewoners huppelen een beetje: levendig, geanimeerd effect
    for (const p of this.bewoners.children) {
      const f = p.userData.fase + t * 3;
      p.position.y = 0.03 + Math.max(0, Math.sin(f)) * 0.05;
    }
    if (this.puls > 0) {
      // squash & stretch bij een verandering
      this.puls = Math.max(0, this.puls - dt * 1.4);
      const w = Math.sin((1 - this.puls) * Math.PI * 4) * 0.12 * this.puls;
      this.gebouw.scale.set(1 - w * 0.5, 1 + w, 1 - w * 0.5);
    }
    this.bord.sprite.position.y = this.hoogte + 0.65 + Math.sin(t * 2 + this.groep.position.x) * 0.04;
  }
}
