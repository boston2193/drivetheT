// The wind. Ordinary days have a light breeze; with live weather it is the wind over Boston right now (js/weather.js asks for it).
// It costs nothing to draw: it only turns up numbers that were there already. The clouds drift with it, rain and snow slant with it, the trees on Beacon Street and
// the river pick it up, and you hear it once the window is open. No shape or picture is added for it.
import{Vector2,Vector3}from'three';
export const SKYW={value:new Vector2(1,.3)},SWAY={value:1},CHOP={value:9},WIND={live:false,mph:8,gust:10,dir:new Vector3(.94,0,.34)};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));let last=null;
// from = the compass direction it comes from, in degrees. x points east, z south
export function blow(mph,gust,from){if(!(mph>=0))return;const a=(from||0)*Math.PI/180;Object.assign(WIND,{live:true,mph,gust:Math.max(mph,gust||0)});WIND.dir.set(-Math.sin(a),0,Math.cos(a));
  SWAY.value=clamp(.35+WIND.gust/13,.4,4.2);CHOP.value=9*clamp(.62+mph/24,.62,1.9);
  /* the clouds are painted from speed times time: a new speed makes them jump, so small changes are left alone */if(last==null||Math.abs(last-mph)>7){last=mph;const k=clamp(mph/8,.35,4.5);SKYW.value.set(-WIND.dir.x*k,-WIND.dir.z*k)}}
export function calmDown(){if(!WIND.live)return;Object.assign(WIND,{live:false,mph:8,gust:10});WIND.dir.set(.94,0,.34);SWAY.value=1;CHOP.value=9;last=null;SKYW.value.set(1,.3)}
// how it reads: gusts only when they are worth a word
export const windWords=()=>WIND.mph<4?'hardly any wind':`wind ${Math.round(WIND.mph)} mph`+(WIND.gust>WIND.mph+9&&WIND.gust>=22?`, gusts ${Math.round(WIND.gust)}`:'');
// what you hear of it. out: 0 = behind closed windows, 1 = your head is outside; sky: 0 = in a tunnel, 1 = in the open
const S=new WeakMap();
export function windSound(c,bus,out,sky,t){if(!c||!bus)return;let q=S.get(c);const a=WIND.live?clamp((WIND.gust-9)/34,0,1):0;if(!q){if(a<=0||c.state!='running')return;const n=c.sampleRate*5|0,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);let p=0,r=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=.996*p+w*.035;r=.95*r+w*.07;x[i]=(p+r)*.9}for(let i=0;i<4e3;i++){const u=i/4e3;x[i]=x[i]*u+x[n-4e3+i]*(1-u)}
    const s=c.createBufferSource(),f=c.createBiquadFilter(),h=c.createBiquadFilter(),g=c.createGain(),hg=c.createGain();s.buffer=b;s.loop=true;s.loopEnd=5-4e3/c.sampleRate;f.type='bandpass';f.Q.value=.7;h.type='bandpass';h.Q.value=5;g.gain.value=hg.gain.value=0;s.connect(f).connect(g).connect(bus);s.connect(h).connect(hg).connect(bus);s.start();S.set(c,q={f,h,g,hg})}
  // gusts come and go over several seconds
  const w=.5+.5*(Math.sin(t*.43)*.5+Math.sin(t*1.07+1.7)*.3+Math.sin(t*2.3+4)*.2),k=a*(.45+.75*w)*sky*(.10+.90*out),T=c.currentTime;q.g.gain.setTargetAtTime(k*.85,T,.3);q.f.frequency.setTargetAtTime(170+360*a*w,T,.4);q.hg.gain.setTargetAtTime(k*a*w*.5,T,.4);q.h.frequency.setTargetAtTime(360+380*w*a,T,.5)}
