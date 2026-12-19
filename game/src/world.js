// Flight simulation: throttle, pitch and bank discipline, fuel and hull
// consequences, wind and named storm fronts, and a scored landing.
import { AIRCRAFT, AIRFIELDS, SORTIES, STORM_FRONTS } from './config.js';
import { makeRandom } from './random.js';

export function createGame(seed = 7) {
  return {
    screen: 'hangar', seed, time: 0, mode: 0, aircraft: 1, sortie: 0,
    stars: 9, cash: 640, refits: ['Brass Compass', 'Night Lamps'],
    feats: ['Ring Streak x5', 'Greased Landing'],
    plane: null, objectives: [], callout: '', calloutAt: -9,
    message: '', score: 0, result: null, camera: 'chase', muted: false,
    paused: false, streak: 0, drops: [],
  };
}

export function startSortie(game, sortieIndex = game.sortie, mode = game.mode) {
  const sortie = SORTIES[sortieIndex % SORTIES.length];
  const craft = AIRCRAFT[game.aircraft];
  const rnd = makeRandom(game.seed * 131 + sortieIndex * 17 + mode * 7);
  const from = AIRFIELDS[sortie.from], to = AIRFIELDS[sortie.to];
  const heading = Math.atan2(to.x - from.x, -(to.y - from.y)) || 0.4;
  game.sortie = sortieIndex; game.mode = mode; game.screen = 'fly';
  game.score = 0; game.streak = 0; game.result = null; game.drops = [];
  game.plane = {
    x: from.x, y: from.y, alt: 850, heading, speed: craft.speed * 0.72,
    throttle: 0.72, pitch: 0, bank: 0, fuel: craft.fuel, hull: craft.hull,
    cargo: Math.min(sortie.cargo, craft.cargo + 4), vspeed: 0, gear: true,
  };
  game.objectives = buildObjectives(sortie, mode, from, to, heading, rnd);
  game.objectiveIndex = 0; game.elapsed = 0;
  game.wind = sortie.wind; game.storm = sortie.storm;
  game.stormName = STORM_FRONTS[Math.min(sortie.storm, 3) - 1] || '';
  game.callout = sortie.name.toUpperCase(); game.calloutAt = game.time;
  game.message = sortie.brief;
  return game;
}

function buildObjectives(sortie, mode, from, to, heading, rnd) {
  const list = [];
  const ringCount = mode === 1 ? 12 : sortie.rings;
  const dx = Math.sin(heading), dy = -Math.cos(heading);
  const px = Math.cos(heading), py = Math.sin(heading);
  for (let i = 0; i < ringCount; i++) {
    const d = 1400 + i * 1500, off = (rnd() - 0.5) * 1600;
    list.push({ kind: 'ring', n: i + 1, total: ringCount, x: from.x + dx * d + px * off,
      y: from.y + dy * d + py * off, alt: 650 + rnd() * 900, done: false });
  }
  if (sortie.type === 'delivery' || sortie.type === 'rescue' || mode === 2) {
    const drops = Math.max(2, sortie.cargo || 2);
    for (let i = 0; i < drops; i++) {
      const d = 1600 + ringCount * 1500 + i * 1700;
      list.push({ kind: sortie.type === 'rescue' || mode === 2 ? 'flare' : 'drop', n: i + 1, total: drops,
        x: from.x + dx * d + px * (rnd() - 0.5) * 900, y: from.y + dy * d + py * (rnd() - 0.5) * 900,
        alt: 0, done: false });
    }
  }
  list.push({ kind: 'runway', n: 1, total: 1, x: to.x, y: to.y, alt: 0, done: false, field: to.name });
  return list;
}

export function currentObjective(game) {
  return game.objectives[game.objectiveIndex] || null;
}

