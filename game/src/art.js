// All of the room's artwork, drawn with canvas paths — no image files.
// One frame holds the whole escape room: the sealed door with its three
// locks, the painting and stopped clock (the clue in plain sight), the
// storm window, the dark great lens, desk, fern, bookshelf and cat.

import { TITLE, SUBTITLE, ITEMS, DIAL_SYMBOLS } from './story.js';

export const W = 1280;
export const H = 800;
export const HUD_H = 66;
export const INV_Y = 692;

// Deterministic pseudo-random so bricks, books and stars never flicker.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawSymbol(ctx, name, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  if (name === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + r * 0.45, y, r * 0.62, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (name === 'wave') {
    for (const dy of [-0.35, 0.25]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (2 * r * i) / 24;
        const py = y + dy * r + Math.sin((i / 24) * Math.PI * 2.4) * r * 0.22;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r * 0.9 : r * 0.4;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (name === 'bell') {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.7, y + r * 0.55);
    ctx.quadraticCurveTo(x - r * 0.55, y - r * 0.5, x, y - r * 0.75);
    ctx.quadraticCurveTo(x + r * 0.55, y - r * 0.5, x + r * 0.7, y + r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y + r * 0.8, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'gull') {
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.2);
    ctx.quadraticCurveTo(x - r * 0.45, y - r * 0.55, x, y);
    ctx.quadraticCurveTo(x + r * 0.45, y - r * 0.55, x + r, y + r * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y + r * 0.45, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'key') {
    ctx.beginPath();
    ctx.arc(x - r * 0.45, y, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.05, y);
    ctx.lineTo(x + r * 0.9, y);
    ctx.moveTo(x + r * 0.55, y);
    ctx.lineTo(x + r * 0.55, y + r * 0.45);
    ctx.moveTo(x + r * 0.9, y);
    ctx.lineTo(x + r * 0.9, y + r * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWall(ctx) {
  ctx.fillStyle = grad(ctx, 0, HUD_H, 0, INV_Y, [[0, '#22364a'], [0.55, '#18293c'], [1, '#101d2c']]);
  ctx.fillRect(0, HUD_H, W, INV_Y - HUD_H);
  const rnd = seeded(7);
  ctx.strokeStyle = 'rgba(6,12,20,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = HUD_H + 18 + row * 56;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    const offset = row % 2 ? 60 : 0;
    for (let x = offset; x < W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 56);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(${140 + rnd() * 60},${170 + rnd() * 50},200,${0.025 + rnd() * 0.04})`;
    ctx.fillRect(rnd() * W, HUD_H + rnd() * (INV_Y - HUD_H - 90), 3 + rnd() * 26, 2 + rnd() * 5);
  }
  // damp streaks running down from the ceiling
  for (let i = 0; i < 14; i++) {
    const x = 30 + rnd() * (W - 60);
    const len = 60 + rnd() * 190;
    ctx.fillStyle = grad(ctx, x, HUD_H, x, HUD_H + len, [[0, 'rgba(90,140,170,0.20)'], [1, 'rgba(90,140,170,0)']]);
    ctx.fillRect(x, HUD_H, 3 + rnd() * 7, len);
  }
}

function drawFloor(ctx, t, flood) {
  const y0 = 596;
  ctx.fillStyle = grad(ctx, 0, y0, 0, INV_Y, [[0, '#3a2a1c'], [1, '#241809']]);
  ctx.fillRect(0, y0, W, INV_Y - y0);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, y0 + 14 + i * 24);
    ctx.lineTo(W, y0 + 14 + i * 24);
    ctx.stroke();
  }
  const rnd = seeded(21);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = `rgba(190,140,90,${0.05 + rnd() * 0.08})`;
    const x = rnd() * W;
    const y = y0 + rnd() * (INV_Y - y0);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 40 + rnd() * 120, y);
    ctx.stroke();
  }
  // the rug, deep red with a moon-wave-star border (the dial, in plain sight)
  ctx.save();
  rr(ctx, 430, 612, 430, 68, 8);
  ctx.fillStyle = '#5d1f26';
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.stroke();
  rr(ctx, 446, 622, 398, 48, 6);
  ctx.strokeStyle = 'rgba(201,164,92,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const rugSymbols = ['moon', 'wave', 'star'];
  rugSymbols.forEach((name, i) => drawSymbol(ctx, name, 560 + i * 90, 646, 17, '#e8c87e'));
  ctx.restore();
  drawCat(ctx, t);
  // rising flood water over the floorboards
  if (flood > 0.01) {
    const depth = 8 + flood * 118;
    const top = INV_Y - depth;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, INV_Y);
    for (let x = 0; x <= W; x += 16) {
      ctx.lineTo(x, top + Math.sin(x / 55 + t * 2.2) * 4 + Math.sin(x / 23 - t * 3.1) * 2);
    }
    ctx.lineTo(W, INV_Y);
    ctx.closePath();
    ctx.fillStyle = grad(ctx, 0, top, 0, INV_Y, [[0, 'rgba(64,150,190,0.42)'], [1, 'rgba(10,50,84,0.78)']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,230,250,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = top + Math.sin(x / 55 + t * 2.2) * 4 + Math.sin(x / 23 - t * 3.1) * 2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawCat(ctx, t) {
  const x = 958;
  const y = 648;
  const breathe = Math.sin(t * 1.6) * 1.6;
  ctx.save();
  ctx.fillStyle = '#2c2f38';
  ctx.beginPath();
  ctx.ellipse(x, y, 52, 24 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 44, y - 8, 19, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-12, 8]) {
    ctx.beginPath();
    ctx.moveTo(x - 44 + dx, y - 22);
    ctx.lineTo(x - 38 + dx, y - 38);
    ctx.lineTo(x - 28 + dx, y - 22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#2c2f38';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 6);
  ctx.quadraticCurveTo(x + 86, y + 2, x + 82, y - 22 + Math.sin(t * 2.3) * 5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,235,245,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 54, y - 8);
  ctx.quadraticCurveTo(x - 48, y - 4, x - 42, y - 8);
  ctx.stroke();
  text(ctx, 'z', x - 70, y - 34 - Math.sin(t * 1.6) * 3, 'italic 20px Georgia', 'rgba(200,220,240,0.75)', 'center');
  text(ctx, 'z', x - 84, y - 52 - Math.sin(t * 1.6 + 1) * 3, 'italic 15px Georgia', 'rgba(200,220,240,0.5)', 'center');
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 742;
  const y = 104;
  const w = 292;
  const h = 330;
  ctx.save();
  // arched opening
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#0b1e38'], [0.55, '#12304f'], [1, '#0a2c44']]);
  ctx.fillRect(x, y - 60, w, h + 60);
  const rnd = seeded(99);
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(230,240,255,${0.25 + rnd() * 0.6})`;
    ctx.fillRect(x + rnd() * w, y + rnd() * 170, 2, 2);
  }
  // moon with halo
  const mx = x + 208;
  const my = y + 74;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 92);
  halo.addColorStop(0, 'rgba(240,246,220,0.5)');
  halo.addColorStop(1, 'rgba(240,246,220,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 92, my - 92, 184, 184);
  ctx.fillStyle = '#eef2da';
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,190,170,0.5)';
  for (const [cx, cy, cr] of [[-10, -6, 7], [12, 10, 5], [4, -16, 4]]) {
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  // storm sea
  for (let layer = 0; layer < 3; layer++) {
    const base = y + 238 + layer * 34;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 10) {
      ctx.lineTo(x + px, base + Math.sin(px / 34 + t * (1.4 + layer * 0.5) + layer * 2) * (7 + layer * 3));
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fillStyle = ['rgba(18,64,96,0.85)', 'rgba(13,50,80,0.92)', 'rgba(8,36,62,0.97)'][layer];
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,235,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 10) {
      const py = base + Math.sin(px / 34 + t * (1.4 + layer * 0.5) + layer * 2) * (7 + layer * 3);
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  drawSymbol(ctx, 'gull', x + 66, y + 92 + Math.sin(t * 2) * 4, 17, 'rgba(235,242,250,0.9)');
  drawSymbol(ctx, 'gull', x + 118, y + 128 + Math.sin(t * 2 + 1.4) * 4, 12, 'rgba(235,242,250,0.65)');
  // rain on the glass
  ctx.strokeStyle = 'rgba(190,220,245,0.4)';
  ctx.lineWidth = 1.6;
  const rain = seeded(5);
  for (let i = 0; i < 46; i++) {
    const rx = x + rain() * w;
    const ry = y + ((rain() * h + t * 260) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 17);
    ctx.stroke();
  }
  ctx.restore();
  // frame and mullions
  ctx.strokeStyle = '#0d1622';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,34,50,0.95)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 196);
  ctx.lineTo(x + w - 4, y + 196);
  ctx.stroke();
  ctx.fillStyle = '#132233';
  ctx.fillRect(x - 14, y + h, w + 28, 16);
}

function drawPainting(ctx) {
  const x = 336;
  const y = 118;
  const w = 216;
  const h = 168;
  ctx.save();
  ctx.fillStyle = '#6d5322';
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 6);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  rr(ctx, x - 4, y - 4, w + 8, h + 8, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#1c3a5c'], [0.7, '#274b6e'], [1, '#123650']]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#eef2da';
  ctx.beginPath();
  ctx.arc(x + 176, y + 34, 17, 0, Math.PI * 2);
  ctx.fill();
  // painted lighthouse, lamp still burning
  const lx = x + 92;
  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h);
  ctx.lineTo(x + 70, y + h - 42);
  ctx.lineTo(x + 150, y + h - 42);
  ctx.lineTo(x + 196, y + h);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#c33b3b' : '#e8e2d2';
    const tw = 34 - i * 3;
    ctx.fillRect(lx - tw / 2, y + h - 42 - (i + 1) * 26, tw, 26);
  }
  ctx.fillStyle = '#20242c';
  ctx.fillRect(lx - 13, y + 8, 26, 20);
  const beam = ctx.createRadialGradient(lx, y + 18, 2, lx, y + 18, 74);
  beam.addColorStop(0, 'rgba(255,226,140,0.95)');
  beam.addColorStop(1, 'rgba(255,226,140,0)');
  ctx.fillStyle = beam;
  ctx.fillRect(lx - 74, y - 56, 148, 148);
  ctx.fillStyle = '#ffe28c';
  ctx.beginPath();
  ctx.arc(lx, y + 18, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,110,0.35)';
  ctx.beginPath();
  ctx.moveTo(lx, y + 18);
  ctx.lineTo(x + w, y - 6);
  ctx.lineTo(x + w, y + 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + h - 14 - i * 11 + Math.sin(px / 22 + i * 2) * 3.4;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  // brass caption plate — the clue, in plain sight
  ctx.fillStyle = '#a8842f';
  rr(ctx, x + 6, y + h + 16, w - 12, 26, 4);
  ctx.fill();
  text(ctx, '“THE HOUR THE LIGHT DIED”', x + w / 2, y + h + 30, 'bold 14.5px Georgia', '#241a05', 'center');
}

