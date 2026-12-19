// Keyboard and mouse: W/S throttle, arrows pitch and bank, mouse steers,
// Space drops cargo or a flare, C swaps chase and cockpit cameras.
export function createInput(canvas, hooks) {
  const input = { throttleUp: false, throttleDown: false, climb: false, descend: false,
    left: false, right: false, drop: false, mouseBank: 0, mousePitch: 0 };
  const keys = {
    KeyW: 'throttleUp', KeyS: 'throttleDown', ArrowUp: 'climb', ArrowDown: 'descend',
    ArrowLeft: 'left', ArrowRight: 'right', KeyA: 'left', KeyD: 'right',
  };
  addEventListener('keydown', e => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Space') { input.drop = true; e.preventDefault(); }
    hooks.onKey(e.code);
  });
  addEventListener('keyup', e => { if (keys[e.code]) input[keys[e.code]] = false; });
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    input.mouseBank = ((e.clientX - r.left) / r.width - 0.5) * 1.1;
    input.mousePitch = (0.5 - (e.clientY - r.top) / r.height) * 0.7;
  });
  canvas.addEventListener('mouseleave', () => { input.mouseBank = 0; input.mousePitch = 0; });
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    hooks.onClick((e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720);
  });
  return input;
}
