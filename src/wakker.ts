/**
 * Scherm wakker houden (geen sluimerstand of screensaver tijdens het spel) en volledig scherm.
 * Wake Lock werkt in Chrome, Edge en Safari; waar het niet kan, gebeurt er gewoon niets.
 */
type Slot = { release: () => Promise<void> } | null;
let slot: Slot = null;
let gewenst = false;

async function vraagSlot() {
  if (!gewenst || slot || document.hidden) return;
  try {
    const wl = (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<Slot & { addEventListener: (e: string, f: () => void) => void }> } }).wakeLock;
    if (!wl) return;
    const s = await wl.request('screen');
    slot = s;
    s?.addEventListener('release', () => { slot = null; });
  } catch { /* niet toegestaan (bijv. batterijbesparing): niet erg */ }
}

/** Houd het scherm wakker zolang de pagina open en zichtbaar is. Na een tabwissel komt het slot terug. */
export function houdWakker() {
  gewenst = true;
  void vraagSlot();
  // browsers geven het slot pas na een klik; en na terugkomen in het tabblad opnieuw aanvragen
  addEventListener('pointerdown', () => void vraagSlot(), { capture: true });
  document.addEventListener('visibilitychange', () => void vraagSlot());
}

export const kanVolledigScherm = () => !!document.documentElement.requestFullscreen;
export const isVolledigScherm = () => !!document.fullscreenElement;

export async function wisselVolledigScherm() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch { /* geweigerd: niet erg */ }
  void vraagSlot();
}
