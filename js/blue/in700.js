// What a Blue Line train sounds like. All of it comes from the user's own recordings, cut by tools/cut0700.py, which leaves out every stretch in which somebody can be heard.
// There are several of each, some with the echo of the tunnel, and they come out of a shuffled bag: no two stops sound alike (the user: don't just choose one door beep).
import{dec}from'../phone.js';import{voice}from'../annc.js';
const CUT={pa0:[0.05,3.12],pa1:[3.32,2.85],pa2:[6.32,2.6],pa3:[9.07,2.8],bell0:[12.02,1.87],bell1:[14.04,2.36],bell2:[16.55,1.57],beep0:[18.27,0.87],beep1:[19.29,0.62],beep2:[20.06,0.7],beep3:[20.91,0.67],beep4:[21.73,0.64],slide0:[22.52,1.6],slide1:[24.27,1.8],slide2:[26.22,1.35],slide3:[27.72,2.0],slide4:[29.87,1.15],air0:[31.17,2.3],air1:[33.62,1.4],air2:[35.17,1.0],squeal0:[36.32,2.2],squeal1:[38.67,5.0],squeal2:[43.82,3.2],squeal3:[47.17,2.4],squeal4:[49.72,2.7],moan0:[52.57,3.4],moan1:[56.12,2.4],moan2:[58.67,2.4],in:[61.22,14.2],run0:[75.57,4.9],run1:[80.62,5.3],run2:[86.07,5.8],run3:[92.02,5.6],stand:[97.77,3.2],bell3:[101.12,2.7],bell4:[103.97,2.7],shut0:[106.82,1.68],shut1:[108.65,0.93],squeal5:[109.73,4.0],squeal6:[113.88,3.8],squeal7:[117.83,3.8],run4:[121.78,7.0],run5:[128.93,7.0]};
// seconds: the chime before the doors move, closing, opening
export const DOOR7={warn:2.0,close:1.7,open:1.6};
const R=Math.random,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function dress700(snd,L){if(snd.is700||!snd.c)return snd;snd.is700=true;const c=snd.c,bus=snd.bus,W=Object.assign({file:'annblue'},L,{ding:null}),talk=voice(c,snd.vo,W,1.25);let B=null,take=null,hum=null,run=[],held=true,sq=null,moanT=-99,said=0,openT=-99,dead=0,wasV=0;
  const base={update:snd.update.bind(snd)};Object.defineProperty(snd,'an',{get:()=>talk});
  // the motors borrow the tone of the 1900s, further back, so that the recordings lead
  // heard from inside they are dull, with nothing above the hum: on the ride everything over 700 Hz is 15 dB down (the user, 30 Dec)
  const mk=c.createGain(),mud=c.createBiquadFilter();mud.type='lowpass';mud.frequency.value=430;mud.Q.value=.35;mk.gain.value=.62;/* and a longer gear, so every note comes lower and later: it is only borrowed and nobody should recognise it (the user, 30 Dec) */snd.gear=.80;snd.mg.disconnect();snd.mg.connect(mud).connect(mk).connect(snd.saw);
  fetch('sounds/in700.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>{B=b;const lay=k=>{const s=c.createBufferSource(),g=c.createGain(),[a,l]=CUT[k];s.buffer=B;s.loop=true;s.loopStart=a;s.loopEnd=a+l;g.gain.value=0;s.connect(g).connect(bus);s.start(0,a+R()*l);return{s,g}};hum=lay('stand');run=['run0','run1','run4','run2','run3','run5'].map(lay)}).catch(()=>{});
  const cut=(k,g,r=1,t=c.currentTime+.01)=>{if(!B)return null;const s=c.createBufferSource(),q=c.createGain(),[a,l]=CUT[k];s.buffer=B;s.playbackRate.value=r;q.gain.value=g;s.connect(q).connect(bus);s.start(t,a,l);return{s,q,end:t+l/r}},off=(x,t,k=.12)=>{if(x){x.q.gain.setTargetAtTime(0,t,k);x.s.stop(t+k*6)}return null};
  const bag={},next=kind=>{let b=bag[kind]||=[];if(!b.length){b.push(...Object.keys(CUT).filter(k=>k.replace(/\d+$/,'')==kind));for(let i=b.length;i-->1;){const j=Math.floor(R()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b.length>1&&b[b.length-1]==bag['_'+kind])b.unshift(b.pop())}const k=b.pop();bag['_'+kind]=k;snd.log700.push(k);return k};snd.log700=[];
  const vol=()=>(snd.dv??1)*(snd.far??1);
  snd.doorOpen=()=>{if(!snd.on)return;const t=c.currentTime;openT=t;if(R()<.75)cut(next('beep'),.55*vol(),1,t+.02);cut(next('slide'),1.0*vol(),.96+R()*.08,t+.12);cut(next('air'),.35*vol(),.95+R()*.1,t+.05);snd.thump(t+DOOR7.open,.16)};
  snd.doorClose=()=>{if(!snd.on)return;const t=c.currentTime,s=t+DOOR7.warn;cut(next('bell'),.95*vol(),1,t+.03);cut(next('slide'),1.05*vol(),.96+R()*.08,s);/* on the ride the first leaf hits 3.6 s after the chime begins, the other half a second later */cut(next('shut'),1.0*vol(),.97+R()*.06,s+DOOR7.close-.06);snd.thump(s+DOOR7.close-.05,.16);cut(next('air'),.45*vol(),.95+R()*.1,s+DOOR7.close+.35)};
  snd.waiting=()=>{};snd.bellButton=()=>{if(snd.on)cut(next('bell'),.8*vol())};snd.paChime=loud=>{if(snd.on)cut(next('pa'),(loud?1.1:.9)*(snd.far??1))};
  const ring=(key,bell,at)=>{const t=Math.max(at,said+.4);const w=bell?1.75:0,has=talk.has(key);if(!has&&!bell)return false;/* one that is still talking may finish. No recording for this stop yet: the chime, and nothing after it */const go=()=>{if(bell)cut(next('pa'),.62*(snd.far??1));if(has)talk.say(key,1.05,0,w)};const d=t-c.currentTime;d>.05?setTimeout(()=>snd.on&&go(),d*1000):go();said=t+w+(W[key]?.[1]||0);return true};
  // next:, in: and at: a station. The chime rings before the first two; with the doors open there is only the voice
  snd.word=key=>{if(!snd.on)return false;return key.startsWith('at:')?ring(key,false,Math.max(c.currentTime+.05,openT+1.1)):ring(key,true,c.currentTime+.02)};
  // the reminders that belong to no station (js/general.js)
  snd.remind=k=>snd.on&&!snd.talking()&&ring(k,true,c.currentTime+.02);snd.talking=()=>c.currentTime<said;
  // from the third rail to the wire: everything that hums stops for a breath, relays, air, and it all starts again
  snd.change=()=>{if(!snd.on)return;const t=c.currentTime;dead=t+3.3;for(const[d,g]of[[.05,.34],[1.95,.22],[2.1,.30],[3.25,.36]])snd.thump(t+d,g);cut(next('air'),.55*vol(),.9,t+.4);cut(next('air'),.4*vol(),1.05,t+3.3)};
  snd.update=(v,a,notch,tun,inside,dt,door,curve=0,met=[])=>{base.update(v,a,notch,tun,inside,dt,door,curve*.35,met);if(!B||!snd.on)return;const t=c.currentTime,far=(snd.far??1)*(snd.dk??1),S=(p,x,k=.25)=>p.setTargetAtTime(x,t,k),quiet=t<dead&&t>dead-2.2;
    if(quiet){S(snd.vent.g.gain,.004,.12);S(snd.hvac.g.gain,.002,.12)}S(hum.g.gain,quiet?.01:.62*far*(inside?1:.6)*(1-.7*Math.min(1,v/9)),quiet?.12:.5);
    // rolling: three under the harbor, three in the open, and they take turns
    const w=Math.pow(Math.min(1,v/13),1.15),busy=take&&t<take.end?.45:1,o=1-tun;run.forEach((q,i)=>{S(q.g.gain,far*w*busy*(inside?.62:.9)*(i<3?tun:o)*(1+Math.sin(t*.13+i%3*2.094))/3*1.4);S(q.s.playbackRate,(i%2?.96:1)*(.82+.30*Math.min(1.35,v/14)))});
    // the whole run into a station, lined up so that its wheels stop with ours
    if(take&&t>take.end)take=null;const brk=notch<0&&a<-.25;if(brk&&v>.15&&v<9){const T=v/-a,Z=CUT.in[1]-.4;if(!take?.in){if(T<Z-.5){if(take)off(take,t,.2);const s=c.createBufferSource(),q=c.createGain();s.buffer=B;q.gain.value=0;q.gain.setTargetAtTime((inside?.62:.95)*far*(.6+.4*tun),t,.4);s.connect(q).connect(bus);s.start(t,CUT.in[0]+Z-T,T+.4);take={s,q,in:1,p:Z-T,u:t,r:1,end:t+T+1};snd.log700.push('in')}}else{take.p+=(t-take.u)*take.r;take.u=t;take.r=clamp((Z-take.p)/T,.8,1.2);S(take.s.playbackRate,take.r,.2);take.end=t+T+.6}}else if(take&&take.in&&v>1&&a>-.05)take=off(take,t,.35);
    // flanges in the bends; the tighter, the louder. At Bowdoin the loop sings all the way round
    const cu=clamp((Math.abs(curve)-.0022)/.012,0,1);if(cu>.04&&v>1.6){if(!sq||t>sq.end-.35){const x=cut(next('squeal'),0,.93+R()*.14);if(x){sq=x;sq.g=R()<.2?.3:.65+R()*.4}}if(sq)S(sq.q.gain,.55*sq.g*far*(inside?.8:1.1)*(.3+.7*cu)*Math.min(1,v/5),.25)}else if(sq)sq=off(sq,t,.3);
    // the note the motors sing when they take hold
    if(v<.05)held=true;else if(held&&notch>0&&v>.12){held=false;if(t-moanT>7){moanT=t;cut(next('moan'),.62*far*(inside?1:1.2),.95+R()*.1)}}
    // the brakes let go of their air once the train stands
    if(v<.03&&wasV>=.03)cut(next('air'),.6*vol(),.92+R()*.16,t+.25);wasV=v};
  return snd}
