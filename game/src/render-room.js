// The room itself, drawn fresh every frame on a 1280×720 canvas: foggy
// harbour window, timetable poster, ticket desk, coat, cat, and the great
// three-lock door. Hand-placed vector shapes only — no images, no network.

import { LOCKS, TIMETABLE } from './config.js';
import { state } from './state.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function drawRoom(ctx, t) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawPoster(ctx);
  drawClock(ctx, t);
  drawShelf(ctx);
  drawCoat(ctx);
  drawDesk(ctx, t);
  drawRugAndCat(ctx, t);
  drawDoor(ctx, t);
  drawLampGlow(ctx, t);
  drawDustAndMoths(ctx, t);
  drawVignette(ctx);
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#274b4a');
  wall.addColorStop(0.55, '#1d3d3f');
  wall.addColorStop(1, '#16302f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  // faded wallpaper stripes
  ctx.fillStyle = 'rgba(255,235,190,0.045)';
  for (let x = 24; x < 1280; x += 56) ctx.fillRect(x, 0, 22, 470);
  // small diamond pattern, barely there
  ctx.fillStyle = 'rgba(255,220,160,0.05)';
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 22; col++) {
      const x = 40 + col * 58 + (row % 2) * 29;
      const y = 46 + row * 64;
      ctx.beginPath();
      ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y);
      ctx.fill();
    }
  }
  // wainscot
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 468, 1280, 92);
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(0, 468, 1280, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 30; x < 1280; x += 118) ctx.strokeRect(x, 486, 92, 58);
  // ceiling beam and pipe
  ctx.fillStyle = '#1c140d';
  ctx.fillRect(0, 0, 1280, 26);
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(0, 26, 1280, 5);
  ctx.strokeStyle = '#5d4a33';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(884, 44); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,150,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 41); ctx.lineTo(884, 41); ctx.stroke();
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#4a3421');
  floor.addColorStop(1, '#2c1e12');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, 560);
    ctx.lineTo(640 + i * 150, 720);
    ctx.stroke();
  }
  for (const y of [584, 616, 656, 704]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,110,0.06)';
  for (let i = 0; i < 46; i++) {
    ctx.fillRect(seeded(i) * 1280, 566 + seeded(i + 90) * 146, 26 + seeded(i + 7) * 60, 2);
  }
}

function drawWindow(ctx, t) {
  const x = 78, y = 74, w = 238, h = 292;
  // frame
  ctx.fillStyle = '#241a10';
  roundRect(ctx, x - 12, y - 12, w + 24, h + 24, 10); ctx.fill();
  ctx.save();
  roundRect(ctx, x, y, w, h, 6); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0e2438');
  sky.addColorStop(0.55, '#1d4258');
  sky.addColorStop(0.72, '#2c5a66');
  sky.addColorStop(1, '#12303e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // stars through thinning fog
  ctx.fillStyle = 'rgba(255,246,220,0.8)';
  for (let i = 0; i < 40; i++) {
    const sx = x + seeded(i + 300) * w;
    const sy = y + seeded(i + 400) * h * 0.5;
    ctx.globalAlpha = 0.25 + seeded(i) * 0.6;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon with halo
  const mx = x + 168, my = y + 64;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 86);
  halo.addColorStop(0, 'rgba(255,240,200,0.5)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f7e8bd';
  ctx.beginPath(); ctx.arc(mx, my, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,130,0.5)';
  for (const [cx, cy, r] of [[-8, -4, 6], [9, 8, 4.5], [2, -13, 3.5]]) {
    ctx.beginPath(); ctx.arc(mx + cx, my + cy, r, 0, Math.PI * 2); ctx.fill();
  }
  // far headland and lighthouse
  ctx.fillStyle = '#0c2230';
  ctx.beginPath();
  ctx.moveTo(x, y + 208);
  ctx.quadraticCurveTo(x + 70, y + 172, x + 138, y + 202);
  ctx.quadraticCurveTo(x + 196, y + 224, x + w, y + 210);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.fill();
  const lx = x + 196, ly = y + 150;
  ctx.fillStyle = '#d8cdb4';
  ctx.beginPath();
  ctx.moveTo(lx - 8, ly + 58); ctx.lineTo(lx - 5, ly); ctx.lineTo(lx + 5, ly); ctx.lineTo(lx + 8, ly + 58);
  ctx.fill();
  ctx.fillStyle = '#a63d2e';
  ctx.fillRect(lx - 6.5, ly + 16, 13, 10);
  ctx.fillRect(lx - 7.5, ly + 36, 15, 10);
  const beamSwing = Math.sin(t * 0.35) * 0.5;
  ctx.save();
  ctx.translate(lx, ly - 4);
  ctx.rotate(beamSwing);
  const beam = ctx.createLinearGradient(0, 0, -190, 0);
  beam.addColorStop(0, 'rgba(255,236,180,0.55)');
  beam.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-190, -26); ctx.lineTo(-190, 30);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(lx, ly - 4, 5, 0, Math.PI * 2); ctx.fill();
  // harbour water with moon glitter
  ctx.fillStyle = 'rgba(16,52,68,0.85)';
  ctx.fillRect(x, y + 226, w, h - 226);
  ctx.strokeStyle = 'rgba(255,232,180,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const wy = y + 234 + i * 3.6;
    const wob = Math.sin(t * 1.6 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(mx - 26 + wob + seeded(i) * 14, wy);
    ctx.lineTo(mx + 8 + wob + seeded(i + 50) * 22, wy);
    ctx.stroke();
  }
  // the ferry that already left, small and lit
  const fx = x + 44 + Math.sin(t * 0.22) * 5, fy = y + 214 + Math.sin(t * 1.1) * 1.6;
  ctx.fillStyle = '#1d4258';
  ctx.beginPath();
  ctx.moveTo(fx - 30, fy); ctx.lineTo(fx + 34, fy); ctx.lineTo(fx + 24, fy + 11); ctx.lineTo(fx - 20, fy + 11);
  ctx.fill();
  ctx.fillRect(fx - 18, fy - 13, 40, 13);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 5; i++) ctx.fillRect(fx - 14 + i * 8, fy - 9, 4.5, 5);
  ctx.fillStyle = '#1d4258';
  ctx.fillRect(fx + 12, fy - 24, 6, 12);
  // drifting fog banks
  ctx.fillStyle = 'rgba(205,225,225,0.16)';
  for (let i = 0; i < 4; i++) {
    const fogX = x + ((t * (7 + i * 3) + i * 130) % (w + 220)) - 110;
    const fogY = y + 120 + i * 44;
    ctx.beginPath();
    ctx.ellipse(fogX, fogY, 96, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(fogX + 52, fogY + 7, 70, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // rain streaks on the glass
  ctx.strokeStyle = 'rgba(200,230,235,0.28)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const rx = x + seeded(i + 700) * w;
    const ry = y + ((seeded(i + 800) * h + t * (26 + seeded(i) * 30)) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 13); ctx.stroke();
  }
  ctx.restore();
  // muntins and sill
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h * 0.46, w, 8);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 18, y + h + 10, w + 36, 12);
  // potted fern on the sill
  ctx.fillStyle = '#8a4a30';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + h + 10); ctx.lineTo(x + 28, y + h - 18); ctx.lineTo(x + 58, y + h - 18); ctx.lineTo(x + 64, y + h + 10);
  ctx.fill();
  ctx.strokeStyle = '#3f7a4a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    ctx.beginPath();
    ctx.moveTo(x + 43, y + h - 18);
    ctx.quadraticCurveTo(x + 43 + Math.cos(a) * 26, y + h - 44, x + 43 + Math.cos(a) * 40, y + h - 30 + Math.abs(i - 3) * 6);
    ctx.stroke();
  }
}

