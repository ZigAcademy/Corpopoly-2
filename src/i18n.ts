/** Taal van het spel (Nederlands of Engels), net als in Corpopoly 1.0. */
export type Taal = 'nl' | 'en';

let huidige: Taal = (() => {
  try {
    const v = localStorage.getItem('corpopoly2-taal');
    return v === 'en' ? 'en' : 'nl';
  } catch {
    return 'nl';
  }
})();

const luisteraars: (() => void)[] = [];

export function taal(): Taal { return huidige; }

export function zetTaal(t: Taal) {
  huidige = t;
  try { localStorage.setItem('corpopoly2-taal', t); } catch { /* niet erg */ }
  if (typeof document !== 'undefined') document.documentElement.lang = t;
  luisteraars.forEach((f) => f());
}

export function bijTaalwissel(f: () => void) { luisteraars.push(f); }

/** Kies de tekst in de huidige taal: tl('Nederlands', 'English'). */
export function tl(nl: string, en: string): string { return huidige === 'en' ? en : nl; }

if (typeof document !== 'undefined') document.documentElement.lang = huidige;
