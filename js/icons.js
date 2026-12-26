// Pixel icon set + tiny WebAudio sound synth.
const ICON_PATHS = {
  sofa: 'M2 5h5v3h6v5h-3v-3H6v3H3V8H2z',
  hide: 'M1 7h2V5h2V4h6v1h2v2h2v1h-1v2h-2v1H5v-1H3V9H1zm5 0v2h4V7z',
  table: 'M2 5h12v2h-1v6h-2V9H5v4H3V8H2z',
  cup: 'M3 5h8v7H3zm2 2v3h4V7zM11 6h3v4h-1V7h-2zM4 3h2v1H4zm4 0h2v1H8z',
  rug: 'M1 4h14v8H1zm2 2v4h10V6z',
  dresser: 'M2 4h12v8H2zm2 1v2h3V5zm5 0v2h3V5zM4 9v1h3V9zm5 0v1h3V9z',
  vase: 'M6 2h4v2h2v3h-1v4h-1v2H6v-2H5V7H4V4h2zm2 1v1h1V3zM3 2h2v1H3zm8 0h2v1h-2z',
  scratch: 'M3 2h2v7H3zm3 1h2v8H6zm4-1h2v8h-2zM2 12h12v2H2z',
  bowl: 'M2 6h12v2h-1v3h-2v2H5v-2H3V8H2zm4-3h4v1H6zm1-2h2v1H7z',
  heart: 'M2 5h1V3h4v2h2V3h4v2h1v5h-1v2h-2v2H7v-2H5v-2H3V8H2z',
  pet: 'M5 2h2v3H5zm4 0h2v3H9zM2 6h3v3H2zm9 0h3v3h-3zM5 10h6v4H5z',
  fish: 'M1 8h2V6h2V4h4v2h2V5h2v2h2v2h-2v2h-2V10H5v-1H3V8H1zm3 0h2v2H4z',
  ball: 'M5 3h6v2h2v6h-2v2H5v-2H3V5h2zm0 3v4h2v2h2v-2h2V6h-2V5H7v1z',
  eye: 'M1 7h2V5h2V4h6v1h2v2h2v1h-1v2h-2v1H5v-1H3V9H1zm5 0v2h4V7z',
  paw: 'M4 2h2v3H4zm6 0h2v3h-2zM1 6h3v3H1zm11 0h3v3h-3zM5 9h6v4H9v1H7v-1H5z',
  check: 'M2 8h2v2h2V8h2V6h2V4h2v2h-2v2h-2v2H6v2H4v-2H2z',
};

export function iconSvg(name, cls = '') {
  const p = ICON_PATHS[name] || ICON_PATHS.paw;
  const fillRule = (name === 'hide' || name === 'rug' || name === 'dresser') ? ' fill-rule="evenodd"' : '';
  return `<svg class="${cls}" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path d="${p}"${fillRule} fill="currentColor"/></svg>`;
}

export const SFX = (() => {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, start, dur, type = 'triangle', vol = 0.045, slideTo = null) {
    if (!ctx) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(start, dur, vol = 0.03, freq = 1800) {
    if (!ctx) return;
    const t0 = ctx.currentTime + start;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = freq; filt.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(filt); filt.connect(g); g.connect(ctx.destination); src.start(t0);
  }
  const play = {
    select: () => { tone(560, 0, 0.07, 'triangle', 0.04); tone(760, 0.06, 0.08, 'triangle', 0.035); },
    command: () => { tone(520, 0, 0.06, 'square', 0.022); tone(700, 0.06, 0.07, 'square', 0.02); },
    jump: () => { tone(300, 0, 0.17, 'triangle', 0.045, 720); },
    pet: () => { tone(420, 0, 0.09, 'sine', 0.045, 560); tone(620, 0.09, 0.12, 'sine', 0.035, 520); },
    eat: () => { noise(0, 0.07, 0.05, 1400); noise(0.13, 0.06, 0.04, 1200); noise(0.25, 0.06, 0.035, 1500); },
    scratch: () => { noise(0, 0.09, 0.035, 2600); noise(0.14, 0.07, 0.03, 2200); },
    mission: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.085, 0.16, 'triangle', 0.048)); },
    levelup: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.095, 0.22, 'triangle', 0.055)); },
    error: () => { tone(200, 0, 0.12, 'square', 0.02, 150); },
    toggle: () => { tone(480, 0, 0.06, 'triangle', 0.03); },
  };
  return {
    play(name) { if (muted) return; const c = ensure(); if (!c) return; (play[name] || (() => {}))(); },
    unlock() { if (!muted) ensure(); },
    setMuted(v) { muted = !!v; if (!muted) ensure(); },
    get muted() { return muted; },
  };
})();

export const MISSION_POOL = [
  { id: 'sofa_sleep', text: 'Siestea en los cojines del sofá', reward: 8, icon: 'sofa' },
  { id: 'hide', text: 'Escóndete bajo el sofá', reward: 7, icon: 'hide' },
  { id: 'table', text: 'Salta sobre la mesa ratona', reward: 8, icon: 'table' },
  { id: 'tray', text: 'Juega con la taza de la bandeja', reward: 9, icon: 'cup' },
  { id: 'rug', text: 'Descansa en la alfombra', reward: 7, icon: 'rug' },
  { id: 'dresser', text: 'Sube a la cómoda', reward: 9, icon: 'dresser' },
  { id: 'vase', text: 'Juega con el florero', reward: 10, icon: 'vase' },
  { id: 'scratch', text: 'Afila las uñas en el rascador', reward: 8, icon: 'scratch' },
  { id: 'eat', text: 'Come del cuenco', reward: 8, icon: 'bowl' },
  { id: 'pet', text: 'Acaricia a un gatito', reward: 6, icon: 'pet' },
];
