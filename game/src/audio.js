// Synthesised engine, wind, ring chime and thunder. No audio files, no network.
let ctx = null, engine = null, gain = null;
export function ensureAudio(muted) {
  if (muted || ctx) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 72;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    gain = ctx.createGain(); gain.gain.value = 0.035;
    engine.connect(filter).connect(gain).connect(ctx.destination); engine.start();
  } catch { ctx = null; }
}
export function engineNote(throttle, speed, muted) {
  if (!ctx || !engine) return;
  engine.frequency.value = 55 + throttle * 85 + speed * 0.12;
  gain.gain.value = muted ? 0 : 0.025 + throttle * 0.04;
}
export function chime() {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(880, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.16);
  g.gain.setValueAtTime(0.09, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.34);
}
export function thunder() {
  if (!ctx) return;
  const len = ctx.sampleRate * 0.7, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
  const g = ctx.createGain(); g.gain.value = 0.16;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
