// Weight. Every car body stands on springs: it leans back under power, dives under the brakes, rocks when the train has stopped, tips outward on curves and overshoots what the rails do to it.
// Cars feel power and brakes one after another, so a lurch runs down the train. Used by both lines, for your own train and everybody else's.
// kind: dive per m/s2, tip per m/s2 sideways, how fast it rocks (Hz) end to end and side to side, how soon it settles, how much extra bounce, play in the couplers (m)
// The 1500s and the Type 8s have the worst of everything (user, 26 Dec)
// Calm on good track: "don't make the lurching constant, make it happen mostly when we encounter a track issue" (user, 26 Dec). So little dive and tip, quick to settle, but a lot of bounce off a bad spot
const SUSP={1500:[.0060,.026,.92,.80,.24,1.5,.045],1700:[.0050,.020,1.0,.9,.26,1.1,.035],1800:[.0036,.013,1.15,1.0,.32,.6,.022],1900:[.0024,.009,1.3,1.15,.40,.35,.012],
  7:[.0070,.016,1.15,1.0,.30,.8,.02],8:[.0100,.028,.90,.78,.22,1.7,.028],9:[.0046,.011,1.3,1.15,.40,.4,.012],10:[.0032,.009,1.35,1.2,.45,.3,.008]};
const lim=(x,m)=>Math.max(-m,Math.min(m,x)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches?.25:1,Z={p:0,r:0,y:0,x:0};
export class Bodies{
  constructor(n,kind){this.k=kind;this.c=Array.from({length:n},()=>({p:0,pv:0,r:0,rv:0,y:0,yv:0,rl:0,rlv:0,x:0,xv:0,a:0}));this.v=null;this.a=0;this.h=0;this.hv=0;this.slack=0;this.sgn=0}
  // v speed along the way it faces, bend(i) curvature under car i (+ = left), rail(i) -> [up, sideways, roll] of the track there or null
  step(dt,v,bend,rail){if(!(dt>0))return;const S=SUSP[this.k]||SUSP[1800],j=this.v==null||Math.abs(v-this.v)>1.6?0:(v-this.v)/dt;this.v=v;dt=Math.min(dt,.1);this.a+=(lim(j,3.2)-this.a)*(1-Math.exp(-dt*16));
    const s=Math.abs(this.a)>.22?Math.sign(this.a):0;if(s&&s!=this.sgn){if(this.sgn)this.slack=1;this.sgn=s}
    const n=Math.max(1,Math.ceil(dt/.017)),h=dt/n,w1=S[2]*6.283,w2=S[3]*6.283,z=S[4];
    this.c.forEach((c,i)=>{const R=rail?.(i),ry=R&&R[0]||0,rr=R&&R[2]||0,B=bend&&bend(i)||0/* past the end of the track there is no bend to read */,tip=lim(-S[1]*v*v*B,.045)*calm;for(let k=0;k<n;k++){const lead=i?this.c[i-1].a:this.a;c.a+=(lead-c.a)*(1-Math.exp(-h*(i?9:40)));const dive=S[0]*c.a*calm;
        c.pv+=(w1*w1*(dive-c.p)-2*z*w1*c.pv)*h;c.p+=c.pv*h;c.rv+=(w2*w2*(tip-c.r)-2*z*w2*c.rv)*h;c.r+=c.rv*h;
        c.yv+=(w1*w1*2.2*(ry-c.y)-2.6*z*w1*c.yv)*h;c.y+=c.yv*h;c.rlv+=(w2*w2*2.2*(rr-c.rl)-2.6*z*w2*c.rlv)*h;c.rl+=c.rlv*h;
        c.xv+=(90*(lim(-c.a*S[6]*.7,S[6])*calm-c.x)-5*c.xv)*h;c.x+=c.xv*h}
      c.ey=lim((c.y-ry)*.55*S[5],.13);c.er=lim((c.rl-rr)*.6*S[5],.035)});
    // heads: thrown forward by the brakes, back by the power
    for(let k=0;k<n;k++){this.hv+=(38*(lim(this.a*.036,.09)*calm-this.h)-5.5*this.hv)*h;this.h+=this.hv*h}}
  at(i){const c=this.c[i];return c?{p:c.p,r:c.r+(c.er||0),y:c.ey||0,x:c.x}:Z}
  // once each time the couplers go tight or run together
  get clunk(){const s=this.slack;this.slack=0;return s}
}
