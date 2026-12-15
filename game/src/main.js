// Senja di Peron Sembilan — a spot-the-difference hunt at a dusk station.
// Two near-identical pictures, a counter of what remains, markers on every
// find, a clock that pressures you, a stingy hint, a loupe for close work,
// and three departures (8, 10, then 12 differences) before the last train.

import { LEVELS, DIFFS } from './levels.js';
import { drawScene } from './scene.js';
import { sfx } from './audio.js';

const W = 1280, H = 800;
const PANELS = [{ x: 24, y: 158 }, { x: 656, y: 158 }];
const PW = 600, PH = 540;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintSlot: null,
  hintUntil: 0,
  timeLeft: 0,
  phase: 'play', // play | levelDone | gameOver | finished
  message: '',
  messageUntil: 0,
  particles: [],
  crosses: [],
  cursor: { panel: 0, x: 300, y: 270, shown: false },
  mouse: { x: -99, y: -99, panel: -1 },
  loupe: false,
  shake: 0,
  lastTickSecond: -1,
  stars: 0,
};

let panelCanvases = [];

function renderPanels() {
  panelCanvases = [0, 1].map((i) => {
    const c = document.createElement('canvas');
    c.width = PW; c.height = PH;
    drawScene(c.getContext('2d'), LEVELS[state.level], i === 1);
    return c;
  });
}

function startLevel(n, keepScore) {
  const restarting = keepScore && n === state.level && state.phase !== 'levelDone';
  state.level = n;
  state.found = new Set();
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = LEVELS[n].hints;
  state.hintSlot = null;
  state.timeLeft = LEVELS[n].seconds;
  state.phase = 'play';
  state.particles = [];
  state.crosses = [];
  state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.bestCombo = 0; }
  else if (restarting) state.score = state.levelStartScore;
  state.levelStartScore = state.score;
  renderPanels();
  say(`${LEVELS[n].name} — find ${LEVELS[n].diffs.length} differences`, 2600);
}

function say(text, ms) {
  state.message = text;
  state.messageUntil = performance.now() + ms;
}

function remaining() {
  return LEVELS[state.level].diffs.length - state.found.size;
}

function burst(px, py) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    state.particles.push({
      x: px, y: py,
      vx: Math.cos(a) * (40 + (i % 5) * 22),
      vy: Math.sin(a) * (40 + (i % 5) * 22) - 30,
      life: 0.75, max: 0.75,
      col: ['#ffd98a', '#ff9d6b', '#fff3c4', '#57d977'][i % 4],
    });
  }
}

function mark(panel, x, y) {
  if (state.phase !== 'play') return;
  const level = LEVELS[state.level];
  for (const slot of level.diffs) {
    if (!state.found.has(slot)) continue;
    const d = DIFFS[slot];
    if (Math.hypot(x - d.x, y - d.y) <= d.r + 6) {
      say(`Already found — ${d.label}`, 1600);
      return;
    }
  }
  let hit = null;
  for (const slot of level.diffs) {
    if (state.found.has(slot)) continue;
    const d = DIFFS[slot];
    if (Math.hypot(x - d.x, y - d.y) <= d.r + 6) { hit = slot; break; }
  }
  if (hit) {
    state.found.add(hit);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    if (state.hintSlot === hit) state.hintSlot = null;
    const d = DIFFS[hit];
    for (const p of PANELS) burst(p.x + d.x, p.y + d.y);
    sfx.found(state.combo);
    say(`Found — ${d.label}  (+${gained})`, 2200);
    if (remaining() === 0) levelComplete();
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shake = 6;
    state.crosses.push({ panel, x, y, until: performance.now() + 650 });
    sfx.wrong();
    say('Not there — the clock takes 5 seconds', 1600);
  }
}

function levelComplete() {
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  const level = LEVELS[state.level];
  state.stars = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
  state.phase = state.level === LEVELS.length - 1 ? 'finished' : 'levelDone';
  sfx.whistle();
  say(`All ${level.diffs.length} found · time bonus +${bonus}`, 4000);
}