export function drawPoster(ctx) {
  const x = 356, y = 82, w = 182, h = 258;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.012);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, 5, 7, w, h, 4); ctx.fill();
  const paper = ctx.createLinearGradient(0, 0, 0, h);
  paper.addColorStop(0, '#efe0ba');
  paper.addColorStop(1, '#ddc491');
  ctx.fillStyle = paper;
  roundRect(ctx, 0, 0, w, h, 4); ctx.fill();
  ctx.strokeStyle = '#8a6b3a';
  ctx.lineWidth = 2;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.fillStyle = '#43351c';
  ctx.textAlign = 'center';
  ctx.font = '800 19px Georgia, serif';
  ctx.fillText('LAST FERRY', w / 2, 42);
  ctx.font = '700 11px Georgia, serif';
  ctx.fillStyle = '#7a5c2e';
  ctx.fillText('· TIMETABLE ·', w / 2, 62);
  ctx.strokeStyle = '#8a6b3a';
  ctx.beginPath(); ctx.moveTo(24, 74); ctx.lineTo(w - 24, 74); ctx.stroke();
  TIMETABLE.forEach((row, i) => {
    const ry = 108 + i * 46;
    ctx.textAlign = 'left';
    ctx.font = '800 24px Georgia, serif';
    ctx.fillStyle = row.sailed ? '#43351c' : '#a63d2e';
    ctx.fillText(row.time, 22, ry);
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(row.boat, 104, ry - 2);
    if (!row.sailed) {
      ctx.strokeStyle = '#a63d2e';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(18, ry - 8); ctx.lineTo(w - 18, ry - 8); ctx.stroke();
      ctx.font = '800 10px Georgia, serif';
      ctx.fillStyle = '#a63d2e';
      ctx.fillText('CANCELLED — FOG', 22, ry + 16);
    } else if (state.lampLit) {
      // lamplight picks out the keeper's red pencil circles on the minutes
      ctx.strokeStyle = 'rgba(166,61,46,0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(72, ry - 8, 21, 15, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  ctx.textAlign = 'center';
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = state.lampLit ? '#5c4a26' : 'rgba(92,74,38,0.45)';
  ctx.fillText(state.lampLit ? 'count only boats that sailed…' : '— mind the fog —', w / 2, h - 24);
  // pin
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath(); ctx.arc(w / 2, 12, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawClock(ctx, t) {
  const cx = 627, cy = 125, r = 56;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(cx + 4, cy + 6, r + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#43351c';
  ctx.font = '800 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = i * Math.PI / 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 15), cy + Math.sin(a) * (r - 15));
  });
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.fillRect(cx + Math.cos(a) * (r - 6) - 1.2, cy + Math.sin(a) * (r - 6) - 1.2, 2.4, 2.4);
  }
  // stopped at 11:10 — the fog boat's hour; second hand twitches, stuck
  const hourA = ((11 + 10 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (10 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c2118';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 30, cy + Math.sin(hourA) * 30); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 44, cy + Math.sin(minA) * 44); ctx.stroke();
  const twitch = Math.sin(t * 9) * 0.02 * (Math.sin(t * 0.7) > 0.92 ? 1 : 0.15);
  ctx.strokeStyle = '#a63d2e';
  ctx.lineWidth = 2;
  const secA = -Math.PI / 2 + twitch;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(secA) * 47, cy + Math.sin(secA) * 47); ctx.stroke();
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.textBaseline = 'alphabetic';
}

function drawShelf(ctx) {
  const x = 700, y = 196;
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(x, y, 168, 10);
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(x, y, 168, 3);
  const jars = [
    { dx: 8, w: 34, h: 52, c: 'rgba(150,200,190,0.5)', lid: '#8a6b3a' },
    { dx: 50, w: 28, h: 40, c: 'rgba(230,190,120,0.55)', lid: '#a63d2e' },
    { dx: 86, w: 38, h: 58, c: 'rgba(170,190,230,0.45)', lid: '#5d4a33' },
  ];
  for (const jar of jars) {
    ctx.fillStyle = jar.c;
    roundRect(ctx, x + jar.dx, y - jar.h, jar.w, jar.h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + jar.dx + 5, y - jar.h + 6, 5, jar.h - 14);
    ctx.fillStyle = jar.lid;
    ctx.fillRect(x + jar.dx + 2, y - jar.h - 8, jar.w - 4, 9);
  }
  // brass hand-bell
  const bx = x + 146, by = y;
  const bellGrad = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0);
  bellGrad.addColorStop(0, '#8a6b3a');
  bellGrad.addColorStop(0.5, '#e8c476');
  bellGrad.addColorStop(1, '#8a6b3a');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(bx - 17, by);
  ctx.quadraticCurveTo(bx - 15, by - 26, bx, by - 30);
  ctx.quadraticCurveTo(bx + 15, by - 26, bx + 17, by);
  ctx.fill();
  ctx.fillStyle = '#5d4a33';
  ctx.fillRect(bx - 2.5, by - 44, 5, 15);
  ctx.beginPath(); ctx.arc(bx, by - 46, 4.5, 0, Math.PI * 2); ctx.fill();
  // stacked ticket books
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(x + 4, y + 12, 62, 9);
  ctx.fillStyle = '#2e5a5e';
  ctx.fillRect(x + 10, y + 21, 54, 9);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(x + 16, y + 30, 46, 8);
}

function drawCoat(ctx) {
  const x = 104;
  // stand
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, 352); ctx.lineTo(x, 632); ctx.stroke();
  ctx.lineWidth = 6;
  for (const dx of [-38, 0, 38]) {
    ctx.beginPath(); ctx.moveTo(x, 624); ctx.lineTo(x + dx, 644); ctx.stroke();
  }
  for (const a of [-0.7, 0, 0.7]) {
    ctx.beginPath();
    ctx.moveTo(x, 366);
    ctx.quadraticCurveTo(x + Math.sin(a) * 44, 352, x + Math.sin(a) * 52, 336);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath(); ctx.arc(x, 344, 7, 0, Math.PI * 2); ctx.fill();
  // keeper's oilskin coat
  const coat = ctx.createLinearGradient(x - 56, 0, x + 56, 0);
  coat.addColorStop(0, '#5c4a1e');
  coat.addColorStop(0.5, '#7d6527');
  coat.addColorStop(1, '#4c3c18');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 20, 372);
  ctx.quadraticCurveTo(x, 358, x + 20, 372);
  ctx.quadraticCurveTo(x + 52, 392, x + 48, 470);
  ctx.lineTo(x + 54, 596);
  ctx.quadraticCurveTo(x, 612, x - 54, 596);
  ctx.lineTo(x - 48, 470);
  ctx.quadraticCurveTo(x - 52, 392, x - 20, 372);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, 384); ctx.lineTo(x, 600); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x + 10, 420 + i * 40, 4, 0, Math.PI * 2); ctx.fill();
  }
  // collar and scarf
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath();
  ctx.moveTo(x - 24, 376); ctx.quadraticCurveTo(x, 396, x + 24, 376);
  ctx.lineTo(x + 16, 430); ctx.lineTo(x - 4, 442); ctx.lineTo(x - 12, 404);
  ctx.fill();
  // the pocket — searched or not, it bulges a little
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRect(ctx, x - 44, 506, 40, 44, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 44, 506, 40, 44);
  if (!state.found.coat) {
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(x - 24, 506);
    ctx.rotate(-0.16);
    ctx.fillRect(-13, -13, 26, 15);
    ctx.fillStyle = '#a63d2e';
    ctx.fillRect(-13, -13, 26, 4);
    ctx.restore();
  }
  // sou'wester hat on a hook
  ctx.fillStyle = '#6b5620';
  ctx.beginPath(); ctx.ellipse(x + 54, 352, 34, 9, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 54, 350, 19, Math.PI, 0); ctx.fill();
}

