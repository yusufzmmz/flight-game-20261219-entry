// Hangar board and sortie report: the roster, sorties, modes, refits and
// feats the title counts, all listed where the player picks the next flight.
import { AIRCRAFT, AIRFIELDS, FEATS, MODES, REFITS, SORTIES, TAGLINE, TITLE } from './config.js';
import { roundRect } from './cockpit.js';
import { shade } from './plane.js';

export function drawHangar(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#17365d'); g.addColorStop(0.55, '#3d7ab8'); g.addColorStop(1, '#f6d9a0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // distant fields and a runway strip along the bottom
  ctx.fillStyle = '#6fae4c'; ctx.fillRect(0, 560, 1280, 160);
  ctx.fillStyle = '#3c4148';
  ctx.beginPath(); ctx.moveTo(430, 720); ctx.lineTo(610, 560); ctx.lineTo(690, 560); ctx.lineTo(900, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f4f1de'; ctx.lineWidth = 6; ctx.setLineDash([26, 22]);
  ctx.beginPath(); ctx.moveTo(650, 566); ctx.lineTo(668, 716); ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Verdana';
  ctx.shadowColor = 'rgba(10,24,40,.6)'; ctx.shadowBlur = 12;
  ctx.fillText(TITLE, 640, 78); ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 27px Verdana'; ctx.fillText(TAGLINE, 640, 116);
  ctx.fillStyle = '#eaf4ff'; ctx.font = 'bold 20px Verdana';
  ctx.fillText(`★ ${game.stars} stars   ·   $${game.cash} cash   ·   refits: ${game.refits.join(', ')}   ·   feats ${game.feats.length}/12`, 640, 148);
  drawRoster(ctx, game);
  drawSortieBoard(ctx, game);
  drawModes(ctx, game);
  ctx.fillStyle = 'rgba(10,24,40,.88)'; roundRect(ctx, 290, 668, 700, 42, 12); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px Verdana';
  ctx.fillText('ENTER fly · ↑↓ pick sortie · ←→ pick aircraft · 1–4 mode', 640, 696);
}
function drawRoster(ctx, game) {
  panelBox(ctx, 24, 166, 600, 330, 'HANGAR — 8 AIRCRAFT (←→)');
  AIRCRAFT.forEach((craft, i) => {
    const x = 44 + (i % 2) * 292, y = 222 + Math.floor(i / 2) * 66;
    const selected = i === game.aircraft, locked = game.stars < craft.unlock;
    ctx.fillStyle = selected ? 'rgba(255,209,102,.92)' : 'rgba(255,255,255,.88)';
    roundRect(ctx, x, y, 278, 58, 10); ctx.fill();
    miniPlane(ctx, x + 42, y + 30, craft);
    ctx.textAlign = 'left'; ctx.fillStyle = '#10233c'; ctx.font = 'bold 17px Verdana';
    ctx.fillText(locked ? `${craft.name}  ★${craft.unlock}` : craft.name, x + 86, y + 25);
    ctx.font = '14px Verdana'; ctx.fillStyle = '#33506e';
    ctx.fillText(`${craft.role} · ${craft.speed} kt · cargo ${craft.cargo}`, x + 86, y + 47);
  });
}
function miniPlane(ctx, x, y, craft) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = craft.color;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 10, 0, 0, 7); ctx.fill();
  ctx.fillRect(-8, -26, 13, 52);
  ctx.fillStyle = craft.trim; ctx.fillRect(-34, -8, 10, 16); ctx.fillRect(18, -3, 14, 6);
  ctx.fillStyle = '#bfe6fb'; ctx.beginPath(); ctx.ellipse(8, -2, 11, 6, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function drawSortieBoard(ctx, game) {
  panelBox(ctx, 648, 166, 608, 330, 'SORTIE BOARD — 12 NAMED SORTIES (↑↓)');
  SORTIES.forEach((sortie, i) => {
    const y = 214 + i * 23;
    if (i === game.sortie) { ctx.fillStyle = 'rgba(255,209,102,.92)'; roundRect(ctx, 664, y - 17, 576, 23, 6); ctx.fill(); }
    ctx.textAlign = 'left'; ctx.fillStyle = i === game.sortie ? '#10233c' : '#eaf4ff';
    ctx.font = 'bold 16px Verdana';
    ctx.fillText(`${i + 1}. ${sortie.name}`, 674, y);
    ctx.textAlign = 'right'; ctx.font = '15px Verdana';
    ctx.fillText(`${sortie.type} · ${AIRFIELDS[sortie.from].name.split(' ')[0]}→${AIRFIELDS[sortie.to].name.split(' ')[0]} · $${sortie.reward}`, 1232, y);
  });
  const sortie = SORTIES[game.sortie];
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 18px Verdana';
  ctx.fillText(sortie.brief, 664, 486);
}
function drawModes(ctx, game) {
  MODES.forEach((mode, i) => {
    const x = 24 + i * 312, y = 512;
    ctx.fillStyle = i === game.mode ? 'rgba(255,209,102,.95)' : 'rgba(10,24,40,.84)';
    roundRect(ctx, x, y, 296, 76, 12); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = i === game.mode ? '#10233c' : '#ffe9a8';
    ctx.font = 'bold 21px Verdana'; ctx.fillText(`${mode.key}  ${mode.name}`, x + 16, y + 32);
    ctx.font = '15px Verdana'; ctx.fillStyle = i === game.mode ? '#33506e' : '#d7e6f5';
    wrap(ctx, mode.note, x + 16, y + 56, 268, 18);
  });
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.font = 'bold 15px Verdana';
  ctx.fillText(`12 refits: ${REFITS.slice(0, 6).join(' · ')}`, 24, 622);
  ctx.fillText(REFITS.slice(6).join(' · '), 24, 642);
  ctx.fillText(`12 feats: ${FEATS.slice(0, 6).join(' · ')} · ${FEATS.slice(6, 9).join(' · ')}`, 660, 622);
  ctx.fillText(FEATS.slice(9).join(' · '), 660, 642);
}
function panelBox(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,24,40,.84)'; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd166'; ctx.font = 'bold 21px Verdana';
  ctx.fillText(title, x + 18, y + 34);
}
function wrap(ctx, text, x, y, max, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > max && line) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}

