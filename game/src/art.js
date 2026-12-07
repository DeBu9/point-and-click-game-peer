// art.js — paints the whole scene on the canvas: a dusk harbor, a wooden
// dock, a ferryman, a cat, and one very large paper Moon Lantern.
// Everything is drawn with canvas shapes at the moment it is needed;
// there are no image files. art.js reads the state to know what has
// changed (rope cut, lamp lit, lantern risen) and never writes it.

export const SCENE_W = 1280;
export const SCENE_H = 720;
export const GROUND_Y = 600;      // where feet stand on the dock
export const LANTERN_HOME = { x: 1010, y: 330, r: 82 };

function lanternCenter(view) {
  const rise = view.lanternRise; // 0 = hanging in its frame, 1 = away into the sky
  return {
    x: LANTERN_HOME.x + rise * 120,
    y: LANTERN_HOME.y - rise * 262,
    r: LANTERN_HOME.r * (1 - rise * 0.35),
  };
}

export function drawScene(ctx, state, view) {
  const t = view.t;
  drawSky(ctx, t);
  drawWater(ctx, state, view, t);
  drawDock(ctx);
  drawBoat(ctx, state, t);
  drawBellPost(ctx);
  drawCratesAndCan(ctx, state);
  drawCat(ctx, state, t);
  drawFrameAndRope(ctx, state, view);
  drawLantern(ctx, state, view, t);
  drawLever(ctx, state);
  drawBram(ctx, state, t);
  drawWren(ctx, view.wren, t);
  drawGulls(ctx, view, t);
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#171f3d');
  sky.addColorStop(0.55, '#39406e');
  sky.addColorStop(1, '#c97a49');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 400);

  // stars, gently twinkling
  ctx.fillStyle = '#e8ecff';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % SCENE_W;
    const y = (i * 97) % 240;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.globalAlpha = a * (1 - y / 300);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // the real moon, small and pale, top left
  ctx.fillStyle = '#e9e4cf';
  ctx.beginPath(); ctx.arc(150, 92, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,175,150,0.5)';
  ctx.beginPath(); ctx.arc(140, 84, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(160, 102, 4, 0, Math.PI * 2); ctx.fill();

  // distant shore: a dark hill line with one small lighthouse
  ctx.fillStyle = '#232a47';
  ctx.beginPath();
  ctx.moveTo(0, 385);
  ctx.quadraticCurveTo(220, 330, 470, 362);
  ctx.quadraticCurveTo(700, 388, 900, 358);
  ctx.quadraticCurveTo(1100, 336, 1280, 366);
  ctx.lineTo(1280, 400); ctx.lineTo(0, 400);
  ctx.closePath(); ctx.fill();
  // lighthouse: tower + a slow sweeping beam
  ctx.fillStyle = '#1a2038';
  ctx.fillRect(1158, 300, 20, 62);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(1162, 290, 12, 12);
  const beamA = 0.10 + 0.06 * Math.sin(t * 0.5);
  ctx.fillStyle = `rgba(255,220,150,${beamA})`;
  ctx.beginPath();
  ctx.moveTo(1168, 296);
  ctx.lineTo(980, 262); ctx.lineTo(990, 316);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, state, view, t) {
  const water = ctx.createLinearGradient(0, 385, 0, 545);
  water.addColorStop(0, '#2b3a5e');
  water.addColorStop(1, '#1c2742');
  ctx.fillStyle = water;
  ctx.fillRect(0, 385, SCENE_W, 160);

  // shimmer strokes
  ctx.strokeStyle = 'rgba(190,205,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 400 + i * 5.6;
    const x = ((i * 211) % 1150) + Math.sin(t * 0.9 + i * 2.1) * 8;
    const len = 26 + (i * 37) % 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // the lantern's reflection, once it shines
  const c = lanternCenter(view);
  if (state.lampLit || view.lanternRise > 0) {
    const grad = ctx.createRadialGradient(c.x, 470, 4, c.x, 470, 130);
    grad.addColorStop(0, 'rgba(255,196,110,0.35)');
    grad.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(c.x - 140, 385, 280, 160);
  }
}