function useHint() {
  if (state.phase !== 'play' || state.hintsLeft <= 0) return;
  const open = LEVELS[state.level].diffs.filter((s) => !state.found.has(s));
  if (!open.length) return;
  state.hintsLeft -= 1;
  state.timeLeft = Math.max(0, state.timeLeft - 10);
  state.hintSlot = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2600;
  sfx.hint();
  say('The lamp-keeper points… (−10s)', 2000);
}

// ---------- drawing ----------

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function drawBackground(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#171233'); g.addColorStop(0.6, '#2b1d47'); g.addColorStop(1, '#1d1730');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,217,138,0.5)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % W, y = (i * 67) % 130;
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 7); ctx.fill();
  }
}

function drawHud(now) {
  const level = LEVELS[state.level];
  ctx.textBaseline = 'middle';
  // Title block, left.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('Senja di Peron Sembilan', 24, 38);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`${level.sub} · click either picture where they differ`, 24, 68);

  // The remaining counter: the heart of the game, impossible to miss.
  const rem = remaining();
  ctx.textAlign = 'center';
  rr(496, 12, 288, 84, 16);
  ctx.fillStyle = 'rgba(255,217,138,0.12)'; ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText(String(rem), 578, 54);
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = '#f7e3c2';
  ctx.fillText(rem === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 682, 40);
  ctx.fillText('REMAINING', 682, 66);
  // Found pips under the counter.
  const total = level.diffs.length;
  for (let i = 0; i < total; i++) {
    const x = 640 - (total - 1) * 13 + i * 26;
    ctx.beginPath(); ctx.arc(x, 118, 8, 0, 7);
    if (i < state.found.size) { ctx.fillStyle = '#57d977'; ctx.fill(); }
    ctx.strokeStyle = i < state.found.size ? '#57d977' : '#8a7ab8';
    ctx.lineWidth = 2; ctx.stroke();
    if (i < state.found.size) {
      ctx.strokeStyle = '#12351e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x - 4, 118); ctx.lineTo(x - 1, 121); ctx.lineTo(x + 4, 114); ctx.stroke();
    }
  }

  // Score, combo, hints, right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f7e3c2';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(String(state.score), 1256, 36);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#c9b8e8';
  ctx.fillText('SCORE', 1256, 60);
  if (state.combo >= 2) {
    ctx.fillStyle = '#ff9d6b';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText(`COMBO ×${state.combo}`, 1256, 88);
  }
  ctx.fillStyle = '#c9b8e8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`hints ${'●'.repeat(state.hintsLeft)}${'○'.repeat(Math.max(0, level.hints - state.hintsLeft))} · mistakes ${state.mistakes}`, 1256, 118);
  if (state.combo >= 2) { // combo flame meter, fills toward x6
    rr(1056, 96, 200, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
    rr(1056, 96, 200 * Math.min(1, state.combo / 6), 8, 4); ctx.fillStyle = '#ff9d6b'; ctx.fill();
  }

  // Departure clock: a bar that drains and a number that shouts late.
  const frac = Math.max(0, state.timeLeft / level.seconds);
  const urgent = state.timeLeft <= 30 && state.phase === 'play';
  rr(24, 128, 1232, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  rr(24, 128, 1232 * frac, 16, 8);
  ctx.fillStyle = urgent ? (Math.floor(now / 300) % 2 ? '#ff5a4e' : '#ff9d6b') : '#f08a4b';
  ctx.fill();
  const mm = Math.floor(state.timeLeft / 60);
  const ss = String(Math.floor(state.timeLeft % 60)).padStart(2, '0');
  ctx.textAlign = 'left';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = urgent ? '#ff8a7a' : '#f7e3c2';
  ctx.fillText(`🚂 departs in ${mm}:${ss}`, 32, 136);
}

function drawPanels(now) {
  const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
  PANELS.forEach((p, i) => {
    ctx.save();
    ctx.translate(shakeX, 0);
    // Frame and picture.
    rr(p.x - 6, p.y - 6, PW + 12, PH + 12, 14);
    ctx.fillStyle = '#f7e3c2'; ctx.fill();
    ctx.save();
    rr(p.x, p.y, PW, PH, 8); ctx.clip();
    ctx.drawImage(panelCanvases[i], p.x, p.y);
    // Markers on every difference found, in both pictures.
    for (const slot of state.found) {
      const d = DIFFS[slot];
      const pulse = 1 + Math.sin(now / 240) * 0.04;
      const ringR = Math.min(d.r, 30) * pulse;
      ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, ringR + 4, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,138,0.95)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, ringR, 0, 7);
      ctx.strokeStyle = '#57d977'; ctx.lineWidth = 4; ctx.stroke();
      // A small flag so a find reads even at thumbnail size.
      ctx.fillStyle = '#57d977';
      const fx = p.x + d.x + ringR * 0.72, fy = p.y + d.y - ringR * 0.72;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 20, fy + 6); ctx.lineTo(fx, fy + 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#12351e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(fx, fy - 4); ctx.lineTo(fx, fy + 14); ctx.stroke();
    }
    // Hint ring: a lamp-keeper's circle that breathes, then is gone.
    if (state.hintSlot && now < state.hintUntil) {
      const d = DIFFS[state.hintSlot];
      const t = Math.min(1, Math.max(0, (state.hintUntil - now) / 2600));
      ctx.beginPath();
      ctx.arc(p.x + d.x, p.y + d.y, d.r + 26 * (1 - t) + Math.sin(now / 130) * 5, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,138,0.95)'; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
    // Wrong-click crosses.
    for (const c of state.crosses) {
      if (c.panel !== i || now > c.until) continue;
      ctx.strokeStyle = '#ff5a4e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x + c.x - 13, p.y + c.y - 13); ctx.lineTo(p.x + c.x + 13, p.y + c.y + 13);
      ctx.moveTo(p.x + c.x + 13, p.y + c.y - 13); ctx.lineTo(p.x + c.x - 13, p.y + c.y + 13);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,240,200,0.8)';
    for (let i = 0; i < 14; i++) {
      const sx = p.x + ((i * 173 + 41) % PW), sy = p.y + ((i * 97 + 23) % 300);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(now / 700 + i * 1.7));
      ctx.globalAlpha = tw * 0.55;
      ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.restore();
  });

  // Loupe: a brass magnifier over the mouse, showing the picture enlarged.
  if (state.loupe && state.mouse.panel >= 0 && state.phase === 'play') {
    const p = PANELS[state.mouse.panel];
    const lx = state.mouse.x, ly = state.mouse.y;
    const R = 92, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.clip();
    const sx = lx - p.x, sy = ly - p.y;
    ctx.drawImage(panelCanvases[state.mouse.panel],
      sx - R / zoom, sy - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
      lx - R, ly - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7);
    ctx.strokeStyle = '#c9963c'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#7a5518'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#c9963c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx + R * 0.72, ly + R * 0.72); ctx.lineTo(lx + R * 1.22, ly + R * 1.22); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,90,78,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly); ctx.lineTo(lx + 12, ly);
    ctx.moveTo(lx, ly - 12); ctx.lineTo(lx, ly + 12);
    ctx.stroke();
  }

  // Keyboard crosshair.
  if (state.cursor.shown && state.phase === 'play') {
    const p = PANELS[state.cursor.panel];
    const x = p.x + state.cursor.x, y = p.y + state.cursor.y;
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 28, y); ctx.lineTo(x - 12, y); ctx.moveTo(x + 12, y); ctx.lineTo(x + 28, y);
    ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 12); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 28);
    ctx.stroke();
  }
}

