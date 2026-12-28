// Tiny sound effects made with Web Audio (no files to download). iOS needs a tap before audio can start.
let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, gain = 0.12, type = 'sine') {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g); g.connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.02);
}

export const sounds = {
  enabled: true,
  unlock() { try { audio(); } catch { /* ignore */ } },
  correct() { if (!this.enabled) return; try { tone(660, 0, 0.12); tone(880, 0.1, 0.18); } catch { /* ignore */ } },
  wrong() { if (!this.enabled) return; try { tone(300, 0, 0.18, 0.08, 'triangle'); } catch { /* ignore */ } },
  done() { if (!this.enabled) return; try { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.2)); } catch { /* ignore */ } },
};
