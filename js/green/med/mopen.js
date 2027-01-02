import*as T from'three';import{scrap,Outdoors}from'../../rlx/open.js';import{land,canopy}from'../../farland.js';import{rest}from'../../rest.js';import{snowy}from'../../snow.js';import{lampUse,lampSee}from'../../lamplight.js';import{PHONE}from'../../phone.js';import{IN}from'../../flip.js';import{DR}from'../turn.js';import{speedSign}from'../../tunnel.js';import{clip}from'../../brt/way.js';
import{LTrack,NIn,NP}from'../north/ntrack.js';import{North}from'../north/nopen.js';import{ncars}from'../north/ncars.js';import{ncrowd}from'../north/ncrowd.js';import{GOV}from'../gov.js';import{BUF,MSTOPS}from'./mway.js';import{GROUND}from'../../city.js';
// The E branch in the open north of the tunnel: what it shares with the D (js/green/north), then four pieces of about a mile on the way to Medford/Tufts and the viaduct that leads there.
// One piece is built at a time, long before the trolley gets there, and thrown away when it lies far behind (like js/orx/open.js). All metres are the tunnel's own.
const CUT=[-7700,-6400,-5200,-4020,-2944],get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()}),AHEAD=PHONE?1700:2200,SEEN=1450,BACK=PHONE?1600:2900,gap=(p,s)=>Math.max(0,p.o.a-s,s-p.o.b);
// beyond the buffers the map runs straight on
class Way{constructor(t){this.t=t;this.more={s0:CUT[0]};this.len=-2400}
  sep(s){return this.t.sep(Math.max(BUF+6,s))}up(){return 0}height(s){return this.t.height(Math.max(BUF+6,s))}yaw(s){return this.t.yaw(Math.max(BUF+6,s))}
  frame(s){if(s>=BUF+6)return this.t.frame(s);const f=this.t.frame(BUF+6),d=s-BUF-6;return{...f,x:f.x+f.tx*d,z:f.z+f.tz*d}}xz(s){const f=this.frame(s);return[f.x,f.z]}point(s,l=0,u=0){const f=this.frame(s);return[f.x+f.rx*l,f.y+u,f.z+f.rz*l]}}
// what the map of the way to Union Square has where our own pieces lie is left out there; and the bare rails to Medford as well, they get a real viaduct
const thin=(g,L)=>{const[ox,oz]=g.o,on=(x,z)=>{const i=Math.floor((x+ox-L.x)/L.g),j=Math.floor((z+oz-L.z)/L.g);return i>=0&&j>=0&&i<L.nx&&j<L.nz&&L.on[j*L.nx+i]=='1'},mid=(q,i0)=>{let x=0,z=0,n=0;for(let i=i0;i+1<q.length;i+=2){x+=q[i];z+=q[i+1];n++}return on(x/n,z/n)},two=a=>{const o=[];for(let i=0;i<a.length;i+=2)if(!on(a[i],a[i+1]))o.push(a[i],a[i+1]);return o};
  return{...g,houses:g.houses.filter(h=>!mid(h,2)),own:g.own.filter(h=>!mid(h,3)),flat:g.flat.filter(f=>!mid(f,1)),roads:g.roads.flatMap(q=>clip(q,2,on)),over:g.rails.filter(high)/* only where they run, so that no wall is put in their way */,rails:g.rails.filter(q=>!high(q)).flatMap(q=>clip(q,1,on)),trees:two(g.trees),scrub:two(g.scrub)}},
  high=q=>{let h=0;for(let i=3;i<q.length;i+=3)h=Math.max(h,q[i]);return h>GROUND+2.5};
