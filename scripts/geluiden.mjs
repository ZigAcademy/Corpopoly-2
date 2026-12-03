#!/usr/bin/env node
/**
 * Geluiden voor Corpopoly 2.0: haalt een kleine selectie Kenney-geluiden (CC0) uit de zips in ~/Downloads,
 * zet ze in public/geluid/ als .ogg (origineel) en .m4a (mono AAC, voor Safari).
 * Decoderen gebeurt in Chromium (Playwright), omzetten met afconvert (macOS). Er wordt niets uitgevoerd uit de zips.
 * Gebruik: node scripts/geluiden.mjs   (Playwright mag uit dit project of uit ../wijkwijs komen)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DL = path.join(os.homedir(), 'Downloads');
const UIT = path.join(ROOT, 'public', 'geluid');

let chromium;
for (const basis of [path.join(ROOT, 'package.json'), path.join(ROOT, '..', 'wijkwijs', 'package.json')]) {
  try { ({ chromium } = createRequire(basis)('@playwright/test')); break; } catch { /* volgende */ }
}
if (!chromium) { console.error('Playwright niet gevonden (npm i -D @playwright/test).'); process.exit(1); }

/** [uitvoernaam, zip (zonder kenney_), bestand] */
const LIJST = [
  ['dobbel-1', 'casino-audio', 'die-throw-1.ogg'],
  ['dobbel-2', 'casino-audio', 'die-throw-4.ogg'],
  ['dobbel-3', 'casino-audio', 'dice-throw-2.ogg'],
  ['stap-0', 'impact-sounds', 'footstep_concrete_000.ogg'],
  ['stap-1', 'impact-sounds', 'footstep_concrete_001.ogg'],
  ['stap-2', 'impact-sounds', 'footstep_concrete_002.ogg'],
  ['kaart', 'casino-audio', 'card-place-4.ogg'],
  ['kaart-schuif', 'casino-audio', 'card-slide-2.ogg'],
  ['munten', 'rpg-audio', 'handleCoins.ogg'],
  ['bouw-0', 'impact-sounds', 'impactPlank_medium_000.ogg'],
  ['bouw-1', 'impact-sounds', 'impactPlank_medium_002.ogg'],
  ['bouw-2', 'impact-sounds', 'impactPlank_medium_003.ogg'],
  ['blij', 'music-jingles', 'jingles_PIZZI10.ogg'],
  ['goed', 'music-jingles', 'jingles_PIZZI15.ogg'],
  ['feest', 'music-jingles', 'jingles_STEEL02.ogg'],
  ['wijk-goed', 'music-jingles', 'jingles_STEEL10.ogg'],
  ['winnaar', 'music-jingles', 'jingles_STEEL15.ogg'],
  ['ahh', 'music-jingles', 'jingles_SAX14.ogg'],
  ['fout', 'music-jingles', 'jingles_SAX05.ogg'],
  ['wijk-mis', 'music-jingles', 'jingles_SAX01.ogg'],
  ['addertje', 'music-jingles', 'jingles_SAX11.ogg'],
  ['shock', 'music-jingles', 'jingles_HIT11.ogg'],
];

function zipVoor(pack) {
  const z = fs.readdirSync(DL).filter((f) => f.startsWith(`kenney_${pack}`) && f.endsWith('.zip')).sort();
  if (!z.length) throw new Error(`Zip niet gevonden: kenney_${pack}.zip`);
  return path.join(DL, z[0]);
}

function wav(pcm, rate) {
  const b = Buffer.alloc(44 + pcm.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + pcm.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(pcm.length * 2, 40);
  pcm.forEach((v, i) => b.writeInt16LE(v, 44 + i * 2));
  return b;
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'geluid-'));
fs.mkdirSync(UIT, { recursive: true });
for (const f of fs.readdirSync(UIT)) if (/\.(m4a|ogg|wav)$/.test(f)) fs.unlinkSync(path.join(UIT, f));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<html></html>');
let totaal = 0;
for (const [naam, pack, bestand] of LIJST) {
  const doel = path.join(tmp, pack);
  fs.mkdirSync(doel, { recursive: true });
  // unzip meldt een fout als een van de twee patronen niets vindt; daarom controleren we zelf of het bestand er is
  try { execFileSync('unzip', ['-q', '-o', '-j', zipVoor(pack), `*/${bestand}`, bestand, '-d', doel], { stdio: 'ignore' }); } catch { /* zie hieronder */ }
  const bron = path.join(doel, bestand);
  if (!fs.existsSync(bron)) throw new Error(`Niet in zip: ${pack}/${bestand}`);
  fs.copyFileSync(bron, path.join(UIT, `${naam}.ogg`));
  const b64 = fs.readFileSync(bron).toString('base64');
  const { pcm, rate } = await page.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const ctx = new OfflineAudioContext(1, 1, 44100);
    const buf = await ctx.decodeAudioData(bytes.buffer);
    const n = buf.length, mono = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / buf.numberOfChannels; }
    let a = 0, z = n - 1;
    while (a < n && Math.abs(mono[a]) < 0.003) a++;
    while (z > a && Math.abs(mono[z]) < 0.003) z--;
    return { pcm: Array.from(mono.slice(a, z + 1), (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)))), rate: buf.sampleRate };
  }, b64);
  const w = path.join(tmp, `${naam}.wav`);
  fs.writeFileSync(w, wav(pcm, rate));
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '96000', w, path.join(UIT, `${naam}.m4a`)]);
  totaal += fs.statSync(path.join(UIT, `${naam}.ogg`)).size + fs.statSync(path.join(UIT, `${naam}.m4a`)).size;
  console.log(`+ ${naam}  (${pack}/${bestand})`);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(UIT, 'BRONNEN.md'), `# Geluiden (Kenney, CC0)\n\nGemaakt met \`node scripts/geluiden.mjs\`. Elk geluid als .ogg (origineel) en .m4a (Safari).\n\n| Bestand | Pack | Origineel |\n|---|---|---|\n${LIJST.map(([n, p, b]) => `| ${n} | Kenney ${p} | ${b} |`).join('\n')}\n`);
console.log(`${LIJST.length} geluiden, ${(totaal / 1024).toFixed(0)} kB`);
