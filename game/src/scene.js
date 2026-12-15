// Senja di Peron Sembilan — the station picture, drawn twice.
// drawScene(ctx, level, altered) paints one 600x540 panel. When `altered`
// is true, every difference slot named in level.diffs is drawn its second
// way; everything else is byte-for-byte the same drawing, so the pair is a
// fair spot-the-difference: only the listed slots ever change.

const PALETTES = {
  dusk: {
    skyTop: '#3a2a72', skyMid: '#b83a6e', skyLow: '#ff9a4b', sun: '#ffd98a',
    hillFar: '#4a3566', hillNear: '#33254d', roof: '#241d3d', wall: '#7a4a68',
    wallTrim: '#f2c48d', platform: '#4a3560', platformEdge: '#f2c48d',
    train: '#9e2b47', trainTrim: '#f2c48d', windowLit: '#ffe9a8', windowDark: '#2c2440',
    lampGlow: '#ffca7a', ink: '#1d1730', paper: '#f7e3c2',
  },
  night: {
    skyTop: '#0d1230', skyMid: '#1d2a5e', skyLow: '#3d4a8a', sun: '#f4ecd8',
    hillFar: '#232c52', hillNear: '#171f3d', roof: '#11162e', wall: '#3d3460',
    wallTrim: '#c9d4ff', platform: '#262040', platformEdge: '#c9d4ff',
    train: '#274b63', trainTrim: '#c9d4ff', windowLit: '#ffe9a8', windowDark: '#10162e',
    lampGlow: '#ffd98a', ink: '#0c0f22', paper: '#e8ecff',
  },
  dawn: {
    skyTop: '#3d5a8a', skyMid: '#c96f7a', skyLow: '#ffb37a', sun: '#fff3c4',
    hillFar: '#5e4a72', hillNear: '#42345c', roof: '#2c2444', wall: '#6e4a5e',
    wallTrim: '#ffe3b3', platform: '#453354', platformEdge: '#ffe3b3',
    train: '#2e6e5e', trainTrim: '#ffe3b3', windowLit: '#fff0b8', windowDark: '#33284a',
    lampGlow: '#ffca7a', ink: '#221a36', paper: '#fdf0d8',
  },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function person(ctx, x, y, s, coat, skin, hat) {
  // A waiting passenger: coat, head, hat, legs. y is the feet line.
  ctx.fillStyle = coat;
  rr(ctx, x - 11 * s, y - 62 * s, 22 * s, 44 * s, 8 * s); ctx.fill();
  ctx.fillRect(x - 9 * s, y - 20 * s, 7 * s, 20 * s);
  ctx.fillRect(x + 2 * s, y - 20 * s, 7 * s, 20 * s);
  ctx.strokeStyle = coat; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 10 * s, y - 54 * s); ctx.lineTo(x - 17 * s, y - 30 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 54 * s); ctx.lineTo(x + 17 * s, y - 32 * s); ctx.stroke();
  circle(ctx, x, y - 72 * s, 10 * s, skin);
  circle(ctx, x - 3.4 * s, y - 73 * s, 1.3 * s, '#241d3d');
  circle(ctx, x + 3.4 * s, y - 73 * s, 1.3 * s, '#241d3d');
  ctx.strokeStyle = '#8a4a3c'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(x, y - 68 * s, 3.6 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = hat;
  ctx.fillRect(x - 13 * s, y - 82 * s, 26 * s, 4 * s);
  rr(ctx, x - 8 * s, y - 94 * s, 16 * s, 12 * s, 3 * s); ctx.fill();
}

export function drawScene(ctx, level, altered) {
  const p = PALETTES[level.palette];
  const has = (slot) => altered && level.diffs.includes(slot);
  const W = 600, H = 540;

  // Sky, sun or moon, stars at night.
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, p.skyTop); sky.addColorStop(0.55, p.skyMid); sky.addColorStop(1, p.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (level.palette === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const stars = [[40,40],[110,26],[210,48],[330,30],[430,44],[540,28],[70,96],[520,110],[260,84],[380,70]];
    for (const [x, y] of stars) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
  }
  const glow = ctx.createRadialGradient(492, 120, 8, 492, 120, 120);
  glow.addColorStop(0, p.sun); glow.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(360, 0, 240, 250);
  circle(ctx, 492, 120, level.palette === 'night' ? 26 : 34, p.sun);
  if (level.palette === 'night') circle(ctx, 504, 112, 22, p.skyMid);

  // Layered dusk clouds (identical in both pictures).
  ctx.fillStyle = 'rgba(255,183,150,0.35)';
  for (const [x,y,w] of [[90,64,150],[300,44,190],[470,86,170],[170,108,130]]) {
    ctx.beginPath(); ctx.ellipse(x,y,w/2,13,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x+24,y-9,w/3,11,0,0,7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(58,42,114,0.35)';
  for (const [x,y,w] of [[210,84,170],[520,40,150]]) { ctx.beginPath(); ctx.ellipse(x,y,w/2,10,0,0,7); ctx.fill(); }

  // Birds — difference slot: three, or five.
  ctx.strokeStyle = p.ink; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const birds = has('birds') ? [[452,66],[486,52],[520,70],[468,92],[512,96]] : [[452,66],[486,52],[520,70]];
  for (const [x, y] of birds) {
    ctx.beginPath();
    ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x - 3, y - 6, x, y);
    ctx.quadraticCurveTo(x + 3, y - 6, x + 9, y);
    ctx.stroke();
  }

  // Hills and a distant signal gantry.
  ctx.fillStyle = p.hillFar;
  ctx.beginPath(); ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(120, 210, 260, 278); ctx.quadraticCurveTo(400, 200, 600, 272);
  ctx.lineTo(600, 360); ctx.lineTo(0, 360); ctx.fill();
  ctx.fillStyle = p.hillNear;
  ctx.beginPath(); ctx.moveTo(0, 340);
  ctx.quadraticCurveTo(180, 272, 360, 330); ctx.quadraticCurveTo(500, 286, 600, 326);
  ctx.lineTo(600, 400); ctx.lineTo(0, 400); ctx.fill();

  // Station building on the left with canopy.
  ctx.fillStyle = p.wall; ctx.fillRect(24, 176, 196, 226);
  ctx.fillStyle = p.roof;
  ctx.beginPath(); ctx.moveTo(8, 182); ctx.lineTo(122, 116); ctx.lineTo(236, 182); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.wallTrim; ctx.fillRect(24, 176, 196, 6);
  // Building windows.
  for (let i = 0; i < 3; i++) {
    const x = 44 + i * 58;
    ctx.fillStyle = p.windowLit; rr(ctx, x, 206, 38, 52, 16); ctx.fill();
    ctx.strokeStyle = p.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 19, 206); ctx.lineTo(x + 19, 258); ctx.stroke();
  }
  // Door.
  ctx.fillStyle = p.ink; rr(ctx, 104, 316, 44, 86, 18); ctx.fill();
  circle(ctx, 140, 362, 3.5, p.wallTrim);

  // Brick courses + striped awning over the door (texture, both pictures).
  ctx.strokeStyle = 'rgba(29,23,48,0.25)'; ctx.lineWidth = 1.6;
  for (let y = 196; y < 400; y += 18) { ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(216, y); ctx.stroke(); }
  for (let y = 196, row = 0; y < 400; y += 18, row++) for (let x = 44 + (row % 2) * 24; x < 216; x += 48) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 18); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? p.paper : '#c94f4f'; ctx.beginPath(); ctx.moveTo(96 + i * 10, 306); ctx.lineTo(106 + i * 10, 306); ctx.lineTo(103 + i * 10, 322); ctx.lineTo(99 + i * 10, 322); ctx.fill(); }

  // Clock on the gable — difference slot: 17:05 or 17:35.
  circle(ctx, 128, 118, 27, p.paper);
  ctx.strokeStyle = p.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(128, 118, 27, 0, 7); ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(128 + Math.sin(a) * 21, 118 - Math.cos(a) * 21);
    ctx.lineTo(128 + Math.sin(a) * 25, 118 - Math.cos(a) * 25);
    ctx.stroke();
  }
  const minute = has('clock') ? 35 : 5;
  const hourA = ((5 + minute / 60) / 12) * Math.PI * 2;
  const minA = (minute / 60) * Math.PI * 2;
  ctx.strokeStyle = p.ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(128, 118); ctx.lineTo(128 + Math.sin(hourA) * 13, 118 - Math.cos(hourA) * 13); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(128, 118); ctx.lineTo(128 + Math.sin(minA) * 20, 118 - Math.cos(minA) * 20); ctx.stroke();
  circle(ctx, 128, 118, 3, '#c94f4f');

  // Poster board — difference slot: sun poster or moon poster.
  ctx.fillStyle = p.ink; rr(ctx, 52, 282, 72, 84, 4); ctx.fill();
  ctx.fillStyle = p.paper; ctx.fillRect(58, 288, 60, 72);
  if (has('poster')) {
    ctx.fillStyle = '#2b2a5e'; ctx.fillRect(58, 288, 60, 44);
    circle(ctx, 88, 310, 13, '#f4ecd8'); circle(ctx, 95, 304, 11, '#2b2a5e');
    ctx.fillStyle = '#f4ecd8';
    for (const [x, y] of [[66,298],[108,296],[70,322]]) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
  } else {
    ctx.fillStyle = '#f08a4b'; ctx.fillRect(58, 288, 60, 44);
    circle(ctx, 88, 314, 14, '#ffd98a');
    ctx.fillStyle = '#8a3b63';
    ctx.beginPath(); ctx.moveTo(58, 332); ctx.quadraticCurveTo(88, 312, 118, 332); ctx.fill();
  }
  ctx.fillStyle = p.ink;
  ctx.fillRect(66, 340, 44, 5); ctx.fillRect(72, 350, 32, 4);

  // Canopy over the platform, with hanging sign and lanterns.
  ctx.fillStyle = p.roof;
  ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(600, 118); ctx.lineTo(600, 140); ctx.lineTo(0, 176); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.wallTrim;
  for (let x = 8; x < 600; x += 34) ctx.fillRect(x, 168 - x * 0.052, 18, 5);
  for (const x of [236, 452]) { ctx.fillStyle = p.ink; ctx.fillRect(x, 140, 7, 262); }

  // Hanging sign — difference slot: PERON 9 or PERON 6.
  ctx.strokeStyle = p.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(268, 132); ctx.lineTo(268, 150); ctx.moveTo(332, 128); ctx.lineTo(332, 146); ctx.stroke();
  ctx.fillStyle = p.ink; rr(ctx, 238, 146, 124, 40, 8); ctx.fill();
  ctx.strokeStyle = p.wallTrim; ctx.lineWidth = 2; rr(ctx, 242, 150, 116, 32, 6); ctx.stroke();
  ctx.fillStyle = p.paper; ctx.font = '700 24px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(has('sign') ? 'PERON 6' : 'PERON 9', 300, 167);

  // Hanging lanterns — difference slot: four, or three.
  const lanternXs = has('lanterns') ? [392, 464, 536] : [392, 428, 464, 536];
  for (const x of lanternXs) {
    const y = 140 - (x - 300) * 0.05;
    ctx.strokeStyle = p.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16); ctx.stroke();
    const lg = ctx.createRadialGradient(x, y + 28, 2, x, y + 28, 30);
    lg.addColorStop(0, 'rgba(255,214,140,0.9)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = lg; ctx.fillRect(x - 30, y - 2, 60, 60);
    circle(ctx, x, y + 28, 10, '#ffd98a');
    ctx.strokeStyle = p.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y + 28, 10, 0, 7); ctx.stroke();
  }

  // The train: locomotive nose right, two carriages.
  const trainY = 252;
  const tg = ctx.createLinearGradient(0, trainY, 0, trainY + 118);
  tg.addColorStop(0, p.train); tg.addColorStop(0.55, p.train); tg.addColorStop(1, p.ink);
  ctx.fillStyle = tg; rr(ctx, 246, trainY, 338, 118, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.85)'; ctx.fillRect(246, trainY + 14, 338, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let x = 258; x < 576; x += 22) { ctx.beginPath(); ctx.arc(x, trainY + 78, 2.2, 0, 7); ctx.fill(); }
  ctx.fillStyle = p.roof; rr(ctx, 246, trainY - 14, 338, 22, 10); ctx.fill();
  ctx.fillStyle = p.trainTrim; ctx.fillRect(246, trainY + 84, 338, 7);
  // Carriage windows; one is a difference slot (lit or dark).
  for (let i = 0; i < 6; i++) {
    const x = 262 + i * 52;
    const dark = i === 3 && has('window');
    ctx.fillStyle = dark ? p.windowDark : p.windowLit;
    rr(ctx, x, trainY + 22, 38, 46, 8); ctx.fill();
    ctx.strokeStyle = p.ink; ctx.lineWidth = 3; ctx.stroke();
    if (!dark && i % 2 === 0) { // passenger silhouette reading
      circle(ctx, x + 19, trainY + 44, 8, p.ink);
      ctx.fillStyle = p.ink; rr(ctx, x + 8, trainY + 52, 22, 16, 6); ctx.fill();
    }
    if (!dark && i === 5) { // the travelling cat in the last window
      circle(ctx, x + 19, trainY + 50, 8, p.ink);
      ctx.fillStyle = p.ink;
      ctx.beginPath(); ctx.moveTo(x + 12, trainY + 46); ctx.lineTo(x + 14, trainY + 36); ctx.lineTo(x + 18, trainY + 44); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 26, trainY + 46); ctx.lineTo(x + 24, trainY + 36); ctx.lineTo(x + 20, trainY + 44); ctx.fill();
    }
  }
  ctx.fillStyle = p.paper; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('SENJA · 2741', 262, trainY + 106);
  // Wheels and track.
  for (const x of [286, 356, 446, 526]) {
    circle(ctx, x, trainY + 128, 17, p.ink);
    circle(ctx, x, trainY + 128, 7, p.trainTrim);
  }
  // Steam above the far end — difference slot: two puffs or four.
  ctx.fillStyle = 'rgba(250,244,235,0.88)';
  const puffs = has('steam') ? [[452,196,15],[472,178,19],[494,158,23],[518,140,17]] : [[452,196,15],[474,176,20]];
  for (const [x, y, r] of puffs) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

  // Signal post — difference slot: green or red.
  ctx.fillStyle = p.ink; ctx.fillRect(549, 214, 6, 150);
  rr(ctx, 538, 196, 28, 56, 8); ctx.fill();
  circle(ctx, 552, 212, 8, has('signal') ? '#ff5a4e' : '#3a2c4a');
  circle(ctx, 552, 236, 8, has('signal') ? '#3a2c4a' : '#57d977');

  // Platform, edge line, tracks in front.
  ctx.fillStyle = p.platform; ctx.fillRect(0, 402, W, 138);
  ctx.fillStyle = p.platformEdge; ctx.fillRect(0, 402, W, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let x = 0; x < W; x += 60) ctx.fillRect(x, 408, 3, 132);
  ctx.fillStyle = p.ink; ctx.fillRect(0, 516, W, 24);
  ctx.fillStyle = '#8a7a9e'; ctx.fillRect(0, 520, W, 4); ctx.fillRect(0, 532, W, 4);

  // Wet platform: plank seams + warm puddle reflections of the lamps.
  ctx.strokeStyle = 'rgba(20,14,38,0.45)'; ctx.lineWidth = 2;
  for (let y = 424; y < 516; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (const [x,y,w] of [[90,472,120],[330,492,150],[500,466,110]]) {
    const pg = ctx.createRadialGradient(x,y,4,x,y,w/2);
    pg.addColorStop(0,'rgba(255,190,110,0.5)'); pg.addColorStop(1,'rgba(255,190,110,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(x,y,w/2,13,0,0,7); ctx.fill();
  }
  // Foreground planters framing the bottom corners.
  for (const x of [18, 560]) {
    ctx.fillStyle = '#17352b';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(x + i * 6, 528 - (i % 3) * 9, 7, 20, (i - 3) * 0.28, 0, 7); ctx.fill(); }
  }

  // Platform lamp — difference slot: warm amber or green.
  ctx.fillStyle = p.ink; ctx.fillRect(59, 196, 6, 208);
  const lampCol = has('lamp') ? '#57d977' : p.lampGlow;
  const lg2 = ctx.createRadialGradient(62, 186, 4, 62, 186, 64);
  lg2.addColorStop(0, lampCol); lg2.addColorStop(1, 'rgba(255,210,140,0)');
  ctx.globalAlpha = 0.55; ctx.fillStyle = lg2; ctx.fillRect(-2, 122, 128, 128); ctx.globalAlpha = 1;
  circle(ctx, 62, 186, 13, lampCol);
  ctx.strokeStyle = p.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(62, 186, 13, 0, 7); ctx.stroke();
  ctx.fillStyle = p.ink;
  ctx.beginPath(); ctx.moveTo(44, 178); ctx.lineTo(62, 162); ctx.lineTo(80, 178); ctx.closePath(); ctx.fill();

  // Bench with cat and book — two difference slots.
  ctx.fillStyle = '#6e4a36';
  ctx.fillRect(108, 448, 116, 9); ctx.fillRect(108, 428, 116, 8);
  ctx.fillRect(116, 457, 8, 34); ctx.fillRect(208, 457, 8, 34);
  ctx.fillRect(112, 436, 6, 14); ctx.fillRect(214, 436, 6, 14);
  if (!has('cat')) {
    ctx.fillStyle = '#2c2440';
    ctx.beginPath(); ctx.ellipse(152, 440, 20, 10, 0, 0, 7); ctx.fill();
    circle(ctx, 170, 434, 9, '#2c2440');
    ctx.beginPath(); ctx.moveTo(163, 429); ctx.lineTo(164, 419); ctx.lineTo(169, 427); ctx.fill();
    ctx.beginPath(); ctx.moveTo(176, 429); ctx.lineTo(176, 419); ctx.lineTo(171, 427); ctx.fill();
    ctx.strokeStyle = '#2c2440'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(133, 442); ctx.quadraticCurveTo(120, 430, 126, 418); ctx.stroke();
    circle(ctx, 167, 433, 1.6, '#ffd98a'); circle(ctx, 173, 433, 1.6, '#ffd98a');
  }
  if (has('book')) {
    ctx.fillStyle = '#c94f4f'; rr(ctx, 186, 458, 22, 8, 2); ctx.fill();
    ctx.fillStyle = p.paper; ctx.fillRect(188, 460, 18, 3);
  }

  // Conductor with flag — difference slot: scarf colour.
  person(ctx, 238, 492, 1.15, '#274b63', '#e8b48c', '#1d2a4a');
  ctx.fillStyle = has('scarf') ? '#57b8d9' : '#e8574e';
  rr(ctx, 226, 420, 24, 10, 5); ctx.fill();
  ctx.fillRect(242, 428, 8, 20);
  ctx.strokeStyle = '#e8b48c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(250, 438); ctx.lineTo(272, 414); ctx.stroke();
  ctx.strokeStyle = p.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(272, 414); ctx.lineTo(272, 388); ctx.stroke();
  ctx.fillStyle = '#57d977';
  ctx.beginPath(); ctx.moveTo(272, 388); ctx.lineTo(296, 395); ctx.lineTo(272, 403); ctx.closePath(); ctx.fill();

  // Waiting passengers.
  person(ctx, 300, 496, 1.05, '#8a3b63', '#c98a5e', '#f2c48d');
  person(ctx, 348, 500, 0.72, '#2e6e5e', '#e8b48c', '#c94f4f');
  person(ctx, 428, 494, 1.1, '#5d4260', '#8a5a3c', '#241d3d');

  // Flower pot — difference slot: red blooms or blue.
  ctx.fillStyle = '#a85a3c';
  ctx.beginPath(); ctx.moveTo(312, 470); ctx.lineTo(348, 470); ctx.lineTo(342, 500); ctx.lineTo(318, 500); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e6e5e'; ctx.lineWidth = 3;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath(); ctx.moveTo(330, 472); ctx.quadraticCurveTo(330 + dx, 458, 330 + dx * 1.3, 450); ctx.stroke();
  }
  const bloom = has('flowers') ? '#57b8d9' : '#e8574e';
  for (const dx of [-16, 0, 16]) {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      circle(ctx, 330 + dx + Math.cos(a) * 6, 448 + Math.sin(a) * 6, 5, bloom);
    }
    circle(ctx, 330 + dx, 448, 4, '#ffd98a');
  }

  // Luggage stack — big suitcase is a difference slot.
  ctx.fillStyle = has('suitcase') ? '#2e8a8a' : '#c94f4f';
  rr(ctx, 462, 446, 74, 52, 8); ctx.fill();
  ctx.strokeStyle = p.ink; ctx.lineWidth = 3; rr(ctx, 462, 446, 74, 52, 8); ctx.stroke();
  ctx.fillStyle = p.ink; ctx.fillRect(492, 446, 8, 52);
  ctx.strokeStyle = p.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(484, 446); ctx.quadraticCurveTo(499, 430, 514, 446); ctx.stroke();
  ctx.fillStyle = '#f2c48d'; rr(ctx, 470, 458, 18, 12, 2); ctx.fill();
  ctx.fillStyle = '#5d7a9e'; rr(ctx, 478, 416, 52, 32, 7); ctx.fill();
  ctx.strokeStyle = p.ink; ctx.lineWidth = 3; rr(ctx, 478, 416, 52, 32, 7); ctx.stroke();
  ctx.fillStyle = p.ink; ctx.fillRect(498, 416, 7, 32);

  // A bicycle leaning by the building.
  ctx.strokeStyle = p.ink; ctx.lineWidth = 3.4;
  for (const x of [150, 196]) { ctx.beginPath(); ctx.arc(x, 486, 17, 0, 7); ctx.stroke(); }
  ctx.beginPath();
  ctx.moveTo(150, 486); ctx.lineTo(172, 458); ctx.lineTo(196, 486); ctx.lineTo(164, 486); ctx.lineTo(172, 458);
  ctx.moveTo(196, 486); ctx.lineTo(192, 454); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(184, 452); ctx.lineTo(200, 452); ctx.stroke();
  ctx.fillRect(164, 452, 16, 5);
}
