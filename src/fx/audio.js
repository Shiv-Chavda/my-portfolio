// An original, locally synthesized score. Schedule ahead on the audio clock
// so animation frames and React updates don't change the groove.
export const tracks = [
  { name: 'Rooftop FM', bpm: 84, bass: [38, 34, 41, 36], lead: [69, 72, 76, 77, 81] },
  { name: 'Neon Detour', bpm: 106, bass: [33, 36, 38, 41], lead: [64, 67, 69, 72, 74] },
  { name: 'After Hours', bpm: 72, bass: [40, 36, 43, 38], lead: [71, 74, 76, 79, 83] },
];
let ctx, output, fx, timer, rhythm, bar, next, active;
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
export function unlock() {
  if (!window.AudioContext) return false;
  if (!ctx) {
    ctx = new AudioContext();
    output = ctx.createGain();
    fx = ctx.createGain();
    output.connect(ctx.destination);
    fx.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}

function voice(dest, t, f, end, duration, volume, type = 'sine', attack = .007) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + duration * .76);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(.00001, t + duration);
  osc.connect(gain).connect(dest);
  osc.start(t);
  osc.stop(t + duration + .01);
}

let lastHover = -1;
export function sound(type) {
  if (!ctx || !fx.gain.value) return;
  const t = ctx.currentTime;
  if (type === 'hover') {
    if (t - lastHover < .09) return;
    lastHover = t;
    voice(fx,t,810,530,.07,.065);
  } else if (type === 'swing') {
    voice(fx,t,160,1350,.31,.1,'triangle',.04);
    voice(fx,t+.09,660,110,.41,.09);
  } else {
    voice(fx,t,480,135,.13,.14,'triangle');
    voice(fx,t+.035,900,720,.09,.05);
  }
}
export function volumes(music, effects) {
  if (!ctx) return;
  output.gain.setTargetAtTime(music / 100, ctx.currentTime, .025);
  fx.gain.value = effects / 100;
}
function schedule() {
  const { bpm, bass, lead } = tracks[active];
  const tick = 30 / bpm;
  if (next < ctx.currentTime) next = ctx.currentTime + .02;
  while (next < ctx.currentTime + .24) {
    const beat = bar % 8;
    const index = Math.floor(bar / 8) % 4;
    const root = bass[index];
    if (beat === 0 || beat === 5) {
      const f = hz(root);
      voice(rhythm,next,f,f,tick * 4,.23);
      if (!beat) {
        for (const n of [root+12,root+19,lead[index]-12]) {
          voice(rhythm,next,hz(n),hz(n)*.998,tick*10,.085,'sine',.15);
        }
      }
    }
    if ([0, 3, 6].includes(beat)) voice(rhythm,next,128,43,.27,.22);
    if (beat % 2) voice(rhythm,next,6200,3500,.065,.014,'triangle');
    if ([1, 2, 4, 7].includes(beat)) {
      const f = hz(lead[(index*3 + beat + Math.floor(bar/32))%5]);
      voice(rhythm,next,f,f,tick*2,.085,'triangle',.014);
      voice(rhythm,next+tick*1.5,f,f,tick*3,.026);
    }
    bar=(bar+1)%128;
    next+=tick;
  }
}
export function stop() {
  clearInterval(timer);
  if (!rhythm) return;
  const old = rhythm;
  rhythm = null;
  old.gain.setTargetAtTime(0,ctx.currentTime,.025);
  setTimeout(()=>old.disconnect(),180);
}
export function play(index) {
  stop();
  if (!unlock()) return false;
  active=index;
  rhythm=ctx.createGain();
  rhythm.connect(output);
  next=ctx.currentTime+.025;
  bar=0;
  schedule();
  timer=setInterval(schedule,70);
  return true;
}
