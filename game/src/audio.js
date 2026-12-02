// Synthesized sound effects: no audio files, everything is a small
// WebAudio oscillator or filtered-noise burst, built on first use.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', when = 0, slideTo = null, volume = 1) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.9 * volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, when = 0, lowpass = 1200, volume = 0.7) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.8 * volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
    },
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    click() {
      tone(660, 0.06, 'triangle', 0, null, 0.5);
    },
    plant() {
      tone(220, 0.09, 'sine', 0, 140);
      noise(0.05, 0, 500, 0.4);
    },
    water() {
      noise(0.28, 0, 2600, 0.8);
      tone(880, 0.22, 'sine', 0, 420, 0.35);
    },
    harvest() {
      tone(523, 0.09, 'triangle');
      tone(659, 0.09, 'triangle', 0.08);
      tone(784, 0.14, 'triangle', 0.16);
    },
    coin() {
      tone(988, 0.07, 'square', 0, null, 0.25);
      tone(1319, 0.12, 'square', 0.06, null, 0.22);
    },
    weed() {
      tone(180, 0.12, 'sawtooth', 0, 90, 0.5);
    },
    pest() {
      tone(1400, 0.1, 'square', 0, 700, 0.3);
    },
    season() {
      tone(392, 0.12, 'triangle');
      tone(523, 0.12, 'triangle', 0.1);
      tone(659, 0.2, 'triangle', 0.2);
    },
    over() {
      tone(523, 0.16, 'triangle');
      tone(392, 0.16, 'triangle', 0.15);
      tone(523, 0.16, 'triangle', 0.3);
      tone(659, 0.3, 'triangle', 0.45);
    },
  };
}
