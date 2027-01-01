// Horns of cars. Two notes close together, as nearly every car has, made here: nobody has recorded one yet.
const KINDS=[[405,508],[349,440],[440,554],[370,466],[330,415],[466,587]];
export class CarHorns{
  // ears(): {x,z,yaw} of whoever listens; snd: the sound engine of the trolley
  constructor(snd,ears){this.snd=snd;this.ears=ears;this.last=0;this.log=[]}
  // mood: 0 a tap, 1 annoyed, 2 leaning on it
  blow(car,mood=1){const e=this.ears(),dx=car.x-e.x,dz=car.z-e.z,d=Math.hypot(dx,dz);this.log.push([Math.round(d),mood]);if(this.log.length>40)this.log.shift();const S=this.snd,c=S?.c;if(!c||!S.on||d>130)return;const t0=c.currentTime+.02;if(t0-this.last<.25)return;this.last=t0;
    const k=KINDS[(car.hn??=Math.floor(Math.random()*KINDS.length))],vol=.30*Math.min(1,9/(d+3))*(e.inside?.62:1),pan=c.createStereoPanner(),f=c.createBiquadFilter(),body=c.createBiquadFilter(),g=c.createGain();
    pan.pan.value=Math.max(-.85,Math.min(.85,(dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw))/(d+4)));f.type='lowpass';f.frequency.value=(e.inside?1500:3600)*Math.min(1,30/(d+12)+.35);body.type='peaking';body.frequency.value=1250;body.gain.value=7;body.Q.value=.8;g.gain.value=0;
    const hits=mood==0?[[0,.11]]:mood==1?[[0,.16],[.27,.42]]:[[0,.14],[.24,.16],[.5,.9+Math.random()*.9]];let end=0;for(const[a,l]of hits){g.gain.setValueAtTime(0,t0+a);g.gain.linearRampToValueAtTime(vol,t0+a+.018);g.gain.setValueAtTime(vol,t0+a+l);g.gain.linearRampToValueAtTime(0,t0+a+l+.05);end=a+l+.1}
    for(const n of k)for(const[type,mul,v]of[['sawtooth',1,.5],['square',1.003,.22]]){const o=c.createOscillator(),q=c.createGain();o.type=type;o.frequency.setValueAtTime(n*mul*.985,t0);o.frequency.linearRampToValueAtTime(n*mul,t0+.05);q.gain.value=v;o.connect(q).connect(f);o.start(t0);o.stop(t0+end+.05)}f.connect(body).connect(g).connect(pan).connect(S.out)}
}
