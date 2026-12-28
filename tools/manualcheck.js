// Full manual, tried without graphics: run('./js/drive.js' numbers only). In any page: (await import('./tools/manualcheck.js')).check()
import{Drive,MPH}from'../js/drive.js';
export function check(){const flat={frame:()=>({grade:0})},stops=[{s:0,name:'A'},{s:900,name:'B'},{s:2500,name:'C'},{s:4000,name:'D'}],codes=[[-100,25],[1500,10],[2000,40]],out={};
  const make=raw=>{const D=new Drive(flat,stops,{codes,sa:0});D.raw=raw;D.want=0;D.door=0;D.at=null;D.s=1;return D},run=(D,t,f)=>{const ev=[];for(let i=0;i<t*20;i++){f?.(D,i/20);D.step(.05);ev.push(...D.ev.splice(0).map(e=>[+(i/20).toFixed(1),...e]))}return ev},al=ev=>ev.filter(e=>e[1]=='alarm').map(e=>[e[0],e[2]]);
  {const D=make(false);D.setNotch(5);let m=0;run(D,120,d=>m=Math.max(m,d.v*MPH));out.assisted={top:+m.toFixed(1),stoppedAtB:+(D.s-900).toFixed(1),v:D.v}}
  {const D=make(true);D.setNotch(5);let m=0;const e=run(D,40,d=>m=Math.max(m,d.v*MPH));out.manual={top:+m.toFixed(1),alarm:al(e),pen:D.pen,eb:D.eb,passedB:D.s>900}}
  {const D=make(true);D.setNotch(5);const e=run(D,14);const v=D.v*MPH,a=D.ack(),b=D.ack();const q=D.ev.splice(0);const e2=run(D,6);D.setNotch(-3);const e3=run(D,1.0);D.setNotch(-4);const e4=run(D,40,d=>{if(d.v*MPH<20&&d.notch<1)d.setNotch(5)});out.ack={mphAtAck:+v.toFixed(1),first:a,second:b,off:q.map(x=>[x[0],x[1]]),quietAfter:al(e2),againAfterSlowing:al(e4)}}
  {const D=make(true);D.setNotch(5);let acked=0;const e=run(D,110,d=>{if(d.alarm&&!d.acked&&!acked){acked=d.s;d.ack()}});out.lowerLimitAlarmsAgain=al(e)}
  {const D=make(true);D.setNotch(3);run(D,14);D.setNotch(0);const v=D.v;run(D,10);out.coast={from:+(v*MPH).toFixed(1),to:+(D.v*MPH).toFixed(1)}}
  {const D=make(true);D.setNotch(5);let near=1e9;const e=run(D,60,d=>{d.solid=700;near=Math.min(near,700-d.s)});out.wall={left:+near.toFixed(1),eb:D.eb,v:D.v,msg:e.filter(x=>x[1]=='msg').map(x=>x[2])};D.setNotch(3);run(D,20,d=>{d.solid=700});out.wall.creep=+(700-D.s).toFixed(1)}
  {const D=make(true);D.setNotch(5);run(D,14);D.auto=true;let m=0;run(D,90,d=>m=Math.max(m,d.s));out.selfDriving={stoppedAt:+(D.s-900).toFixed(1),v:D.v}}
  return out}