const BUTTONS = [
  { id: 'hint', label: '💡 Hint (H) −10s', x: 24, w: 196 },
  { id: 'loupe', label: '🔍 Loupe (L)', x: 232, w: 168 },
  { id: 'restart', label: '↺ Restart level', x: 412, w: 188 },
];

function drawFooter(now) {
  ctx.textBaseline = 'middle';
  for (const b of BUTTONS) {
    const active = b.id === 'loupe' && state.loupe;
    rr(b.x, 716, b.w, 46, 12);
    ctx.fillStyle = active ? '#ffd98a' : 'rgba(255,217,138,0.14)'; ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = active ? '#2b1d47' : '#f7e3c2';
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.id === 'hint' ? `💡 Hint (H) · ${state.hintsLeft} left` : b.label, b.x + b.w / 2, 740);
  }
  if (state.message && now < state.messageUntil) {
    ctx.textAlign = 'center';
    ctx.font = '700 20px Georgia, serif';
    const w = Math.min(620, ctx.measureText(state.message).width + 44);
    rr(1256 - w, 716, w, 46, 14);
    ctx.fillStyle = 'rgba(23,18,51,0.92)'; ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(state.message, 1256 - w / 2, 740);
  } else {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c9b8e8';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Arrows + Enter mark · Tab switches picture · wrong click −5s', 1256, 740);
  }
}

