// audio.js — tiny synthesized sounds, made with WebAudio at the moment
// they are played. No audio files, nothing to load: a bell is a struck
// sine with a long tail, a pickup is a soft pop, the launch is a small
// rising arpeggio. The context is created lazily on the first user
// gesture, as browsers require.

let ctx = null;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, duration, type, gainPeak, glideTo) {
  const ac = audioContext();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playPop() {
  tone(520, 0, 0.12, 'sine', 0.18, 880);
}

export function playStep() {
  tone(140, 0, 0.05, 'triangle', 0.05, 110);
}

export function playBell() {
  // a struck bell: fundamental plus two inharmonic partials, long decay
  tone(392, 0, 1.6, 'sine', 0.22);
  tone(587, 0, 1.1, 'sine', 0.10);
  tone(1046, 0, 0.6, 'sine', 0.05);
}

export function playSnip() {
  tone(1800, 0, 0.05, 'square', 0.06, 900);
  tone(1500, 0.07, 0.05, 'square', 0.05, 800);
}

export function playPour() {
  tone(300, 0, 0.35, 'sine', 0.07, 520);
}

export function playLaunch() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.5, 'sine', 0.12));
}