function drawDock(ctx) {
  // deck: warm planks running away to the water line
  ctx.fillStyle = '#5d4430';
  ctx.fillRect(0, 540, SCENE_W, 180);
  ctx.fillStyle = '#6d5138';
  ctx.fillRect(0, 540, SCENE_W, 62);
  ctx.strokeStyle = 'rgba(30,20,12,0.55)';
  ctx.lineWidth = 2;
  for (let x = 24; x < SCENE_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 544); ctx.lineTo(x - 8, 600); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 602); ctx.lineTo(SCENE_W, 602); ctx.stroke();
  // front face and posts into the water
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(0, 602, SCENE_W, 118);
  ctx.fillStyle = '#3c2b1d';
  for (const x of [90, 430, 760, 1090]) ctx.fillRect(x, 545, 22, 150);
  ctx.strokeStyle = 'rgba(255,210,150,0.10)';
  ctx.beginPath(); ctx.moveTo(0, 543); ctx.lineTo(SCENE_W, 543); ctx.stroke();
}

function drawBoat(ctx, state, t) {
  const bob = Math.sin(t * 1.3) * 3;
  ctx.save();
  ctx.translate(0, bob);
  // hull
  ctx.fillStyle = '#4f3a28';
  ctx.beginPath();
  ctx.moveTo(58, 478);
  ctx.lineTo(330, 478);
  ctx.lineTo(298, 528);
  ctx.lineTo(96, 528);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6a4e33';
  ctx.fillRect(58, 470, 272, 10);
  // seat plank and the oar
  ctx.fillStyle = '#7d5f3e';
  ctx.fillRect(150, 486, 96, 8);
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(250, 492); ctx.lineTo(316, 452); ctx.stroke();
  // a glint where the penknife lies, once Bram has told Wren about it
  if (state.knifeHint && !state.inventory.includes('penknife')) {
    const tw = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.strokeStyle = `rgba(255,246,200,${0.35 + 0.45 * tw})`;
    ctx.lineWidth = 2;
    const gx = 196, gy = 480;
    ctx.beginPath();
    ctx.moveTo(gx - 7, gy); ctx.lineTo(gx + 7, gy);
    ctx.moveTo(gx, gy - 7); ctx.lineTo(gx, gy + 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBellPost(ctx) {
  ctx.fillStyle = '#3c2b1d';
  ctx.fillRect(104, 428, 14, 174);
  ctx.fillRect(72, 420, 92, 12);
  // the bell
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath();
  ctx.moveTo(118, 436);
  ctx.quadraticCurveTo(100, 452, 98, 478);
  ctx.lineTo(138, 478);
  ctx.quadraticCurveTo(136, 452, 118, 436);
  ctx.fill();
  ctx.fillStyle = '#8a6c2a';
  ctx.fillRect(94, 478, 48, 6);
  ctx.beginPath(); ctx.arc(118, 490, 5, 0, Math.PI * 2); ctx.fill();
  // its rope
  ctx.strokeStyle = '#a68a5f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(132, 484); ctx.lineTo(138, 548); ctx.stroke();
}

function drawCratesAndCan(ctx, state) {
  const crate = (x, y, s) => {
    ctx.fillStyle = '#77572f';
    ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = 'rgba(40,26,12,0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s);
    ctx.stroke();
  };
  crate(300, 522, 78);
  crate(384, 522, 78);
  crate(342, 444, 78);
  crate(478, 536, 64);
  // the oil can, on the top crate, until Wren takes it
  if (!state.inventory.includes('oilCan')) {
    ctx.fillStyle = '#7d8894';
    ctx.fillRect(356, 410, 30, 34);
    ctx.fillStyle = '#5d6771';
    ctx.fillRect(362, 398, 18, 12);
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(386, 414); ctx.quadraticCurveTo(404, 402, 400, 424); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,150,0.75)';
    ctx.fillRect(366, 420, 10, 14);
  }
}

function drawCat(ctx, state, t) {
  // Marmalade, orange, enthroned on the single crate at (478, 536)
  const x = 510, y = 536;
  const tailSway = Math.sin(t * 1.8) * 4;
  ctx.strokeStyle = '#c97b3f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 6);
  ctx.quadraticCurveTo(x + 44, y - 16 + tailSway, x + 40, y - 44);
  ctx.stroke();
  ctx.fillStyle = '#d98a48';
  ctx.beginPath(); ctx.ellipse(x, y - 16, 24, 18, 0, 0, Math.PI * 2); ctx.fill(); // body
  ctx.beginPath(); ctx.arc(x - 14, y - 40, 13, 0, Math.PI * 2); ctx.fill();      // head
  ctx.beginPath(); // ears
  ctx.moveTo(x - 25, y - 48); ctx.lineTo(x - 21, y - 60); ctx.lineTo(x - 15, y - 50);
  ctx.moveTo(x - 12, y - 50); ctx.lineTo(x - 6, y - 60); ctx.lineTo(x - 3, y - 47);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4f22'; // stripes
  ctx.fillRect(x - 2, y - 30, 4, 12);
  ctx.fillRect(x + 7, y - 27, 4, 10);
  ctx.fillStyle = '#2b1c10'; // closed, contented eyes
  ctx.fillRect(x - 21, y - 42, 5, 2);
  ctx.fillRect(x - 11, y - 42, 5, 2);
}

function drawFrameAndRope(ctx, state, view) {
  // the lantern frame: two posts and a crossbar, right of the dock
  ctx.fillStyle = '#3c2b1d';
  ctx.fillRect(892, 208, 16, 394);
  ctx.fillRect(1112, 208, 16, 394);
  ctx.fillRect(872, 196, 276, 14);
  ctx.fillStyle = '#2e2015';
  ctx.fillRect(884, 560, 32, 42);
  ctx.fillRect(1104, 560, 32, 42);

  const c = lanternCenter(view);
  // hanging rope from crossbar to lantern
  ctx.strokeStyle = '#a68a5f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1010, 210); ctx.lineTo(c.x, c.y - c.r + 6); ctx.stroke();

  // the mooring rope, down to its cleat at (845, 585)
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#b08d57';
  if (!state.ropeCut) {
    ctx.beginPath();
    ctx.moveTo(908, 590);
    ctx.quadraticCurveTo(880, 540, 852, 566);
    ctx.stroke();
    // the bird's-nest knot
    ctx.strokeStyle = '#c49a5e';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(846, 556, 12 + (i % 3) * 5, 7 + (i % 2) * 4, i * 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(846, 566); ctx.quadraticCurveTo(880, 596, 908, 592);
    ctx.stroke();
  } else {
    // two loose ends, swaying free
    const sway = Math.sin(view.t * 1.6) * 3;
    ctx.beginPath();
    ctx.moveTo(908, 590);
    ctx.quadraticCurveTo(872, 576, 852 + sway, 590);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(846, 552);
    ctx.quadraticCurveTo(838, 576, 830 + sway, 592);
    ctx.stroke();
  }
  // the cleat
  ctx.fillStyle = '#6d7681';
  ctx.fillRect(830, 586, 34, 8);
  ctx.fillRect(842, 578, 10, 10);
}

function drawLantern(ctx, state, view, t) {
  const c = lanternCenter(view);
  const lit = state.lampLit || view.lanternRise > 0;
  // halo when lit
  if (lit) {
    const pulse = 1 + 0.03 * Math.sin(t * 2.2);
    const halo = ctx.createRadialGradient(c.x, c.y, c.r * 0.3, c.x, c.y, c.r * 2.6 * pulse);
    halo.addColorStop(0, 'rgba(255,205,120,0.50)');
    halo.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(c.x - c.r * 2.7, c.y - c.r * 2.7, c.r * 5.4, c.r * 5.4);
  }
  // paper body
  const body = ctx.createRadialGradient(c.x - c.r * 0.3, c.y - c.r * 0.35, c.r * 0.15, c.x, c.y, c.r);
  if (lit) {
    body.addColorStop(0, '#ffe9b0');
    body.addColorStop(0.7, '#f7c873');
    body.addColorStop(1, '#dd9a44');
  } else {
    body.addColorStop(0, '#f3e3bc');
    body.addColorStop(1, '#cbb27f');
  }
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
  // ribs
  ctx.strokeStyle = lit ? 'rgba(160,100,30,0.55)' : 'rgba(120,95,55,0.5)';
  ctx.lineWidth = 2;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.r * Math.cos(k * 1.2), c.r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(110,80,40,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  // cap and tassel
  ctx.fillStyle = '#8a5a2a';
  ctx.fillRect(c.x - 16, c.y - c.r - 8, 32, 10);
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(c.x, c.y + c.r); ctx.lineTo(c.x, c.y + c.r + 16); ctx.stroke();
  // the little flame, once lit
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 6, 9, 15 + Math.sin(t * 9) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLever(ctx, state) {
  // release lever on its iron base, right of the frame
  ctx.fillStyle = '#3a3f46';
  ctx.fillRect(1146, 566, 52, 34);
  ctx.fillStyle = '#565e68';
  ctx.fillRect(1152, 556, 40, 12);
  const angle = state.ended ? 0.85 : -0.5; // pulled down once launched
  ctx.save();
  ctx.translate(1172, 562);
  ctx.rotate(angle);
  ctx.strokeStyle = '#7d8894';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -62); ctx.stroke();
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath(); ctx.arc(0, -68, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBram(ctx, state, t) {
  const x = 648, feet = GROUND_Y;
  const breathe = Math.sin(t * 1.1) * 1.5;
  // staff with a small lantern, planted beside him
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 44, feet); ctx.lineTo(x + 40, feet - 168); ctx.stroke();
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(x + 30, feet - 186, 20, 24);
  ctx.fillStyle = '#ffca7a';
  ctx.fillRect(x + 35, feet - 180, 10, 12);
  // long coat
  ctx.fillStyle = '#37455c';
  ctx.beginPath();
  ctx.moveTo(x - 20, feet);
  ctx.lineTo(x - 14, feet - 108 + breathe);
  ctx.lineTo(x + 14, feet - 108 + breathe);
  ctx.lineTo(x + 20, feet);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3850';
  ctx.fillRect(x - 3, feet - 108 + breathe, 6, 104);
  // head, beard, hat
  ctx.fillStyle = '#d9a37e';
  ctx.beginPath(); ctx.arc(x, feet - 126 + breathe, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfd4d9';
  ctx.beginPath();
  ctx.moveTo(x - 10, feet - 116 + breathe);
  ctx.quadraticCurveTo(x, feet - 92 + breathe, x + 10, feet - 116 + breathe);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#54382a';
  ctx.fillRect(x - 19, feet - 140 + breathe, 38, 6);
  ctx.fillRect(x - 12, feet - 156 + breathe, 24, 17);
}

function drawWren(ctx, wren, t) {
  const x = wren.x, feet = GROUND_Y;
  const bob = wren.moving ? Math.abs(Math.sin(wren.walkPhase)) * 4 : Math.sin(t * 1.6) * 1.2;
  const y = feet - bob;
  const dir = wren.dir;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // legs, swinging while walking
  const swing = wren.moving ? Math.sin(wren.walkPhase) * 9 : 0;
  ctx.strokeStyle = '#2c3242';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-3, -34); ctx.lineTo(-3 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -34); ctx.lineTo(4 - swing, 0); ctx.stroke();
  // teal cloak
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(-15, 0 - 2);
  ctx.lineTo(-11, -78);
  ctx.quadraticCurveTo(0, -88, 11, -78);
  ctx.lineTo(15, -2);
  ctx.quadraticCurveTo(0, 4, -15, -2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#265c57';
  ctx.fillRect(-2, -78, 4, 74);
  // amber scarf
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(-9, -76); ctx.lineTo(10, -76); ctx.lineTo(7, -66); ctx.lineTo(-7, -66);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(6, -66, 5, 14);
  // head and hood
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(1, -92, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.arc(0, -94, 13, Math.PI * 0.95, Math.PI * 1.95);
  ctx.quadraticCurveTo(12, -84, 10, -80);
  ctx.lineTo(-10, -80);
  ctx.quadraticCurveTo(-12, -86, 0, -94);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c'; // hair fringe
  ctx.fillRect(-6, -97, 13, 4);
  ctx.restore();
}

function drawGulls(ctx, view, t) {
  ctx.strokeStyle = 'rgba(230,236,255,0.85)';
  ctx.lineWidth = 2.5;
  const draw = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y);
    ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y);
    ctx.stroke();
  };
  if (view.gullFlight > 0) {
    // scattered by the bell: a white spiral climbing away
    const p = view.gullFlight;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + p * 2.4;
      const r = 30 + p * 190 + i * 16;
      draw(140 + Math.cos(a) * r, 430 - p * 210 + Math.sin(a) * r * 0.4, 9 + Math.sin(t * 10 + i) * 2);
    }
  } else {
    draw(240, 120, 10);
    draw(310, 96, 8);
    draw(1080, 140, 9);
  }
}

// a soft breathing glow, drawn by main.js at the hovered hotspot's anchor
export function drawHotspotGlow(ctx, x, y, r, t) {
  const pulse = 0.75 + 0.25 * Math.sin(t * 4);
  ctx.strokeStyle = `rgba(255,224,150,${0.85 * pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, r * pulse, r * 0.62 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255,224,150,${0.10 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(x, y, r * pulse, r * 0.62 * pulse, 0, 0, Math.PI * 2);
  ctx.fill();
}