function drawOverlay(now) {
  if (state.phase === 'play') return;
  ctx.fillStyle = 'rgba(13,10,32,0.72)';
  ctx.fillRect(0, 0, W, H);
  rr(390, 196, 500, 360, 22);
  ctx.fillStyle = '#241d47'; ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (state.phase === 'gameOver') {
    ctx.font = '64px Georgia, serif';
    ctx.fillText('🚂💨', 640, 268);
    ctx.fillStyle = '#ff8a7a';
    ctx.font = '700 40px Georgia, serif';
    ctx.fillText('The train has left!', 640, 336);
    ctx.fillStyle = '#f7e3c2';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding on ${LEVELS[state.level].name}`, 640, 382);
    ctx.fillText(`Score ${state.score} · best combo ×${state.bestCombo}`, 640, 416);
    drawBigButton('Try this departure again', 640, 486);
  } else if (state.phase === 'levelDone') {
    ctx.font = '54px Georgia, serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('★'.repeat(state.stars) + '☆'.repeat(3 - state.stars), 640, 262);
    ctx.font = '700 40px Georgia, serif';
    ctx.fillText(`${LEVELS[state.level].name} cleared!`, 640, 326);
    ctx.fillStyle = '#f7e3c2';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Every difference found · ${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'} · best combo ×${state.bestCombo}`, 640, 372);
    ctx.fillText(`Score ${state.score} — next: ${LEVELS[state.level + 1].name}`, 640, 398);
    ctx.fillText(`${LEVELS[state.level + 1].diffs.length} differences waiting`, 640, 428);
    drawBigButton(`Board the ${LEVELS[state.level + 1].name} train →`, 640, 486);
  } else if (state.phase === 'finished') {
    ctx.font = '64px Georgia, serif';
    ctx.fillText('🌅🚂', 640, 262);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 42px Georgia, serif';
    ctx.fillText('All three departures caught!', 640, 332);
    ctx.fillStyle = '#f7e3c2';
    ctx.font = '21px Georgia, serif';
    ctx.fillText(`Final score ${state.score} · best combo ×${state.bestCombo}`, 640, 382);
    ctx.fillText('The bench cat approves of your eyes.', 640, 416);
    drawBigButton('Play the whole evening again', 640, 486);
  }
}

function drawBigButton(label, cx, cy) {
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(label).width + 56;
  rr(cx - w / 2, cy - 28, w, 56, 16);
  ctx.fillStyle = '#f08a4b'; ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#241d47';
  ctx.fillText(label, cx, cy + 1);
  state.bigButton = { x: cx - w / 2, y: cy - 28, w, h: 56 };
}

// ---------- loop ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.phase === 'play' && !shotMode) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (state.timeLeft <= 10 && sec !== state.lastTickSecond && sec > 0) {
      state.lastTickSecond = sec;
      sfx.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'gameOver';
      sfx.over();
    }
  }
  state.shake = Math.max(0, state.shake - dt * 26);
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  drawBackground(now);
  drawHud(now);
  drawPanels(now);
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.col;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.5, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFooter(now);
  drawOverlay(now);
  requestAnimationFrame(frame);
}

