import{CUT}from './real1700.js';
// Steel wheels slamming through the crossovers before Park: the loudest moment of the ride.
// All of it is recorded: single hits and a stretch of the crossovers from the user's own ride into Park (the Red Comet recording), with wheel bangs from their 1700s.
// It then slaps back off the tunnel walls.
export function clatter(c,out){
  const sr=c.sampleRate,R=Math.random,TAU=6.2832;
  let real=null,bed=null,last=-1;
  // the tunnel: hard slaps off the walls a car's width away, then a short thick tail
  const ir=c.createBuffer(2,sr*.9,sr);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let l=0;for(let i=0;i<d.length;i++){const q=i/sr,w=R()*2-1;l+=(w-l)*(.045+.10*Math.exp(-q/.03));d[i]=l*Math.exp(-q/.17)*1.1}for(const[t,g]of ch?[[.019,.8],[.043,.55],[.071,.45],[.108,.30]]:[[.013,.8],[.037,.6],[.064,.40],[.097,.34]])for(let i=0;i<60;i++)d[Math.floor(t*sr)+i]+=g*.6*Math.sin(i*.16+ch)*Math.exp(-i/22)}
  const bus=c.createGain(),cv=c.createConvolver(),wet=c.createGain();cv.buffer=ir;wet.gain.value=.55;bus.connect(out);bus.connect(cv).connect(wet).connect(out);
  const hit=(b,t,g,rate,f,pan,o,d)=>{const s=c.createBufferSource(),lp=c.createBiquadFilter(),q=c.createGain(),p=c.createStereoPanner();s.buffer=b;s.playbackRate.value=rate;lp.type='lowpass';lp.frequency.value=f;lp.Q.value=.3;q.gain.value=g;p.pan.value=pan;s.connect(lp).connect(q).connect(p).connect(bus);d?s.start(t,o,d):s.start(t)};
  // t = when the wheel really gets there, near = 1 under you down to 0 far along the train
  const play=(t,g,big,near)=>{if(!real)return;let k;do k=Math.floor(R()*6);while(k==last);last=k;const f=900+7600*Math.pow(near,1.6),v=g*(big?1.2:.72)*(.85+R()*.3),pan=(R()-.5)*.7,x=CUT['x'+k],y=CUT['thud'+Math.floor(R()*5)];
    // the hit as recorded, a wheel bang landing with it, and the same hit slowed right down for the weight under the floor.
    hit(real,t,v*2.2,.92+R()*.16,Math.min(f,7000),pan,x[0],x[1]);hit(real,t+(big?.026:.015),v*.5,.86+R()*.12,Math.min(f,7000),-pan,y[0],y[1]);hit(real,t,v*(big?.3:.13),(big?.45:.58)+R()*.06,Math.min(f,1100),0,x[0],x[1]);
    // under the hits, the same crossovers as one unbroken stretch, for as long as wheels keep landing near you
    if(near>.3){const p=bed.gain;p.cancelScheduledValues(t);p.setTargetAtTime(g*1.3*near,t,.05);p.setTargetAtTime(0,t+.34,.22)}};
  // one knock by itself (js/knocks.js): a wheel bang through the floor, lo = slowed down, so it comes from deeper
  play.knock=(t,g,lo)=>{if(!real)return;const y=CUT['thud'+Math.floor(R()*5)],r=(lo?.52:.8)+R()*.26,p=(R()-.5)*.5;hit(real,t,g*(lo?1.5:1.05),r,lo?900:1500+R()*2600,p,y[0],y[1]);if(lo||R()<.5)hit(real,t+.008,g*.5,.42+R()*.1,500,-p,y[0],y[1])};
  play.use=b=>{real=b;const s=c.createBufferSource(),lp=c.createBiquadFilter(),[a,l]=CUT.xbed;bed=c.createGain();bed.gain.value=0;s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=a+l;lp.type='lowpass';lp.frequency.value=1900;lp.Q.value=.3;s.connect(lp).connect(bed).connect(bus);s.start(0,a)};return play}