function drawClock(ctx, t) {
  const cx = 642;
  const cy = 178;
  const r = 58;
  ctx.save();
  ctx.fillStyle = '#4a3418';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9e0c8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    ctx.strokeStyle = '#33302a';
    ctx.lineWidth = big ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (r - (big ? 14 : 9)), cy - Math.cos(a) * (r - (big ? 14 : 9)));
    ctx.lineTo(cx + Math.sin(a) * (r - 4), cy - Math.cos(a) * (r - 4));
    ctx.stroke();
  }
  text(ctx, 'XII', cx, cy - r + 24, 'bold 15px Georgia', '#33302a', 'center');
  text(ctx, 'VI', cx, cy + r - 22, 'bold 15px Georgia', '#33302a', 'center');
  // stopped at 7:42 — hour hand near VIII, minute hand on the 42
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#1d1d22';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * r * 0.52, cy - Math.cos(hourA) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * r * 0.78, cy - Math.cos(minA) * r * 0.78);
  ctx.stroke();
  ctx.strokeStyle = '#b03a3a';
  ctx.lineWidth = 2;
  const secA = Math.PI * 1.25 + Math.sin(t * 9) * 0.03; // twitching, going nowhere
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(secA) * r * 0.82, cy - Math.cos(secA) * r * 0.82);
  ctx.stroke();
  ctx.fillStyle = '#1d1d22';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDoor(ctx, s, t) {
  const x = 52;
  const y = 104;
  const w = 244;
  const h = 588;
  ctx.save();
  ctx.fillStyle = '#0b141f';
  rr(ctx, x - 14, y - 14, w + 28, h + 14, 10);
  ctx.fill();
  const open = s.screen === 'win';
  if (open) {
    // dawn beyond the door
    ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#f7c873'], [0.45, '#f2a65e'], [1, '#7d5a78']]);
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 330, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(70,50,80,0.85)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 60, y + 430);
    ctx.lineTo(x + 140, y + 470);
    ctx.lineTo(x + w, y + 420);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    drawSymbol(ctx, 'gull', x + 70, y + 130, 20, 'rgba(60,40,60,0.8)');
    drawSymbol(ctx, 'gull', x + 160, y + 90, 14, 'rgba(60,40,60,0.65)');
    // the door itself, swung toward the viewer
    ctx.fillStyle = grad(ctx, x + w, 0, x + w + 96, 0, [[0, '#2c4258'], [1, '#162636']]);
    ctx.beginPath();
    ctx.moveTo(x + w, y + 6);
    ctx.lineTo(x + w + 92, y + 66);
    ctx.lineTo(x + w + 92, y + h - 40);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#33506c'], [0.5, '#27435e'], [1, '#1b3147']]);
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#0a141f';
  ctx.lineWidth = 4;
  ctx.stroke();
  // riveted plates
  for (const py of [y + 150, y + 330, y + 500]) {
    ctx.strokeStyle = 'rgba(8,16,26,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, py);
    ctx.lineTo(x + w - 8, py);
    ctx.stroke();
  }
  ctx.fillStyle = '#101f30';
  const rnd = seeded(3);
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.arc(x + 16 + rnd() * (w - 32), y + 16 + rnd() * (h - 32), 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [rx, ry] of [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]]) {
    ctx.fillStyle = '#5d7d99';
    ctx.beginPath();
    ctx.arc(rx, ry, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22384e';
    ctx.beginPath();
    ctx.arc(rx - 2, ry - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // porthole with storm light
  const px = x + w / 2;
  const py = y + 92;
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(px, py, 47, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = grad(ctx, 0, py - 40, 0, py + 40, [[0, '#274b6e'], [1, '#0f2c44']]);
  ctx.beginPath();
  ctx.arc(px, py, 39, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef2da';
  ctx.beginPath();
  ctx.arc(px + 16, py - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,255,0.6)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const wx = px - 36 + (72 * i) / 20;
    const wy = py + 20 + Math.sin(i / 3 + t * 2.4) * 4;
    i === 0 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
  }
  ctx.stroke();
  text(ctx, 'GULLROCK LIGHT', px, y + 162, 'bold 17px Georgia', 'rgba(220,232,244,0.85)', 'center');
  text(ctx, 'KEEP OUT — SEA SIDE', px, y + 184, '12px Georgia', 'rgba(180,200,220,0.6)', 'center');

  // lock 2: the symbol dial wheel, centre of the door
  const dx = px;
  const dy = y + 292;
  ctx.fillStyle = '#132638';
  ctx.beginPath();
  ctx.arc(dx, dy, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = s.dialSolved ? '#7ed491' : '#c9a45c';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + (s.dialSolved ? 0.6 : 0.2);
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx + Math.cos(a) * 66, dy + Math.sin(a) * 66);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(dx, dy, 17, 0, Math.PI * 2);
  ctx.fill();
  s.dial.forEach((idx, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    const sx = dx + Math.cos(a) * 52;
    const sy = dy + Math.sin(a) * 52;
    ctx.fillStyle = '#0d1c2c';
    ctx.beginPath();
    ctx.arc(sx, sy, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawSymbol(ctx, DIAL_SYMBOLS[idx], sx, sy, 12, s.dialSolved ? '#a8e6b0' : '#f0d48a');
  });
  text(ctx, s.dialSolved ? 'DIAL ✓ OPEN' : 'SYMBOL DIAL', dx, dy + 94, 'bold 14px Georgia',
    s.dialSolved ? '#a8e6b0' : 'rgba(220,232,244,0.8)', 'center');

  // lock 1: the keypad, right edge of the door
  const kx = x + w - 74;
  const ky = y + 408;
  ctx.fillStyle = '#0d1c2c';
  rr(ctx, kx, ky, 62, 96, 8);
  ctx.fill();
  ctx.strokeStyle = s.keypadSolved ? '#7ed491' : '#5d7d99';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = s.keypadSolved ? '#173d24' : '#12283c';
  rr(ctx, kx + 8, ky + 8, 46, 22, 4);
  ctx.fill();
  text(ctx, s.keypadSolved ? '742 ✓' : (s.keypadEntry.padEnd(3, '·')), kx + 31, ky + 20,
    'bold 16px monospace', s.keypadSolved ? '#a8e6b0' : '#9fd8f0', 'center');
  for (let r2 = 0; r2 < 3; r2++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = '#27435e';
      rr(ctx, kx + 8 + c * 17, ky + 38 + r2 * 18, 13, 14, 3);
      ctx.fill();
    }
  }
  text(ctx, 'KEYPAD', kx + 31, ky + 112, 'bold 12px Georgia', 'rgba(220,232,244,0.75)', 'center');

  // lock 3: chain and brass padlock, left of the keypad
  const cx2 = x + 74;
  const cy2 = y + 446;
  ctx.strokeStyle = '#3d4c5c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 6, cy2 - 34);
  ctx.quadraticCurveTo(cx2, cy2 + 26, x + w - 84, cy2 - 30);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160,185,210,0.55)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(x + 6, cy2 - 34);
  ctx.quadraticCurveTo(cx2, cy2 + 26, x + w - 84, cy2 - 30);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!s.padlockOpen) {
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx2, cy2 - 8, 21, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = grad(ctx, cx2 - 30, cy2, cx2 + 30, cy2 + 58, [[0, '#e3bc62'], [1, '#9a742a']]);
    rr(ctx, cx2 - 30, cy2 - 6, 60, 58, 9);
    ctx.fill();
    ctx.strokeStyle = '#6d5322';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#241a05';
    ctx.beginPath();
    ctx.arc(cx2, cy2 + 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx2 - 3.4, cy2 + 16, 6.8, 17);
    drawSymbol(ctx, 'gull', cx2, cy2 + 44, 9, 'rgba(60,42,8,0.8)');
  }
  text(ctx, s.padlockOpen ? 'PADLOCK ✓ OPEN' : 'BRASS PADLOCK', cx2, cy2 + 74, 'bold 12px Georgia',
    s.padlockOpen ? '#a8e6b0' : 'rgba(220,232,244,0.75)', 'center');
  ctx.restore();
}

function drawDesk(ctx, s, t) {
  const x = 330;
  const y = 470;
  ctx.save();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + 26, [[0, '#5d4023'], [1, '#3d2812']]);
  rr(ctx, x - 12, y, 322, 26, 5);
  ctx.fill();
  ctx.fillStyle = '#46301a';
  ctx.fillRect(x, y + 26, 298, 128);
  ctx.fillStyle = '#38260f';
  ctx.fillRect(x + 14, y + 40, 128, 100);
  ctx.fillRect(x + 158, y + 40, 128, 100);
  // the drawer (left) with its little keyhole
  ctx.strokeStyle = s.drawerOpen ? '#7ed491' : '#6d4c26';
  ctx.lineWidth = 3;
  rr(ctx, x + 22, y + 48, 112, 84, 5);
  ctx.stroke();
  if (s.drawerOpen) {
    ctx.fillStyle = '#120b04';
    rr(ctx, x + 26, y + 52, 104, 76, 4);
    ctx.fill();
    text(ctx, 'empty now', x + 78, y + 92, 'italic 14px Georgia', 'rgba(220,200,160,0.6)', 'center');
  } else {
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(x + 78, y + 84, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 75.6, y + 84, 4.8, 12);
    text(ctx, 'DRAWER', x + 78, y + 118, 'bold 12px Georgia', 'rgba(230,210,170,0.75)', 'center');
  }
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(x + 222, y + 90, 7, 0, Math.PI * 2);
  ctx.fill();
  // papers, teapot, candle on top
  ctx.fillStyle = '#e6dcc2';
  ctx.save();
  ctx.translate(x + 52, y - 8);
  ctx.rotate(-0.06);
  ctx.fillRect(-42, -12, 84, 24);
  ctx.strokeStyle = 'rgba(90,80,60,0.6)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-34, -5 + i * 7);
    ctx.lineTo(30 - i * 9, -5 + i * 7);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#274b6e';
  ctx.beginPath();
  ctx.ellipse(x + 168, y - 14, 30, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 196, y - 20);
  ctx.lineTo(x + 220, y - 34);
  ctx.lineTo(x + 198, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#274b6e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x + 140, y - 16, 13, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#162636';
  ctx.fillRect(x + 160, y - 40, 16, 8);
  // candle with a living flame
  const fx = x + 268;
  const fy = y - 34;
  const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, 96);
  glow.addColorStop(0, 'rgba(255,196,96,0.5)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(fx - 96, fy - 96, 192, 192);
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(fx - 8, fy + 8, 16, 30);
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.ellipse(fx, fy + 40, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const flick = Math.sin(t * 11) * 1.8 + Math.sin(t * 23) * 1.1;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(fx - 6, fy + 8);
  ctx.quadraticCurveTo(fx - 7 + flick, fy - 8, fx + flick, fy - 20);
  ctx.quadraticCurveTo(fx + 7 + flick, fy - 8, fx + 6, fy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff0bc';
  ctx.beginPath();
  ctx.ellipse(fx + flick * 0.6, fy - 2, 3.2, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, s, t) {
  const x = 700;
  const y = 624;
  ctx.save();
  ctx.fillStyle = '#7a3b26';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 52);
  ctx.lineTo(x + 34, y - 52);
  ctx.lineTo(x + 26, y);
  ctx.lineTo(x - 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f4830';
  ctx.fillRect(x - 38, y - 64, 76, 14);
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath();
  ctx.ellipse(x, y - 62, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e6b3e';
  ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24 + Math.sin(t * 1.3 + i) * 0.02;
    const len = 62 + (i % 4) * 16;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 62);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y - 62 + Math.sin(a) * len * 0.75,
      x + Math.cos(a) * len, y - 62 + Math.sin(a) * len + 16);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let j = 1; j <= 4; j++) {
      const px = x + Math.cos(a) * len * (j / 5);
      const py = y - 62 + Math.sin(a) * len * (j / 5) + j * 2.4;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a + 0.9) * 13, py + Math.sin(a + 0.9) * 13);
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a - 0.9) * 13, py + Math.sin(a - 0.9) * 13);
      ctx.stroke();
    }
  }
  if (!s.hasSmallKey && !s.drawerOpen) {
    const glint = 0.55 + Math.sin(t * 4) * 0.45;
    ctx.fillStyle = `rgba(255,226,140,${glint})`;
    ctx.beginPath();
    ctx.arc(x + 17, y - 66, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,226,140,${glint * 0.8})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 17, y - 78);
    ctx.lineTo(x + 17, y - 54);
    ctx.moveTo(x + 5, y - 66);
    ctx.lineTo(x + 29, y - 66);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShelfAndLamp(ctx, s, t) {
  // bookshelf under the window's right side
  const x = 856;
  const y = 470;
  ctx.save();
  ctx.fillStyle = '#38260f';
  ctx.fillRect(x, y, 226, 154);
  ctx.fillStyle = '#46301a';
  ctx.fillRect(x - 8, y - 10, 242, 14);
  ctx.fillRect(x, y + 72, 226, 10);
  const rnd = seeded(41);
  const palette = ['#6e2f2f', '#2f4d6e', '#3e5c3a', '#6e5a2f', '#4a3560', '#71513a'];
  for (const shelfY of [y + 6, y + 86]) {
    let bx = x + 10;
    while (bx < x + 204) {
      const bw = 13 + rnd() * 13;
      const bh = 52 + rnd() * 12;
      ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
      ctx.fillRect(bx, shelfY + 66 - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,220,170,0.75)';
      ctx.fillRect(bx + 2, shelfY + 66 - bh + 7, bw - 4, 3);
      bx += bw + 2.5;
    }
  }
  // the red book of tides, standing proud of the top shelf
  ctx.fillStyle = '#a32727';
  rr(ctx, x + 150, y - 62, 40, 66, 3);
  ctx.fill();
  ctx.strokeStyle = '#e8c87e';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  drawSymbol(ctx, 'wave', x + 170, y - 40, 13, '#f0d48a');
  text(ctx, 'TIDES', x + 170, y - 14, 'bold 13px Georgia', '#f6e3ae', 'center');
  ctx.restore();

  // the great lens, dark, on its brass stand — the room's sleeping giant
  const lx = 1172;
  const ly = 268;
  ctx.save();
  const aura = ctx.createRadialGradient(lx, ly, 10, lx, ly, 150);
  aura.addColorStop(0, 'rgba(255,214,130,0.16)');
  aura.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(lx - 150, ly - 150, 300, 300);
  ctx.fillStyle = '#5d4a1e';
  ctx.beginPath();
  ctx.moveTo(lx - 16, ly + 96);
  ctx.lineTo(lx + 16, ly + 96);
  ctx.lineTo(lx + 34, ly + 196);
  ctx.lineTo(lx - 34, ly + 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d2f10';
  ctx.fillRect(lx - 58, ly + 192, 116, 18);
  for (let i = 0; i < 5; i++) {
    const ry = ly - 84 + i * 42;
    const rw = 62 - Math.abs(i - 2) * 9;
    ctx.fillStyle = grad(ctx, lx - rw, ry, lx + rw, ry, [[0, '#7d5f22'], [0.5, '#d9b45e'], [1, '#7d5f22']]);
    rr(ctx, lx - rw, ry, rw * 2, 34, 12);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,225,245,0.30)';
    rr(ctx, lx - rw + 7, ry + 5, rw * 2 - 14, 24, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - rw + 12, ry + 9);
    ctx.lineTo(lx + rw - 12, ry + 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c2110';
  ctx.beginPath();
  ctx.arc(lx, ly, 21, 0, Math.PI * 2);
  ctx.fill();
  const ember = 0.35 + Math.sin(t * 2.6) * 0.2;
  ctx.fillStyle = `rgba(255,150,70,${ember})`;
  ctx.beginPath();
  ctx.arc(lx, ly, 8, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'THE GREAT LENS', lx, ly + 232, 'bold 13px Georgia', 'rgba(220,232,244,0.7)', 'center');
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'smallKey' || id === 'brassKey') {
    const color = id === 'brassKey' ? '#e3bc62' : '#b9c6d4';
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-16, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(30, 0);
    ctx.moveTo(17, 0);
    ctx.lineTo(17, 13);
    ctx.moveTo(29, 0);
    ctx.lineTo(29, 16);
    ctx.stroke();
    if (id === 'brassKey') drawSymbol(ctx, 'gull', -16, 0, 7, '#6d5322');
  } else if (id === 'note') {
    ctx.fillStyle = '#e6dcc2';
    rr(ctx, -19, -24, 38, 48, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,80,60,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-12, -13 + i * 9);
      ctx.lineTo(12 - (i % 2) * 6, -13 + i * 9);
      ctx.stroke();
    }
    drawSymbol(ctx, 'moon', 0, 17, 6, '#8a6d2f');
  } else if (id === 'fuse') {
    ctx.fillStyle = '#9fd8f0';
    rr(ctx, -9, -22, 18, 44, 8);
    ctx.fill();
    ctx.fillStyle = '#5d7d99';
    ctx.fillRect(-11, -26, 22, 9);
    ctx.fillRect(-11, 17, 22, 9);
    ctx.strokeStyle = '#274b6e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(-4, -4);
    ctx.lineTo(4, 4);
    ctx.lineTo(0, 17);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, s) {
  ctx.save();
  ctx.fillStyle = grad(ctx, 0, 0, 0, HUD_H, [[0, '#0a1624'], [1, '#0d1e30']]);
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, HUD_H - 3, W, 3);
  drawSymbol(ctx, 'moon', 34, 33, 17, '#f0d48a');
  text(ctx, TITLE, 62, 27, 'bold 27px Georgia', '#f4e8c8');
  text(ctx, SUBTITLE, 63, 51, 'italic 14.5px Georgia', 'rgba(190,212,232,0.85)');
  // flood clock
  const left = Math.max(0, Math.ceil(s.timeLeft));
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const danger = left <= 90 && s.screen === 'playing';
  ctx.fillStyle = danger ? '#4a1616' : '#12283c';
  rr(ctx, 1012, 10, 150, 46, 9);
  ctx.fill();
  ctx.strokeStyle = danger ? '#e06c5c' : '#5d7d99';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, '🌊 ' + mm + ':' + ss, 1087, 34, 'bold 27px monospace', danger ? '#ffb3a3' : '#cfe8f8', 'center');
  // hint button
  ctx.fillStyle = '#27435e';
  rr(ctx, 1174, 10, 92, 46, 9);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, '💡 HINT', 1220, 34, 'bold 18px Georgia', '#f4e8c8', 'center');
  // locks progress, centre-right
  const locks = [
    ['KEYPAD', s.keypadSolved],
    ['DIAL', s.dialSolved],
    ['PADLOCK', s.padlockOpen],
  ];
  locks.forEach(([name, done], i) => {
    const lx = 742 + i * 88;
    ctx.fillStyle = done ? '#173d24' : '#12283c';
    rr(ctx, lx, 14, 80, 38, 8);
    ctx.fill();
    ctx.strokeStyle = done ? '#7ed491' : '#41586e';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, (done ? '✓ ' : '🔒 ') + name, lx + 40, 34, 'bold 12.5px Georgia',
      done ? '#a8e6b0' : 'rgba(200,218,236,0.8)', 'center');
  });
  ctx.restore();
}