export function drawResult(ctx, game) {
  const r = game.result, sortie = SORTIES[game.sortie], craft = AIRCRAFT[game.aircraft];
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, r.ok ? '#1d4e6e' : '#4a2430'); g.addColorStop(1, '#f6d9a0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#6fae4c'; ctx.fillRect(0, 540, 1280, 180);
  ctx.fillStyle = '#3c4148';
  ctx.beginPath(); ctx.moveTo(360, 720); ctx.lineTo(590, 540); ctx.lineTo(700, 540); ctx.lineTo(960, 720); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 58px Verdana';
  ctx.fillText(r.ok ? 'SORTIE COMPLETE' : 'SORTIE OVER', 640, 96);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 28px Verdana';
  ctx.fillText(`${sortie.name} · ${craft.name}`, 640, 140);
  ctx.font = '54px Verdana'; ctx.fillStyle = '#ffd166';
  ctx.fillText('★★★'.slice(0, r.stars) + '☆☆☆'.slice(0, 3 - r.stars), 640, 206);
  ctx.fillStyle = 'rgba(10,24,40,.88)'; roundRect(ctx, 290, 238, 700, 252, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#eaf4ff'; ctx.font = 'bold 25px Verdana';
  const lines = [
    `Objectives ${r.done}/${r.total}   ·   Score ${game.score}`,
    `Time ${r.time}s (par ${r.par}s)   ·   Pay $${r.pay}`,
    `Fuel left ${Math.round(game.plane.fuel)}   ·   Hull ${Math.round(game.plane.hull)}`,
    `Career ★ ${game.stars}   ·   $${game.cash}   ·   feats ${game.feats.length}/12`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 292 + i * 44));
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 21px Verdana';
  wrapCenter(ctx, r.note, 640, 466, 640);
  // parked aircraft on the strip
  ctx.save(); ctx.translate(640, 612);
  ctx.fillStyle = shade(craft.color, -10);
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 34, 0, 0, 7); ctx.fill();
  ctx.fillRect(-24, -92, 34, 150);
  ctx.fillStyle = craft.trim; ctx.fillRect(-150, -26, 34, 52); ctx.fillRect(96, -10, 54, 20);
  ctx.fillStyle = '#bfe6fb'; ctx.beginPath(); ctx.ellipse(42, -8, 42, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#161c24';
  ctx.beginPath(); ctx.arc(-52, 44, 20, 0, 7); ctx.arc(58, 44, 20, 0, 7); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(10,24,40,.9)'; roundRect(ctx, 340, 668, 600, 42, 12); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px Verdana';
  ctx.fillText('ENTER next sortie · H hangar board', 640, 696);
}
function wrapCenter(ctx, text, cx, y, max) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > max && line) { ctx.fillText(line.trim(), cx, yy); line = ''; yy += 28; }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), cx, yy);
}