export function stepFlight(game, input, dt) {
  if (game.screen !== 'fly' || game.paused || !game.plane) return;
  const p = game.plane, craft = AIRCRAFT[game.aircraft], sortie = SORTIES[game.sortie];
  game.time += dt; game.elapsed += dt;
  if (input.throttleUp) p.throttle = Math.min(1, p.throttle + dt * 0.55);
  if (input.throttleDown) p.throttle = Math.max(0, p.throttle - dt * 0.55);
  const targetPitch = (input.climb ? 0.55 : 0) + (input.descend ? -0.55 : 0) + (input.mousePitch || 0);
  const targetBank = (input.left ? -0.85 : 0) + (input.right ? 0.85 : 0) + (input.mouseBank || 0);
  p.pitch += (clamp(targetPitch, -0.8, 0.8) - p.pitch) * Math.min(1, dt * 3.2);
  p.bank += (clamp(targetBank, -1, 1) - p.bank) * Math.min(1, dt * 3.6);
  const heavy = 1 + p.cargo * 0.045;
  const targetSpeed = craft.speed * (0.35 + p.throttle * 0.85) / heavy - p.pitch * 34;
  p.speed += (targetSpeed - p.speed) * Math.min(1, dt * 0.55);
  p.heading += p.bank * craft.turn * dt * 0.42 * (90 / Math.max(55, p.speed));
  p.vspeed = p.pitch * craft.climb * 620 - Math.max(0, 62 - p.speed) * 9;
  p.alt = Math.max(0, p.alt + p.vspeed * dt / 10);
  const gust = Math.sin(game.time * 0.9 + p.x * 0.001) * game.wind * (1 + game.storm * 0.7);
  const vx = Math.sin(p.heading) * p.speed * 9 + gust * 2.2;
  const vy = -Math.cos(p.heading) * p.speed * 9 + Math.cos(game.time * 0.7) * game.wind;
  p.x += vx * dt; p.y += vy * dt;
  p.fuel = Math.max(0, p.fuel - dt * (0.35 + p.throttle * 0.9));
  if (p.fuel <= 0) { p.throttle = Math.max(0, p.throttle - dt * 0.2); warn(game, 'ENGINE OUT — GLIDE TO A FIELD'); }
  if (p.speed < 58 && p.alt > 120) warn(game, 'STALL — NOSE DOWN, ADD THROTTLE');
  if (game.storm > 0 && Math.sin(game.time * 0.35) > 0.55) {
    p.hull = Math.max(0, p.hull - dt * game.storm * 1.6);
    warn(game, game.stormName.toUpperCase() + ' — HULL TAKING HAIL');
  }
  checkObjective(game, input);
  if (p.alt <= 2 && p.speed > 40) landOrCrash(game);
  if (p.hull <= 0) finish(game, false, 'Hull gave out in the storm.');
}

function checkObjective(game, input) {
  const p = game.plane, obj = currentObjective(game);
  if (!obj) return;
  const dist = Math.hypot(obj.x - p.x, obj.y - p.y);
  if (obj.kind === 'ring' && dist < 420 && Math.abs(p.alt - obj.alt) < 330) {
    obj.done = true; game.objectiveIndex++; game.streak++;
    const pts = 300 + game.streak * 50; game.score += pts;
    shout(game, `RING ${obj.n}/${obj.total}  +${pts}`);
    if (game.streak === 5) earnFeat(game, 'Ring Streak x5');
  } else if ((obj.kind === 'drop' || obj.kind === 'flare') && input.drop && p.cargo > 0) {
    input.drop = false; p.cargo--;
    const hit = dist < 950;
    game.drops.push({ x: p.x, y: p.y, hit, kind: obj.kind });
    if (hit) { obj.done = true; game.objectiveIndex++; game.score += 500;
      shout(game, obj.kind === 'flare' ? 'FLARE ON TARGET  +500' : 'PERFECT DROP  +500');
      earnFeat(game, obj.kind === 'flare' ? 'Flare on Target' : 'Perfect Drop');
    } else shout(game, 'DROP WIDE — CIRCLE BACK');
  }
}

function landOrCrash(game) {
  const p = game.plane, obj = currentObjective(game);
  const nearField = AIRFIELDS.some(f => Math.hypot(f.x - p.x, f.y - p.y) < 1500);
  const gentle = p.vspeed > -260 && Math.abs(p.bank) < 0.35 && p.speed < 128;
  if (nearField && gentle) {
    const centre = Math.max(0, 100 - Math.abs(p.bank) * 90);
    const bonus = Math.round(centre * 6 + (obj && obj.kind === 'runway' ? 600 : 0));
    game.score += bonus;
    if (centre > 82) earnFeat(game, 'Greased Landing');
    finish(game, true, `Landed at ${nearestField(p)}. Centreline ${Math.round(centre)}%, sink ${Math.abs(Math.round(p.vspeed))} fpm.`);
  } else if (p.speed > 70 || p.vspeed < -420) {
    p.hull = Math.max(0, p.hull - 45);
    finish(game, false, nearField ? 'Hard arrival: too fast or banked at touchdown.' : 'Put down in rough country, far from a strip.');
  }
}

function finish(game, ok, note) {
  if (game.screen !== 'fly') return;
  const sortie = SORTIES[game.sortie];
  const done = game.objectives.filter(o => o.done).length;
  const total = game.objectives.length;
  const stars = ok ? (done >= total - 1 ? 3 : done >= total / 2 ? 2 : 1) : 0;
  const pay = ok ? Math.round(sortie.reward * (0.4 + done / total * 0.6)) : Math.round(game.score / 10);
  game.stars += stars; game.cash += pay;
  game.result = { ok, note, stars, pay, done, total, time: Math.round(game.elapsed), par: sortie.par };
  game.screen = 'result';
  shout(game, ok ? 'SORTIE COMPLETE' : 'SORTIE OVER');
}

export function earnFeat(game, feat) {
  if (!game.feats.includes(feat)) { game.feats.push(feat); game.score += 250; }
}
function nearestField(p) {
  return AIRFIELDS.reduce((a, f) => Math.hypot(f.x - p.x, f.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? f : a).name;
}
function shout(game, text) { game.callout = text; game.calloutAt = game.time; }
function warn(game, text) { game.message = text; }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function headingDeg(p) { return Math.round(((p.heading * 180 / Math.PI) % 360 + 360) % 360); }