function drawInventory(ctx, s) {
  ctx.save();
  ctx.fillStyle = grad(ctx, 0, INV_Y, 0, H, [[0, '#0d1e30'], [1, '#081320']]);
  ctx.fillRect(0, INV_Y, W, H - INV_Y);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, INV_Y, W, 3);
  text(ctx, 'INVENTORY', 26, INV_Y + 26, 'bold 15px Georgia', 'rgba(220,232,244,0.75)');
  text(ctx, 'click the room · keys 1–8 · H = hint', 26, INV_Y + 50,
    'italic 13.5px Georgia', 'rgba(170,195,218,0.65)');
  const slots = ['smallKey', 'brassKey', 'note', 'fuse'];
  slots.forEach((id, i) => {
    const x = 330 + i * 158;
    const y = INV_Y + 13;
    const held = s.inventory.includes(id);
    ctx.fillStyle = held ? '#1a324a' : 'rgba(18,36,56,0.55)';
    rr(ctx, x, y, 144, 82, 10);
    ctx.fill();
    ctx.strokeStyle = held ? '#c9a45c' : 'rgba(93,125,153,0.4)';
    ctx.lineWidth = held ? 2.6 : 1.6;
    ctx.stroke();
    if (held) {
      drawItemIcon(ctx, id, x + 36, y + 40, 0.92);
      const words = ITEMS[id].name.split(' ');
      text(ctx, words.slice(0, -1).join(' ') || words[0], x + 96, y + 30, 'bold 14.5px Georgia', '#f4e8c8', 'center');
      text(ctx, words.length > 1 ? words[words.length - 1] : '', x + 96, y + 50, 'bold 14.5px Georgia', '#f4e8c8', 'center');
    } else {
      text(ctx, '· · ·', x + 72, y + 42, '20px Georgia', 'rgba(140,165,190,0.4)', 'center');
    }
  });
  // objective, right side
  ctx.fillStyle = 'rgba(18,36,56,0.8)';
  rr(ctx, 982, INV_Y + 13, 282, 82, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(93,125,153,0.6)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, 'OBJECTIVE', 1000, INV_Y + 32, 'bold 12.5px Georgia', '#c9a45c');
  wrapText(ctx, s.objective, 1000, INV_Y + 54, 250, 17, '14.5px Georgia', '#e6eef6');
  ctx.restore();
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