export class Medford{
  constructor({m,d,H0,gp,tk,nin,mats,H,U,scene,tmats,people,lamps,OFF,at}){Object.assign(this,{m,tk,nin,mats,U,scene,at,OFF});const g=m.g,w=this.way=new Way(tk),track=this.track=w;
    // the line to Union Square, whose scenery we pass
    const u=g.union,uk=new LTrack(u,d,H0,[]),un=new NIn(u,gp,GOV.b,uk);this.nor=new North({tk:uk,nin:un,g:thin(u,g.way.land),mats,H,U,scene});
    const piece=i=>({name:'med'+i,a:CUT[i],b:CUT[i+1],below:true,wake:s=>s>CUT[i]-AHEAD&&s<CUT[i+1]+AHEAD,fast:s=>s>CUT[i]-1100&&s<CUT[i+1]+1100,near:s=>s>CUT[i]&&s<=CUT[i+1],load:async()=>{const[{build},d]=await Promise.all([import('./mbuild.js'),get(`data/med/${i}.json`)]);return o=>build({...o,nin,way:g.way,d})}});
    const deck={name:'medv',a:-2950,b:-2432,below:true,wake:s=>s>-4600&&s<-300,fast:s=>s>-3800&&s<-1700,near:()=>false,load:async()=>{const{viaduct}=await import('./mline.js');return o=>over(viaduct({...o,nin,free:clearOf(u,[uk,un]),lamps:[]}))}};
    this.fresh=i=>new Outdoors(track,mats,U,scene,i<4?piece(i):deck);this.P=[0,1,2,3,4].map(i=>this.fresh(i));
    get('data/med/far.json').then(f=>{const e=land(f,mats);e.add(canopy(f,w,520));e.visible=false;this.far=e;scene.add(e);snowy(e)}).catch(e=>console.warn('far:',e));
    this.nc=ncars(scene,tmats,tk,nin,{stops:MSTOPS,end:BUF,line:'E',dest:['HEATH STREET','MEDFORD/TUFTS'],codes:g.codes,start:[[-1,-6900],[-1,-5050],[-1,-3050],[-1,-1420],[1,-5900],[1,-3900],[1,-1150]]});this.nc.list.off=OFF;this.npl=ncrowd({scene,mat:people,tk,nin,lamps,stops:MSTOPS,deeps:[5.4,5.4,5.4,5,5,5.2,2.05,5,4]});this.signs=new T.Group();scene.add(this.signs)}
  // the limits, on little white signs beside the track: [metre, mph]
  limits(L){const mt={},g=new T.PlaneGeometry(.42,.6),pg=new T.BoxGeometry(.05,3,.05),pm=new T.MeshStandardMaterial({color:0x3a3f42,roughness:.7});for(const[s,n]of L){if(s>NP-30)continue;const t=IN?this.nin:this.tk,l=IN?-2.4:2.4,y=this.tk.yaw(s)+(IN?Math.PI:0),q=new T.Mesh(g,mt[n]??=new T.MeshStandardMaterial({map:speedSign(n),roughness:.5,color:0xdddddd})),p=new T.Mesh(pg,pm);q.position.set(...t.point(s,l,2.05));q.rotation.y=y;p.position.set(...t.point(s+.06*DR,l,.8));p.rotation.y=y;this.signs.add(q,p)}}
  around(s){return this.P.filter(p=>p.o.wake(s)).sort((p,q)=>gap(p,s)-gap(q,s))}
  toss(i){const p=this.P[i];p.it=null;p.gone=true;scrap(p.G,p.world,this.scene);if(p.nl)this.scene.remove(p.nl.g);p.see(0,false);const dark=p.dark??p.late?.[0];this.P[i]=this.fresh(i);if(dark!=null)this.P[i].nights(dark)}
  // s: where you are; on: daylight in sight
  draw(s,dt,on,cam,ride){const nor=this.nor,inn=s>-4700;
    // the nearest first: one after the other, never two at once
    let busy=false;if(s<400){for(const q of this.around(s)){if(q.done&&!q.warm.length||!busy){q.update(s,dt,this.G);busy||=!q.done}else if(q.on)q.world?.update(s,dt,this.G)}}
    if(s<(IN?3600:320)&&s>-5600&&(!busy||s>-2700||nor.done))nor.update(Math.max(s,-2700),dt,true);this.P.forEach((q,i)=>{if((q.job||q.done)&&gap(q,s)>BACK)this.toss(i)});
    nor.see(on&&inn,cam);for(const p of this.P)p.see(gap(p,s)<SEEN?s||1:0,on);if(this.far)this.far.visible=on&&s<-1700;
    // whose street lamps light the ground: the pieces' own, or the ones of the way to Union Square
    const z=s>-2944;if(z!=this.zone){this.zone=z;if(z&&nor.on&&nor.map)lampUse(nor.map)}if(on&&nor.dark)lampSee(cam.position.x,cam.position.z);
    this.npl.draw(cam,s<215);this.signs.visible=on;this.nc.draw(dt,s,!ride)}
  nights(on){this.nor.nights(on);for(const p of this.P)p.nights(on)}
  winter(on){this.nor.winter(on);for(const p of this.P)p.winter(on)}
  set sun(v){this.nor.sun=v}
  // everything you can see from s, right now
  async settle(s){const L=this.around(s).filter(p=>gap(p,s)<650);for(const p of L){await p.settle();await rest()}if(s>-3300)await this.nor.settle()}
  flush(s){for(const p of this.around(s))if(gap(p,s)<700)p.done?p.flush():p.begin();if(s>-3300)this.nor.begin()}
  around_(s){return this.nc.list.map(t=>({t,d:Math.max(0,Math.abs(t.s-s)-t.L/2)}))}
}
// a generator whose last value has to be a world
function*over(it){yield*it;return{lamps:[],update(){}}}
// is there room for a pillar: nothing of the railways and the streets below
const clearOf=(g,tracks)=>{const[ox,oz]=g.o,S=[];for(const q of g.rails)if(!high(q))for(let i=1;i+5<q.length;i+=3)S.push([q[i]+ox,q[i+1]+oz,q[i+3]+ox,q[i+4]+oz,2.6]);for(const q of g.roads)for(let i=2;i+5<q.length;i+=3)S.push([q[i]+ox,q[i+1]+oz,q[i+3]+ox,q[i+4]+oz,q[0]/2+.6]);for(const t of tracks)for(let s=-3300;s<-2300;s+=6){const a=t.point(s),b=t.point(s+6);if(a[1]<GROUND+6||t==tracks[1])S.push([a[0],a[2],b[0],b[2],2.8])}
  const c=tracks[0].point(-2700),L=S.filter(q=>Math.hypot(q[0]-c[0],q[1]-c[2])<600);return(x,z)=>!L.some(([a,b,c,e,r])=>{const dx=c-a,dz=e-b,t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a-dx*t,z-b-dz*t)<r})};
