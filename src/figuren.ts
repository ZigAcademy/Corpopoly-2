/** Poppetjes waaruit je kunt kiezen (Kenney Mini Characters, CC0). */
export const FIGUREN = [
  'character-female-b', 'character-male-c', 'character-female-e', 'character-male-a',
  'character-female-a', 'character-male-b', 'character-female-c', 'character-male-d',
  'character-female-d', 'character-male-e', 'character-female-f', 'character-male-f',
  'character-male-g', 'character-worker', 'character-robot', 'character-alien', 'character-knight',
];

/** Plaatje van een poppetje (zelf gerenderd uit het 3D-model, 256 px). */
export const figuurPlaatje = (f: string) => `./figuren/${f}.webp`;

/** Teamnaam van een speler opschonen. */
export const schoneNaam = (x: string) => x.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