function drawMessage(ctx, s) {
  if (!s.message) return;
  ctx.save();
  ctx.font = 'italic 19px Georgia';
  const w = Math.min(920, ctx.measureText(s.message).width + 56);
  const x = (W - w) / 2;
  const y = INV_Y - 58;
  ctx.fillStyle = 'rgba(6,14,24,0.88)';
  rr(ctx, x, y, w, 44, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, s.message, W / 2, y + 23, 'italic 19px Georgia', '#f6ecd2', 'center');
  ctx.restore();
}

export function drawRoom(ctx, s, t) {
  drawWall(ctx);
  drawWindow(ctx, t);
  drawPainting(ctx);
  drawClock(ctx, t);
  drawDesk(ctx, s, t);
  drawPlant(ctx, s, t);
  drawShelfAndLamp(ctx, s, t);
  drawFloor(ctx, t, s.flood);
  drawDoor(ctx, s, t);
  // candle-lit warmth from the desk, cold moonlight from the window
  const warm = ctx.createRadialGradient(598, 436, 10, 598, 436, 430);
  warm.addColorStop(0, 'rgba(255,190,100,0.13)');
  warm.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, HUD_H, W, INV_Y - HUD_H);
  const cold = ctx.createRadialGradient(888, 240, 10, 888, 240, 520);
  cold.addColorStop(0, 'rgba(150,195,240,0.10)');
  cold.addColorStop(1, 'rgba(150,195,240,0)');
  ctx.fillStyle = cold;
  ctx.fillRect(0, HUD_H, W, INV_Y - HUD_H);
  // hover highlight
  if (s.hover && s.screen === 'playing' && !s.panel) {
    const h = s.hover;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,226,140,0.95)';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([10, 7]);
    rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 16px Georgia';
    const tw = ctx.measureText(h.label).width + 30;
    const tx = Math.min(Math.max(h.x + h.w / 2 - tw / 2, 10), W - tw - 10);
    const ty = Math.max(HUD_H + 8, h.y - 42);
    ctx.fillStyle = 'rgba(6,14,24,0.92)';
    rr(ctx, tx, ty, tw, 34, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, h.label, tx + tw / 2, ty + 18, 'bold 16px Georgia', '#ffe9b0', 'center');
    ctx.restore();
  }
  // vignette
  const vig = ctx.createRadialGradient(W / 2, 400, 330, W / 2, 400, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, HUD_H, W, INV_Y - HUD_H);
  drawHud(ctx, s);
  drawInventory(ctx, s);
  drawMessage(ctx, s);
}