function drawDesk(ctx, t) {
  const x = 318, y = 452, w = 392;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, 632, w / 2 + 16, 17, 0, 0, Math.PI * 2); ctx.fill();
  // body
  const wood = ctx.createLinearGradient(0, y, 0, 624);
  wood.addColorStop(0, '#5a3d22');
  wood.addColorStop(1, '#3c2814');
  ctx.fillStyle = wood;
  ctx.fillRect(x + 12, y + 18, w - 24, 150);
  ctx.fillStyle = '#6e4c2a';
  roundRect(ctx, x, y, w, 24, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,150,0.28)';
  ctx.fillRect(x, y, w, 3);
  // legs
  ctx.fillStyle = '#2e1e0f';
  ctx.fillRect(x + 20, 596, 18, 34);
  ctx.fillRect(x + w - 38, 596, 18, 34);
  // side cupboard with slats
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 30, y + 44, 108, 104);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 38, y + 66 + i * 22); ctx.lineTo(x + 130, y + 66 + i * 22); ctx.stroke();
  }
  // the drawer — shut, or slid open with its secrets gone
  const dx = 468, dy = 492, dw = 196, dh = 74;
  if (state.drawerOpen) {
    ctx.fillStyle = '#241708';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = '#7d5a33';
    ctx.beginPath();
    ctx.moveTo(dx - 6, dy + dh + 16);
    ctx.lineTo(dx + 18, dy + dh - 8);
    ctx.lineTo(dx + dw - 18, dy + dh - 8);
    ctx.lineTo(dx + dw + 6, dy + dh + 16);
    ctx.fill();
    ctx.fillStyle = '#93703f';
    ctx.fillRect(dx - 6, dy + dh + 16, dw + 12, 34);
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(dx + dw / 2, dy + dh + 30);
    ctx.rotate(-0.03);
    ctx.fillRect(-52, -10, 104, 22);
    ctx.fillStyle = '#7a5c2e';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('moth · moon · bell', 0, 4);
    ctx.restore();
  } else {
    ctx.fillStyle = '#66452a';
    roundRect(ctx, dx, dy, dw, dh, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(dx + 10, dy + 10, dw - 20, dh - 20);
    // drawer keyhole plate
    ctx.fillStyle = '#c8a24a';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh / 2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241708';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh / 2 - 3, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(dx + dw / 2 - 2.4, dy + dh / 2 - 2, 4.8, 10);
  }
  // papers, ledger, ticket punch on top
  ctx.fillStyle = '#e8dcc0';
  ctx.save(); ctx.translate(486, 446); ctx.rotate(-0.06); ctx.fillRect(-52, -8, 104, 15); ctx.restore();
  ctx.fillStyle = '#dcc491';
  ctx.save(); ctx.translate(500, 440); ctx.rotate(0.09); ctx.fillRect(-44, -7, 88, 13); ctx.restore();
  ctx.fillStyle = '#7a3b2e';
  roundRect(ctx, 636, 428, 62, 24, 3); ctx.fill();
  ctx.fillStyle = '#e8c476';
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LEDGER', 667, 443);
  // ink bottle and pen
  ctx.fillStyle = '#14262e';
  roundRect(ctx, 446, 424, 20, 26, 4); ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(458, 450); ctx.lineTo(492, 432); ctx.stroke();
  drawLamp(ctx, t);
  drawTeapot(ctx, t);
}

