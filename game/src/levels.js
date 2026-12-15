// Senja di Peron Sembilan — level table.
// Each difference is a named slot in the station scene; scene.js draws the
// slot one way for the left picture and the other way for the right picture.
// Coordinates live in the 600x540 picture space both panels share.

export const DIFFS = {
  clock:     { x: 128, y: 118, r: 34, label: 'the station clock tells a different time' },
  sign:      { x: 300, y: 166,  r: 40, label: 'the platform sign shows a different number' },
  birds:     { x: 492, y: 74,  r: 42, label: 'extra birds cross the sky' },
  lamp:      { x: 62,  y: 196, r: 34, label: 'the left lamp burns a different colour' },
  poster:    { x: 88,  y: 318, r: 38, label: 'the poster shows a moon instead of a sun' },
  window:    { x: 437, y: 297, r: 34, label: 'one carriage window has gone dark' },
  signal:    { x: 552, y: 238, r: 32, label: 'the signal light changed' },
  scarf:     { x: 238, y: 428, r: 34, label: 'the conductor wears a different scarf' },
  cat:       { x: 152, y: 452, r: 36, label: 'the bench cat is missing' },
  suitcase:  { x: 498, y: 468, r: 38, label: 'the big suitcase changed colour' },
  flowers:   { x: 330, y: 462, r: 36, label: 'the flower pot blooms differently' },
  steam:     { x: 468, y: 196, r: 40, label: 'the locomotive breathes more steam' },
  book:      { x: 196, y: 470, r: 30, label: 'a book was left on the bench' },
  lanterns:  { x: 392, y: 160, r: 38, label: 'a hanging lantern is missing' },
};

export const LEVELS = [
  {
    name: 'Peron Senja',
    sub: 'Level 1 · the 17:05 to the coast',
    seconds: 180,
    hints: 3,
    palette: 'dusk',
    diffs: ['clock', 'sign', 'birds', 'lamp', 'poster', 'window', 'cat', 'suitcase'],
  },
  {
    name: 'Gerbong Malam',
    sub: 'Level 2 · lamps lit, last train waiting',
    seconds: 210,
    hints: 3,
    palette: 'night',
    diffs: ['clock', 'sign', 'lamp', 'poster', 'window', 'signal', 'scarf', 'cat', 'flowers', 'lanterns'],
  },
  {
    name: 'Sinyal Fajar',
    sub: 'Level 3 · first light, twelve small lies',
    seconds: 240,
    hints: 2,
    palette: 'dawn',
    diffs: ['clock', 'sign', 'birds', 'lamp', 'poster', 'window', 'signal', 'scarf', 'cat', 'suitcase', 'flowers', 'steam'],
  },
];
