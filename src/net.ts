/**
 * Meespelen via een link. Zelfde Firebase-database als Corpopoly 1.0, maar 2.0-kamers hebben een
 * code van 5 tekens en eigen velden (v2…), zodat 1.0 en 2.0 elkaar nooit raken.
 *
 *   rooms/<CODE>/v2staat     het hoofdscherm schrijft hier de stand + wat er nu gekozen moet worden
 *   rooms/<CODE>/v2acties    spelers zetten hier hun keuzes neer (wachtrij)
 *   rooms/<CODE>/v2spelers   wie er meedoet, per team
 *
 * Zonder internet werkt het hoofdscherm gewoon door; dan speel je alleen op het grote scherm.
 */
import type { Database } from 'firebase/database';

const CONFIG = {
  apiKey: 'AIzaSyDxq1zhg1o2-2J-yCOieyuLKBipqQrjUeY',
  authDomain: 'behind-the-door-c06f5.firebaseapp.com',
  databaseURL: 'https://behind-the-door-c06f5-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'behind-the-door-c06f5',
  storageBucket: 'behind-the-door-c06f5.firebasestorage.app',
  messagingSenderId: '200909516112',
  appId: '1:200909516112:web:abe1ade0a585ca30fc9055',
};

export interface Knop { v: string; label: string; sub?: string; uit?: boolean; /** effectjes, bijv. 'Duurzaamheid +1' (positief of negatief) */ chips?: { t: string; pos: boolean }[] }

/** Wat er nu gekozen moet worden, en door wie. */
export interface Vraag {
  token: string;
  /** teamindex die kiest; -1 = ieder team voor zichzelf (wijkproject); -2 = alleen het hoofdscherm */
  wie: number;
  soort: string;
  titel: string;
  tekst?: string;
  beeld?: string | null;
  knoppen: Knop[];
}

export interface TeamSamenvatting {
  naam: string;
  kleur: string;
  bot: boolean;
  geld: number;
  pijlers: Record<string, number>;
  score: number;
  beurten: number;
  labels: string;
  afspraak: string;
  figuur?: string;
}

export interface Staat2 {
  fase: string;
  actief: number;
  beurtenPerTeam: number;
  teams: TeamSamenvatting[];
  vraag: Vraag | null;
  melding?: string;
  /** taal van het hoofdscherm; de teamlaptops volgen die */
  taal?: 'nl' | 'en';
  bij: number;
}

export interface Actie { team: number; token: string; v: string; at: number }

let db: Database | null = null;
let mod: typeof import('firebase/database') | null = null;

export async function verbind(): Promise<boolean> {
  if (db) return true;
  try {
    const [{ initializeApp }, fb] = await Promise.all([import('firebase/app'), import('firebase/database')]);
    mod = fb;
    db = fb.getDatabase(initializeApp(CONFIG, 'corpopoly2'));
    return true;
  } catch {
    return false;
  }
}

const pad = (kamer: string, rest: string) => `rooms/${kamer}/${rest}`;

export function nieuweKamercode(): string {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join('');
}

let publiceerTimer: ReturnType<typeof setTimeout> | undefined;
/** Hoofdscherm: stand publiceren (kort uitgesteld, zodat snelle wijzigingen één schrijfactie worden). */
export function publiceer(kamer: string, staat: Staat2) {
  if (!db || !mod) return;
  clearTimeout(publiceerTimer);
  publiceerTimer = setTimeout(() => { mod!.set(mod!.ref(db!, pad(kamer, 'v2staat')), staat).catch(() => undefined); }, 80);
}

/** Hoofdscherm: luister naar acties van spelers. Elke actie wordt na verwerking verwijderd. */
export function luisterNaarActies(kamer: string, cb: (a: Actie) => void) {
  if (!db || !mod) return;
  const r = mod.ref(db, pad(kamer, 'v2acties'));
  mod.onChildAdded(r, (snap) => {
    const a = snap.val() as Actie | null;
    mod!.remove(snap.ref).catch(() => undefined);
    if (a) cb(a);
  });
}

/** Hoofdscherm: wie doet er mee? */
export function luisterNaarSpelers(kamer: string, cb: (perTeam: number[]) => void) {
  if (!db || !mod) return;
  mod.onValue(mod.ref(db, pad(kamer, 'v2spelers')), (snap) => {
    const v = (snap.val() ?? {}) as Record<string, { team: number; at: number }>;
    const per: number[] = [0, 0, 0, 0];
    const nu = Date.now();
    Object.values(v).forEach((x) => { if (nu - x.at < 1000 * 60 * 60 * 4) per[x.team] = (per[x.team] ?? 0) + 1; });
    cb(per);
  });
}

/** Speler: volg de stand. */
export function volgStaat(kamer: string, cb: (s: Staat2 | null) => void) {
  if (!db || !mod) return;
  mod.onValue(mod.ref(db, pad(kamer, 'v2staat')), (snap) => cb(snap.val() as Staat2 | null));
}

/** Speler: aanmelden bij een team (blijft staan zolang de pagina open is). */
export async function meldAan(kamer: string, team: number): Promise<() => void> {
  if (!db || !mod) return () => undefined;
  const id = Math.random().toString(36).slice(2, 10);
  const r = mod.ref(db, pad(kamer, `v2spelers/${id}`));
  await mod.set(r, { team, at: Date.now() }).catch(() => undefined);
  mod.onDisconnect(r).remove().catch(() => undefined);
  /** afmelden (bij een ander team kiezen) */
  return () => { mod!.remove(r).catch(() => undefined); };
}

/** Speler: keuze doorgeven aan het hoofdscherm. */
export function stuurActie(kamer: string, a: Omit<Actie, 'at'>) {
  if (!db || !mod) return;
  mod.push(mod.ref(db, pad(kamer, 'v2acties')), { ...a, at: Date.now() }).catch(() => undefined);
}
