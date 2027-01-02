import{strict}from'./realism.js';
// Realism mode: riders keep quiet while you drive well, and say so when you do not. Watches the train (D from js/drive.js), so it is the same on both lines.
// say(line, nr) puts the words up. Nothing here touches the train.
const L={
  hard:['Easy on the brakes, please.','I almost went through that window.','Whoa. Some of us are standing.','Is there a brake setting between off and wall?','My coffee is on the floor now. All of it.','Hold on to something, this one likes the brakes.'],
  eb:['What did we hit?','Is everyone okay up there?','My bag is at the other end of the car.','That was the emergency brake, wasn\'t it.','Okay, nobody move. Is everybody all right?'],
  jerk:['Could you ease into it next time?','And that is why I hold the pole.','Did somebody just rear-end us?','Smooth. Really smooth.','My neck felt that one.'],
  saw:['Go, stop, go, stop. Pick one.','I am getting seasick back here.','Is somebody new driving today?'],
  fast:['Are we supposed to be going this fast?','Slow down, please!','I have never seen the lights go by like this.','Somebody is late for their break.'],
  curve:['Slow down for the curve!','I think two of the wheels were off the rail.','I am not sitting on that person\'s lap on purpose.','Hold on, hold on, hold on.'],
  past:['We are past the platform.','My door is facing a wall.','They missed the mark again.','Do we walk back from here?'],
  miss:['Hey! That was my stop!','Did we just skip a station?','I needed to get off there.','Great. Now I am going to be late.'],
  stop:['That was a stop or a crash, I could not tell.','You can land it a bit softer.','Every single stop, like that.']};
// seconds before the same kind of complaint comes back
const GAP={jerk:110,stop:75,saw:60};
// on: when they speak up at all. On the Red and Green Lines other things are said outside realism mode; on the others this is all there is (player, 2 Jan 2027)
export function badride(say,frame,on=strict){
  const left={},last={};let t=0,quiet=0,hard=0,over=0,flips=[],was=0,vo=0,go=0,ebs=0,ao=0,miss=0,log=0,s0=null,n=0;
  const pick=k=>{if(!left[k]?.length)left[k]=[...L[k]].sort(()=>Math.random()-.5);return left[k].pop()};
  const grumble=(k,wait=1)=>{if(t<quiet||t-(last[k]??-999)<(GAP[k]||38))return;last[k]=t;quiet=t+13;n++;const a=Math.floor(Math.random()*4);setTimeout(()=>on()&&say(pick(k),a),wait*1000);if(k=='eb'||k=='miss'||Math.random()<.3)setTimeout(()=>on()&&say(pick(k),a+2),wait*1000+2100)};
  return{get n(){return n},last,
    step(dt,D){if(!on()||!dt)return;t+=dt;const v=D.v,S=v*2.23694,auto=D.auto;
      // a new ride, or a jump to another stop
      if(s0==null||Math.abs(D.s-s0)>40||D.ebs<ebs||D.missed<miss||D.log.length<log){hard=over=go=0;flips=[];was=D.notch;ebs=D.ebs;miss=D.missed;log=D.log.length;vo=v;ao=0}s0=D.s;
      if(!auto){
        if(D.ebs>ebs)grumble('eb',1.6);
        hard=D.a<-.97*Math.min(1,D.bw)&&v>2.5&&!D.eb?hard+dt:0;if(hard>.5){hard=-9;grumble('hard',.4)}
        // from a standstill straight to full power, or the lever thrown back and forth
        if(v<.3)go=0;else if(vo<=.3||go>0)go+=dt;if(go>0&&go<2.2&&D.a>.97*D.pw)grumble('jerk',.5);
        if(D.notch*was<0||Math.abs(D.notch-was)>=5)flips.push(t);if(D.notch)was=D.notch;flips=flips.filter(q=>t-q<11);if(flips.length>=4&&v>2){flips=[];grumble('saw')}
        const lim=D.limit();over=S>lim+3&&lim?over+dt:0;
        if(over>1.2&&v>6){const a=frame(D.s-4),b=frame(D.s+16),c=Math.abs(a.tx*b.tz-a.tz*b.tx)/20;if(c>.0035)grumble('curve',.2)}if(over>4)grumble('fast');
        if(ao<-.95&&vo>0&&v<=0&&!D.eb)grumble('stop',.8);
        const e=D.log[log];if(e&&!e.miss&&e.err<-16)grumble('past',2)}
      if(D.missed>miss)grumble('miss',1.4);
      ebs=D.ebs;miss=D.missed;log=D.log.length;vo=v;ao=D.a}}}
