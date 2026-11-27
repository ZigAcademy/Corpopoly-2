/** Zig Grow-huisstijl. Oranje alleen als accent. */
export const THEME = {
  blue: '#1F5AFF',
  orange: '#FF9000',
  navy: '#152330',
  white: '#FFFFFF',
  grey: '#595959',
  tint: '#EAF0FF',
  line: '#D6E0FF',
} as const;

/** Vrolijke, speelgoedachtige wereldkleuren (geanimeerde stijl). */
export const WORLD = {
  sky: '#9FD3F5',
  grass: '#8DCB6F',
  grassDark: '#7FC064',
  asphalt: '#4E5666',
  roadLine: '#FFFFFF',
  sidewalk: '#D8D2C8',
  path: '#E9D9B5',
  walls: ['#F7A8A0', '#FFD479', '#9ED9C8', '#A9C8F7', '#F5C1DC', '#C6E59A', '#FFE7B8', '#BFB2F2'],
  roofs: ['#E0574B', '#3E7CC8', '#2F9E8F', '#E58A35', '#7A5CC8', '#C9463F'],
  doors: ['#E0574B', '#3E7CC8', '#2F9E8F', '#F2B33D', '#7A5CC8'],
  plinth: '#7C8597',
  frame: '#FFFFFF',
  window: '#5AA7E0',
  windowLit: '#FFE58A',
  trunk: '#8A5A3C',
  leaf: ['#4FA24A', '#62B84F', '#3E8F43'],
  scaffold: '#F2B33D',
  solar: '#2B4C9B',
} as const;

/** Teamkleuren voor pionnen en wijkmarkering (geen merkvlakken). */
export const TEAM_COLORS = ['#1F5AFF', '#14A38B', '#7A5CFF', '#E0457B'] as const;

/** Energielabelkleuren (EU-schaal), alleen als klein bordje. */
export const LABEL_COLORS: Record<string, string> = {
  A: '#2E9E48', B: '#6DB33F', C: '#C4D82E', D: '#F2E52B', E: '#F7B52B', F: '#EE7C23', G: '#E2231A',
};
