// Senja di Peron Sembilan — tiny synthesized station sounds.
// No audio files: every sound is a few oscillators, made on first use so
// the browser's autoplay rules are satisfied by the player's first click.

let ctx = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const a = ac();
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + at);
  o.stop(a.currentTime + at + dur + 0.02);
}

export const sfx = {
  // A found difference: a station chime that climbs with the combo.
  found(combo) {
    const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
    tone(base, 0, 0.28, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.34, 'sine', 0.14);
  },
  wrong() {
    tone(160, 0, 0.22, 'square', 0.07);
    tone(120, 0.05, 0.26, 'square', 0.06);
  },
  hint() {
    tone(990, 0, 0.16, 'triangle', 0.12);
    tone(1320, 0.1, 0.2, 'triangle', 0.1);
  },
  tick() {
    tone(1200, 0, 0.05, 'square', 0.035);
  },
  // The departure whistle: two notes, a breath apart.
  whistle() {
    tone(740, 0, 0.32, 'triangle', 0.16);
    tone(1108, 0, 0.32, 'triangle', 0.08);
    tone(740, 0.42, 0.55, 'triangle', 0.16);
    tone(1108, 0.42, 0.55, 'triangle', 0.08);
    tone(587, 1.05, 0.4, 'sine', 0.14);
    tone(880, 1.2, 0.5, 'sine', 0.12);
  },
  over() {
    tone(392, 0, 0.4, 'triangle', 0.14);
    tone(311, 0.3, 0.6, 'triangle', 0.14);
  },
};
