// Recognisable terrain in one style: patchwork farmland, a winding river,
// pine ridges, harbour town, mesa and coast, all projected from the aircraft.
import { AIRFIELDS } from './config.js';
import { clamp } from './world.js';

export function project(game, x, y, alt = 0) {
  const p = game.plane;
  const dx = x - p.x, dy = y - p.y;
  const fwd = dx * Math.sin(p.heading) - dy * Math.cos(p.heading);
  const side = dx * Math.cos(p.heading) + dy * Math.sin(p.heading);
  const dist = Math.hypot(dx, dy);
  const horizon = horizonY(game);
  if (fwd < 120) return { behind: true, dist, fwd, side };
  const sx = 640 + (side / fwd) * 760 - p.bank * 60;
  const sy = horizon + ((p.alt - alt) / fwd) * 520 + 46;
  return { x: sx, y: sy, scale: clamp(1500 / fwd, 0.05, 2.4), dist, fwd, side, behind: false };
}
export function horizonY(game) {
  const p = game.plane;
  return 318 + p.pitch * 120 + clamp(p.alt / 60, 0, 26) - Math.abs(p.bank) * 18;
}

export function drawSky(ctx, game) {
  const storm = game.storm || 0;
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  if (storm >= 2) { g.addColorStop(0, '#26344d'); g.addColorStop(0.45, '#5b6b82'); g.addColorStop(1, '#8a97a3'); }
  else if (game.sortie >= 8) { g.addColorStop(0, '#1d2a52'); g.addColorStop(0.5, '#7a5a7e'); g.addColorStop(1, '#e8a06a'); }
  else { g.addColorStop(0, '#3d7ab8'); g.addColorStop(0.48, '#9fcbe8'); g.addColorStop(1, '#f6d9a0'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  const horizon = horizonY(game);
  // sun with halo, low over the fields
  const sunX = 980 - game.plane.heading * 90, sunY = horizon - 150;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,244,190,.95)'); halo.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sunX, sunY, 150, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  drawClouds(ctx, game, horizon);
  drawRidges(ctx, game, horizon);
}

function drawClouds(ctx, game, horizon) {
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const drift = ((i * 317 + game.time * (6 + game.wind)) % 1500) - 120;
    const y = 42 + (i % 5) * 44, w = 90 + (i % 4) * 55;
    ctx.fillStyle = game.storm >= 2 ? 'rgba(52,64,84,.88)' : 'rgba(255,255,255,.82)';
    for (const [ox, oy, r] of [[0, 0, w * .42], [w * .4, 6, w * .34], [-w * .4, 8, w * .3]]) {
      ctx.beginPath(); ctx.ellipse(drift + ox, Math.min(y + oy, horizon - 60), r, r * .42, 0, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

function drawRidges(ctx, game, horizon) {
  const shift = -game.plane.heading * 160;
  ridge(ctx, horizon, shift, '#5d7d95', 92, 0.9);
  ridge(ctx, horizon, shift * 1.7 + 300, '#476b57', 58, 1.6);
  // snow caps on the far ridge
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 260 + shift) % 1500 + 1500) % 1500 - 100;
    ctx.beginPath(); ctx.moveTo(x - 34, horizon - 58); ctx.lineTo(x, horizon - 92); ctx.lineTo(x + 34, horizon - 58);
    ctx.lineTo(x + 12, horizon - 66); ctx.lineTo(x, horizon - 56); ctx.lineTo(x - 14, horizon - 68); ctx.closePath(); ctx.fill();
  }
}
function ridge(ctx, horizon, shift, color, height, freq) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, horizon + 4);
  for (let x = 0; x <= 1280; x += 40) {
    const y = horizon - Math.abs(Math.sin((x + shift) * 0.006 * freq)) * height - 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, horizon + 4); ctx.closePath(); ctx.fill();
}

