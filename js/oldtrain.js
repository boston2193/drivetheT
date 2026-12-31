import{out as paOut}from'./pavol.js';import{CUT,STOP,RELEASE}from './real1700.js';
// The 1700s and 1500s. Everything here is cut from the user's own videos of 1700s, nothing is synthesised:
// the whole pull-in is played so its squeal ends as the train stops, the whole pull-out as it leaves, a loop of it while rolling,
// and single wheel thumps and squeaks from it in between. The 1500s roll with their own recording (the ride before the Red Comet); the rest they borrow from the 1700s, lower, louder and rougher.
const K={1700:{flats:[[0,1],[.13,.5],[.31,.7],[.52,.85],[.78,.45]],thud:.34,eek:.10,rate:1,roll:.52,take:.60,air:.8,bell:1},
  // "make the 1500s even worse" (user, 26 Dec): ten bad wheels, more squeaks, loose panels (shake); the brake squeal they love stays exactly as loud as it was
  1500:{flats:[[0,1],[.07,.6],[.16,.85],[.27,.5],[.38,.9],[.47,.6],[.58,1],[.70,.75],[.81,.9],[.92,.55]],thud:.66,eek:.34,rate:.88,roll:1,take:.86,air:1.1,bell:.8,loose:1}};
const SQUEAL={1500:[1.41,.93],1700:[.72,1],1800:[.50,1.05],1900:[.32,1.12]};// how loud and how high the brakes squeal
// flanges howling round a curve: how loud, how high, and how much of the curve they howl for
// the 1700s and 1500s howl round every bend, almost without a break (user, 26 Dec)
const CURVE={1500:[2.1,1.05,.97],1700:[1.45,1.14,.95],1800:[.85,1.22,.66],1900:[.60,1.30,.55]};
const LEVEL={1500:1.45,1700:1.4};// everything an old train does, against 1.2 for the rest. The 1500s are the loudest thing on the line by their ten bad wheels; at 2.7 they ran into the limiter all the time and every bang was squashed flat (SQUEAL and CURVE make up for the difference)
const TURN=2.2;// metres per wheel turn
export function oldTrain(c,bus){
  const out=c.createGain(),top=c.createGain();top.gain.value=1.2;{let q=out;for(const[t,f,Q,g]of[['peaking',480,.8,-1]]){const e=c.createBiquadFilter();e.type=t;e.frequency.value=f;e.Q.value=Q;e.gain.value=g;q.connect(e);q=e}q.connect(top).connect(bus)}
  // the rolling sound steps back for a moment under every wheel bang, so each bang is heard and not buried
  const bed=c.createGain();bed.connect(out);const dip=(t,d)=>{bed.gain.setTargetAtTime(1-d,Math.max(0,t-.004),.004);bed.gain.setTargetAtTime(1,t+.055,.05)};
  let seed=11;const R=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(R()*a.length)];
  const sg=c.createGain();sg.gain.value=0;sg.connect(out);let sq=null,lv=0;const cg=c.createGain();cg.gain.value=0;cg.connect(out);let cq=null;
  let rat=0,real=null,rl=[],idle=null,take=null,next=[],held=true,gasT=-9,eekT=0,bout=0,was=null;
  const cut=(n,t,g,r=1,o=0,d=null)=>{if(!real)return null;const s=c.createBufferSource(),q=c.createGain(),[a,l]=CUT[n];s.buffer=real;s.playbackRate.value=r;q.gain.value=g;s.connect(q).connect(out);s.start(t,a+o,d??l-o);return{s,q,n,t,o,end:t+(d??l-o)/r}};
  const drop=(t,k=.25)=>{if(take){take.q.gain.setTargetAtTime(0,t,k);take.s.stop(t+k*6);take=null}},start=(n,t,g,r,o)=>{drop(t,.12);take=cut(n,t,0,r,o);if(take){take.q.gain.setTargetAtTime(g,t,n=='in'?.35:.03);take.r=r}};
  return{log:[],get ready(){return!!real},use(b){real=b;for(const[k,d]of[['roll',0],['roll',.43],['roll15',0],['roll15',.43]]){const s=c.createBufferSource(),g=c.createGain(),[a,l]=CUT[k];s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=a+l;g.gain.value=0;s.connect(g).connect(bed);s.start(0,a+l*d);rl.push({s,g})}const s=c.createBufferSource(),g=c.createGain(),[a,l]=CUT.idle;s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=a+l;g.gain.value=0;s.connect(g).connect(out);s.start(0,a);idle=g},
    bell(t,fleet,vol=1,park=false){drop(t,.3);cut('bell',t,K[fleet].bell*vol,fleet==1500?.97:1);if(park)cut('many',t+.5,.45);this.log.push([+t.toFixed(2),'bell'])},
    // brakes squealing into a stop, on every fleet: the older the train, the worse. One recorded squeal runs into the next, louder as the wheels slow, and stops dead with them
    brakes(t,v,notch,a,fleet,vol){if(!real)return;if(lv!=fleet){lv=fleet;top.gain.setTargetAtTime(LEVEL[fleet]||1.2,t,.05)}const w=SQUEAL[fleet];if(!w)return;const on=notch<0&&a<-.15&&v>.18&&v<9;if(!on){if(sq){sq=null;sg.gain.cancelScheduledValues(t);sg.gain.setTargetAtTime(0,t,v>.18?.25:.05)}return}
      if(!sq)sq={at:t,k:-1,g:.7+R()*.5};const u=Math.min(1,(9-v)/5.5);sg.gain.setTargetAtTime(w[0]*sq.g*u*u*vol,t,.12);
      if(t>=sq.at){let k;do k=Math.floor(R()*4);while(k==sq.k);sq.k=k;const[b,l]=CUT['brk'+k],r=w[1]*(.95+R()*.1),s=c.createBufferSource();s.buffer=real;s.playbackRate.value=r;s.connect(sg);s.start(t,b,l);sq.at=t+l/r-.28}},
    // wheels squealing round a curve, on every fleet: two recorded squeals wander over each other, swelling and dying away as the flanges catch and let go
    curves(t,v,curve,fleet,vol){if(!real)return;const w=CURVE[fleet],old=fleet<1800,cu=Math.min(1,Math.max(0,(Math.abs(curve)-(old?.0008:.0013))/(old?.0019:.0024)));if(!w||cu<=0||v<1.6){if(cq){cq=null;cg.gain.cancelScheduledValues(t);cg.gain.setTargetAtTime(0,t,.35)}return}
      if(!cq)cq={at:[t,t+.9],k:-1,sw:t,g:.8};if(t>=cq.sw){const quiet=R()>w[2];cq.g=quiet?.06:.55+.45*R();cq.sw=t+(quiet?.5+R()*.9:1.2+R()*2.4)}cg.gain.setTargetAtTime(w[0]*cq.g*(.35+.65*cu)*Math.min(1,v/5)*vol,t,.22);
      cq.at.forEach((q,i)=>{if(t<q)return;let k;do k=Math.floor(R()*4);while(k==cq.k);cq.k=k;const[b,l]=CUT['brk'+k],r=w[1]*(.90+R()*.24)*(i?1.17:1),s=c.createBufferSource(),e=c.createGain();s.buffer=real;s.playbackRate.setValueAtTime(r,t);s.playbackRate.linearRampToValueAtTime(r*(.95+R()*.1),t+l/r);const d=l/r;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(i?.6:1,t+.18);e.gain.setValueAtTime(i?.6:1,t+d-.3);e.gain.linearRampToValueAtTime(0,t+d);s.connect(e).connect(cg);s.start(t,b,l);cq.at[i]=t+d-.28})},
    // the chime button: the bells alone, leaving whatever the train is doing running
    ding(t,fleet,vol=1){cut('bell',t,K[fleet].bell*vol*1.2,fleet==1500?.97:1);this.log.push([+t.toFixed(2),'ding'])},
    // the train across the platform pulling away
    leave(t){const x=cut('out',t,.0001);if(x){x.q.gain.setTargetAtTime(.5,t,.3);x.q.gain.setTargetAtTime(0,t+9,1.6)}},
    // the two-note chime before an announcement; the one at Park is famously loud
    pa(t,loud){const x=cut('pa',t,loud>1?loud:(loud?1.5:.75)*(lv==1500?.8:1));if(x){x.q.disconnect();x.q.connect(paOut(c,out))}},
    // everything that is not bolted down any more: panels, ladder and window frames chatter after a bang and die away. The same recorded wheel knocks, small and quick
    shake(t,k,vol=1){const n=6+Math.floor(k*10+R()*4);let q=t+.03;for(let i=0;i<n;i++){const e=1-i/n;cut('thud'+Math.floor(R()*5),q,.20*k*e*(.5+R()*.8)*vol,1.75+R()*.9,0,.12);q+=.035+R()*.045+.03*(1-e)}this.log.push([+t.toFixed(2),'shake'])},
    // k: 'on' brakes applied, 'off' released, 'stop' dumped after stopping, 'go' released to pull away
    air(k,t,fleet,vol=1){const z=K[fleet];if(k=='on'||k=='off'){if(t-gasT<3||take)return}gasT=t;this.log.push([+t.toFixed(2),k]);const g=z.air*vol,r=z.rate;
      if(k=='go')start('out',t,z.take*vol,r,0);else if(k=='off')cut('out',t,g*.7,r,...RELEASE);else if(k=='stop')cut('dump',t+.4,g*.7,r);else cut(R()<.7?'air1':'air2',t,g*.6,r)},
    tick(t,v,notch,a,fleet,vol,curve=0){const z=K[fleet],S=(p,x,k=.1)=>p.setTargetAtTime(x,t,k),brk=notch<0;
      if(!z){for(const q of rl)S(q.g.gain,0);if(idle)S(idle.gain,0);drop(t,.05);next=[];was=null;return}if(!real)return;if(was!=fleet){was=fleet;held=v<.12;drop(t,.05)}
      if(take&&t>take.end)take=null;
      if(v<.05&&!held){held=true;this.air('stop',t,fleet,vol)}else if(held&&v>.12){held=false;this.air('go',t,fleet,vol)}
      // coming in: line the recording up so its wheels stop when ours do, nudging its speed to stay in step
      if(v>.12&&brk&&a<-.25){const T=v/-a;if(take?.n!='in'){if(v<6.5&&T*z.rate<STOP-.5)start('in',t,z.take*vol,z.rate,STOP-T*z.rate)}else{const p=take.p=take.p==null?take.o+(t-take.t)*take.r:take.p+(t-take.u)*take.r;take.u=t;take.r=Math.min(1.18,Math.max(.82,(STOP-p)/T/z.rate))*z.rate;S(take.s.playbackRate,take.r,.2)}}
      else if(take?.n=='in'&&v>1&&a>-.05)drop(t,.5);if(take?.n=='out'&&brk&&a<-.2)drop(t,.6);
      const busy=take?(take.n=='out'?Math.min(1,Math.max(0,(take.end-t)/2.5)):v>.05?1:0):0,sp=Math.min(1.2,Math.pow(v/9.5,.9)),blur=Math.min(1,Math.max(0,(v-9)/8));
      S(idle.gain,(take?.25:.6)*Math.max(0,1-v/2)*vol,.4);
      rl.forEach((q,i)=>{S(q.g.gain,((i>1)!=(fleet==1500)?0:i%2?.3:1)*z.roll*sp*(1+.55*blur)*(1-.85*busy)*vol,.25);S(q.s.playbackRate,(i%2?.90:1)*(.86+.22*Math.min(1.3,v/9.5)),.2)});
      // flat spots: every worn wheel keeps its own beat, scheduled just ahead so the rhythm is exact. The faster, the closer together;
      // by 40 mph (18 m/s) the beats run into each other and are only a roar
      if(v<1)next=[];else z.flats.forEach(([ph,g],i)=>{const T=TURN/v;if(next[i]==null||next[i]<t-.05)next[i]=t+ph*T;while(next[i]<t+.1){cut('thud'+i%5,next[i],z.thud*g*(.3+.7*Math.min(1,v/8))*(1-.42*blur)*(.7+R()*.5)*(1-.5*busy)*vol,z.rate*(.94+R()*.1));dip(next[i],.55*g*(1-.7*blur));next[i]+=T*(1+(R()-.5)*(.01+.9*blur*blur))}});
      if(z.loose&&v>4&&t>rat){if(rat)this.shake(t,.35+.5*Math.min(1,v/14)*R()+.15,vol*(1-.6*busy));rat=t+4+R()*8}
      // squeaks, now and then on straight track, one after another round a curve
      const cu=Math.min(1,Math.max(0,(Math.abs(curve)-.0009)/.0020));if(v>1.5&&t>eekT){if(bout>0){bout--;cut(pick(['eek0','eek1','eek2']),t,z.eek*(.5+.7*R()+cu*1.6)*(1-.7*busy)*vol,z.rate*(.86+R()*.26));eekT=t+(cu>.3?.18+R()*.3:TURN/v*(R()<.7?1:2))}else{bout=1+Math.floor(R()*(cu>.3?9:3));eekT=t+(cu>.3?.2+R()*.6:(fleet==1500?1.5:4)+R()*5)}}}};
}