function drawLamp(ctx, t) {
  const x = 392, baseY = 452;
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath(); ctx.ellipse(x, baseY, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8834a';
  ctx.beginPath();
  ctx.moveTo(x - 17, baseY);
  ctx.quadraticCurveTo(x - 20, baseY - 30, x - 8, baseY - 38);
  ctx.lineTo(x + 8, baseY - 38);
  ctx.quadraticCurveTo(x + 20, baseY - 30, x + 17, baseY);
  ctx.fill();
  ctx.fillStyle = '#5d4a33';
  ctx.fillRect(x - 6, baseY - 48, 12, 11);
  // glass chimney
  ctx.fillStyle = state.lampLit ? 'rgba(255,205,130,0.32)' : 'rgba(190,220,225,0.2)';
  ctx.beginPath();
  ctx.moveTo(x - 11, baseY - 48);
  ctx.quadraticCurveTo(x - 15, baseY - 78, x - 8, baseY - 96);
  ctx.lineTo(x + 8, baseY - 96);
  ctx.quadraticCurveTo(x + 15, baseY - 78, x + 11, baseY - 48);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.4)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (state.lampLit) {
    const flicker = Math.sin(t * 11) * 1.6 + Math.sin(t * 23 + 1) * 1.1;
    const flame = ctx.createRadialGradient(x, baseY - 62, 2, x, baseY - 62, 26);
    flame.addColorStop(0, 'rgba(255,246,210,0.95)');
    flame.addColorStop(0.4, 'rgba(255,190,90,0.85)');
    flame.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(x + flicker * 0.4, baseY - 64, 13, 24 + flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.ellipse(x + flicker * 0.4, baseY - 58, 4.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTeapot(ctx, t) {
  const x = 606, y = 452;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
  const pot = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  pot.addColorStop(0, '#2e5a5e');
  pot.addColorStop(0.5, '#47858a');
  pot.addColorStop(1, '#23484c');
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.ellipse(x, y - 24, 40, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  // spout and handle
  ctx.strokeStyle = '#2e5a5e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 32);
  ctx.quadraticCurveTo(x - 58, y - 44, x - 56, y - 60);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(x + 42, y - 28, 17, -1.2, 1.2);
  ctx.stroke();
  // lid, ajar once searched
  ctx.save();
  ctx.translate(x, y - 50);
  ctx.rotate(state.found.teapot ? -0.5 : 0);
  ctx.fillStyle = '#35686e';
  ctx.beginPath(); ctx.ellipse(0, 0, 19, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath(); ctx.arc(0, -7, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (!state.found.teapot) {
    // a glint where the lid doesn't quite sit
    const glint = 0.5 + Math.sin(t * 2.4) * 0.5;
    ctx.fillStyle = `rgba(255,230,160,${0.35 + glint * 0.5})`;
    ctx.beginPath(); ctx.arc(x + 15, y - 48, 3, 0, Math.PI * 2); ctx.fill();
  }
  // enamel mug beside it
  ctx.fillStyle = '#d8cdb4';
  roundRect(ctx, x + 52, y - 26, 26, 26, 4); ctx.fill();
  ctx.strokeStyle = '#d8cdb4';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 82, y - 13, 8, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#a63d2e';
  ctx.fillRect(x + 52, y - 26, 26, 5);
}

function drawRugAndCat(ctx, t) {
  // rug
  ctx.save();
  ctx.translate(418, 646);
  ctx.transform(1, 0, -0.18, 0.42, 0, 0);
  ctx.fillStyle = '#6e2f28';
  roundRect(ctx, -170, -52, 340, 104, 10); ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 4;
  ctx.strokeRect(-152, -38, 304, 76);
  ctx.strokeStyle = 'rgba(232,196,118,0.55)';
  ctx.lineWidth = 2.5;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 42, -24); ctx.lineTo(i * 42 + 17, 0); ctx.lineTo(i * 42, 24); ctx.lineTo(i * 42 - 17, 0);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  // the office cat, asleep on her stool by the door
  ctx.fillStyle = '#2e2013';
  ctx.beginPath(); ctx.ellipse(798, 602, 74, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath(); ctx.ellipse(798, 596, 74, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2e2013';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const dx of [-52, 52]) {
    ctx.beginPath(); ctx.moveTo(798 + dx, 602); ctx.lineTo(798 + dx * 1.18, 648); ctx.stroke();
  }
  ctx.fillStyle = '#6e2f28';
  ctx.beginPath(); ctx.ellipse(798, 594, 62, 10, 0, 0, Math.PI * 2); ctx.fill();
  const cx = 798, cy = 566;
  const breathe = Math.sin(t * 1.7) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 22, 84, 13, 0, 0, Math.PI * 2); ctx.fill();
  const fur = ctx.createLinearGradient(cx - 70, 0, cx + 70, 0);
  fur.addColorStop(0, '#b06a2e');
  fur.addColorStop(0.55, '#d18a3e');
  fur.addColorStop(1, '#9a5a26');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy + breathe * 0.3, 72, 30 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes
  ctx.strokeStyle = 'rgba(90,48,16,0.55)';
  ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 24, cy - 4, 26, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  }
  // head tucked on paws
  ctx.fillStyle = '#d18a3e';
  ctx.beginPath(); ctx.arc(cx - 58, cy - 8 + breathe * 0.4, 27, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx - 58 + s * 20, cy - 28);
    ctx.lineTo(cx - 58 + s * 26, cy - 46);
    ctx.lineTo(cx - 58 + s * 4, cy - 34);
    ctx.fill();
    ctx.fillStyle = '#e8a8a0';
    ctx.beginPath();
    ctx.moveTo(cx - 58 + s * 17, cy - 31);
    ctx.lineTo(cx - 58 + s * 21, cy - 41);
    ctx.lineTo(cx - 58 + s * 8, cy - 33);
    ctx.fill();
    ctx.fillStyle = '#d18a3e';
  }
  // closed eyes, or open and unimpressed
  ctx.strokeStyle = '#43351c';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  if (state.catAwake) {
    ctx.fillStyle = '#2c4a2e';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx - 58 + s * 11, cy - 10, 4.6, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx - 58 + s * 11, cy - 12, 6, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // floating z's
    ctx.fillStyle = 'rgba(220,235,235,0.75)';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    const drift = (t * 9) % 34;
    ctx.globalAlpha = 1 - drift / 40;
    ctx.fillText('z', cx - 86, cy - 40 - drift);
    ctx.globalAlpha = 1 - ((drift + 17) % 34) / 40;
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText('z', cx - 96, cy - 52 - ((drift + 17) % 34));
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath();
  ctx.moveTo(cx - 62, cy - 1); ctx.lineTo(cx - 54, cy - 1); ctx.lineTo(cx - 58, cy + 3);
  ctx.fill();
  // tail curled round, tip flicking
  ctx.strokeStyle = '#b06a2e';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx + 64, cy + 12);
  ctx.quadraticCurveTo(cx + 96, cy + 26, cx + 52, cy + 30);
  ctx.stroke();
  ctx.strokeStyle = '#8a4f20';
  ctx.lineWidth = 12;
  const flick = Math.sin(t * 2.2) * 5;
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy + 30);
  ctx.quadraticCurveTo(cx + 30, cy + 32, cx + 18, cy + 24 + flick);
  ctx.stroke();
  // paws
  ctx.fillStyle = '#e0a050';
  ctx.beginPath(); ctx.ellipse(cx - 44, cy + 24, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 12, cy + 26, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawDoor(ctx, t) {
  const x = 884, y = 58, w = 312, h = 584;
  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 3 * state.shake : 0;
  // stone surround
  ctx.fillStyle = '#20262a';
  roundRect(ctx, x - 16, y - 16, w + 32, h + 22, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.strokeRect(x - 16, y - 16 + i * 100, 16, 100);
    ctx.strokeRect(x + w, y - 16 + i * 100, 16, 100);
  }
  // dawn light spilling through as the door opens
  if (state.doorOpen > 0) {
    const glow = ctx.createLinearGradient(x, 0, x + w, 0);
    glow.addColorStop(0, 'rgba(255,214,150,0.95)');
    glow.addColorStop(0.6, 'rgba(255,190,120,0.75)');
    glow.addColorStop(1, 'rgba(190,220,225,0.85)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    // harbour dawn silhouette in the opening
    ctx.fillStyle = 'rgba(70,90,100,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.72);
    ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.6, x + w, y + h * 0.7);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,205,0.95)';
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.34, 34, 0, Math.PI * 2); ctx.fill();
    // gulls
    ctx.strokeStyle = 'rgba(60,70,80,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const gx = x + 50 + i * 62 + Math.sin(t * 0.8 + i * 2) * 8;
      const gy = y + 90 + i * 34 + Math.cos(t + i) * 5;
      const flap = Math.sin(t * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(gx - 11, gy + flap);
      ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 11, gy + flap);
      ctx.stroke();
    }
    // dawn harbour: water, the returning ferry, sun glitter
    ctx.fillStyle = 'rgba(90,130,140,0.65)';
    ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
    ctx.strokeStyle = 'rgba(255,240,205,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 9; i++) {
      const wy = y + h * 0.8 + i * 13;
      const wob = Math.sin(t * 1.8 + i * 2.1) * 9;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.56 + wob, wy);
      ctx.lineTo(x + w * 0.8 + wob, wy);
      ctx.stroke();
    }
    const dfx = x + w * 0.34, dfy = y + h * 0.76;
    ctx.fillStyle = 'rgba(52,66,74,0.9)';
    ctx.beginPath();
    ctx.moveTo(dfx - 52, dfy); ctx.lineTo(dfx + 58, dfy); ctx.lineTo(dfx + 42, dfy + 17); ctx.lineTo(dfx - 36, dfy + 17);
    ctx.fill();
    ctx.fillRect(dfx - 32, dfy - 22, 68, 22);
    ctx.fillRect(dfx + 20, dfy - 40, 10, 20);
    ctx.fillStyle = 'rgba(255,236,190,0.95)';
    for (let i = 0; i < 6; i++) ctx.fillRect(dfx - 26 + i * 11, dfy - 16, 6, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(dfx - 58, dfy + 20); ctx.lineTo(dfx - 104, dfy + 30); ctx.stroke();
    const spill = ctx.createLinearGradient(x, 0, x - 260, 0);
    spill.addColorStop(0, 'rgba(255,205,140,0.34)');
    spill.addColorStop(1, 'rgba(255,205,140,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y);
    ctx.lineTo(x - 260, y + h + 60);
    ctx.fill();
  }
  // the door leaf itself, swinging toward the viewer-left as it opens
  ctx.save();
  ctx.translate(x + shakeX, y);
  const swing = state.doorOpen;
  ctx.transform(1 - swing * 0.82, swing * 0.05, 0, 1, 0, 0);
  const leaf = ctx.createLinearGradient(0, 0, w, 0);
  leaf.addColorStop(0, '#1e4a4e');
  leaf.addColorStop(0.5, '#2a5f63');
  leaf.addColorStop(1, '#173a3e');
  ctx.fillStyle = leaf;
  ctx.fillRect(0, 0, w, h);
  // planks and iron bands
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(i * w / 5, 0); ctx.lineTo(i * w / 5, h); ctx.stroke();
  }
  ctx.fillStyle = '#22282c';
  for (const by of [26, h - 52]) ctx.fillRect(0, by, w, 26);
  ctx.fillStyle = '#3d464e';
  for (const by of [26, h - 52]) {
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(26 + i * 44, by + 13, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // porthole with brass rim, fog beyond
  const px = w * 0.58, py = 108;
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath(); ctx.arc(px, py, 47, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath(); ctx.arc(px, py, 42, 0, Math.PI * 2); ctx.fill();
  const portSky = ctx.createLinearGradient(0, py - 36, 0, py + 36);
  portSky.addColorStop(0, state.doorOpen > 0.4 ? '#f2d9a8' : '#274b5e');
  portSky.addColorStop(1, state.doorOpen > 0.4 ? '#e8b87e' : '#16303e');
  ctx.fillStyle = portSky;
  ctx.beginPath(); ctx.arc(px, py, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,235,235,0.35)';
  ctx.beginPath(); ctx.ellipse(px - 8, py + 14, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4a33';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    ctx.beginPath(); ctx.arc(px + Math.cos(a) * 42, py + Math.sin(a) * 42, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // painted sign
  ctx.fillStyle = 'rgba(240,223,186,0.92)';
  ctx.font = '800 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FERRY OFFICE', w * 0.58, 196);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = 'rgba(240,223,186,0.7)';
  ctx.fillText('no sailings in fog', w * 0.58, 216);
  // handle wheel on the right
  const hx = w - 52, hy = h * 0.52;
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(hx, hy, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + state.doorOpen * 2.4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(a) * 30, hy + Math.sin(a) * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // locks ride on the frame edge, always readable
  for (const lock of LOCKS) drawLock(ctx, lock, t);
}

function drawLock(ctx, lock, t) {
  const open = state.locksOpen[lock.id];
  const pop = open ? Math.max(0, 1 - (performance.now() - state.lockOpenedAt[lock.id]) / 450) : 0;
  const x = lock.x - 46, y = lock.y - 59, w = 92, h = 118;
  ctx.save();
  ctx.translate(0, -pop * 7);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x + 4, y + 6, w, h, 12); ctx.fill();
  const plate = ctx.createLinearGradient(x, y, x, y + h);
  if (open) {
    plate.addColorStop(0, '#2e6b4a');
    plate.addColorStop(1, '#1d4a32');
  } else {
    plate.addColorStop(0, '#3a4248');
    plate.addColorStop(1, '#22282c');
  }
  ctx.fillStyle = plate;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = open ? '#7ee2a8' : 'rgba(200,162,74,0.75)';
  ctx.lineWidth = 2.2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  // brass name plate
  ctx.fillStyle = '#c8a24a';
  roundRect(ctx, x + 7, y + 7, w - 14, 21, 5); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.font = '800 10.5px "Avenir Next", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${lock.numeral} · ${{ keypad: 'KEYPAD', key: 'KEY', dial: 'DIAL' }[lock.id]}`, lock.x, y + 21.5);
  if (lock.id === 'keypad') drawKeypadFace(ctx, lock, open);
  if (lock.id === 'key') drawKeyFace(ctx, lock, open);
  if (lock.id === 'dial') drawDialFace(ctx, lock, open, t);
  // status lamp and word, in their own row at the foot of the plate
  const pulse = open ? 1 : 0.55 + Math.sin(t * 2.6 + lock.y) * 0.3;
  ctx.fillStyle = open ? `rgba(126,226,168,${pulse})` : `rgba(232,110,90,${pulse})`;
  ctx.beginPath(); ctx.arc(lock.x - 26, y + h - 12, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = open ? '#d8ffe8' : '#ffd9d2';
  ctx.font = '800 10px "Avenir Next", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(open ? 'OPEN' : 'LOCKED', lock.x - 16, y + h - 8.5);
  ctx.textAlign = 'center';
  ctx.restore();
}

function drawKeypadFace(ctx, lock, open) {
  const x = lock.x - 30, y = lock.y - 27;
  ctx.fillStyle = '#08161a';
  roundRect(ctx, x, y, 60, 21, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,200,0.45)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, 60, 21, 5); ctx.stroke();
  ctx.font = '800 15px "Avenir Next", sans-serif';
  ctx.textAlign = 'center';
  const shown = open ? '0542' : state.keypadEntry.padEnd(4, '·');
  ctx.fillStyle = open ? '#7ee2a8' : '#9fe8cf';
  ctx.fillText(shown.split('').join(' '), lock.x, y + 15.5);
  // nine little keys
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = lock.x - 24 + c * 24, ky = lock.y + 4 + r * 15;
      ctx.fillStyle = open ? 'rgba(126,226,168,0.3)' : 'rgba(255,180,94,0.28)';
      roundRect(ctx, kx - 9, ky - 6, 18, 12, 3.5); ctx.fill();
      ctx.fillStyle = '#f3e6c8';
      ctx.font = '700 9.5px "Avenir Next", sans-serif';
      ctx.fillText(String(r * 3 + c + 1), kx, ky + 3.5);
    }
  }
}

function drawKeyFace(ctx, lock, open) {
  const cx = lock.x, cy = lock.y + 3;
  const brass = ctx.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, 30);
  brass.addColorStop(0, '#f0d48a');
  brass.addColorStop(0.6, '#c8a24a');
  brass.addColorStop(1, '#8a6b3a');
  ctx.fillStyle = brass;
  ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d4a33';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 20.5, 0, Math.PI * 2); ctx.stroke();
  // keyhole, or the brass key left turned in it
  ctx.fillStyle = '#1c1408';
  ctx.beginPath(); ctx.arc(cx, cy - 6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 2); ctx.lineTo(cx + 5, cy - 2); ctx.lineTo(cx + 8, cy + 17); ctx.lineTo(cx - 8, cy + 17);
  ctx.fill();
  if (open) {
    ctx.save();
    ctx.translate(cx, cy - 4);
    ctx.rotate(0.65);
    ctx.strokeStyle = '#e8c476';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -44, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawDialFace(ctx, lock, open, t) {
  // three symbol windows, top ring to bottom — readable at a glance
  const glyphs = ['🦋', '☾', '🔔', '≋', '★', '⚷'];
  const names = ['MOTH', 'MOON', 'BELL', 'WAVE', 'STAR', 'KEY'];
  state.dialRings.forEach((idx, ring) => {
    const cy = lock.y - 17 + ring * 24;
    ctx.fillStyle = '#141c20';
    roundRect(ctx, lock.x - 34, cy - 10.5, 68, 21, 7); ctx.fill();
    ctx.strokeStyle = open ? 'rgba(126,226,168,0.8)' : 'rgba(200,162,74,0.7)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, lock.x - 34, cy - 10.5, 68, 21, 7); ctx.stroke();
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyphs[idx], lock.x - 18, cy + 0.5);
    ctx.font = '800 10px "Avenir Next", sans-serif';
    ctx.fillStyle = open ? '#a8ecc4' : '#ffd9a0';
    ctx.textAlign = 'left';
    ctx.fillText(names[idx], lock.x - 4, cy + 0.5);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
  });
  if (state.crankFitted && !open) {
    ctx.save();
    ctx.translate(lock.x + 38, lock.y + 34);
    ctx.rotate(Math.sin(t * 1.4) * 0.1);
    ctx.strokeStyle = '#e8c476';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, 8); ctx.lineTo(10, 18); ctx.stroke();
    ctx.fillStyle = '#8a6b3a';
    ctx.beginPath(); ctx.arc(10, 21, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawLampGlow(ctx, t) {
  if (!state.lampLit) {
    // cold room: a blue hush from the window only
    const hush = ctx.createRadialGradient(200, 220, 60, 200, 220, 620);
    hush.addColorStop(0, 'rgba(120,180,210,0.13)');
    hush.addColorStop(1, 'rgba(120,180,210,0)');
    ctx.fillStyle = hush;
    ctx.fillRect(0, 0, 1280, 720);
    return;
  }
  const flicker = 1 + Math.sin(t * 9.3) * 0.025 + Math.sin(t * 23) * 0.015;
  const glow = ctx.createRadialGradient(392, 392, 30, 392, 392, 560 * flicker);
  glow.addColorStop(0, 'rgba(255,196,110,0.34)');
  glow.addColorStop(0.45, 'rgba(255,170,90,0.16)');
  glow.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 720);
  const core = ctx.createRadialGradient(392, 392, 4, 392, 392, 130);
  core.addColorStop(0, 'rgba(255,226,170,0.4)');
  core.addColorStop(1, 'rgba(255,226,170,0)');
  ctx.fillStyle = core;
  ctx.fillRect(220, 220, 360, 360);
}

function drawDustAndMoths(ctx, t) {
  ctx.fillStyle = 'rgba(255,238,205,0.5)';
  for (let i = 0; i < 34; i++) {
    const x = (seeded(i + 900) * 1280 + t * (4 + seeded(i) * 7)) % 1280;
    const y = 60 + seeded(i + 950) * 520 + Math.sin(t * 0.7 + i) * 9;
    ctx.globalAlpha = 0.1 + seeded(i + 3) * 0.3;
    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!state.lampLit) return;
  // moths around the lamp — the first symbol, hiding in plain sight
  for (let i = 0; i < 3; i++) {
    const a = t * (1.5 + i * 0.45) + i * 2.2;
    const r = 52 + i * 26 + Math.sin(t * 2.1 + i) * 12;
    const mx = 392 + Math.cos(a) * r;
    const my = 388 + Math.sin(a * 1.3) * r * 0.55;
    const flap = Math.sin(t * 26 + i * 3) * 0.75;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.cos(a) * 0.5);
    ctx.fillStyle = 'rgba(238,224,196,0.92)';
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      ctx.rotate(-0.5 - flap * 0.55);
      ctx.beginPath(); ctx.ellipse(8, 0, 10, 5.5, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#8a6b3a';
    ctx.beginPath(); ctx.ellipse(0, 0, 3, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 350, 420, 640, 360, 880);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,10,12,0.52)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 720);
}

// Hover / keyboard-focus outline around a hotspot.
export function drawHotspotHighlight(ctx, hotspot, t) {
  if (!hotspot) return;
  const pad = 5 + Math.sin(t * 4.5) * 1.6;
  ctx.strokeStyle = 'rgba(255,180,94,0.9)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 6]);
  ctx.lineDashOffset = -t * 26;
  roundRect(ctx, hotspot.x - pad, hotspot.y - pad, hotspot.w + pad * 2, hotspot.h + pad * 2, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,190,110,0.07)';
  roundRect(ctx, hotspot.x - pad, hotspot.y - pad, hotspot.w + pad * 2, hotspot.h + pad * 2, 14);
  ctx.fill();
}
