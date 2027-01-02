// Where the E and the cars use the same lane (Brigham Circle to Heath Street). The cars in it drive ahead of the trolleys and behind them; now and then one wants to turn left and stands on the rails until somebody rings at it.
// Nobody may pass a trolley with open doors, so the lane beside it stops too.
import{stuck}from'../stuck.js';const CAR=2.4,pick=a=>a[Math.floor(Math.random()*a.length)],SAY=['They had their blinker on. That makes it legal','Moved over. Took it personally','"Where did YOU come from?" From the rails','They will mention this at dinner'],JUMP=['They saw you in the mirror. In the last possible second','Close. Everybody involved is awake now','A swerve, a honk, a gesture. Boston'];
export class Share{
  constructor({R,cars,IN}){this.R=R;this.cars=cars;this.g=IN?-1:1;this.T=[];this.seen=0;this.turnT=12;this.n={in:0,out:0,dbl:0};this.was=null;for(const m of cars.moving)m.home=m.lane}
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
      if(mine&&m.g==this.g&&m.lane==0){const d=(m.s-mine.s)*this.g;if(hit&&d>0&&d<75&&!(m.ring>0))m.ring=.35+Math.random()*.8;
        /* the very last moment: whoever is still on the rails gets out of the way, and whoever is beside them makes room */const e=d-CAR,c=mine.v-m.v;if(!(m.dodge>0)&&e>-3&&c>.3&&e<c*1.05+2.2){m.dodge=2.6;m.lane=1;m.held=m.ring=0;m.v=Math.max(m.v,2);for(const q of this.cars.moving)if(q!=m&&q.g==m.g&&q.lane==1&&Math.abs(q.s-m.s)<8){if((q.s-m.s)*m.g>0)q.v+=4;else q.held=1.6}if(say)say(pick(JUMP),2400)}}
      if(m.lane!=m.home&&m.home==0&&(m.back=(m.back??9)-dt)<0){m.back=6+Math.random()*9;if(this.free(m,0)&&!this.T.some(t=>t.g==m.g&&Math.abs(t.s-m.s)<90))m.lane=0}}
    // every so often the car in front of you wants to turn left
    if(mine&&R.street(mine.s)&&(this.turnT-=dt)<0){this.turnT=18+Math.random()*26;let b=null;for(const m of this.cars.moving){const d=(m.s-mine.s)*this.g;if(m.g==this.g&&m.lane==0&&d>45&&d<130&&R.mouth?.(m.s+this.g*6,-this.g,2)&&(!b||d<(b.s-mine.s)*this.g))b=m}if(b)b.held=9+Math.random()*8}}
  // cars that have had enough of following a trolley: out from behind it, past, and in again right in front of its nose, with the horn. And somebody always double-parks
  rude(dt,mine,horns){if(!mine||!this.R.street(mine.s))return;const{R}=this,M=this.cars.moving,t=this.T[this.T.length-1],g=this.g;this.hk=(this.hk??4)-dt;this.cut=(this.cut??5)-dt;
    for(const m of M){if(m.dbl>0){m.held=1;if((m.dbl-=dt)<=0)m.held=0;continue}if(m.g!=g||m.off||!R.street(m.s))continue;const d=(m.s-mine.s)*g;
      if(m.pass){m.pass-=dt;/* past the nose by a car and a bit *//* rude, but not so close that the brakes have no chance (player, 2 Jan: five emergency stops in one trip) */if(d>CAR+8+mine.v*.9&&d<60&&m.v>mine.v+.8&&this.free(m,0)){this.n.in++;m.lane=0;m.dodge=3.2;m.pass=0;m.vt=Math.max(m.vt,11,mine.v+2.5);m.back=14;if(Math.random()<.75)horns?.blow(m,1)}else if(m.pass<=0||d>60)m.pass=0}
      else if(this.cut<0&&!t.open&&d<-t.L-CAR-1&&d>-t.L-34&&m.lane==0&&this.free(m,1)){/* out from behind */this.n.out++;m.lane=1;m.pass=26;m.vt=Math.max(m.vt,mine.v+4.5,10);this.cut=this.often(7,16);horns?.blow(m,Math.random()<.5?1:2)}
      else if(this.cut<0&&!t.open&&mine.v>1&&m.lane==1&&d<-4&&d>-t.L-20&&m.v>mine.v-1){m.pass=24;m.vt=Math.max(m.vt,mine.v+4,10);this.cut=this.often(9,19)}
      /* behind somebody who has stopped in the kerb lane: round them over the tracks, if no trolley is near */if(m.lane==1&&m.v<2.5&&!this.T.some(q=>q.g==g&&(q.s-m.s)*g>-14&&(q.s-m.s)*g<q.L+8)&&M.some(q=>q.dbl>0&&q.g==g&&(q.s-m.s)*g>0&&(q.s-m.s)*g<16)&&this.free(m,0)){m.lane=0;m.back=7}}
    /* a queue behind a trolley that is not moving */if(this.hk<0){this.hk=3.5+Math.random()*7;const b=M.filter(m=>m.g==g&&!m.off&&m.v<1&&(m.s-mine.s)*g<-4&&(m.s-mine.s)*g>-t.L-40);if(b.length&&mine.v<1&&Math.random()<(t.open?.35:.7))horns?.blow(b[Math.floor(Math.random()*b.length)],Math.random()<.3?2:1)}
    /* hazard lights make it a parking space */if((this.dp=(this.dp??6)-dt)<0){this.dp=35+Math.random()*40;const b=M.filter(m=>m.lane==1&&m.l>.9&&!m.pass&&R.street(m.s)&&!R.gap?.(m.s,12)&&(m.s-mine.s)*g>110&&(m.s-mine.s)*g<420);if(b.length&&M.filter(m=>m.dbl>0).length<2){this.n.dbl++;b[0].dbl=60+Math.random()*60}}}
  // every half minute or so; every few seconds for those who want it (the setting for more cars stuck on the tracks)
  often(a,b){const k=stuck.more?1:4;return k*(a+Math.random()*(b-a))}
  // the first car ahead on your rails: where to stop for it, and where it is
  ahead(s,v){let b=null;for(const m of this.cars.moving){if(m.g!=this.g||m.l>.72||m.off||m.dodge>0||!this.R.street(m.s))continue;const d=(m.s-s)*this.g;if(d>0&&d<140&&(!b||d<b.d))b={d,m}}if(!b)return null;const tail=b.d-CAR,roll=b.m.v*b.m.v/(2*2.2);if(tail-3.5+roll>110)return null;return{stop:s+this.g*Math.max(-.2,tail-3.5+roll),hit:s+this.g*Math.max(.05,tail)}}
  // for the other trolleys: how far t may go before it meets a car
  behind(t,g){if(!this.R.street(t.s))return g;for(const m of this.cars.moving){if(m.g!=t.dir||m.lane!=0)continue;const d=(m.s-t.s)*t.dir-CAR-3;if(d>-4&&d+m.v*m.v/4<g)g=Math.max(0,d+m.v*m.v/4)}return g}
}
