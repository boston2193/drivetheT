import{passing}from'./passing.js';
// How your own train sounds from outside it. In the cab there is a wall between you and the noise; out here there is none (the user, 2 Jan 2027: more noise outside than in the cab, a different click-clack,
// and beside the track it should sound like a passing train). One of these per page, for every line.
//   chase: you fly along with it: air tearing past, every truck hitting every joint, the town around you
//   trackside: you stand still: the rails start to sing, it grows, hammers by truck after truck, and is gone
const JOINT=11.9,R=Math.random;
export function outloud(c,out,muffled=out){
  const sr=c.sampleRate,make=(d,f)=>{const b=c.createBuffer(1,Math.ceil(d*sr),sr),x=b.getChannelData(0);f(x);let m=1e-6;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]/=m;return b};
  // brown and white noise together, its ends laid over each other so the loop does not show
  const noise=make(5.3,x=>{const n=x.length,o=Math.floor(.3*sr),y=new Float32Array(n+o);let a=0,b=0;for(let i=0;i<n+o;i++){const w=R()*2-1;a=.985*a+w*.06;b+=(w-b)*.4;y[i]=a*1.6+b*.45}for(let i=0;i<n;i++)x[i]=i<o?y[i]*(i/o)+y[n+i]*(1-i/o):y[i]});
  // steel on a rail joint, heard from outside: a hard tick, a short ring, and the weight behind it
  const tick=[0,1,2,3].map(k=>make(.22,x=>{let l=0,h=0;const f=[1870,2240,1610,2010][k];for(let i=0;i<x.length;i++){const q=i/sr,w=R()*2-1;l+=(w-l)*.16;h+=(w-h)*.5;x[i]=(w-h)*1.5*Math.exp(-q/.0035)+(Math.sin(6.283*f*q)*.30+Math.sin(6.283*f*2.37*q)*.16)*Math.exp(-q/.028)+l*2.6*Math.exp(-q/.026)+Math.sin(6.283*(88+k*9)*q)*.95*Math.exp(-q/.05)}}));
  const mk=(type,f,q,to=out)=>{const s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;s.loop=true;l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l).connect(g).connect(to);s.start(0,R()*5);return{f:l.frequency,g:g.gain}};
  const town=mk('lowpass',300,.4),cars=mk('bandpass',760,.5),cave=mk('lowpass',150,1.2),rush=mk('bandpass',900,.45),low=mk('lowpass',170,.8),sing=mk('bandpass',3400,9),sing2=mk('bandpass',5150,13);
  const dumb=c.createBiquadFilter(),dg=c.createGain(),by=passing(c,muffled,out,dumb,dg),own={};dumb.connect(dg);
  const hit=(t,g,pan)=>{const s=c.createBufferSource(),q=c.createGain(),p=c.createStereoPanner();s.buffer=tick[Math.floor(R()*4)];s.playbackRate.value=.90+R()*.2;q.gain.value=g;p.pan.value=pan;s.connect(q).connect(p).connect(out);s.start(t)};
  let was=null,so=null,T=0,at=0;
  const o={far:1,dop:1,log:0,
    // v: speed, s: meters driven (any zero), x: meters until the nose reaches the place you stand, len, pitch: length of one car, axle: where its first and second truck sit, old: a rattler
    tick(dt,{view,v,s,x=0,len,pitch,tun=0,old=false,side=3.4}){const t=c.currentTime,S=(p,y,k=.12)=>p.setTargetAtTime(y,t,k),w=Math.abs(v),u=Math.min(1.25,w/18),free=1-tun;T+=dt;
      if(view!=was){if(was=='trackside')by.reset(t);was=view;so=null;if(!view){for(const q of[town,cars,cave,rush,low,sing,sing2])S(q.g,0,.06);o.far=o.dop=1;return o}}if(!view)return o;
      const near=view=='trackside'?Math.hypot(Math.max(0,x,-x-len),side):side,fly=view=='chase';
      // the town: a low rumble with cars swishing through it. Underground: the big hollow breath of a tunnel
      const sw=.5+.5*Math.sin(T*.31+Math.sin(T*.13)*2);S(town.g,.20*free,.4);S(cars.g,(.030+.060*sw*sw)*free,.5);S(cars.f,560+420*sw,.5);S(cave.g,.34*tun,.4);
      if(fly){S(rush.g,.34*Math.pow(u,1.7));S(rush.f,620+760*u);S(low.g,.60*Math.pow(u,1.2)*(1+.35*tun));S(low.f,110+120*u);S(sing.g,0);S(sing2.g,0);o.far=1;o.dop=1;
        // the trucks nearest to you, each on the same joint one after the other
        if(so!=null&&w>.7&&Math.abs(s-so)<4)for(let i=0;i<6;i++){const d=(i>>1)*pitch+(i&1?pitch*.79:pitch*.16),a=Math.floor((so-d)/JOINT),b=Math.floor((s-d)/JOINT);if(a!=b){const g=(.20+.46*Math.min(1,w/15))*Math.exp(-i*.42)*(old?1.25:1),p=(i%2?-.28:.28);for(const e of[0,2.1/w]){hit(t+.02+e,g*(.8+R()*.4),p);o.log++}}}
        so=s}
      else{// rails carry sound much further than air does
        const come=x>0?Math.exp(-x/75):0,here=3.4/Math.max(3.4,near);S(sing.g,.16*u*come*(x<4?0:1)*(.7+.3*Math.sin(T*7)),.15);S(sing2.g,.10*u*Math.pow(come,1.5)*(x<4?0:1),.15);S(rush.g,.30*Math.pow(u,1.3)*Math.pow(here,.8));S(rush.f,700+900*here*u);S(low.g,.95*Math.pow(u,1.1)*Math.pow(here,.62)*(1+.3*tun),.1);S(low.f,90+150*Math.sqrt(here));
        o.far=Math.min(1.15,1.15*Math.pow(here,.72));const m=Math.max(-1,Math.min(1,(x+len*.5)/(len*.5+8)));o.dop+=((1+m*w/300)-o.dop)*Math.min(1,dt*5);by.tick(t,[{key:own,x,v:w,len,pitch,old}],0,tun,false,1900,1.45)}
      return o}};return o}