const FIELD_COLORS = ['#7fae4c', '#a8c256', '#d9b84a', '#5d9450', '#c98f3d', '#8fbf6a', '#e3cf7a'];
export function drawGround(ctx, game) {
  const p = game.plane, horizon = horizonY(game);
  const base = ctx.createLinearGradient(0, horizon, 0, 720);
  base.addColorStop(0, '#8fbf6a'); base.addColorStop(1, '#4e7d3a');
  ctx.fillStyle = base; ctx.fillRect(0, horizon, 1280, 720 - horizon);
  // patchwork fields in perspective rows, scrolling with the aircraft
  const rows = 9;
  for (let r = rows - 1; r >= 0; r--) {
    const t0 = r / rows, t1 = (r + 1) / rows;
    const y0 = horizon + Math.pow(t0, 1.7) * (720 - horizon);
    const y1 = horizon + Math.pow(t1, 1.7) * (720 - horizon);
    const worldRow = Math.floor(p.y / 900) + r;
    for (let c = -2; c < 9; c++) {
      const worldCol = Math.floor(p.x / 900) + c;
      const idx = Math.abs((worldRow * 7 + worldCol * 13) % FIELD_COLORS.length);
      const spread0 = 240 + t0 * 1500, spread1 = 240 + t1 * 1500;
      const cx = 640 - p.bank * 90 + Math.sin(p.heading) * -40;
      const x0 = cx + (c - 3.5) * spread0 / 4.2, x1 = cx + (c - 2.5) * spread0 / 4.2;
      const x2 = cx + (c - 2.5) * spread1 / 4.2, x3 = cx + (c - 3.5) * spread1 / 4.2;
      ctx.fillStyle = FIELD_COLORS[idx];
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x2, y1); ctx.lineTo(x3, y1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(70,90,40,.35)'; ctx.stroke();
    }
  }
  drawRiver(ctx, game, horizon);
  drawTownAndTrees(ctx, game);
  for (const field of AIRFIELDS) drawAirfield(ctx, game, field);
}

function drawRiver(ctx, game, horizon) {
  ctx.save(); ctx.strokeStyle = 'rgba(84,160,205,.92)'; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const t = i / 22, y = horizon + Math.pow(t, 1.6) * (730 - horizon);
    const x = 300 + Math.sin(t * 5.2 + game.plane.y * 0.0004) * (60 + t * 260) - game.plane.bank * 70;
    ctx.lineWidth = 3 + t * 46;
    ctx.beginPath(); ctx.moveTo(x, y);
    const t2 = (i + 1) / 22, y2 = horizon + Math.pow(t2, 1.6) * (730 - horizon);
    const x2 = 300 + Math.sin(t2 * 5.2 + game.plane.y * 0.0004) * (60 + t2 * 260) - game.plane.bank * 70;
    ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
}

function drawTownAndTrees(ctx, game) {
  // harbour town blocks and pine clusters placed in world space
  for (let i = 0; i < 42; i++) {
    const x = 5600 + (i % 7) * 260, y = 1800 + Math.floor(i / 7) * 300;
    const s = project(game, x, y, 0);
    if (s.behind || s.x < -80 || s.x > 1360 || s.y > 720) continue;
    const w = 46 * s.scale, h = (34 + (i % 4) * 16) * s.scale;
    ctx.fillStyle = ['#e8dcc4', '#d9b48f', '#c98f6a', '#f0e6d2'][i % 4];
    ctx.fillRect(s.x - w / 2, s.y - h, w, h);
    ctx.fillStyle = '#8c4a32';
    ctx.beginPath(); ctx.moveTo(s.x - w / 2 - 3, s.y - h); ctx.lineTo(s.x, s.y - h - 16 * s.scale);
    ctx.lineTo(s.x + w / 2 + 3, s.y - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,120,.95)';
    ctx.fillRect(s.x - w / 5, s.y - h * 0.62, Math.max(2, w / 7), Math.max(2, h / 6));
  }
  for (let i = 0; i < 90; i++) {
    const x = -7600 + (i * 733) % 15200, y = -6800 + (i * 1049) % 13600;
    const s = project(game, x, y, 0);
    if (s.behind || s.x < -40 || s.x > 1320 || s.y > 716 || s.scale < 0.08) continue;
    const h = 54 * s.scale;
    ctx.fillStyle = '#2f5d3a';
    ctx.beginPath(); ctx.moveTo(s.x, s.y - h); ctx.lineTo(s.x - h * .34, s.y); ctx.lineTo(s.x + h * .34, s.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a4030'; ctx.fillRect(s.x - 2 * s.scale, s.y - 6 * s.scale, 4 * s.scale, 7 * s.scale);
  }
}

export function drawAirfield(ctx, game, field) {
  const s = project(game, field.x, field.y, 0);
  if (s.behind || s.dist > 9000) return;
  const w = clamp(130 * s.scale, 8, 300), len = clamp(250 * s.scale, 14, 380);
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(-game.plane.bank * 0.25);
  ctx.fillStyle = '#3c4148';
  ctx.beginPath(); ctx.moveTo(-w * .32, -len); ctx.lineTo(w * .32, -len); ctx.lineTo(w, len * .55); ctx.lineTo(-w, len * .55); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f4f1de'; ctx.lineWidth = Math.max(1, 4 * s.scale);
  ctx.setLineDash([18 * s.scale, 16 * s.scale]);
  ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(0, len * .55); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 6; i++) {
    const t = i / 5, y = -len + t * len * 1.5, ww = w * (0.36 + t * 0.6);
    ctx.beginPath(); ctx.arc(-ww, y, Math.max(1.5, 5 * s.scale), 0, 7); ctx.arc(ww, y, Math.max(1.5, 5 * s.scale), 0, 7); ctx.fill();
  }
  if (s.scale > 0.32) {
    ctx.font = `bold ${Math.round(clamp(30 * s.scale, 13, 30))}px Verdana`;
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(10,24,40,.78)';
    const label = field.name.toUpperCase();
    const tw = ctx.measureText(label).width + 22;
    ctx.fillRect(-tw / 2, -len - 44 * s.scale, tw, 34 * s.scale + 8);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, 0, -len - 16 * s.scale);
  }
  ctx.restore();
}

