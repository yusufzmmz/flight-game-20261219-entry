// Deterministic screenshot scenes (?shot=play|cockpit|board|landing&seed=7):
// real gameplay states posed mid-action, never a menu-only cover.
import { startSortie } from './world.js';

export function applyShot(game, name) {
  game.time = 42;
  if (name === 'board') {
    game.screen = 'hangar'; game.aircraft = 4; game.sortie = 6; game.mode = 0;
    return;
  }
  if (name === 'cockpit') {
    game.aircraft = 5; startSortie(game, 10, 2); // Storm Front: Iron Hail
    pose(game, { alt: 1180, speed: 146, throttle: 0.86, bank: -0.34, pitch: 0.16, cargo: 3 });
    game.camera = 'cockpit'; game.objectiveIndex = 3;
    game.objectives.forEach((o, i) => { o.done = i < 3; });
    const ring = game.objectives[3];
    game.plane.x = ring.x - Math.sin(game.plane.heading) * 2300;
    game.plane.y = ring.y + Math.cos(game.plane.heading) * 2300;
    game.plane.alt = ring.alt;
    game.score = 1850; game.elapsed = 96;
    game.callout = 'RING 3/8  +450'; game.calloutAt = game.time - 0.4;
    game.message = 'IRON HAIL — HULL TAKING HAIL';
    return;
  }
  if (name === 'landing') {
    game.aircraft = 2; startSortie(game, 5, 3); // Violet Mesa Crosswind School
    pose(game, { alt: 320, speed: 96, throttle: 0.42, bank: 0.22, pitch: -0.2, cargo: 0 });
    game.objectiveIndex = game.objectives.length - 1;
    game.objectives.forEach((o, i) => { o.done = i < game.objectiveIndex; });
    const runway = game.objectives[game.objectiveIndex];
    game.plane.x = runway.x - Math.sin(game.plane.heading) * 2600;
    game.plane.y = runway.y + Math.cos(game.plane.heading) * 2600;
    game.score = 2140; game.elapsed = 128;
    game.callout = 'FINAL — CRAB INTO 22 KT'; game.calloutAt = game.time - 0.4;
    game.message = 'LAND: VIOLET MESA · GEAR DOWN · SINK 240 FPM';
    return;
  }
  // play: chase view threading a gold ring over farmland, cargo aboard
  game.aircraft = 1; startSortie(game, 1, 0); // Saltmarsh Medicine Run
  pose(game, { alt: 920, speed: 138, throttle: 0.78, bank: 0.3, pitch: 0.1, cargo: 3 });
  game.objectiveIndex = 2;
  game.objectives.forEach((o, i) => { o.done = i < 2; });
  const ring = game.objectives[2];
  game.plane.x = ring.x - Math.sin(game.plane.heading) * 1900;
  game.plane.y = ring.y + Math.cos(game.plane.heading) * 1900;
  game.plane.alt = ring.alt;
  game.score = 1250; game.elapsed = 54; game.streak = 2;
  game.callout = 'RING 2/3  +400'; game.calloutAt = game.time - 0.4;
  game.message = 'Drop 3 medicine crates on the marsh target.';
}
function pose(game, values) { Object.assign(game.plane, values); }
