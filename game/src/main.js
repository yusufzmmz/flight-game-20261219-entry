// Otterwing Atlas entry: canvas loop, screen routing, hangar picking,
// camera swap and the pause/mute keys. Simulation lives in world.js.
import { AIRCRAFT, SORTIES } from './config.js';
import { createGame, startSortie, stepFlight } from './world.js';
import { drawGround, drawObjectives, drawSky, drawStorm } from './terrain.js';
import { drawChasePlane } from './plane.js';
import { drawCockpit, drawHud } from './cockpit.js';
import { drawHangar, drawResult } from './screens.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { chime, engineNote, ensureAudio, thunder } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const game = createGame(Number(params.get('seed') || 7));
let lastCallout = '', lastThunder = 0;

const input = createInput(canvas, {
  onKey(code) {
    ensureAudio(game.muted);
    if (code === 'KeyM') game.muted = !game.muted;
    if (code === 'KeyC' && game.screen === 'fly') game.camera = game.camera === 'chase' ? 'cockpit' : 'chase';
    if (code === 'KeyP' && game.screen === 'fly') game.paused = !game.paused;
    if (game.screen === 'hangar') hangarKey(code);
    else if (game.screen === 'result') {
      if (code === 'Enter') startSortie(game, (game.sortie + 1) % SORTIES.length, game.mode);
      if (code === 'KeyH') game.screen = 'hangar';
    } else if (game.screen === 'fly' && code === 'KeyH') game.screen = 'hangar';
  },
  onClick(x, y) {
    ensureAudio(game.muted);
    if (game.screen === 'hangar') {
      if (y > 500 && y < 600) game.mode = Math.min(3, Math.floor(x / 312));
      else if (x < 640 && y > 200 && y < 500) pickAircraft(Math.floor((y - 222) / 66) * 2 + (x > 336 ? 1 : 0));
      else if (x >= 640 && y > 190 && y < 500) game.sortie = Math.max(0, Math.min(11, Math.floor((y - 197) / 23)));
      if (y > 660) launch();
    } else if (game.screen === 'result') game.screen = 'hangar';
  },
});
function hangarKey(code) {
  if (code === 'ArrowDown') game.sortie = (game.sortie + 1) % SORTIES.length;
  if (code === 'ArrowUp') game.sortie = (game.sortie + SORTIES.length - 1) % SORTIES.length;
  if (code === 'ArrowRight') pickAircraft((game.aircraft + 1) % AIRCRAFT.length);
  if (code === 'ArrowLeft') pickAircraft((game.aircraft + AIRCRAFT.length - 1) % AIRCRAFT.length);
  if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(code)) game.mode = Number(code.slice(-1)) - 1;
  if (code === 'Enter') launch();
}
function pickAircraft(i) {
  if (i >= 0 && i < AIRCRAFT.length && game.stars >= AIRCRAFT[i].unlock) game.aircraft = i;
}
function launch() { startSortie(game, game.sortie, game.mode); }

if (params.get('shot')) applyShot(game, params.get('shot'));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!params.get('shot')) {
    stepFlight(game, input, dt);
    if (game.plane) engineNote(game.plane.throttle, game.plane.speed, game.muted);
    if (game.callout !== lastCallout) { lastCallout = game.callout; if (game.callout.includes('+')) chime(); }
    if (game.storm >= 2 && now - lastThunder > 7000) { lastThunder = now; thunder(); }
  }
  draw();
  requestAnimationFrame(frame);
}
function draw() {
  if (game.screen === 'hangar') { drawHangar(ctx, game); return; }
  if (game.screen === 'result') { drawResult(ctx, game); return; }
  drawSky(ctx, game);
  drawGround(ctx, game);
  drawObjectives(ctx, game);
  drawStorm(ctx, game);
  if (game.camera === 'cockpit') drawCockpit(ctx, game);
  else drawChasePlane(ctx, game);
  drawHud(ctx, game);
  if (game.paused) {
    ctx.fillStyle = 'rgba(10,24,40,.55)'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 54px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — P to fly', 640, 370);
  }
}
requestAnimationFrame(frame);