export function drawObjectives(ctx, game) {
  const sorted = game.objectives.slice(game.objectiveIndex, game.objectiveIndex + 4).sort((a, b) =>
    Math.hypot(b.x - game.plane.x, b.y - game.plane.y) - Math.hypot(a.x - game.plane.x, a.y - game.plane.y));
  for (const obj of sorted) {
    if (obj.kind === 'runway') continue;
    const s = project(game, obj.x, obj.y, obj.alt);
    if (s.behind) continue;
    const active = game.objectives[game.objectiveIndex] === obj;
    if (obj.kind === 'ring') drawRing(ctx, s, obj, active, game.time);
    else drawDropTarget(ctx, s, obj, active, game.time);
  }
}
function drawRing(ctx, s, obj, active, time) {
  const r = clamp(150 * s.scale, 12, 150);
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.strokeStyle = obj.done ? 'rgba(120,220,140,.5)' : active ? '#ffd166' : 'rgba(255,209,102,.55)';
  ctx.lineWidth = clamp(13 * s.scale, 3, 18);
  ctx.shadowColor = active ? '#ffb703' : 'transparent'; ctx.shadowBlur = active ? 26 : 0;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.92, 0, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, r - ctx.lineWidth * 3, (r - 8) * 0.92, 0, 0, 7); ctx.stroke();
  if (active) {
    ctx.fillStyle = '#fff3c4'; ctx.font = `bold ${Math.round(clamp(34 * s.scale, 15, 34))}px Verdana`;
    ctx.textAlign = 'center'; ctx.fillText(`RING ${obj.n}/${obj.total}`, r * 0.72, -r - 14);
    const pulse = 1 + Math.sin(time * 5) * 0.05;
    ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, r * pulse + 12, r * 0.92 * pulse + 12, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
function drawDropTarget(ctx, s, obj, active, time) {
  const r = clamp(170 * s.scale, 14, 230);
  ctx.save(); ctx.translate(s.x, s.y + r * 0.2);
  for (const [rr, col] of [[1, '#c22f3d'], [0.66, '#f4f1de'], [0.34, '#c22f3d']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r * rr, r * rr * 0.36, 0, 0, 7); ctx.fill();
  }
  if (active) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Verdana'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(10,24,40,.8)'; ctx.lineWidth = 5;
    const label = obj.kind === 'flare' ? 'FLARE TARGET — SPACE' : 'DROP TARGET — SPACE';
    ctx.strokeText(label, 0, -r * 0.55 - 12); ctx.fillText(label, 0, -r * 0.55 - 12);
    ctx.strokeStyle = `rgba(255,209,102,${0.55 + Math.sin(time * 6) * 0.3})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, r + 16, (r + 16) * 0.36, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

export function drawStorm(ctx, game) {
  if (!game.storm) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(220,235,255,.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 130; i++) {
    const x = (i * 173 + game.time * 620) % 1380 - 50;
    const y = (i * 97 + game.time * 980) % 760 - 20;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 34); ctx.stroke();
  }
  if (Math.sin(game.time * 1.7) > 0.93) {
    ctx.strokeStyle = '#fff7ae'; ctx.lineWidth = 5; ctx.shadowColor = '#ffe66d'; ctx.shadowBlur = 24;
    ctx.beginPath(); let x = 920, y = 40; ctx.moveTo(x, y);
    for (let i = 0; i < 6; i++) { x += (i % 2 ? -46 : 30); y += 58; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}
