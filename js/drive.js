// How the train moves and what the signals allow. The train looks after its own speed and station stops:
// ask for power and it stays under the limit and pulls up at the marker by itself. With `raw` (js/manual.js) it does none of that. No graphics in here, so it can be tested alone.
export const MPH=2.23694,LEN=130;
import{nostop}from'./nostop.js';import{turnCodes,IN}from'./flip.js';import{BRT,CODE}from'./branch.js';
const RED=[[0,25],[640,40],[1290,25],[2060,40],[2630,25],[2850,40],[4120,25],[4770,40],[6230,25],[6424,40],[7400,25],[7600,40],[7790,25],[9030,40],[9470,25],/* 205 metres from one platform to the next, really: a crawl, so that there is time to say what comes (the user, 2 Jan 2027) */...(IN?[[9620,15],[9785,25]]:[[9735,15],[9940,25]]),[10492,40],[10556,25],[10802,40],[11528,25],[11762,40],[12950,25],[13150,40],[13600,25],[13830,40],[14130,25],[14487,40],[16330,25],[16700,40],[16870,25],[16960,40],[18770,25],[19001,0]];export const CODES=turnCodes(BRT?[...RED.filter(c=>c[0]<13600),...CODE]:RED);export const codeAt=s=>{let l=0;for(const[p,c]of CODES)if(s>=p)l=c;return l}; // cab-signal speed codes by position (mph)
export const STOP_AT=65.2; // front of the train stops this far past the middle of the platform (a stop with its own `at` has a different spot)
export const stopAt=p=>p.at??STOP_AT;
const POWER=[0,.28,.5,.72,.92,1.1],BRAKE=[0,.3,.55,.8,1.05,1.3];
export class Drive{
  // o: codes = speed limits by position, sa = how far past the middle of a platform the front stops, pw/bw = how strong power and brakes are
  constructor(track,stops,o={}){this.t=track;this.stops=stops;this.codes=o.codes||CODES;this.sa=o.sa??STOP_AT;this.pw=o.pw??1;this.bw=o.bw??1;this.cv=o.cv??6.6/* m/s up to which full power pulls with all it has */;this.past=o.past??12/* metres past the marker that still count as stopped at it: it is hard */;this.glide=o.glide??1/* how much of the rolling drag it feels */;this.reset()}
  reset(){this.lock=this.held=this.away=false;this.gate='';this.s=this.stops[this.start||0].s+this.sf(this.stops[this.start||0]);this.v=0;this.a=0;this.notch=-3;this.eb=false;this.pen=false;this.k=this.at=this.start||0;this.door=0;this.want=1;this.clock=0;this.dwell=0;this.over=0;this.done=false;this.log=[];this.ev=[];this.wild=this.slip=false;this.harsh=0;this.overT=0;this.ebs=0;this.leave=0;this.hold=0;this.moved=false;this.ready=false;this.missed=0;this.alarm=false;this.auto=false;this.grab=0;this.block=this.solid=null;this.acked=false;this.eff=0;this.brk=true;this.airT=-9;this.skip=false;this.penT=this.airUp=this.trips=0;this.ended=false}
  /* a third value on a code = it only counts once the whole train (`len` metres) is past the spot */limit(s=this.s){if(this.red)return 0;let l=0;for(const[p,c,t]of this.codes){if(s<p+(t?this.len||0:0))break;l=c}return l}
  nextLimit(){for(const[p,c,t]of this.codes){const q=p+(t?this.len||0:0);if(q>this.s)return[q-this.s,c]}return null}
  target(){const k=this.at==null?this.k+1:this.at;return this.stops[k]}
  // test mode: the next stop is only passed, unless it is the last one or the train already stands there
  get pass(){return nostop.on&&this.at==null&&this.k+1<this.stops.length-1}
  // close enough to the marker to open the doors
  atMark(){const e=this.dist();return e<7&&e>-this.past}
  dist(){const t=this.stops[this.at==null||this.onward&&!this.want?this.k+1:Math.min(this.k+1,this.stops.length-1)];return t?t.s+this.sf(t)-this.s:1e9/* past the last stop there is nothing left to stop at */}
  sf(t){return t.at??this.sa}
  emit(e,d){this.ev.push([e,d])}
  setNotch(n){n=Math.max(-5,Math.min(5,n));if(this.eb&&this.v>.05)return;if(this.eb&&this.real&&(this.airUp||0)<5&&!this.auto){this.emit('msg','The brakes are still releasing. A few more seconds');return}if(this.eb){this.eb=false}
    if(n>0&&(this.door>0||this.want||this.lock||this.held)){this.emit('msg',this.held?'Control has not released you yet. Stand by':'Close the doors before you take power');n=0}
    if(n>0&&this.gate){this.emit('msg',this.gate);n=Math.min(0,this.notch)}// at the last stop: the train has not been checked yet (js/turnback.js)
    if(n>0&&this.away){this.emit('msg','Get back in your seat and shut the window first');n=Math.min(0,this.notch)}// leaning out: no power (user)
    if(n>0&&this.pen){this.emit('msg','Brakes applied: slow below the signal speed first');return}
    if(n!==this.notch){if((n<0)!=(this.notch<0)&&this.clock-(this.airT??-9)>1.5){this.airT=this.clock;this.emit('air',n<0?.35:.7)}this.notch=n;this.emit('click')}}
  // W: one push toward power. From a standstill it goes straight from brake to power, and if something is holding the train you are told what
  up(rep=false){if(this.done)return;const say=t=>this.emit('msg',t),L=this.limit();
    if(this.v>.05){if(this.eb)return say('Emergency brake: it lets go once you have stopped');const n=this.notch;this.setNotch(n+1);if(!this.raw&&this.notch>0&&this.notch>=n&&!this.pen){if(this.v*MPH>L-1.6&&L){if(!this.free||n<5||rep)say(`${L} mph is the limit here${this.free&&this.notch==5?'. Press W once more to ignore it':''}`);else if(!this.wild){this.wild=true;say('Over the limit on purpose. Nothing will stop you, including the track')}}else if(this.a<-.15)say('Slowing by itself: there is a stop, a signal or a lower limit ahead')}return}
    if(this.door>0||this.want||this.lock||this.held||this.away||this.gate)return this.setNotch(1);
    const t=this.stops[this.k+1],e=t?this.dist():99,last=this.k+1>=this.stops.length-1;
    if(this.at==null&&e<.75&&!this.pass){// standing at a platform with the doors never opened: open them, or push again to leave without
      if(last)return say(e<-this.past?'You ran past the last stop':'This is the last stop: open the doors');
      if(e>-this.past){const w=this.clock-(this.askT??-99);if(w>6){this.askT=this.clock;return say('Open the doors, or press W again to skip this stop')}if(w<.9)return}
      this.askT=-99;this.skip=true/* it is only passed once the doors can no longer be opened: rolling up a little is fine */}
    this.setNotch(this.notch<1?1:this.notch+1);if(this.raw){if(this.near())say('There is something right in front of you')}else if(this.block!=null&&this.block-this.s<2)say(this.why||'Held at a red signal. It goes when the signal does')}
  // right up against something solid: a goose, the train ahead, the end of the track
  near(){return this.solid!=null&&this.solid-this.s<1.5&&this.solid-this.s>-20}
  // the overspeed alarm: silent until you are over again, or over a lower limit
  ack(){if(!this.alarm||this.acked)return false;this.acked=true;this.emit('alarm',false);return true}
  emergency(){if(this.eb||this.done)return;this.eb=true;this.notch=-5;if(this.v>.5){this.ebs++;this.emit('msg','Emergency brake')}this.emit('air',1.6)}
  doors(busy){if(this.done)return;
    if(this.want||this.door>0){if(this.want){if(busy){this.emit('msg','Passengers are still boarding');return}if(!this.ready){this.emit('msg','Give people a moment to get on');return}this.want=0;this.leave=this.clock;this.emit('close')}return}
    if(this.v>.05){this.emit('msg','Stop the train before you open the doors');return}
    const k=this.k+1,t=this.stops[k];if(!t)return;const e=this.dist();
    if(e>7||e<-this.past){this.emit('msg',e>0?`Pull forward ${Math.round(e*3.281)} ft to the stop marker`:'You ran past the platform');return}
    this.at=k;this.k=k;this.want=1;this.dwell=0;this.hold=2.15;this.ready=false;const late=0;this.notch=-3;this.log.push({name:t.name,err:e*3.281,late});this.emit('arrive',{k,err:e*3.281,late})}
  step(dt){
    this.clock+=dt;const raw=this.raw&&!this.auto;if(raw){this.pen=this.wild=false;const e=this.solid==null?1e9:this.solid-this.s;if(e>-20&&!this.eb&&this.v>.5&&e<this.v*this.v/3.1+.5*this.v){this.emergency();this.emit('msg','Emergency brake: that was about to be a collision')}}const g=this.t.frame(this.s).grade,mph=this.v*MPH,lim=this.limit();
    // Realism mode: too fast without braking for it, and the train stops itself; the air then needs a few seconds before it moves again
    if(this.real&&raw){if(mph>lim+1.2&&this.v>.3&&!this.eb&&this.guard!==false/* a line where nothing watches your speed */){const ok=this.notch<=-3||this.a<-.5;this.penT=ok?Math.max(0,(this.penT||0)-dt):(this.penT||0)+dt*(mph>lim+8?2:1);if(this.penT>2.6){this.penT=0;this.trips=(this.trips||0)+1;this.emergency();this.emit('msg','Emergency brake: too fast for the limit. You can move again once the train has stopped')}}else if(!this.eb)this.penT=0;if(this.eb&&this.v<.05)this.airUp=(this.airUp||0)+dt;else this.airUp=0}
    // cab signal: beep when over, then take the brakes away from the driver
    if(mph>lim+(raw&&this.alarm?.4:1.2)&&this.v>.3){if(!this.alarm||raw&&lim<this.alarmL){this.alarm=true;this.acked=false;this.alarmL=lim;this.emit('alarm',true)}this.over+=dt;this.overT+=dt;if(!raw&&this.over>3.2&&!this.pen&&this.notch>-3&&!this.free){this.pen=true;this.notch=-5;this.emit('msg','Too fast for the signal: automatic braking');this.emit('air',1.3)}}
    else{this.over=0;if(this.alarm){this.alarm=this.acked=false;this.emit('alarm',false)}if(this.pen&&mph<lim-1){this.pen=false;this.notch=0;this.emit('msg','You have control again')}}
    let f=0,n=this.notch;const drag=(.012+.0011*this.v+.00012*this.v*this.v)*this.glide;if(this.auto&&this.eb&&!this.red&&this.v<.02&&(this.ebT=(this.ebT||0)+dt)>2){this.eb=false;this.ebT=0}
    // what the automatic system wants: a smooth acceleration, corrected for hills, never a jump between brake steps
    if(this.away&&!this.auto&&this.notch>0)this.setNotch(0);const cmd=this.want||this.door>0||this.lock||this.held||this.away||this.gate?-.8:cruise(this)+(this.v>.02?drag+9.81*g*.6:0);
    // free = a line with nothing that enforces the limit: push once more at full power and it goes as fast as it can, until you ease off. Red signals still count
    if(this.wild&&(n<5||this.eb||this.auto||this.red))this.wild=false;
    if(this.eb)f=-(this.slam||1.6);else if(this.wild)f=Math.min(this.block!=null?cmd:9,.5*(52/MPH-this.v),this.pw*POWER[5]*Math.min(1,this.cv/Math.max(this.v,.1)));else if(raw&&n>=0)f=!n||this.near()?0:Math.min(.5*(52/MPH-this.v),this.pw*POWER[n]*Math.min(1,this.cv/Math.max(this.v,.1))+Math.max(0,5.9*g));else if(this.auto)f=Math.min(cmd,this.pw*POWER[4]*Math.min(1,this.cv/Math.max(this.v,.1)));else if(n>0)f=Math.min(cmd,this.pw*POWER[n]*Math.min(1,this.cv/Math.max(this.v,.1))+Math.max(0,5.9*g)/* every step counts on a hill too */);else if(n<0)f=-BRAKE[-n]*this.bw;else f=Math.min(0,cmd<-.12?cmd:0);
    if(this.dead&&f>0)f=0;/* no current: the Blue Line past Airport without its pantographs switched over */
    if(this.eb||this.auto||n>=0){const want=this.eb?-5:f>0?f/.24:f/.26,e=this.eff||0;if(Math.abs(want-e)>.8||want*e<0&&Math.abs(want)>.45||Math.abs(want)<.2&&e)n=Math.max(-5,Math.min(5,Math.round(want)));else n=e;if(this.v<.02&&f>.05)n=Math.max(1,n)}
    this.eff=n;if(this.auto)this.notch=n;const nip=this.grab>0&&!this.eb;if(nip){this.grab-=dt;f=Math.min(f,-1.1)}// a moment of brake nobody asked for
    // brake air: once when the brakes go on, once when they come off, never in bursts
    if(this.brk?f>-.06:f<-.30){this.brk=!this.brk;if(this.v>.3&&this.clock-(this.airT??-9)>5){this.airT=this.clock;this.emit('air',this.brk?.22:.4)}}
    // wet or icy rails above ground: the wheels let go in bursts, under power and under brakes, unless there is sand
    let slip=false;if(this.slick&&!this.sand&&!this.auto/* self-driving sands for itself */&&Math.abs(f)>.22&&(this.v>.4||f>0)){this.slipT=(this.slipT||0)+dt;slip=this.slipT%1.7<.75;if(slip)f*=.22}else this.slipT=0;if(slip&&!this.slip)this.emit('slip',f<0);this.slip=slip;
    const jerk=(slip?5:this.eb?this.slam?26:3:nip?4:1.25)*dt;this.a+=Math.max(-jerk,Math.min(jerk,f-this.a));if(this.v<=0&&f<=0)this.a=Math.min(this.a,0);
    const hold=this.v<.02&&f<=.02;let acc=this.a-(this.v>0?drag:0)-(hold?0:9.81*g*.6);
    const v0=this.v;this.v=Math.max(0,this.v+acc*dt);if(hold)this.v=0;if(v0>0&&this.v==0){if(this.a<-.72)this.harsh++;this.a=0;this.skip=false;if(!this.auto&&this.at==null&&this.notch>0&&this.atMark())this.notch=0/* it has pulled up at the platform by itself: the lever goes back to the middle */;this.emit('stopped')}
    this.s+=(v0+this.v)/2*dt;if(this.v>.5&&this.at!=null){this.at=null}
    const o=this.want?1:0;if(o&&this.hold>0){this.hold-=dt;if(this.hold<=0)this.emit('opening',this.k)}if(this.door!=o&&(o?!(this.hold>0):this.clock-this.leave>=(this.doorDelay||0))){const d0=this.door;this.door=Math.max(0,Math.min(1,this.door+Math.sign(o-this.door)*dt/(this.travel?.[o]??1.9)));if(this.door==1&&d0<1)this.emit('opened',this.k);if(this.door==0&&d0>0)this.emit('closed',this.k)}
    if(this.at!=null&&this.want&&!(this.hold>0)){this.dwell+=dt;const t=this.stops[this.k];if(!this.ready&&(this.k<this.stops.length-1||this.onward/* a line you can drive on from at its last stop */)&&this.dwell>7){this.ready=true;this.emit('ready')}
      if(this.k==this.stops.length-1&&this.dwell>5&&!this.done&&!this.both&&!(this.onward&&this.ended)){this.done=this.ended=true;this.emit('done')}}
    // a missed station: carry on to the next one, or end the run at the last
    const nx=this.stops[this.k+1];if(this.pass&&this.dist()<-this.past){this.skip=false;this.k++;this.emit('passed',this.k)}else if(nx&&this.at==null&&(this.dist()<-this.past-(this.skip?.2:5)||this.auto&&this.v<.05&&this.dist()<-this.past&&!this.lock&&!this.eb)){this.skip=false;this.missed++;this.log.push({name:nx.name,miss:true});this.k++;this.emit('missed',this.k);if(this.k==this.stops.length-1){this.done=true;this.eb=true;this.emit('done')}}
  }
}
// The automatic system's target acceleration: hold just under the limit, ease down for a lower one, and roll up to the marker.
export function cruise(d){
  const last=d.stops[d.stops.length-1],dist=Math.min(d.skip?1e9:d.pass?last.s+d.sf(last)-d.s:d.dist(),d.block!=null?d.block-d.s:1e9),A=.60,L=d.limit()/MPH,v=d.v;let a=.6*(L-.45-v);const nl=d.nextLimit();
  if(nl&&nl[1]&&nl[1]/MPH<L)a=Math.min(a,.8*(Math.sqrt((nl[1]/MPH-.45)**2+2*.5*Math.max(0,nl[0]-8))-v)-.5);
  a=Math.min(a,.9*(Math.sqrt(2*A*Math.max(0,dist-.25))-v)-A);if(v<.45&&dist>.6)a=Math.max(a,.22);return Math.max(-1,a);
}
