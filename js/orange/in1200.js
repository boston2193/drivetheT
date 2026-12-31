// How a 1200 sounds. Its own recording leads (rolling, pulling in, pulling out); the 1500 underneath is turned down to a few wheel knocks (js/audio.js). Its own doors, chimes, brake squeal, howling in bends, rattles, and the moan it gives before it moves.
// Cut from the user's video of these trains by tools/cut1200.py, which leaves out every stretch in which somebody can be heard.
import{out as paOut}from'../pavol.js';import{dec}from'../phone.js';import{hush}from'../chimes.js';
const CUT={shut:[0.05,3.63],open:[3.83,1.66],pa:[5.64,1.17],stop0:[6.96,4.51],stop1:[11.62,2.6],howl0:[14.37,4.3],howl1:[18.82,4.1],moan:[23.07,1.65],rat0:[24.87,1.4],rat1:[26.42,0.9],rat2:[27.47,1.0],run0:[28.62,5.2],run1:[33.97,5.2],in:[39.32,10.7],go:[50.17,3.8],fast:[54.12,6.7],stand:[60.97,4.4]};
import{WRECK}from'../train.js';
// the doors ding twice, one leaf slams, the other drags itself shut on its last breath (js/train.js moves them); they fly open in well under a second, a clunk first
export const DOOR12={warn:1.45,close:WRECK.close,open:.8};
const R=Math.random;
export function own1200(c,bus){let B=null,take=null,hum=null,run=[],bg=c.createGain(),held=true,sq=null,hw=null,ratT=0,moanT=-99;bg.connect(bus);
  fetch('sounds/in1200.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>{B=b;const lay=k=>{const s=c.createBufferSource(),g=c.createGain(),[a,l]=CUT[k];s.buffer=B;s.loop=true;s.loopStart=a;s.loopEnd=a+l;g.gain.value=0;s.connect(g).connect(bg);s.start(0,a+R()*l);return{s,g}};hum=lay('stand');run=[lay('run0'),lay('run1'),lay('fast')]}).catch(()=>{});
  const cut=(k,g,r=1,t=c.currentTime,quiet=false)=>{if(!B)return null;const s=c.createBufferSource(),q=c.createGain(),[a,l]=CUT[k];s.buffer=B;s.playbackRate.value=r;q.gain.value=g;(quiet?hush(c,s,'o',r):s).connect(q).connect(bus);s.start(t,a,l);return{s,q,end:t+l/r}},off=(x,t,k=.12)=>{if(x){x.q.gain.setTargetAtTime(0,t,k);x.s.stop(t+k*6)}return null};
  return{log:[],get ready(){return!!B},
    door(k,vol=1,quiet=false){this.log.push(k);if(k=='shut'&&B){const t=c.currentTime,W=t+DOOR12.warn,piece=(at,a,l,g,r=1,dull=0,fade=.05,q0=null)=>{const s=c.createBufferSource(),q=c.createGain();s.buffer=B;s.playbackRate.value=r;const d=l/r;q.gain.setValueAtTime(0,at);q.gain.linearRampToValueAtTime(g*vol,at+.012);q.gain.setValueAtTime(g*vol,at+d-fade);q.gain.linearRampToValueAtTime(0,at+d);let n=q0?hush(c,s,'o',r):s;if(dull){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=dull;n.connect(f);n=f}n.connect(q).connect(bus);s.start(at,a,l)};
      piece(t,CUT.shut[0],1.5,.85,1,0,.08,quiet);
      // the slam: the hardest knock of the same doors, once as it is and once slowed down for its weight
      const S0=W+WRECK.slam-.06;piece(S0,CUT.open[0]+.24,.42,1.75,1.04,0,.2);piece(S0,CUT.open[0]+.24,.36,1.6,.62,900,.25);
      // the other one: four lurches, each a little more tired than the last, and at the end it more or less arrives
      const L=(WRECK.close-WRECK.wait-.35)/4;for(let i=0;i<4;i++)piece(W+WRECK.wait+i*L+.10,CUT.shut[0]+1.84+i*.33,.46-.02*i,.95-.07*i,(.60-.05*i)*(.98+R()*.04),0,.22);
      piece(W+WRECK.close-.42,CUT.shut[0]+3.02,.5,.95,.80,1800,.3);return true}return!!cut(k,k=='open'?.95*vol:.85*vol,.98+R()*.04,c.currentTime,quiet)},pa(vol=1){this.log.push('pa');const x=cut('pa',.8*vol);if(x){x.q.disconnect();x.q.connect(paOut(c,bus))}return!!x},ding(vol=1){if(!B)return false;const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=B;g.gain.setValueAtTime(.85*vol,t);g.gain.setTargetAtTime(0,t+1.25,.06);s.connect(g).connect(bus);s.start(t,CUT.shut[0],1.5);return true},
    // vol: how much of the train you hear at all; everything quiet when it is not a 1200
    tick(t,v,notch,a,curve,inside,vol){if(!B)return;const S=(p,x,k=.25)=>p.setTargetAtTime(x,t,k),m=Math.min(1,v/11);S(hum.g.gain,1.7*vol*(1-.85*m),.4);const w=Math.min(1,v/7),f=Math.min(1,Math.max(0,(v-6)/6)),busy=take&&t<take.end?1:0;run.forEach((q,i)=>{S(q.g.gain,vol*Math.pow(w,.8)*(inside?2.4:1.45)*(1-.6*busy)*[1-.55*f,.6,f*1.15][i]);S(q.s.playbackRate,[1,.93,1][i]*(.80+.30*Math.min(1.3,v/12)))});
      // the whole pull-in of the recording, lined up so its wheels stop with ours, and the pull-out
      if(take&&t>take.end)take=null;const brk=notch<0&&a<-.25;if(vol&&brk&&v>.15&&v<7.5){const T=v/-a,Z=CUT.in[1]-.35;if(!take?.in){if(T<Z-.4){if(take)off(take,t,.2);const s=c.createBufferSource(),q=c.createGain();s.buffer=B;q.gain.value=0;q.gain.setTargetAtTime((inside?1.75:1.5)*vol,t,.35);s.connect(q).connect(bus);s.start(t,CUT.in[0]+Z-T,T+.35+1.5);take={s,q,in:1,p:Z-T,u:t,r:1,end:t+T+2};this.log.push('in')}}else{take.p+=(t-take.u)*take.r;take.u=t;take.r=Math.min(1.2,Math.max(.8,(Z-take.p)/T));S(take.s.playbackRate,take.r,.2);take.end=t+T+.6}}else if(take&&(!vol||take.in&&v>1&&a>-.05))take=off(take,t,.35);
      if(!vol){sq=off(sq,t);hw=off(hw,t);return}
      // the brakes sing on the last stretch, sometimes low and long, sometimes high; the note ends with the wheels
      if(notch<0&&a<-.15&&v>.2&&v<5.4){if(!sq||t>sq.end-.2){const x=cut(R()<.62?'stop0':'stop1',0,.94+R()*.12);if(x){sq=x;sq.g=.7+R()*.5}}if(sq)S(sq.q.gain,.62*sq.g*vol*Math.min(1,(5.6-v)/3),.15)}else if(sq)sq=off(sq,t,v>.2?.3:.06);
      const cu=Math.min(1,Math.max(0,(Math.abs(curve)-.0008)/.0019));if(cu>.05&&v>2){if(!hw||t>hw.end-.35){const x=cut(R()<.5?'howl0':'howl1',0,.92+R()*.18);if(x){hw=x;hw.g=R()<.25?.25:.7+R()*.4}}if(hw)S(hw.q.gain,.60*hw.g*vol*(.35+.65*cu)*Math.min(1,v/6),.25)}else if(hw)hw=off(hw,t,.3);
      // something in the ceiling lets go every few seconds
      if(v>3.5&&t>ratT){if(ratT){cut(['rat0','rat1','rat2'][Math.floor(R()*3)],vol*(.35+.5*R())*(inside?1:.5),.9+R()*.25);this.log.push('rattle')}ratT=t+3+R()*7}
      // the brakes let go: a falling moan, and then she thinks about it
      if(v<.05)held=true;else if(held&&v>.1){held=false;if(t-moanT>8){moanT=t;cut('moan',1.1*vol,.92+R()*.14);if(!take){take=cut('go',(inside?1.6:1.4)*vol,.94+R()*.1,t+.9);this.log.push('go')};this.log.push('moan')}}}}}
