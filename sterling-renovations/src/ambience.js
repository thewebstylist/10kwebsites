// "Listen": a synthesized room tone + fireplace crackle. No audio files, starts muted.
export function createAmbience() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);

  // brown-noise room tone
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const room = ctx.createBufferSource(); room.buffer = buf; room.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
  const roomGain = ctx.createGain(); roomGain.gain.value = 0.32;
  room.connect(lp).connect(roomGain).connect(master); room.start();

  // crackle: short filtered noise bursts on a random schedule
  const fireGain = ctx.createGain(); fireGain.gain.value = 0.5; fireGain.connect(master);
  const pop = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
  const pd = pop.getChannelData(0);
  for (let i = 0; i < pd.length; i++) pd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / pd.length, 3);
  let on = false, level = 0.5, timer = 0;
  const crackle = () => {
    if (!on) return;
    const s = ctx.createBufferSource(); s.buffer = pop;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200 + Math.random() * 3800; bp.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = (0.15 + Math.random() * 0.6) * level;
    s.connect(bp).connect(g).connect(fireGain); s.start();
    timer = setTimeout(crackle, 40 + Math.random() * (520 - level * 360));
  };

  return {
    set(v) {
      on = v;
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(v ? 0.55 : 0, ctx.currentTime + 0.6);
      clearTimeout(timer);
      if (v) crackle();
    },
    fire(v) { level = v; },
  };
}
