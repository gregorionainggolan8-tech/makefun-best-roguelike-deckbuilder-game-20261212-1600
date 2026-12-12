// Procedural WebAudio sounds: no files, no network. Starts on first input.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  card: () => tone(520, 0.09, 'triangle', 0.05, 760),
  hit: () => tone(160, 0.16, 'sawtooth', 0.09, 70),
  block: () => tone(300, 0.12, 'square', 0.045, 210),
  flame: () => tone(880, 0.22, 'sine', 0.06, 1320),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.08, 110),
  coin: () => { tone(1180, 0.1, 'triangle', 0.06); setTimeout(() => tone(1560, 0.16, 'triangle', 0.06), 70); },
  bell: () => tone(392, 0.7, 'sine', 0.09, 388),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.07), i * 180)),
};
