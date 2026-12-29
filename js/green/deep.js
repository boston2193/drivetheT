import{rest}from'../rest.js';import{IN}from'../flip.js';import{DR,mirror}from'./turn.js';import{consist}from'./payers.js';import * as T from 'three';
import{GTrack,DEEP,DEPTH,apart}from './gtrack.js';
import{NCODES,NP,NEND}from'./north/ntrack.js';import{buildTube,FL}from './tube.js';import{GOV}from'./gov.js';import{HALLS,freeAt,inner}from './hall.js';import{rng}from '../geo.js';
import{COUNT_G,COUNT_G_REAL}from'../satire.js';import{strict}from'../realism.js';import{Trolley,trolleyMats}from '../beacon/trolley.js';
import{patch}from '../light.js';import{personShader,Crowd,Nearby}from '../people.js';
import{makeMaterials}from '../textures.js';
// Everything under downtown, for both branches. Outside this file, s is the position on the branch's own page;
// OFF is how far the tunnel's metres (from just before Government Center) are ahead of that.
// speed limits down here, in the tunnel's own metres: slow over the switches at Park and Kenmore, slower still round Boylston
export const TUNNEL=[[0,15],[400,25],[690,15],[975,25],[1185,10],[1292,25],[3780,15],[3990,25]];
export const JOIN={c:4437.87,d:0};
const SAY=[[318,'Government Center. The first subway in the country opened at the next stop, in 1897.'],[824,'Park Street, one of the two oldest stations in America. The other one is next.'],[985,'The original 1897 tunnel under Tremont Street, four tracks wide.'],[1123,'Boylston. The old cars on the right have been waiting longer than you have.'],[1230,'The famous curve. Hold on.'],[1440,'On your own now: the tracks split around the old Public Garden ramp.'],[1788,'Arlington.'],[2336,'Copley.'],[2900,'The Boylston Street tunnel opened in 1914.'],[3200,'Hynes Convention Center.'],[3889,'Kenmore. The B dives under everybody. C and D keep to the outside.']];
const SAY_IN=[[318,'Government Center, once Scollay Square. Charlie is still on one of these somewhere.'],[850,'Park Street. The first subway in the country opened here in 1897, and so did the first wait.'],[1040,'The original 1897 tunnel under Tremont Street, four tracks wide.'],[1215,'Boylston. The old cars across the way have been waiting longer than you have.'],[1330,'The famous curve. Hold on.'],[1690,'On your own now: the tracks split around the old Public Garden ramp.'],[1832,'Arlington.'],[2380,'Copley.'],[2900,'The Boylston Street tunnel opened in 1914.'],[3244,'Hynes Convention Center.'],[3940,'Kenmore. The B dives under everybody. C and D keep to the outside.']];
const YARD=[['CLEVELAND CIRCLE','C'],['RIVERSIDE','D'],['BOSTON COLLEGE','B'],['HEATH STREET','E']],DEST=[['GOVERNMENT CENTER','C'],['UNION SQUARE','D'],['GOVERNMENT CENTER','B'],['MEDFORD/TUFTS','E']];
export async function Deep({scene,tmats,route,surface,track=null,end=null,mouth=null,north=null}){
  const OFF=JOIN[route];let tk=track;
  if(!tk){const d=await fetch('data/green.json').then(r=>{if(!r.ok)throw Error('The tunnel map did not load ('+r.status+')');return r.json()}),H=[...DEPTH,[4180,-6.4]];for(let s=236;s<470;s+=8)H.push([s+OFF,surface(s)]);tk=new GTrack(d.c,d.step,H,[[4560,4.2],[4700,3.1]])}
  const tube=await buildTube(tk,makeMaterials(),scene,{end:end??305+OFF,mouth:mouth??[4690,1.57,1.57,4.2],north,signs:[...(north?NCODES.map(([s,v],i)=>[s,IN?NCODES[i-1]?.[1]:v]).filter(q=>q[0]>NP+20):[]),...(IN?[...TUNNEL.slice(1).map(([s],i)=>[s,TUNNEL[i][1]]),[4410,25],[4470,10]]:[...TUNNEL.slice(1),[4410,10],[4500,25]])],split:route});scene.remove(tube.group);
  const group=new T.Group();group.add(tube.group);
  await rest();// people waiting
  const PLAT=DEEP.map(([n,s,k,h])=>k=='side'?{name:n,s,h,lat:1.5,depth:3.9,far:-tk.sep(s)-1.5}:{name:n,s,h,lat:n=='Boylston'?1.5:-1.5,depth:6,far:-9}),pm=patch(new T.MeshStandardMaterial({roughness:.82}),null,personShader),crowd=new Crowd(tk,tube.lamps,pm,PLAT);
  const R=rng(77),gov=tube.gov,hall=[null,HALLS.tremont,HALLS.tremont,,,,HALLS.kenmore];crowd.p.forEach((p,i)=>{p.y=FL;const q=PLAT[p.k],h=hall[p.k];p.s=q.s+(p.s-q.s)*(q.h-4)/60;if(p.k==0&&p.on){const z=gov.spot(R);if(z)[p.s,p.l]=z;else p.on=false}
    // anywhere on any of the station's platforms, clear of posts and stairs
    else if(h&&p.on){p.on=false;const L=h.plats.filter(e=>e.n==q.name);for(let t=0;t<30&&!p.on;t++){const e=L[Math.floor(R()*L.length)],s=e.a+2+R()*(e.b-e.a-4),l=e.Lx?e.Lx(s)+.7+R()*(e.R(s)-e.Lx(s)-1.4):0;if(e.Lx&&freeAt(h,s,l,.65)){p.s=s;p.l=l;p.on=true}}}else if(p.far)p.l-=.7;crowd.put(p,i)});crowd.flush();const see=new Nearby(crowd.m,false,20,150);group.add(crowd.m,...see.two);
  await rest();// other trolleys
  tmats=trolleyMats({},.95);const view={frame:s=>tk.frame(s),yT:s=>tk.height(s)-.12},B2=inner(tk),view2={yT:view.yT,frame:B2},nin=tube.north,back={yT:s=>nin&&s<384?nin.height(s)-.12:view.yT(s),frame:s=>{if(s<384)return(nin||gov.line).frame(s);const P=q=>{const f=tk.frame(q),d=tk.sep(q);return[f.x-f.rx*d,f.z-f.rz*d]},[x0,z0]=P(s-1),[x1,z1]=P(s+1),[x,z]=P(s),l=Math.hypot(x1-x0,z1-z0),f=tk.frame(s),tx=(x1-x0)/l,tz=(z1-z0)/l;return{...f,x,z,tx,tz,rx:-tz,rz:tx}}},last=tube.PIECES[tube.PIECES.length-1].b,cars=[];for(const[d0,i,s]of[[-1,0,700],[-1,2,1950],[-1,1,3000],[-1,3,2500],[-1,0,4100],[1,1,1500],[1,2,3300]]){await rest();const dir=d0*DR,[dest,line]=(dir>0?YARD:DEST)[i],kinds=consist(),t=new Trolley(tmats,{cars:kinds.length,types:kinds,dir,dest,line,low:true,num:3900+(s*7%24|0)});t.group.traverse(o=>{o.castShadow=false});group.add(t.group);cars.push(Object.assign(t,{s,v:9,wait:0,line}))}
  const nose=(t,s)=>s+t.dir*t.L/2;let DT=0,mine=0,vel=0,bi=0,bt=0;
  /* going in: the front of the trolley stops here, and on this side */const gi=[GOV.b+gov.i0-gov.d1+7,-1],/* Park has a platform on each side of the inbound track */INS=[gi,[800,-1,1],[1170,1],[1779,1],[2327,1],[3191,1],[3856,-1]];
  return{group,track:tk,tube,OFF,INS,nin,rail:s=>back.yT(s+OFF)+.12,inFrame:s=>back.frame(s+OFF),inStart:north?NEND+4:GOV.b+gov.i0-gov.inb.len+1-OFF,/* past the last stop going in: as far as the tunnel to the loop is built */loopEnd:GOV.b+gov.i0-gov.I1-1-OFF,ends:DEEP.map(q=>q[3]),
    standIn:(k,{S,U})=>({men:()=>crowd.p.filter(q=>q.on&&q.k==k).map(q=>[U(q.s-OFF),-q.l-tk.sep(q.s)]),l0:1.5+.62,l1:1.5+Math.min(2.6,PLAT[k].depth-.8),half:20,y:u=>tk.height(S(u)+OFF)+.30}),cars,crowd,min:270-OFF,first:300-OFF,// at Park the C runs on the inner track, with the platform on its right, and stops at the far end of it
    sides:PLAT.map((p,i)=>p.lat>0||route=='c'&&i==1?1:-1),codes:TUNNEL.map(([s,v])=>[s-OFF,v]),stops:DEEP.map(([n,s],i)=>{if(route=='c'&&i==1)s=872;return[n.replace(' Convention Center',''),s-OFF,s-OFF]}),sights:(IN?SAY_IN:SAY).map(([s,t])=>[IN?s-85-OFF:s-45-OFF,t]),
    frame:s=>route=='c'?B2(s+OFF):tk.frame(s+OFF),
    flush(s){tube.flush(s+OFF)},settle:s=>tube.settle(s+OFF),
    // where a passenger can stand at stop k (js/green/rider.js)
    stand:k=>{const p=PLAT[k];return{men:()=>crowd.p.filter(q=>q.on&&q.k==k).map(q=>[q.s-OFF,q.l]),l0:1.5+.62,l1:1.5+Math.min(2.6,p.depth-.8),half:20,y:s=>tk.frame(s+OFF).y+.30}},
    // the ride's own speed down here, in metres a second: quick through the tunnels, slow past the platforms, crawling round the famous curve
    pace(s,k=1){const S=s+OFF,Z=[...PLAT.map(p=>[p.s-p.h-6,p.s+p.h,6]),[1165,1420,6.5]];let v=25;const back=k<0;for(const[a,b,q]of Z){const d=S<a?a-S:S>b?S-b:0,on=back?S>=a:S<=b;if(on)v=Math.min(v,Math.sqrt(q*q+2*2.6*Math.max(0,d-3)))}return v*k},
    around:s=>s+OFF>last+80?[]:cars.map(t=>({t,d:Math.max(0,Math.abs(t.s-t.dir*t.L/2-s-OFF)-t.L/2)})),
    step(dt,s){DT=dt;vel=dt?Math.max(0,Math.min(20,(s+OFF-mine)*DR/dt)):0;mine=s+OFF;if(mine>last+80)return;if((bt-=dt)<0){const L=strict()?COUNT_G_REAL:COUNT_G,q=L[bi++%L.length];tube.led.write(q[0],q[1]);bt=q[2]}for(const t of cars){if(t.wait>0){t.wait-=dt;t.v=0;continue}let g=1e9;for(const p of PLAT){const e=(nose(t,p.s)-t.s)*t.dir;if(e>.5&&e<g)g=e}if(t.dir>0&&t.s-t.L>mine-5&&0)g=0;
        const curve=t.s>1165&&t.s<1420?4.2:t.s>1420&&t.s<1700?7:10.5,want=Math.min(curve,Math.sqrt(2*Math.max(0,g-.4)));t.v+=Math.max(-2.4*dt,Math.min(1*dt,want-t.v));t.s+=t.dir*t.v*dt;if(g<.95&&t.v<.4){t.wait=9+Math.random()*9;t.s+=t.dir*1}
        if(t.dir<0&&t.s<205||t.dir>0&&t.s>last-4){t.s=t.dir>0?200:last-6}
        // never inside the train you are riding
        // (one right ahead of you hurries away; only one that is on top of you after a jump is moved)
        if(t.dir==DR&&(t.s-mine)*DR>-30){const e=(t.s-mine)*DR-t.L;if(e<3)t.s=mine+DR*(t.L+72);else if(e<45){t.wait=0;t.v=Math.max(t.v,Math.min(17,vel+(e<20?4:1)));t.s+=0}}}},
    draw(s,on,cam){group.visible=on;if(!on)return;const S=s+OFF;tube.show(S,true);tube.update(S,3);for(const t of cars){const a=t.dir>0?t.s-t.L:t.s,b=a+t.L;t.group.visible=a<S+750&&b>S-430;if(t.group.visible){t.w=0;t.sway(DT,t.v,s=>tk.yaw(s));t.place(t.dir<0?back:'BC'.includes(t.line)?view2:view,t.s);/* car by car: each one goes from sight as it enters the other tunnel, never the whole trolley at once */for(const p of t.parts){const q=t.s-t.dir*p.at;p.o.visible=q<last-4&&(t.dir>0||q<1412||q>1690)}}}see.update(cam.position)}}
}
