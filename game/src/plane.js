// The aircraft, drawn built rather than outlined: fuselage, wing, tail,
// spinning prop, gear, livery stripe and a pilot under a lit canopy.
import { AIRCRAFT } from './config.js';

export function drawChasePlane(ctx, game) {
  const p = game.plane, craft = AIRCRAFT[game.aircraft];
  const cx = 640 - p.bank * 46, cy = 468 + p.pitch * -34 + Math.sin(game.time * 7) * 3;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(p.bank * 0.52);
  ctx.scale(1, 1 - Math.abs(p.pitch) * 0.12);
  // soft shadow blob on the ground far below, scaled by altitude
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(20,40,25,.28)';
  const sh = Math.max(0.25, 1 - p.alt / 2600);
  ctx.beginPath(); ctx.ellipse(cx + 60, 660, 190 * sh, 26 * sh, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(p.bank * 0.52);
  // tailplane and fin
  ctx.fillStyle = craft.trim;
  wing(ctx, -118, 34, 118, 30, -8); wing(ctx, 118, 34, -118, 30, 8);
  ctx.beginPath(); ctx.moveTo(-14, 26); ctx.lineTo(0, -72); ctx.lineTo(26, 30); ctx.closePath();
  ctx.fillStyle = craft.color; ctx.fill(); ctx.strokeStyle = 'rgba(20,30,45,.45)'; ctx.stroke();
  ctx.fillStyle = craft.trim; ctx.beginPath(); ctx.arc(2, -34, 13, 0, 7); ctx.fill();
  // main wing, behind the fuselage
  ctx.fillStyle = craft.color;
  wing(ctx, -292, 6, 300, 44, -26); wing(ctx, 292, 6, -300, 44, 26);
  ctx.fillStyle = craft.trim;
  ctx.fillRect(-292, -16, 58, 15); ctx.fillRect(234, 14, 58, 15);
  // navigation lamps: red left, green right, strobing white tail
  lamp(ctx, -292, 4, '#ff3b30', 8); lamp(ctx, 292, 4, '#2ee66b', 8);
  if (Math.sin(game.time * 6) > 0.4) lamp(ctx, 0, 46, '#ffffff', 7);
  // fuselage
  const body = ctx.createLinearGradient(-70, 0, 70, 0);
  body.addColorStop(0, shade(craft.color, -34)); body.addColorStop(0.5, craft.color); body.addColorStop(1, shade(craft.color, 26));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -118); ctx.bezierCurveTo(52, -104, 68, -40, 58, 28);
  ctx.bezierCurveTo(50, 76, 26, 96, 0, 96); ctx.bezierCurveTo(-26, 96, -50, 76, -58, 28);
  ctx.bezierCurveTo(-68, -40, -52, -104, 0, -118); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,45,.5)'; ctx.lineWidth = 3; ctx.stroke();
  // livery stripe and name
  ctx.fillStyle = craft.trim; ctx.fillRect(-57, 18, 114, 17);
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = 'bold 19px Verdana'; ctx.textAlign = 'center';
  ctx.fillText(craft.name.toUpperCase(), 0, 63);
  // canopy with pilot
  const glass = ctx.createLinearGradient(0, -108, 0, -28);
  glass.addColorStop(0, '#cfeefc'); glass.addColorStop(1, '#3d7ab8');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -66, 36, 46, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#8c5a3c'; ctx.beginPath(); ctx.arc(0, -62, 15, 0, 7); ctx.fill(); // pilot head
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(0, -70, 16, Math.PI, 0); ctx.fill(); // helmet
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-22, -96); ctx.quadraticCurveTo(-6, -76, -14, -48); ctx.stroke();
  // cargo crates slung under the belly when loaded
  if (p.cargo > 0) {
    ctx.fillStyle = '#a9743f'; ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 2;
    for (let i = 0; i < Math.min(3, p.cargo); i++) {
      ctx.fillRect(-30 + i * 22, 88, 20, 18); ctx.strokeRect(-30 + i * 22, 88, 20, 18);
    }
  }
  // landing gear
  ctx.strokeStyle = '#2b3440'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-34, 78); ctx.lineTo(-52, 116); ctx.moveTo(34, 78); ctx.lineTo(52, 116); ctx.stroke();
  ctx.fillStyle = '#161c24';
  ctx.beginPath(); ctx.ellipse(-56, 124, 17, 12, 0, 0, 7); ctx.ellipse(56, 124, 17, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#cfd8e3';
  ctx.beginPath(); ctx.arc(-56, 124, 5, 0, 7); ctx.arc(56, 124, 5, 0, 7); ctx.fill();
  ctx.restore();
}
function wing(ctx, tipX, tipY, rootX, rootY, sweep) {
  ctx.beginPath();
  ctx.moveTo(0, rootY - 26); ctx.lineTo(tipX, tipY + sweep); ctx.lineTo(tipX, tipY + sweep + 26);
  ctx.lineTo(0, rootY + 30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,45,.4)'; ctx.lineWidth = 2; ctx.stroke();
}
function lamp(ctx, x, y, color, r) {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 18;
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
