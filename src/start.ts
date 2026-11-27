/** Startpunt: met ?kamer=CODE open je het spelerscherm, anders het hoofdscherm (spelleider). */
if (new URLSearchParams(location.search).has('kamer')) {
  import('./speler');
} else {
  import('./main');
}
export {};
