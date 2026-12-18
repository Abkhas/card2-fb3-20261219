// Tiny WebAudio synth: card snaps, gate water, chain pops, victory fanfare and defeat fall.
// No audio files; the context starts on the first click or key press.

export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function noise(duration, gain = 0.15, delay = 0, highpass = 400) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const frames = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, frames, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  function play(name) {
    switch (name) {
      case 'click':
        tone(620, 0.06, 'triangle', 0.18, 760);
        break;
      case 'card':
        noise(0.09, 0.12, 0, 900);
        tone(420, 0.12, 'triangle', 0.18, 260);
        break;
      case 'snap':
        tone(300, 0.08, 'square', 0.12, 180);
        noise(0.05, 0.1, 0, 1200);
        break;
      case 'gate':
        noise(0.4, 0.16, 0, 250);
        tone(110, 0.5, 'sawtooth', 0.12, 70);
        tone(330, 0.25, 'triangle', 0.1, 440, 0.08);
        break;
      case 'chain':
        tone(660, 0.1, 'triangle', 0.16, 880);
        tone(880, 0.12, 'triangle', 0.14, 1100, 0.07);
        break;
      case 'strike':
        noise(0.16, 0.2, 0, 180);
        tone(160, 0.22, 'sawtooth', 0.18, 60);
        break;
      case 'order':
        tone(520, 0.08, 'triangle', 0.14, 660);
        tone(780, 0.1, 'triangle', 0.12, 900, 0.06);
        break;
      case 'error':
        tone(180, 0.14, 'square', 0.12, 120);
        break;
      case 'draft':
        [660, 880, 1100].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, f * 1.15, i * 0.07));
        break;
      case 'win':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.36, 'triangle', 0.18, null, i * 0.11));
        noise(0.5, 0.08, 0.1, 2000);
        break;
      case 'lose':
        [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'sawtooth', 0.12, f * 0.92, i * 0.14));
        break;
      default:
        break;
    }
  }

  return { ensure, play };
}
