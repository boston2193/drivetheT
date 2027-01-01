// Where the E and the cars use the same lane (Brigham Circle to Heath Street). The cars in it drive ahead of the trolleys and behind them; now and then one wants to turn left and stands on the rails until somebody rings at it.
// Nobody may pass a trolley with open doors, so the lane beside it stops too.
const CAR=2.4,pick=a=>a[Math.floor(Math.random()*a.length)],SAY=['They had their indicator on. That makes it legal','Moved over. Took it personally','"Where did YOU come from?" From the rails','They will mention this at dinner'];
export class Share{
  constructor({R,cars,IN}){this.R=R;this.cars=cars;this.g=IN?-1:1;this.T=[];this.seen=0;this.turnT=12;this.was=null;for(const m of cars.moving)m.home=m.lane}
  // the next thing in the way of car m: a trolley's tail, or in the kerb lane a trolley with its doors open
  gap(m,L){if(!this.R.street(m.s))return 1e9;let b=1e9;for(const t of this.T){if(t.g!=m.g)continue;const tail=t.s-t.g*t.L,e=(tail-m.s)*m.g-CAR-1.2;if(L==0?e>-4:t.open&&e>-t.L+3)b=Math.min(b,Math.max(0,e))}return b}
  free(m,lane){return!this.cars.moving.some(q=>q!=m&&q.g==m.g&&q.lane==lane&&Math.abs(q.s-m.s)<8.5)}
  // mine: the trolley you drive, or null; honks goes up with every gong and horn
  step(dt,mine,others,honks,say){const{R}=this;this.T=others.map(t=>({s:t.s,g:t.dir,L:t.L,v:t.v,open:t.wait>1}));if(mine)this.T.push({s:mine.s,g:this.g,L:mine.L,v:mine.v,open:mine.open});
    const hit=honks!==this.seen;this.seen=honks;const jump=mine&&(this.was==null||Math.abs(mine.s-this.was)>30);this.was=mine?mine.s:null;
    for(const m of this.cars.moving){if(m.held>0)m.held-=dt;if(!R.street(m.s)){if(m.lane!=m.home&&this.free(m,m.home))m.lane=m.home;continue}
      // a trolley put down on top of a car, or one that comes out of its own lane: the car is beside it, not in it
      if(m.lane==0)for(const t of this.T)if(t.g==m.g&&(t.s-m.s)*t.g>-4&&(t.s-m.s)*t.g<t.L+3){m.lane=1;if(jump)m.l=1}
      if(m.ring>0&&(m.ring-=dt)<=0){if(m.held>0&&say&&Math.random()<.7)say(pick(SAY),2600);m.held=0;if(this.free(m,1))m.lane=1;else m.vt=12}
      if(mine&&m.g==this.g&&m.lane==0){const d=(m.s-mine.s)*this.g;if(hit&&d>0&&d<55&&!(m.ring>0)&&Math.random()<.8)m.ring=.9+Math.random()*1.5}
      if(m.lane!=m.home&&m.home==0&&(m.back=(m.back??9)-dt)<0){m.back=6+Math.random()*9;if(this.free(m,0)&&!this.T.some(t=>t.g==m.g&&Math.abs(t.s-m.s)<90))m.lane=0}}
    // every so often the car in front of you wants to turn left
    if(mine&&R.street(mine.s)&&(this.turnT-=dt)<0){this.turnT=18+Math.random()*26;let b=null;for(const m of this.cars.moving){const d=(m.s-mine.s)*this.g;if(m.g==this.g&&m.lane==0&&d>45&&d<130&&R.mouth?.(m.s+this.g*6,-this.g,2)&&(!b||d<(b.s-mine.s)*this.g))b=m}if(b)b.held=9+Math.random()*8}}
  // the first car ahead on your rails: where to stop for it, and where it is
  ahead(s,v){let b=null;for(const m of this.cars.moving){if(m.g!=this.g||m.l>.72||m.off||!this.R.street(m.s))continue;const d=(m.s-s)*this.g;if(d>0&&d<140&&(!b||d<b.d))b={d,m}}if(!b)return null;const tail=b.d-CAR,roll=b.m.v*b.m.v/(2*2.2);if(tail-3.5+roll>110)return null;return{stop:s+this.g*Math.max(-.2,tail-3.5+roll),hit:s+this.g*Math.max(.05,tail)}}
  // for the other trolleys: how far t may go before it meets a car
  behind(t,g){if(!this.R.street(t.s))return g;for(const m of this.cars.moving){if(m.g!=t.dir||m.lane!=0)continue;const d=(m.s-t.s)*t.dir-CAR-3;if(d>-4&&d+m.v*m.v/4<g)g=Math.max(0,d+m.v*m.v/4)}return g}
}
