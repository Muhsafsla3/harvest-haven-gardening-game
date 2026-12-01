// Harvest Haven — audio: tiny WebAudio synth, no sound files.
let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export const sfx = {
  plant() { tone(420, 0.12, 'sine', 0.14); tone(640, 0.1, 'sine', 0.1, 0.06); },
  water() { tone(900, 0.08, 'triangle', 0.06); tone(700, 0.08, 'triangle', 0.06, 0.07); tone(520, 0.1, 'triangle', 0.06, 0.14); },
  harvest() { tone(523, 0.12, 'sine', 0.14); tone(659, 0.12, 'sine', 0.14, 0.08); tone(784, 0.18, 'sine', 0.14, 0.16); },
  coin() { tone(988, 0.1, 'square', 0.06); tone(1319, 0.16, 'square', 0.06, 0.07); },
  error() { tone(180, 0.15, 'sawtooth', 0.06); },
  day() { tone(392, 0.14, 'sine', 0.12); tone(523, 0.14, 'sine', 0.12, 0.1); tone(659, 0.2, 'sine', 0.12, 0.2); },
};
