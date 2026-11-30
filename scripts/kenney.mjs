// Haalt Kenney-modellen (CC0) uit de zips in ~/Downloads en zet ze in public/kenney/.
// Alleen .glb-bestanden en hun textures; niets wordt uitgevoerd.
// Gebruik: npm run kenney
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, copyFileSync, writeFileSync, rmSync, mkdtempSync, statSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { homedir, tmpdir } from 'node:os';

const DL = join(homedir(), 'Downloads');
const UIT = join(dirname(new URL(import.meta.url).pathname), '..', 'public', 'kenney');

/** pack → welke modellen we gebruiken (houdt de bundel klein) */
const PACKS = {
  'city-kit-suburban': /./,
  'city-kit-roads': /^(road-(straight|bend|crossroad|intersection|square|end|side)|light-square|light-curved|construction-(cone|barrier|fence)|road-sign-street|dumpster|traffic-light)/,
  'city-kit-industrial': /./,
  'city-kit-commercial': /^(building-[a-n]|detail-(awning|overhang|parasol))/,
  'mini-characters': /^character-(male-[a-g]|female-[a-f]|worker|robot|alien|knight)\.glb$/,
  'nature-kit': /^(tree_(default|oak|fat|cone|detailed|small|simple|tall)|plant_bush|flower_|grass|fence_simple|bed|pot_large|path_stone|lily|rock_small|mushroom)/,
  'car-kit': /^(sedan|hatchback-sports|suv|taxi|van)\.glb$/,
};

function zoekGlbMap(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (/^GLB format$/i.test(e.name) || (/^GLTF format$/i.test(e.name) && readdirSync(p).some((f) => f.endsWith('.glb')))) return p;
      const r = zoekGlbMap(p);
      if (r) return r;
    }
  }
  return null;
}

mkdirSync(UIT, { recursive: true });
const manifest = {};
for (const [pack, filter] of Object.entries(PACKS)) {
  // ook met versienummer of browser-achtervoegsel, bv. kenney_city-kit-suburban_20.zip; nieuwste wint
  const kandidaten = readdirSync(DL)
    .filter((f) => f.toLowerCase().endsWith('.zip') && (f === `kenney_${pack}.zip` || f.startsWith(`kenney_${pack}_`) || f.startsWith(`kenney_${pack} `)))
    .map((f) => join(DL, f))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const zip = kandidaten[0];
  if (!zip) { console.log(`- ${pack}: geen zip gevonden`); continue; }
  const tmp = mkdtempSync(join(tmpdir(), 'kenney-'));
  execFileSync('unzip', ['-q', '-o', zip, '-d', tmp]);
  const glbDir = zoekGlbMap(tmp);
  if (!glbDir) { console.log(`- ${pack}: geen GLB-map`); rmSync(tmp, { recursive: true, force: true }); continue; }
  const doel = join(UIT, pack);
  rmSync(doel, { recursive: true, force: true });
  mkdirSync(doel, { recursive: true });
  const files = readdirSync(glbDir).filter((f) => f.endsWith('.glb') && filter.test(f));
  for (const f of files) copyFileSync(join(glbDir, f), join(doel, f));
  const tex = join(glbDir, 'Textures');
  if (existsSync(tex) && statSync(tex).isDirectory()) {
    mkdirSync(join(doel, 'Textures'), { recursive: true });
    for (const t of readdirSync(tex).filter((x) => /\.(png|jpg)$/i.test(x))) copyFileSync(join(tex, t), join(doel, 'Textures', t));
  }
  // kleurvarianten van het palet (Models/Textures/variation-*.png)
  const varDir = join(dirname(glbDir), 'Textures');
  const varianten = existsSync(varDir) ? readdirSync(varDir).filter((x) => /^variation-[a-z]\.png$/i.test(x)) : [];
  if (varianten.length) {
    mkdirSync(join(doel, 'Textures'), { recursive: true });
    for (const v of varianten) copyFileSync(join(varDir, v), join(doel, 'Textures', v));
    files.push(...varianten.map((v) => 'Textures/' + v));
  }
  // voorbeeldplaatjes (Previews/*.png) voor de poppetjeskiezer; niet in het manifest
  const prevDir = join(dirname(dirname(glbDir)), 'Previews');
  if (pack === 'mini-characters' && existsSync(prevDir)) {
    mkdirSync(join(doel, 'previews'), { recursive: true });
    for (const f of files.filter((x) => x.endsWith('.glb'))) {
      const png = f.replace(/\.glb$/, '.png');
      if (existsSync(join(prevDir, png))) copyFileSync(join(prevDir, png), join(doel, 'previews', png));
    }
  }
  manifest[pack] = files;
  console.log(`+ ${pack}: ${files.length} modellen (${basename(zip)})`);
  rmSync(tmp, { recursive: true, force: true });
}
writeFileSync(join(UIT, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log('manifest:', Object.keys(manifest).join(', ') || '(leeg)', basename(UIT));