function panelShell(ctx, title, subtitle) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,8,15,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = 290;
  const y = 96;
  const w = 700;
  const h = 560;
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#16283e'], [1, '#0d1c2e']]);
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  text(ctx, title, W / 2, y + 44, 'bold 34px Georgia', '#f4e8c8', 'center');
  if (subtitle) text(ctx, subtitle, W / 2, y + 80, 'italic 17px Georgia', 'rgba(190,212,232,0.9)', 'center');
  ctx.fillStyle = '#27435e';
  rr(ctx, x + w - 58, y + 16, 42, 42, 9);
  ctx.fill();
  ctx.strokeStyle = '#5d7d99';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '✕', x + w - 37, y + 38, 'bold 20px Georgia', '#e6eef6', 'center');
  ctx.restore();
  return { x, y, w, h, close: { x: x + w - 58, y: y + 16, w: 42, h: 42 } };
}

export const KEYPAD_LAYOUT = (() => {
  const buttons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((label, i) => {
    buttons.push({ label, x: 492 + (i % 3) * 104, y: 330 + Math.floor(i / 3) * 76, w: 88, h: 62 });
  });
  return buttons;
})();

export function drawKeypadPanel(ctx, s) {
  const shell = panelShell(ctx, '🔢 THE KEYPAD LOCK', 'Three digits. The room already told you them — in plain sight.');
  ctx.save();
  ctx.fillStyle = '#08160f';
  rr(ctx, 462, 196, 356, 92, 12);
  ctx.fill();
  ctx.strokeStyle = s.keypadSolved ? '#7ed491' : '#3f7d5c';
  ctx.lineWidth = 3;
  ctx.stroke();
  const slots = [0, 1, 2].map((i) => s.keypadEntry[i] || '·').join(' ');
  const shown = s.keypadSolved ? '7 4 2 ✓' : slots;
  text(ctx, shown, W / 2, 244, 'bold 56px monospace', s.keypadSolved ? '#a8e6b0' : '#8fe6b0', 'center');
  for (const b of KEYPAD_LAYOUT) {
    const hot = s.panelHover === b.label;
    ctx.fillStyle = hot ? '#3a5a7c' : '#1d344e';
    rr(ctx, b.x, b.y, b.w, b.h, 11);
    ctx.fill();
    ctx.strokeStyle = b.label === '⏎' ? '#7ed491' : '#5d7d99';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 30px Georgia',
      b.label === '⏎' ? '#a8e6b0' : '#e6eef6', 'center');
  }
  text(ctx, 'type digits on your keyboard, or click · Enter to try · Esc to step back',
    W / 2, 636, 'italic 15.5px Georgia', 'rgba(170,195,218,0.8)', 'center');
  ctx.restore();
  return shell;
}

