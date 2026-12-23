// A tiny score, synthesised: a street that fades out as the cup covers the sun.
export function createScore() {
  let ctx, street, low, tone, chord, master, on = false;
  function build() {
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    // Street: brown noise with slow swells
    const n = ctx.sampleRate * 8, buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c); let b = 0;
      for (let i = 0; i < n; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.2; }
      for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); }
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = 8 - 4000 / ctx.sampleRate;
    low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 2600;
    street = ctx.createGain(); street.gain.value = 0.5;
    const swell = ctx.createOscillator(), depth = ctx.createGain(), sg = ctx.createGain();
    swell.frequency.value = 0.09; depth.gain.value = 0.35; sg.gain.value = 0.75; swell.connect(depth).connect(sg.gain); swell.start();
    src.connect(low).connect(sg).connect(street).connect(master); src.start();
    const voice = (freqs, type) => {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
      freqs.forEach((f, i) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = f; o.detune.value = (i % 2 ? 5 : -5); a.gain.value = 1 / freqs.length / (1 + i * 0.35); o.connect(a).connect(g); o.start(); });
      return g;
    };
    tone = voice([110, 110.4, 220, 329.63], 'sine');
    chord = voice([110, 164.81, 220, 277.18, 329.63, 440], 'triangle');
  }
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return {
    toggle() {
      if (!ctx) build();
      on = !on; ctx.resume();
      master.gain.setTargetAtTime(on ? 0.6 : 0, ctx.currentTime, 0.25);
      return on;
    },
    sleep(hidden) { if (ctx && on) hidden ? ctx.suspend() : ctx.resume(); },
    at(t) {
      if (!ctx || !on) return;
      const cover = smooth(6.6, 7.7, t), now = ctx.currentTime, back = smooth(8.7, 9.4, t);
      street.gain.setTargetAtTime(0.5 * (1 - cover) * (1 - 0.35 * smooth(1, 4, t)), now, 0.12);
      low.frequency.setTargetAtTime(2600 * (1 - cover) ** 2 + 120, now, 0.12);
      tone.gain.setTargetAtTime(0.13 * smooth(7.9, 8.4, t) * (1 - back), now, 0.4);
      chord.gain.setTargetAtTime(0.12 * back, now, 0.6);
    },
  };
}
