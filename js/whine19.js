// What a CRRC train (the Red Line's 1900s, the Orange Line's 1400s) really sounds like when it leaves a station: not a tone that climbs, but one chord that stands still.
// Its inverter switches 700 times a second, so the motors sing at 1400, 2100, 2800 and 3500 Hz (braking: 1820 and 2740) and stay there up to 23 mph, while the current cuts in and out whenever a wheel slips.
// The sound is the train itself, from the user's platform clip of 2 Jan 2027 with everything but those tones filtered out (tools/whine19.py). The times of the cuts are those of the clip.
import{dec}from'./phone.js';
const CUT={start:[.25,5.4],drive:[5.9,5.65],brake:[11.8,3.4]},TOP=21,GONE=23.5;
// [when the current is cut, for how long], in seconds after setting off
const SLIP=[[4.3,.9],[6.5,1.15],[9.3,.85],[13.9,.45]];
export function whine19(c,out){
  const g=c.createGain(),lp=c.createBiquadFilter(),loops={};let b=null,shot=null,was=null,t0=-1,still=0,slips=[],last=0,bt=-1,bcut=null;g.gain.value=0;lp.type='lowpass';lp.frequency.value=9000;lp.Q.value=.4;g.connect(lp).connect(out);
  fetch('sounds/whine19.m4a').then(r=>r.arrayBuffer()).then(q=>dec(c,q)).then(q=>{b=q;for(const k of['drive','brake']){const s=c.createBufferSource(),v=c.createGain(),[a,l]=CUT[k];s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=a+l;v.gain.value=0;s.connect(v).connect(g);s.start(0,a);loops[k]={s,v:v.gain}}}).catch(()=>{});
  const end=(t,d=.06)=>{if(!shot)return;shot.v.gain.cancelScheduledValues(t);shot.v.gain.setTargetAtTime(0,t,d);shot.s.stop(t+d*6);shot=null};
  const o={level:0,cut:false,log:[],
    // mph, notch (over 0 power, under 0 brakes), vol: how loud the motors are here, inside: behind windows, wet: rain or snow on the rail, dop: how the pitch is bent in passing
    tick({mph,notch,vol,inside,wet=false,dop=1,on=true}){if(!b)return;const t=c.currentTime,dt=Math.min(.2,Math.max(0,t-last));last=t;const S=(p,v,k=.05)=>p.setTargetAtTime(v,t,k);
      const mode=!on?null:notch>0?'go':notch<0&&mph>1?'stop':null;if(mph<.3&&mode!='go')still+=dt;
      if(mode!=was){if(mode=='go'){t0=t;/* from a standstill it fades in, thin at first */if(mph<1.5&&still>.5){end(t);const s=c.createBufferSource(),v=c.createGain(),[a,l]=CUT.start;s.buffer=b;s.connect(v).connect(g);s.start(t,a,l);shot={s,v,till:t+l-.5};slips=wet||Math.random()<.5?SLIP.map(([a,d])=>[a+(Math.random()-.5)*.5,d*(.85+Math.random()*.3)]):[]}else slips=[];still=0}else end(t);if(mode=='stop'){bt=t;bcut=Math.random()<.5?7+Math.random()*4:null}was=mode}
      if(shot&&t>shot.till)shot=null;
      const low=Math.max(0,Math.min(1,(GONE-mph)/(GONE-TOP))),T=t-t0;let cut=mode=='go'&&slips.some(([a,d])=>T>a&&T<a+d);if(mode=='stop'&&bcut&&mph<bcut&&mph>bcut-2)cut=true;if(cut!=o.cut){o.cut=cut;o.log.push([+T.toFixed(2),cut])}
      const k=low*(cut?0:1);if(loops.drive){S(loops.drive.v,mode=='go'&&!shot?k:0,shot?.03:.07);S(loops.brake.v,mode=='stop'?k*Math.min(1,Math.max(0,(mph-2)/3)):0,.07);for(const q in loops)loops[q].s.playbackRate.setTargetAtTime(dop,t,.08)}if(shot){S(shot.v.gain,k,.05)}
      S(lp.frequency,inside?3300:9000,.2);o.level=(inside?.25:.62)*(mode=='stop'?.6:1)*vol;S(g.gain,o.level,.1);o.on=!!mode&&k>0;o.low=low}};
  return o}