export const DIAL_RINGS = [0, 1, 2].map((i) => ({ x: 452 + i * 188, y: 372, r: 82 }));

export function drawDialPanel(ctx, s, t) {
  const shell = panelShell(ctx, '☸ THE SYMBOL DIAL', 'Three rings. Click a ring to turn it — or use ← → and ↑ ↓.');
  ctx.save();
  DIAL_RINGS.forEach((ring, i) => {
    const selected = s.dialCursor === i;
    ctx.fillStyle = '#0d1c2c';
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.dialSolved ? '#7ed491' : selected ? '#ffe28c' : '#c9a45c';
    ctx.lineWidth = selected ? 6 : 4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(201,164,92,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r - 16, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      ctx.strokeStyle = 'rgba(160,185,210,0.55)';
      ctx.beginPath();
      ctx.moveTo(ring.x + Math.cos(a) * (ring.r - 6), ring.y + Math.sin(a) * (ring.r - 6));
      ctx.lineTo(ring.x + Math.cos(a) * ring.r, ring.y + Math.sin(a) * ring.r);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[s.dial[i]], ring.x, ring.y - 8, 40,
      s.dialSolved ? '#a8e6b0' : '#f0d48a');
    text(ctx, DIAL_SYMBOLS[s.dial[i]].toUpperCase(), ring.x, ring.y + 52, 'bold 16px Georgia',
      'rgba(220,232,244,0.85)', 'center');
    text(ctx, ['FIRST', 'SECOND', 'THIRD'][i], ring.x, ring.y - ring.r - 24, 'bold 14px Georgia',
      'rgba(201,164,92,0.9)', 'center');
  });
  // the keeper's verse, as found
  ctx.fillStyle = 'rgba(230,220,194,0.96)';
  rr(ctx, 402, 500, 476, 76, 8);
  ctx.fill();
  wrapText(ctx, '“First the moon that pulls, then the wave that answers, then the star that watches.” — TIDES, verse one',
    W / 2, 528, 430, 22, 'italic 17px Georgia', '#3a2f18', 'center');
  const btn = { x: 520, y: 592, w: 240, h: 50 };
  ctx.fillStyle = s.dialSolved ? '#173d24' : '#27435e';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 11);
  ctx.fill();
  ctx.strokeStyle = s.dialSolved ? '#7ed491' : '#c9a45c';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  text(ctx, s.dialSolved ? '✓ BOLT OPEN' : '⚙ TURN THE WHEEL', W / 2, btn.y + 26, 'bold 19px Georgia',
    s.dialSolved ? '#a8e6b0' : '#f4e8c8', 'center');
  ctx.restore();
  return { ...shell, turnButton: btn };
}

