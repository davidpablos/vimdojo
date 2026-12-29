/**
 * Micro-efectos chiptune/8-bit sutiles usando Web Audio API (sin archivos externos).
 */

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.06, type = 'triangle', gainPeak = 0.035, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function playSound(kind, enabled = true) {
  if (!enabled) return;
  switch (kind) {
    case 'key':
      playTone(280, 0.028, 'triangle', 0.014);
      break;
    case 'checkpoint':
      playTone(523.25, 0.06, 'square', 0.025, 0);
      playTone(659.25, 0.08, 'square', 0.022, 0.055);
      break;
    case 'warn':
      playTone(190, 0.09, 'sawtooth', 0.028, 0);
      playTone(145, 0.12, 'sawtooth', 0.024, 0.08);
      break;
    case 'victory':
      playTone(523.25, 0.08, 'triangle', 0.035, 0);
      playTone(659.25, 0.08, 'triangle', 0.035, 0.075);
      playTone(783.99, 0.09, 'triangle', 0.035, 0.15);
      playTone(1046.5, 0.22, 'triangle', 0.04, 0.23);
      break;
    case 'blocked':
      playTone(120, 0.07, 'square', 0.025);
      break;
    default:
      break;
  }
}
