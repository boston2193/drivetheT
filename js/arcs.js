import*as T from'three';
import{Motes,glow}from'./fx.js';
import{PHONE}from'./phone.js';
import{POWER}from'./outdoor.js';
import{IN,wo}from'./flip.js';
import{BRT}from'./branch.js';
// The old trains draw arcs from the third rail: a crack, a handful of sparks at the shoe, and for a blink the far wall of the tunnel is blue-green (the user, 2 Jan 2027: it does that for real).
// It belongs to a jolt: the train drops over a bad spot or a gap, a shoe loses the rail for a blink, and that is the arc (the user, the same day). A minute or two apart, mostly a single blink; none at all for people who have asked their computer for less motion.
const R=Math.random,still=matchMedia('(prefers-reduced-motion:reduce)');
// which side of the train the power rail is on, seen in the direction it is going. 0: there is none just here
export const redSide=s=>!BRT&&wo(s)>16892?-1:1;
export const orangeSide=(s,north=IN/* the train goes north */)=>{const m=wo(s),q=POWER[north?'nb':'sb'].find(q=>m>=q[0]&&m<=q[1]);return q?north?-q[2]:q[2]:0};
export class Arcs{
  constructor(scene){this.sp=new Motes(scene,'spark',110);this.spot=glow(0xbffcff,1.1);this.wall=glow(0x2fd6c0,8);for(const m of[this.spot,this.wall]){m.visible=false;scene.add(m)}/* always there, so that no surface has to be prepared again when it comes on */if(!PHONE){this.light=new T.PointLight(0x62ffe2,0,26,1.7);scene.add(this.light)}this.cool=20;this.calm=60;this.hit=null;this.e=null;this.n=0}
  // one of my cars has just been thrown about: g how hard (about .4 to 1.2), car which one
  jolt(g,car){if(this.cool>0||this.e||this.hit||R()>.18+.42*Math.min(1,g))return;this.hit=car}
  // L: the old trains near you {s: its nose, v, len, pitch, cars, side(s), on: drawing power, at(s,l,y): l to its own right}; inside: you sit in the first of them
  step(dt,L,{inside=false/* 'cab' or 'seat' */,wet=0,zap=null}={}){this.sp.step(dt);const off=()=>{if(this.light)this.light.intensity=0;this.spot.visible=this.wall.visible=false};if(still.matches||!dt)return off();
    this.cool-=dt;this.calm-=dt;if(!this.e){off();let q=null,car=this.hit;this.hit=null;if(car!=null&&(q=L.find(q=>q.me&&q.v>1.2)))this.cool=(55+R()*90)/(1+.6*wet);else{/* and now and then it happens to the one that comes the other way */if(this.calm>0)return;const M=L.filter(q=>!q.me&&q.v>4);if(!M.length||R()>dt*.05)return;q=M[0];car=R()*q.cars|0;this.calm=90+R()*120}const back=car*q.pitch+(R()<.5?3.2:q.pitch-3.8);if(!q.side(q.s-back))return;
      const n=1+(R()<.3),P=[];let t=0;for(let i=0;i<n;i++){P.push([t,.035+R()*.055,.55+R()*.75]);t+=.10+R()*.16}this.e={q,back,P,t:0,end:t};this.n++}
    const e=this.e,q=e.q;e.t+=dt;if(!L.includes(q)){const m=L.find(x=>x.id===q.id);if(!m){this.e=null;return off()}e.q=m}const T_=e.q,s=T_.s-e.back,g=T_.side(s);let a=0;for(const p of e.P){if(e.t>=p[0]&&!p[3]){p[3]=1;zap?.(p[2],T_);const o=T_.at(s,g*1.45,.10),o2=T_.at(s+1,g*1.45,.10),f=[o2[0]-o[0],o2[2]-o[2]],w=T_.at(s,g*2.45,.10),x=[w[0]-o[0],w[2]-o[2]];for(let i=0;i<9+p[2]*9;i++){const b=T_.v*(.2+.7*R()),u=(R()-.15)*2.6;this.sp.one(o,[f[0]*b+x[0]*u,.5+R()*3.4,f[1]*b+x[1]*u],.25+R()*.5,.012,.05,.25,o[1]-.15)}}
      const u=e.t-p[0];if(u>=0)a=Math.max(a,p[2]*(u<p[1]?1:Math.exp(-(u-p[1])*34)))}
    if(e.t>e.end+.25||!g){this.e=null;return off()}a*=.8+.2*Math.sin(e.t*190);
    /* from in here it is what lies outside the glass that lights up, not the car: ahead of the nose, or the wall across the other track */const me=inside&&T_.me,c=!me?T_.at(s,-g*1.15,.42):inside=='cab'?T_.at(T_.s+8.5,-g*2.2,.9):T_.at(T_.s-2.45*T_.pitch-3,-g*4.7,1.3);if(this.light){this.light.position.set(...c);this.light.distance=!me?26:inside=='cab'?9:3;this.light.intensity=a*(me?44:58)}
    const o=T_.at(s,g*1.52,.10),w=T_.at(s,-g*2.0,.9);this.spot.position.set(...o);this.wall.position.set(...w);this.spot.visible=a>.04;this.wall.visible=a>.04;this.spot.material.color.setRGB(2.4*a,4.2*a,4.4*a);const k=(this.light?.10:.34)*a;this.wall.material.color.setRGB(.25*k,1.25*k,1.05*k)}
}