export function drawNotePanel(ctx, s) {
  const shell = panelShell(ctx, '✉ THE KEEPER’S NOTE', 'Found in the desk drawer, under the brass key.');
  ctx.save();
  ctx.fillStyle = '#e6dcc2';
  rr(ctx, 412, 200, 456, 360, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,80,60,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  wrapText(ctx, 'If the door seals again — and it will, the old girl loves a storm — remember:',
    W / 2, 248, 380, 26, 'italic 20px Georgia', '#3a2f18', 'center');
  const order = ['moon', 'wave', 'star'];
  order.forEach((name, i) => {
    drawSymbol(ctx, name, 512 + i * 128, 356, 34, '#6d5322');
    text(ctx, name.toUpperCase(), 512 + i * 128, 408, 'bold 16px Georgia', '#3a2f18', 'center');
    if (i < 2) text(ctx, '→', 576 + i * 128, 356, 'bold 30px Georgia', '#8a6d2f', 'center');
  });
  wrapText(ctx, 'And the keypad? You know the hour. We all know the hour. — E.',
    W / 2, 468, 380, 26, 'italic 20px Georgia', '#3a2f18', 'center');
  text(ctx, 'click anywhere to put it away', W / 2, 620, 'italic 15.5px Georgia',
    'rgba(170,195,218,0.8)', 'center');
  ctx.restore();
  return shell;
}

export function drawTitle(ctx, s, t) {
  drawRoom(ctx, { ...s, message: '', hover: null }, t);
  ctx.save();
  ctx.fillStyle = 'rgba(3,8,15,0.66)';
  ctx.fillRect(0, 0, W, H);
  drawSymbol(ctx, 'moon', W / 2, 168, 44, '#f0d48a');
  text(ctx, TITLE, W / 2, 262, 'bold 64px Georgia', '#f4e8c8', 'center');
  text(ctx, SUBTITLE, W / 2, 316, 'italic 22px Georgia', '#cfe3f2', 'center');
  wrapText(ctx, 'You are the relief keeper of Gullrock Light. The storm took the causeway, ' +
    'the lamp-room door sealed itself behind three locks — a keypad, a symbol dial, a brass padlock — ' +
    'and the sea is coming up through the floor. Every clue is in the room, in plain sight.',
    W / 2, 376, 820, 30, '19px Georgia', '#e6eef6', 'center');
  const btn = { x: 490, y: 500, w: 300, h: 72 };
  ctx.fillStyle = '#7a2e22';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  text(ctx, '🔦  BEGIN — 8:00', W / 2, btn.y + 37, 'bold 27px Georgia', '#fff3d6', 'center');
  text(ctx, 'mouse: click the room · keyboard: 1–8, digits, arrows, H for a hint, Esc to step back',
    W / 2, 624, 'italic 16.5px Georgia', 'rgba(190,212,232,0.85)', 'center');
  ctx.restore();
  return btn;
}

export function drawEnd(ctx, s, t, won) {
  drawRoom(ctx, { ...s, message: '', hover: null, panel: null }, t);
  ctx.save();
  ctx.fillStyle = won ? 'rgba(30,18,8,0.45)' : 'rgba(3,10,18,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = 300;
  const y = 150;
  const w = 680;
  const h = 470;
  ctx.fillStyle = 'rgba(8,18,30,0.92)';
  rr(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = won ? '#f0d48a' : '#5d7d99';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  text(ctx, won ? '🌅 YOU ESCAPED!' : '🌊 THE SEA WINS', W / 2, y + 72, 'bold 54px Georgia',
    won ? '#ffe9b0' : '#bcd8ee', 'center');
  const lines = won ? s.winLines : s.loseLines;
  lines.forEach((line, i) => {
    wrapText(ctx, line, W / 2, y + 140 + i * 34, 560, 28, 'italic 20px Georgia', '#e6eef6', 'center');
  });
  if (won) {
    const used = Math.max(0, 480 - Math.ceil(s.timeLeft));
    const mm = Math.floor(used / 60);
    const ss = String(used % 60).padStart(2, '0');
    text(ctx, `Escaped in ${mm}:${ss} · hints used: ${s.hintsUsed} · locks opened: 3 of 3`,
      W / 2, y + 248, 'bold 21px Georgia', '#a8e6b0', 'center');
    const stars = s.hintsUsed === 0 && used < 240 ? '★★★  Keeper of the Light' :
      s.hintsUsed <= 2 ? '★★☆  Storm-tested' : '★☆☆  Alive, and that counts';
    text(ctx, stars, W / 2, y + 292, 'bold 25px Georgia', '#f0d48a', 'center');
  } else {
    text(ctx, `Locks opened: ${s.locksOpen} of 3 · hints used: ${s.hintsUsed}`,
      W / 2, y + 248, 'bold 21px Georgia', '#bcd8ee', 'center');
    text(ctx, 'The clues were all in plain sight. They still are.', W / 2, y + 292,
      'italic 19px Georgia', 'rgba(190,212,232,0.9)', 'center');
  }
  const btn = { x: 490, y: y + 344, w: 300, h: 68 };
  ctx.fillStyle = '#7a2e22';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#f0d48a';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  text(ctx, '↻  PLAY AGAIN', W / 2, btn.y + 35, 'bold 25px Georgia', '#fff3d6', 'center');
  ctx.restore();
  return btn;
}
