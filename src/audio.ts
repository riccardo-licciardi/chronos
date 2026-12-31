// Una piccola platea stereo. Ogni battito è un gruppo di impulsi di rumore filtrato.
let ctx: AudioContext | undefined;
let source: AudioBufferSourceNode | undefined;
let active = false;
export function prepareAudio() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
}
function applause(c: AudioContext, level: number) {
  const hz = c.sampleRate;
  const buffer = c.createBuffer(2, hz * 7, hz);
  const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
  const rand = Math.random;
  for (let person = 0; person < 32; person++) {
    const pan = rand(), speed = .21 + rand() * .23;
    const gain = .08 + .19 * rand(), filter = .25 + rand() * .6;
    for (let t = rand() * .55; t < 6.5; t += speed * (.8 + .4 * rand())) {
      const volume = gain * Math.min(1, (6.5 - t) / 2.8) * (.55 + .45 * rand());
      for (const delay of [0, .003, .009, .047, .092]) {
        const start = Math.floor((t + delay + rand() * .002) * hz);
        let amp = volume * (delay > .04 ? .19 : 1);
        const decay = Math.exp(-1 / (hz * (delay > .04 ? .032 : .009)));
        let low = 0, high = 0;
        for (let i = start; i < start + hz * .09; i++) {
          high += (rand() * 2 - 1 - high) * filter;
          low += (high - low) * .17;
          const sample = (high - low) * amp;
          left[i] += sample * Math.sqrt(pan);
          right[i] += sample * Math.sqrt(1 - pan);
          amp *= decay;
        }
      }
    }
  }
  const node = c.createBufferSource(), gain = c.createGain();
  gain.gain.value = level / 100;
  node.buffer = buffer;
  node.connect(gain).connect(c.destination);
  node.start();
  return node;
}
export function audience(visible: boolean, paused: boolean, level: number) {
  if (!visible) {
    source?.stop();
    source = undefined;
    active = false;
    return;
  }
  if (!active && ctx && level) source = applause(ctx, level);
  active = true;
  if (paused) void ctx?.suspend();
  else if (ctx?.state === "suspended") void ctx.resume().catch(() => {});
}

const signals = {
 start:[260,880,.48], move:[500,1150,.31], repeat:[700,940,.15],
 level:[320,1420,.56], tick:[890,620,.19], finish:[370,1640,.62],
 confirm:[420,610,.11], change:[930,460,.12]
} as const;
export function floorSound(volume:number,event:keyof typeof signals){
 if(!volume || !window.AudioContext)return;
 try {
   prepareAudio();
   const c=ctx!;
   const pulse=(kind:keyof typeof signals,delay:number)=>{
     const [a,b,length]=signals[kind], t=c.currentTime+delay;
     const osc=c.createOscillator(), gain=c.createGain();
     osc.frequency.setValueAtTime(a,t);
     osc.frequency.exponentialRampToValueAtTime(b,t+length);
     gain.gain.setValueAtTime(0,t);
     gain.gain.linearRampToValueAtTime(volume*.002,t+.018);
     gain.gain.setValueAtTime(volume*.002,t+length*.56);
     gain.gain.exponentialRampToValueAtTime(.0001,t+length);
     osc.connect(gain).connect(c.destination);
     osc.start(t);osc.stop(t+length);
   };
   if(event==="move"){pulse("confirm",0);pulse("change",.11);}
   pulse(event,event==="move"?.23:0);
   if(event==="repeat")pulse(event,.21);
 }catch(e){console.warn("Segnale del pavimento non disponibile",e);}
}
