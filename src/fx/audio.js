// All cues and the backing loop share one audio context.
let ctx, output, fx;
const samples = new Map();
function loadSample(name) {
  if (!samples.has(name)) {
    const pending = fetch('/sfx/' + name + '.mp3')
      .then((response) => {
        if (!response.ok) throw Error(response.status);
        return response.arrayBuffer();
      })
      .then((bytes) => ctx.decodeAudioData(bytes))
      .catch(() => {
        samples.delete(name);
        return null;
      });
    samples.set(name, pending);
  }
  return samples.get(name);
}
export function prime() {
  if (!unlock()) return;
  for (const key of ['glass', 'sling', 'paper', 'peel', 'felt']) loadSample(key);
}
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export function unlock() {
  if (!window.AudioContext) return false;
  if (!ctx) {
    ctx = new AudioContext();
    output = ctx.createGain();
    fx = ctx.createGain();
    fx.gain.value = 0; // Instrument-only sessions keep interface effects muted.
    output.connect(ctx.destination);
    fx.connect(ctx.destination);
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
  return true;
}

function voice(dest, t, f, end, duration, volume, type = 'sine', attack = 0.007) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + duration * 0.76);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.00001, t + duration);
  osc.connect(gain).connect(dest);
  osc.start(t);
  osc.stop(t + duration + 0.01);
}

let lastHover = -1;
export function sound(name, rate = 1, level = 0.72, hover = false) {
  if (!ctx || !fx.gain.value || ctx.state === 'closed' || (hover && ctx.state !== 'running')) return;
  if (hover && ctx.currentTime - lastHover < 0.08) return;
  if (hover) lastHover = ctx.currentTime;
  const t = ctx.currentTime;
  loadSample(name === 'swing' ? 'sling' : name).then((buffer) => {
    if (!buffer || !fx.gain.value || ctx.currentTime - t > 0.35) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    if (name === 'felt') {
      // Speeding up a felt sample also brightens its hammer noise. Round off
      // the attack and let the cutoff follow the key to keep the high notes clear.
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 1500 + 150 * rate;
      tone.Q.value = -4;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.011);
      source.connect(tone).connect(gain);
    } else {
      gain.gain.value = level;
      source.connect(gain);
    }
    gain.connect(fx);
    source.start();
  });
}
export function volumes(music, effects) {
  if (!ctx) return;
  output.gain.setTargetAtTime(music / 100, ctx.currentTime, 0.025);
  fx.gain.value = effects / 100;
}
// A short fundamental with a softer, inharmonic overtone for each steel tongue.
export function strike(midi, volume, preview = false) {
  if (preview ? ctx?.state !== 'running' : !unlock()) return;
  const t = ctx.currentTime;
  const f = hz(midi);
  const bus = preview ? fx : output;
  if (!preview) output.gain.setTargetAtTime(volume / 100, t, 0.01);
  voice(bus, t, f * 1.004, f, 1.9, 0.15);
  voice(bus, t, f * 2.01, f * 2, 0.76, 0.045);
  voice(bus, t, f * 3.24, f * 3.21, 0.27, 0.022);
}

// Map the soft C3 recording to the upper register, G4 through A5.
const feltRoot = hz(48);
const pianoKeys = [67, 69, 72, 74, 76, 79, 81];
let lastKey = -1;
export function piano(index, hover = false) {
  if (!ctx || !fx.gain.value || (hover && ctx.state !== 'running')) return;
  if (hover && ctx.currentTime - lastKey < 0.062) return;
  lastKey = ctx.currentTime;
  const note = pianoKeys[index % pianoKeys.length];
  sound('felt', hz(note) / feltRoot, 0.36);
}

let recording,
  offset = 0;
export function startMusic(report) {
  if (!unlock()) return;
  let active = true,
    source,
    started;
  const mix = ctx.createGain();
  mix.gain.value = 0;
  mix.connect(ctx.destination);
  const play = () => {
    if (!active || source || document.hidden || ctx.state !== 'running') return;
    recording ??= fetch('/audio/after-hours.mp3')
      .then((r) => {
        if (!r.ok) throw Error(r.status);
        return r.arrayBuffer();
      })
      .then((bytes) => ctx.decodeAudioData(bytes))
      .catch(() => {
        recording = null;
        return null;
      });
    recording.then((buffer) => {
      if (!buffer || !active || source || document.hidden || ctx.state !== 'running') return;
      source = ctx.createBufferSource();
      source.loop = true;
      source.buffer = buffer;
      source.connect(mix);
      started = ctx.currentTime;
      mix.gain.cancelScheduledValues(started);
      mix.gain.setValueAtTime(0, started);
      mix.gain.linearRampToValueAtTime(0.155, started + 0.55);
      source.start(started, offset);
      report(true);
    });
  };
  function pause() {
    if (!source) return;
    const now = ctx.currentTime;
    offset = (offset + now - started) % source.buffer.duration;
    const previous = source;
    mix.gain.cancelScheduledValues(now);
    mix.gain.setTargetAtTime(0, now, 0.018);
    previous.stop(now + 0.1);
    previous.onended = () => previous.disconnect();
    source = null;
    if (active) report(false);
  }
  const sync = () => (document.hidden || ctx.state !== 'running' ? pause() : play());
  const resume = (event) => {
    if (source || event.target.closest?.('[data-track],[data-mute]')) return;
    if (unlock()) play();
  };
  ctx.addEventListener('statechange', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('click', resume);
  document.addEventListener('keydown', resume);
  play();
  return () => {
    active = false;
    pause();
    ctx.removeEventListener('statechange', sync);
    document.removeEventListener('visibilitychange', sync);
    document.removeEventListener('click', resume);
    document.removeEventListener('keydown', resume);
    setTimeout(() => mix.disconnect(), 150);
  };
}
