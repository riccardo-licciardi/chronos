let frame = 0;
export function celebrate(enabled: boolean, reduced: boolean) {
  if (frame) cancelAnimationFrame(frame);
  if (!enabled || !window.requestAnimationFrame) return;
  // Attendere il rendering di Vue prima di cercare il canvas.
  frame = requestAnimationFrame(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(".victory canvas");
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    const rand = Math.random, tau = Math.PI * 2;
    const colors = ["#ffcc57","#66fcff","#ff5d83","#8dffbb","#be94ff","#fff2b0"];
    const quiet = reduced || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const paper = Array.from({length: quiet ? 42 : 165}, (_,i) => ({
      x: rand()*1600, y: rand()*1040, speed: 58+rand()*120, angle: rand()*tau, color: colors[i%6]
    }));
    const shells = Array.from({length: quiet ? 2 : 6}, (_, i) => ({
      x:0, y:0, age:i*.49, color:colors[i], sparks: [] as {x:number,y:number}[]
    }));
    function reset(s: typeof shells[number], i:number) {
      s.x = 110+rand()*300+(i%2)*1080;
      s.y = 95+rand()*430;
      s.color = colors[Math.floor(rand()*6)];
      s.sparks = Array.from({length:96}, (_,j)=>{
        const a = j*tau/96, v = (j%3 ? 250 : 120)*(1+rand()*.32);
        return {x:v*Math.cos(a),y:v*Math.sin(a)};
      });
    }
    shells.forEach(reset);
    let last = performance.now(), clock = 0;
    function draw(now:number) {
      if (!canvas?.isConnected || !c) return;
      const dt = Math.min(.05,(now-last)/1000);
      last=now; clock+=dt;
      c.clearRect(0,0,1600,900);
      c.globalCompositeOperation="lighter";
      shells.forEach((s,i)=>{
        s.age+=dt;
        if(s.age>3){s.age=0;reset(s,i)}
        const t=quiet?.52:s.age-.65;
        c.strokeStyle=s.color;
        if(t<0){
          const y=s.y+(900-s.y)*t*t/.4225;
          c.lineWidth=4;
          c.beginPath();c.moveTo(s.x,y);c.lineTo(s.x,y+45);c.stroke();
          return;
        }
        const radius=(1-Math.exp(-1.7*t))*.69;
        const tail=(1-Math.exp(-1.7*Math.max(0,t-.11)))*.69;
        c.globalAlpha=Math.max(0,1-t/2.1);
        c.lineWidth=2.6;
        c.beginPath();
        for(const v of s.sparks){
          c.moveTo(s.x+v.x*tail,s.y+v.y*tail+52*t*t);
          c.lineTo(s.x+v.x*radius,s.y+v.y*radius+52*t*t+3);
        }
        c.stroke();
        c.globalAlpha=1;
      });
      c.globalCompositeOperation="source-over";
      for(const p of paper){
        const y=(p.y+clock*p.speed)%1040-70;
        const a=p.angle+clock*2;
        c.save();c.translate(p.x+40*Math.sin(a),y);c.rotate(a);
        c.fillStyle=p.color;c.fillRect(-6,-3,13,7*Math.cos(a*2));c.restore();
      }
      if(!quiet) frame=requestAnimationFrame(draw);
    }
    draw(last);
  });
}
