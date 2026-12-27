// The pads and the interface have independent gain controls. Load the four
// short, original foley samples only after an explicit sound gesture.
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
  for (const key of ['glass', 'sling', 'paper', 'peel']) loadSample(key);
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
  if (ctx.state === 'suspended') ctx.resume();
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
  if (!ctx || !fx.gain.value || ctx.state === 'closed') return;
  if (hover && ctx.currentTime - lastHover < 0.08) return;
  if (hover) lastHover = ctx.currentTime;
  const t = ctx.currentTime;
  loadSample(name === 'swing' ? 'sling' : name).then((buffer) => {
    if (!buffer || !fx.gain.value || ctx.currentTime - t > 0.35) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain).connect(fx);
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