// ---------- input ----------

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}

function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x < p.x + PW && y >= p.y && y < p.y + PH) return i;
  }
  return -1;
}

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toGame(e);
  state.mouse = { x, y, panel: panelAt(x, y) };
});

canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toGame(e);
  if (state.phase !== 'play') {
    const b = state.bigButton;
    if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (state.phase === 'gameOver') startLevel(state.level, true);
      else if (state.phase === 'levelDone') startLevel(state.level + 1, true);
      else startLevel(0, false);
    }
    return;
  }
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= 716 && y <= 762) {
      if (b.id === 'hint') useHint();
      else if (b.id === 'loupe') state.loupe = !state.loupe;
      else if (b.id === 'restart') startLevel(state.level, true);
      return;
    }
  }
  const panel = panelAt(x, y);
  if (panel >= 0) mark(panel, x - PANELS[panel].x, y - PANELS[panel].y);
});

window.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 4 : 16;
  const c = state.cursor;
  if (e.key === 'Tab') { e.preventDefault(); c.panel = 1 - c.panel; c.shown = true; }
  else if (e.key === 'ArrowLeft') { c.x = Math.max(0, c.x - step); c.shown = true; e.preventDefault(); }
  else if (e.key === 'ArrowRight') { c.x = Math.min(PW, c.x + step); c.shown = true; e.preventDefault(); }
  else if (e.key === 'ArrowUp') { c.y = Math.max(0, c.y - step); c.shown = true; e.preventDefault(); }
  else if (e.key === 'ArrowDown') { c.y = Math.min(PH, c.y + step); c.shown = true; e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (state.phase === 'play') mark(c.panel, c.x, c.y);
    else if (state.phase === 'gameOver') startLevel(state.level, true);
    else if (state.phase === 'levelDone') startLevel(state.level + 1, true);
    else startLevel(0, false);
  }
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'l' || e.key === 'L') state.loupe = !state.loupe;
  else if (e.key === 'r' || e.key === 'R') { if (state.phase === 'play') startLevel(state.level, true); }
});

// ---------- screenshot staging (?shot=cover|hint|dawn|done) ----------

const params = new URLSearchParams(location.search);
const shotMode = params.has('shot');

function stageShot(name) {
  if (name === 'cover') {
    startLevel(0, false);
    state.found = new Set(['clock', 'cat', 'suitcase']);
    state.score = 375; state.combo = 3; state.bestCombo = 3;
    state.timeLeft = 124;
    say('Found — the bench cat is missing  (+150)', 60000);
  } else if (name === 'hint') {
    startLevel(1, false);
    state.found = new Set(['sign', 'lamp', 'poster', 'window', 'signal']);
    state.score = 1425; state.combo = 5; state.bestCombo = 5;
    state.hintsLeft = 2; state.mistakes = 1;
    state.timeLeft = 96;
    state.hintSlot = 'scarf';
    state.hintUntil = performance.now() + 60000;
    state.loupe = true;
    state.mouse = { x: PANELS[1].x + 238, y: PANELS[1].y + 428, panel: 1 };
    say('The lamp-keeper points… (−10s)', 60000);
  } else if (name === 'dawn') {
    startLevel(2, false);
    state.found = new Set(['clock', 'birds', 'window', 'steam']);
    state.score = 2680; state.combo = 4; state.bestCombo = 6;
    state.hintsLeft = 1; state.mistakes = 2;
    state.timeLeft = 148;
    say('Found — the locomotive breathes more steam  (+175)', 60000);
  } else if (name === 'done') {
    startLevel(0, false);
    state.found = new Set(LEVELS[0].diffs);
    state.score = 1240; state.bestCombo = 6; state.mistakes = 1; state.stars = 2;
    state.timeLeft = 68;
    state.phase = 'levelDone';
    state.message = '';
  }
}

if (shotMode) stageShot(params.get('shot'));
else startLevel(0, false);
requestAnimationFrame(frame);
