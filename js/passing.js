// Meeting another train: a roar that builds, a slam of air when the noses meet, wheels hammering by car after car, then it drops away.
// In a tunnel the older trains leak so badly that the pressure plugs your ears first, and they pop clear once it has gone.
const LOUD=1.15;/* was 2: as loud as an explosion (a player, 1 Jan 2027) */
export function passing(c,muffled,direct,ear,earG){
  const sr=c.sampleRate;let seed=23;const R=()=>(seed=seed*16807%2147483647)/2147483647,W=()=>R()*2-1,make=(d,f)=>{const b=c.createBuffer(1,Math.ceil(d*sr),sr),x=b.getChannelData(0);f(x);let m=0;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]/=m;return b};
  const rush=make(3.1,x=>{let a=0,b=0;const n=x.length,o=Math.floor(.2*sr),y=new Float32Array(n+o);for(let i=0;i<n+o;i++){const w=W();a+=(w-a)*.05;b+=(w-b)*.35;y[i]=a*2.4+b*.55}for(let i=0;i<n;i++)x[i]=i<o?y[i]*(i/o)+y[n+i]*(1-i/o):y[i]});
  const slam=make(1.1,x=>{let l=0,h=0;for(let i=0;i<x.length;i++){const q=i/sr,w=W();l+=(w-l)*.045;h+=(w-h)*.4;x[i]=Math.sin(6.283*(34*q+14*(1-Math.exp(-q*9))/9))*Math.min(1,q/.012)*Math.exp(-q/.20)*1.1+l*3.2*Math.min(1,q/.02)*Math.exp(-q/.24)+h*.5*Math.exp(-q/.07)}});
  const wheel=[0,1,2].map(k=>make(.24,x=>{let l=0;for(let i=0;i<x.length;i++){const q=i/sr;l+=(W()-l)*.30;x[i]=Math.sin(6.283*(72+k*11)*q)*Math.exp(-q/.045)+l*2*Math.exp(-q/.018)}}));
  const iron=[0,1,2].map(k=>make(.2,x=>{let a=0,b=0,d=0;for(let i=0;i<x.length;i++){const q=i/sr,w=W();a+=(w-a)*(.07+.015*k);b+=(a-b)*.15;d+=(w-d)*.28;x[i]=Math.sin(6.283*(62+k*6)*q)*Math.exp(-q/.04)*.7+b*6*Math.exp(-q/.035)+(d-a)*1.3*Math.exp(-q/.008)}}));
  const pop=make(.09,x=>{for(let i=0;i<x.length;i++){const q=i/sr;x[i]=W()*Math.exp(-q/.0018)+Math.sin(6.283*(260-900*q)*q)*Math.exp(-q/.012)*.8}});
  const mk=(type,f,q,to)=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=rush;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(to);s.start(0,R()*2);return{fl,g}};
  const roar=mk('lowpass',900,.6,direct),far=mk('lowpass',500,.6,muffled),wind=mk('bandpass',1900,.6,direct);
  const press=c.createOscillator(),pg=c.createGain();press.frequency.value=41;pg.gain.value=0;press.connect(pg).connect(direct);press.start();
  const hit=(b,t,g,to,r=1)=>{const s=c.createBufferSource(),q=c.createGain();s.buffer=b;s.playbackRate.value=r;q.gain.value=g;s.connect(q).connect(to);s.start(t)};
  const st=new WeakMap();let plug=0,hold=0,popAt=0;ear.frequency.value=20000;
  return{log:[],/* one truck over the joint, just as it sounds from beside the track; to: where it goes */truck(t,g,w,old,to){for(const e of[0,2.1/w])hit(wheel[Math.floor(R()*3)],t+e,g*(.8+R()*.4),to,.92+R()*.16);if(old)for(let k=0;k<2;k++)hit(iron[Math.floor(R()*3)],t+.03+R()*.12,g*(.7+R()*.6),to,.9+R()*.2)},reset(t){plug=hold=popAt=0;ear.frequency.setTargetAtTime(20000,t,.03);earG.gain.setTargetAtTime(1,t,.03);for(const g of[roar.g,far.g,wind.g,pg])g.gain.setTargetAtTime(0,t,.03)},
    // list: {key, x: metres until its nose reaches you (negative = beside or past), v, len, pitch, old}
    tick(t,list,myV,tun,inside,fleet,vol){const S=(p,x,k=.07)=>p.setTargetAtTime(x,t,k),mine=fleet==1500?1:fleet==1700?.6:0,leak=(fleet==1500?1.25:fleet==1700?1.05:.75)*(inside?1:1.15)*LOUD;let near=0,by=0,want=0,after=0;
      for(const n of list){const w=myV+n.v,L=n.len,p=st.get(n.key)||{x:n.x,i:0,seen:n.x>0};if(n.x-p.x>50){p.i=0;p.seen=true}const sp=Math.min(1.2,Math.pow(w/18,1.2))*Math.min(1,Math.pow(w/11,1.8))*(n.far??1)/* two or three tracks away */,x=n.x,rolls=Math.min(1,n.v/5);// creeping past a parked train is nearly silent: it is speed that makes the roar, and only a rolling train hammers the rails
        if(w>1.5){const reach=tun>.5?55:20;near=Math.max(near,sp*(x>0?Math.exp(-x/reach):x<-L?Math.exp((x+L)/(reach*.6)):1)*(n.old?1.2:1));
          if(x<=0&&x>=-L){const u=((-x%n.pitch)+n.pitch)%n.pitch,g=Math.min(u,n.pitch-u);by=Math.max(by,sp*(g<1.3?.55:1)*(n.old?1.25:1))}else if(x<-L)after=Math.max(after,sp*Math.exp((x+L)/12));
          if(p.seen&&p.x>0&&x<=0){this.log.push([+t.toFixed(1),'nose',+w.toFixed(1),+tun.toFixed(1)]);hit(slam,t,(.35+.75*tun)*sp*leak*vol,direct,.95+R()*.1)}
          if(p.seen&&p.x>-L&&x<=-L){this.log.push([+t.toFixed(1),'tail']);hit(slam,t,(.12+.30*tun)*sp*leak*vol,direct,1.25)}
          // each bogie as it goes by; an old train also brings its flat spots
          const N=Math.round(L/n.pitch)*2,off=i=>(i>>1)*n.pitch+(i&1?17.6:3.6);while(p.i<N&&(x+off(p.i))/w<.12){const d=(x+off(p.i))/w;if(d>-.1&&p.seen){const T=t+Math.max(0,d),g=(.24+.16*tun)*sp*leak*vol*rolls;if(g>.004)for(const e of[0,2.1/w])hit(wheel[Math.floor(R()*3)],T+e,g*(.8+R()*.4),direct,.92+R()*.16);if(n.old&&g>.004)for(let k=0;k<2;k++)hit(iron[Math.floor(R()*3)],T+.03+R()*.12,g*(.7+R()*.6),direct,.9+R()*.2)}p.i++}
          if(tun>.5&&mine&&w>9){if(x>0&&x<55)want=Math.max(want,Math.pow(1-x/55,1.3));else if(x<=0&&x>=-L*.75)want=1}}
        p.x=x;st.set(n.key,p)}
      S(far.g.gain,near*.30*LOUD*vol*(.5+.5*tun),.12);S(far.fl.frequency,260+near*700);
      S(roar.g.gain,(by*(.42+.38*tun)+after*.12)*leak*vol,.05);S(roar.fl.frequency,by?1500:700,.06);S(wind.g.gain,by*(.16+.20*tun)*leak*vol,.05);
      // the ears: plugging as it comes, held while it passes, then a pop
      if(want>0){plug+=(want-plug)*.08;hold=t+.35;popAt=1}else if(plug>.02&&t>hold){if(popAt&&plug>.35){popAt=0;this.log.push([+t.toFixed(1),'pop']);hit(pop,t,.30*mine,direct);hit(pop,t+.13,.16*mine,direct,1.3)}plug*=.55;if(plug<.02)plug=0}
      const k=inside?plug*mine:plug*mine*.3;S(ear.frequency,20000*Math.pow(2800/20000,k),k?.10:.025);S(earG.gain,1-.25*k,.08);S(pg.gain,.10*k,.2)}};
}
