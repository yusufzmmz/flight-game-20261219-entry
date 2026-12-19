// Lit instruments and the HUD: altitude, speed and heading always readable,
// dials that move, warning lamps, objective chevron and a field minimap.
import { AIRCRAFT, AIRFIELDS, SORTIES } from './config.js';
import { clamp, currentObjective, headingDeg } from './world.js';

export function drawHud(ctx, game) {
  const p = game.plane, craft = AIRCRAFT[game.aircraft], sortie = SORTIES[game.sortie];
  // top instrument bar
  panel(ctx, 18, 14, 560, 86);
  gaugeText(ctx, 44, 'ALT', `${Math.round(p.alt)} ft`);
  gaugeText(ctx, 218, 'SPD', `${Math.round(p.speed)} kt`);
  gaugeText(ctx, 392, 'HDG', `${String(headingDeg(p)).padStart(3, '0')}°`);
  // sortie + score bar
  panel(ctx, 742, 14, 520, 86);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 23px Verdana';
  ctx.fillText(sortie.name, 766, 48);
  ctx.fillStyle = '#d7e6f5'; ctx.font = 'bold 19px Verdana';
  const obj = currentObjective(game);
  const objLabel = obj ? objectiveLabel(obj) : 'SORTIE DONE';
  ctx.fillText(`${objLabel}   SCORE ${game.score}   ${Math.floor(game.elapsed)}s / par ${sortie.par}s`, 766, 80);
  drawObjectiveChevron(ctx, game);
  if (game.camera !== 'cockpit') { drawMinimap(ctx, game); drawBars(ctx, game, craft); }
  if (game.callout && game.time - game.calloutAt < 3.2) {
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = 'bold 46px Verdana'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(10,24,40,.85)';
    ctx.strokeText(game.callout, 640, 202); ctx.fillStyle = '#ffd166'; ctx.fillText(game.callout, 640, 202);
    ctx.restore();
  }
  if (game.message) {
    ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 24px Verdana';
    const w = ctx.measureText(game.message).width + 44;
    ctx.fillStyle = 'rgba(10,24,40,.78)'; roundRect(ctx, 640 - w / 2, 108, w, 42, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(game.message, 640, 138); ctx.restore();
  }
  ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.font = 'bold 17px Verdana'; ctx.textAlign = 'left';
  ctx.fillText('W/S throttle · ↑↓ pitch · ←→ bank · mouse steers · SPACE drop · C camera · P pause', 22, 704);
}
function objectiveLabel(obj) {
  if (obj.kind === 'ring') return `RING ${obj.n}/${obj.total}`;
  if (obj.kind === 'drop') return `DROP ${obj.n}/${obj.total}`;
  if (obj.kind === 'flare') return `FLARE ${obj.n}/${obj.total}`;
  return `LAND: ${obj.field.toUpperCase()}`;
}
function panel(ctx, x, y, w, h) {
  ctx.save(); ctx.fillStyle = 'rgba(10,24,40,.82)'; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.65)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function gaugeText(ctx, x, label, value) {
  ctx.textAlign = 'left'; ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 19px Verdana';
  ctx.fillText(label, x, 44);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 40px Verdana'; ctx.fillText(value, x, 88);
}
function drawObjectiveChevron(ctx, game) {
  const obj = currentObjective(game); if (!obj) return;
  const p = game.plane;
  const bearing = Math.atan2(obj.x - p.x, -(obj.y - p.y));
  let rel = bearing - p.heading;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  const dist = Math.hypot(obj.x - p.x, obj.y - p.y);
  const cx = 640 + clamp(rel, -1.2, 1.2) * 330, cy = 258;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(clamp(rel, -1.2, 1.2));
  ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(20, 14); ctx.lineTo(0, 4); ctx.lineTo(-20, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 21px Verdana'; ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(10,24,40,.8)'; ctx.lineWidth = 5;
  const label = `${Math.round(dist)} m`;
  ctx.strokeText(label, cx, cy + 48); ctx.fillText(label, cx, cy + 48);
}
function drawMinimap(ctx, game) {
  const x = 1064, y = 492, w = 198, h = 150;
  panel(ctx, x, y, w, h);
  const map = (wx, wy) => [x + 16 + (wx + 8000) / 16000 * (w - 32), y + 14 + (wy + 8000) / 16000 * (h - 40)];
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'left';
  ctx.fillText('ATLAS MAP · 6 FIELDS', x + 14, y + h - 10);
  for (const f of AIRFIELDS) {
    const [mx, my] = map(f.x, f.y);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(mx, my, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Verdana'; const nm=f.name.split(' ')[0]; ctx.fillText(nm, mx > x + w - 76 ? mx - ctx.measureText(nm).width - 8 : mx + 8, my + 4);
  }
  const obj = currentObjective(game);
  if (obj) { const [mx, my] = map(obj.x, obj.y);
    ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, 9, 0, 7); ctx.stroke(); }
  const [px, py] = map(game.plane.x, game.plane.y);
  ctx.save(); ctx.translate(px, py); ctx.rotate(game.plane.heading);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(7, 8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawBars(ctx, game, craft) {
  const p = game.plane;
  bar(ctx, 22, 560, 'FUEL', p.fuel / craft.fuel, p.fuel < 18 ? '#ff5d5d' : '#ffd166', `${Math.round(p.fuel)}`);
  bar(ctx, 22, 606, 'HULL', p.hull / craft.hull, p.hull < 30 ? '#ff5d5d' : '#7ee08a', `${Math.round(p.hull)}`);
  bar(ctx, 22, 652, 'THR', p.throttle, '#8fd0ff', `${Math.round(p.throttle * 100)}%`);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 19px Verdana'; ctx.textAlign = 'left';
  ctx.fillText(`CARGO ${p.cargo} · WIND ${game.wind} kt${game.storm ? ' · ' + game.stormName.toUpperCase() : ''}`, 252, 580);
}
function bar(ctx, x, y, label, frac, color, value) {
  ctx.fillStyle = 'rgba(10,24,40,.82)'; roundRect(ctx, x, y, 216, 34, 9); ctx.fill();
  ctx.fillStyle = color; roundRect(ctx, x + 4, y + 4, 208 * clamp(frac, 0, 1), 26, 7); ctx.fill();
  ctx.fillStyle = '#10233c'; ctx.font = 'bold 18px Verdana'; ctx.textAlign = 'left';
  ctx.fillText(`${label} ${value}`, x + 12, y + 24);
}

export function drawCockpit(ctx, game) {
  const p = game.plane, craft = AIRCRAFT[game.aircraft];
  // nose and prop arc
  ctx.save(); ctx.translate(640, 720);
  ctx.fillStyle = craft.color;
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(0, -190, 150, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = craft.trim; ctx.fillRect(-150, -34, 300, 18);
  ctx.strokeStyle = 'rgba(30,40,55,.5)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(0, -128, 190, 58, game.time * 9 % 3.14, 0, 7); ctx.stroke();
  ctx.restore();
  // glareshield panel with lit dials
  const grad = ctx.createLinearGradient(0, 500, 0, 720);
  grad.addColorStop(0, '#2b3440'); grad.addColorStop(1, '#141b26');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 586); ctx.quadraticCurveTo(640, 492, 1280, 586);
  ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 586); ctx.quadraticCurveTo(640, 492, 1280, 586); ctx.stroke();
  dial(ctx, 300, 628, 58, 'SPD kt', p.speed / 220, Math.round(p.speed));
  dial(ctx, 470, 612, 58, 'ALT ft', p.alt / 3000, Math.round(p.alt));
  attitude(ctx, 640, 606, 62, p);
  dial(ctx, 810, 612, 58, 'HDG', headingDeg(p) / 360, String(headingDeg(p)).padStart(3, '0') + '°');
  dial(ctx, 980, 628, 58, 'FUEL', p.fuel / craft.fuel, Math.round(p.fuel));
  // warning lamps
  lampLabel(ctx, 120, 612, 'STALL', p.speed < 58 && p.alt > 120, '#ff5d5d');
  lampLabel(ctx, 120, 656, 'LOW FUEL', p.fuel < 18, '#ffb703');
  lampLabel(ctx, 1140, 612, 'STORM', game.storm > 0, '#c792ff');
  lampLabel(ctx, 1140, 656, 'GEAR', p.gear, '#7ee08a');
  // yoke, turning with bank
  ctx.save(); ctx.translate(640, 706); ctx.rotate(p.bank * 0.7);
  ctx.strokeStyle = '#0d141f'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(0, 0, 74, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 44); ctx.stroke(); ctx.restore();
  // windshield pillars
  ctx.strokeStyle = 'rgba(20,28,40,.92)'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(28, 720); ctx.lineTo(150, 250); ctx.moveTo(1252, 720); ctx.lineTo(1130, 250); ctx.stroke();
}
function dial(ctx, x, y, r, label, frac, value) {
  ctx.save();
  ctx.fillStyle = '#0d1622'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = '#d7e6f5'; ctx.lineWidth = i % 5 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12));
    ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)); ctx.stroke();
  }
  const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16)); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 16px Verdana'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + r - 5);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 22px Verdana'; ctx.fillText(String(value), x, y + 27);
  ctx.restore();
}
function attitude(ctx, x, y, r, p) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.rotate(-p.bank * 0.7);
  ctx.fillStyle = '#3d7ab8'; ctx.fillRect(-r, -r - p.pitch * 30, r * 2, r + p.pitch * 30);
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(-r, -p.pitch * 30, r * 2, r);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-r, -p.pitch * 30); ctx.lineTo(r, -p.pitch * 30); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 34, y);
  ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 8); ctx.stroke();
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('ATTITUDE', x, y + r - 22);
}
function lampLabel(ctx, x, y, label, on, color) {
  ctx.save(); ctx.textAlign = 'center';
  if (on) { ctx.shadowColor = color; ctx.shadowBlur = 20; }
  ctx.fillStyle = on ? color : '#334155'; roundRect(ctx, x - 62, y - 18, 124, 36, 9); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = on ? '#10233c' : '#94a3b8';
  ctx.font = 'bold 17px Verdana'; ctx.fillText(label, x, y + 6); ctx.restore();
}
