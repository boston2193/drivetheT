import * as T from 'three';
import{M,loft,rng}from '../geo.js';import{tag,nookAt,frames,NOOK}from '../nooks.js';import{pchip}from'./gtrack.js';import{oldTile}from'../nooks.js';import{dimmed,buildWorks}from'./works.js';import{wellLamps,parkLamps,parkWalls,parkPlat,parkPost,parkCeil}from './park.js';
// Park Street with the four tracks to Boylston, and Kenmore. Both are laid out from the real track map (OpenStreetMap) and the platform drawings
// by Albert Guillaumes: numbers are [metres along our outbound track, metres to its right (minus = left)].
const FL=.30,GRN=[.01,.20,.085];
export const pl=K=>s=>{let a=0,b=K.length-2;while(a<b){const c=(a+b+1)>>1;K[c][0]<=s?a=c:b=c-1}const[x,p]=K[a],[y,q]=K[a+1],t=Math.min(1,Math.max(0,(s-x)/(y-x)));return p+(q-p)*t};
// every place where a line crosses position s (loops cross more than once)
const cross=(K,s)=>{const o=[];for(let i=0;i+1<K.length;i++){const[a,p]=K[i],[b,q]=K[i+1];if((a<=s&&s<b)||(b<=s&&s<a))o.push(p+(q-p)*(s-a)/(b-a))}return o};
// a track through those points, in the world, with the same tools as a Track
class Line{
  constructor(tk,K,dy=()=>0){const V=K.map(([s,l])=>{const p=tk.point(s,l);return new T.Vector3(p[0],0,p[2])}),c=new T.CatmullRomCurve3(V,false,'centripetal'),m=K.length-1,n=m*16;this.q=[];let len=0,o=null;for(let i=0;i<=n;i++){const v=c.getPoint(i/n),k=Math.min(m-1,Math.floor(i/16)),s=K[k][0]+(K[k+1][0]-K[k][0])*(i/16-k);if(o)len+=v.distanceTo(o);this.q.push([len,v.x,v.z,tk.height(s)+dy(s),s]);o=v}this.len=len}
  get(u){const q=this.q;let a=0,b=q.length-2;while(a<b){const c=(a+b+1)>>1;q[c][0]<=u?a=c:b=c-1}const A=q[a],B=q[a+1],t=(u-A[0])/(B[0]-A[0]||1);return A.map((v,i)=>v+(B[i]-v)*t)}
  frame(u){const p=this.get(u),a=this.get(u-1),b=this.get(u+1),l=Math.hypot(b[1]-a[1],b[2]-a[2])||1,tx=(b[1]-a[1])/l,tz=(b[2]-a[2])/l;return{x:p[1],y:p[3],z:p[2],tx,tz,rx:-tz,rz:tx,grade:(b[3]-a[3])/l}}
  point(u,l=0,h=0){const f=this.frame(u);return[f.x+f.rx*l,f.y+h,f.z+f.rz*l]}
  yaw(u){const f=this.frame(u);return Math.atan2(-f.tx,-f.tz)}
  // the pieces of it that lie between positions a and z
  runs(a,z){const o=[];let from=null;for(let u=0;u<=this.len;u+=.5){const s=this.get(u)[4],in_=s>=a&&s<z;if(in_&&from==null)from=u;if(!in_&&from!=null){o.push([from,u]);from=null}}if(from!=null)o.push([from,this.len]);return o}
}
// the same line, smoothed, with a point every 4 m
const fine=K=>{const f=pchip(K),o=[],a=K[0][0],b=K[K.length-1][0],n=Math.round((b-a)/4);for(let i=0;i<=n;i++){const s=a+(b-a)*i/n;o.push([s,f(s)])}return o};
// T2 = the inner outbound track (B and C), INN = the inner inbound one, which turns round the loop and becomes T2. Layout after the user's own drawing (shots/draw-park-above.png)
// it leaves the outer track in one even sweep from 718 to 790, no sharper than the curve the outer track is in
const sweep=Array.from({length:18},(_,i)=>{const t=i/18;return[718+72*t,-16.3*t*t*(3-2*t)]}),T2=[...sweep,...fine([[790,-16.3],[799,-15.6],[831,-12],[845,-11],[895,-9.1],[915,-6.7],[938,-3.7],[958,-3.1],[980,-3.1],[1040,-1.2],[1069,-.1],[1080,0]])],INN=[[787,-19.9],[799,-18.9],[807,-17.9],[841,-15.1],[917,-10.7],[939,-7.6],[960,-7],[1096,-4.2],[1130,-4.2]],LOOP=[[787,-19.9],[777,-23.4],[768,-25.6],[738,-25.4],[729,-22.9],[726,-16],[725.5,-10],[727,-6.8],[731,-5.2],[737,-4.6],[742,-5.0],[748,-6.6],[753,-7.9]];
const DR=[[1055,.1],[1072,3.4],[1084,6.8],[1097,12.1],[1120,12.4],[1142,12.3],[1161,10.8],[1185,8.6]],DL=[[1132,-4.3],[1145,-8.6],[1165,-12.1],[1197,-16.9],[1231,-17.4],[1237,-17.4]];
const BO=[[3779,0],[3800,-2.1],[3833,-7.8],[3845,-8.7],[3896,-8.5],[3948,-7.8],[3975,-5.9],[3992,-4.3]],BI=[[3779,-4.6],[3800,-7.2],[3833,-12.1],[3845,-13.1],[3896,-12.8],[3949,-12.2],[3975,-9.6],[3992,-7.9]];
const DIP=pl([[3920,0],[3934,-.25],[3950,-1.3],[3985,-3.9],[3995,-4.5]]),t2=pl(T2),inn=pl(INN),dr=pl(DR),dl=pl(DL),bo=pl(BO),bi=pl(BI);
// a platform edge beside a track that bends: a little further off where it swings
const edge=(f,d)=>s=>{const k=(f(s+1)-f(s-1))/2;return f(s)+d*(1.5*Math.sqrt(1+k*k)+.5*Math.min(.5,Math.abs(k)))};
// where a trolley on the inner track is, for the same position s as on the outer one
export const inner=tk=>{const P=new Line(tk,T2),a=T2[0][0],b=T2[T2.length-1][0],k=P.len/(b-a);return s=>s<=a||s>=b?tk.frame(s):{...tk.frame(s),...P.frame((s-a)*k)}};
// things on Park's platforms: [s, across, kind, direction, width, slant, half length]
const onIt=(e,s,l,ds,dl)=>Math.abs(s-e[0])<e[6]+ds&&Math.abs(l-e[1]-(e[5]||0)*(s-e[0]))<e[4]/2+dl;
// H = ceiling; far = the live inbound track, always minus the track's own spacing
export const HALLS={
  tremont:{a:690,b:1290,H:4.55,R:[[690,2.12],[1046,2.12],[1056,2.9],[1072,5.8],[1084,9.2],[1097,14.4],[1142,14.6],[1161,13.1],[1184.4,11.1],[1186,2.3],[1290,2.12]],L:[[690,-6.32],[704,-17],[718,-28],[728,-32],[800,-31.6],[835,-30.2],[851,-27.8],[899,-21.4],[918,-16],[938,-13],[960,-12.7],[1068,-10.4],[1120,-9.6],[1133,-9.2],[1145,-11.6],[1165,-14.9],[1197,-19.4],[1236.6,-19.8],[1238.2,-8],[1257,-7.6],[1290,-5.72]],
    lines:[[T2,1],[INN,1],[LOOP,0],[DR,0],[DL,0]],
    plats:[{n:'Park Street',a:758,b:894,r:()=>-1.5,l:edge(t2,1),er:1,el:1,st:[[769.5,-5,'out',-1,2.3,0,4],[778,-6.6,'gates',-1,5.4,0,.9],[795,-7.9,'red',-1,3.2,0,3.6],[826,-6.3,'kiosk',1,2.3,0,2.2],[850,-5.4,'pass',1,1.9,0,3.6],[883,-4.8,'gates',1,4.4,0,.9],[889.3,-4.7,'out',1,2.3,0,4]]},{n:'Park Street',a:788,b:893,r:s=>inn(s)-1.5,l:(s,f)=>f(s)+1.5,er:1,el:1,st:[[791.9,-23.5,'out',-1,2.2,.07,4],[797,-23.1,'gates',-1,3.3,.07,.9],[817,-21.7,'red',-1,2.4,.11,3.6],[850,-18.8,'pass',1,1.7,.1,3.6]]},{n:'Park Street',a:790,b:896,r:(s,f)=>f(s)-1.5,l:(s,f,L)=>L(s),er:1,el:0,wall:-1,st:[[873,-23.78,'lost',1,1.6,.133,4]]},
      {n:'Boylston',a:1092,b:1153.6,r:s=>dr(s)-1.75,l:()=>1.45,er:0,el:1,fence:1,st:[[1134,7.6,'gate']]},{n:'Boylston',a:1162,b:1234,r:(s,f)=>f(s)-1.45,l:s=>dl(s)+1.75,er:1,el:0,fence:-1,st:[[1214,-11.6,'gate']]}],
    zones:[{n:'Park Street',a:744,b:904,tile:[1,.98,.90],post:[.26,.42,.33],dim:1,pk:1},{n:'Boylston',a:1088,b:1241,tile:[.80,.76,.66],two:1,dim:.8}],cars:[[1098.5,14,0],[1114.5,14.6,1],[1131,14,0]],cars2:[[1186,14,1],[1203,14.4,0]],brick:[[1185.2,2.3,11.2],[1237.4,-19.8,-7.9]]},
  kenmore:{a:3760,b:4060,H:4.5,R:[[3760,2.12],[4060,2.12]],L:[[3760,-6.42],[3788,-8.9],[3821,-21.9],[3832,-24.6],[3844,-26.6],[3924,-26.7],[3936,-26],[3947,-24.7],[3957,-22.8],[3967,-20.7],[3980,-17.7],[3999,-14.2],[4018,-11],[4037,-8.1],[4055,-6.3],[4060,-6.12]],
    lines:[[BO,1,DIP],[BI,1,DIP]],trench:{a:3932,b:3991,r:s=>bo(s)+1.95,l:s=>bi(s)-1.95},
    plats:[{n:'Kenmore',a:3838,b:3940,r:()=>-1.5,l:s=>bo(s)+1.5,er:1,el:1,st:[[3866,-4.2],[3914,-4]]},{n:'Kenmore',a:3838,b:3940,r:s=>bi(s)-1.5,l:(s,f)=>f(s)+1.5,er:1,el:1,st:[[3868,-18.6],[3912,-18.4]]}],
    zones:[{n:'Kenmore',a:3822,b:3950,tile:[.92,.98,1.0],post:[.16,.44,.37],navy:1,dim:1}],cars:[],cars2:[],brick:[]}};
// halfway from Kenmore to where the C comes up, the two branches part: the D leaves our track, crosses the inbound C and turns off to the left. From the real map.
// [out, in] of the other branch: d as seen from the C, c as seen from the D
const PART={c:{L:[[[4438,0],[4444,-.24],[4450,-.76],[4455.9,-1.62],[4461.7,-2.98],[4467.4,-4.75],[4473,-7.02],[4478.3,-9.64],[4483.5,-12.69],[4488.4,-16.1],[4493,-19.89],[4497.4,-23.99],[4501.4,-28.45],[4505.1,-33.16]],[[4437.9,-4.2],[4443.8,-4.43],[4449.5,-4.93],[4455.1,-5.75],[4460.6,-7.03],[4466,-8.7],[4471.2,-10.85],[4476.3,-13.34],[4481.2,-16.23],[4485.9,-19.45],[4490.3,-23.05],[4494.4,-26.93],[4498.2,-31.15],[4501.7,-35.63]]],
    wall:[[4424,-6.3],[4438,-6.45],[4450,-7.4],[4455,-8.3],[4460.6,-9.7],[4466,-11.5],[4471.2,-13.8],[4476.3,-16.4],[4481.2,-19.4],[4488.5,-24.8]],shut:[-13,-6.2],back:1.4},
  d:{L:[[[4438,0],[4444,.24],[4450,.76],[4455.8,1.62],[4461.5,2.95],[4467,4.69],[4472.2,6.83],[4477.2,9.35],[4481.9,12.17],[4486.3,15.28],[4490.3,18.66],[4494.2,22.3],[4497.7,26.14],[4501,30.17],[4504,34.36]],[[4438.1,-4.2],[4444.2,-3.95],[4450.5,-3.42],[4456.6,-2.5],[4462.6,-1.11],[4468.3,.72],[4473.8,3],[4478.9,5.61],[4483.8,8.52],[4488.3,11.76],[4492.4,15.28],[4496.3,19.02],[4499.8,22.99],[4503.1,27.16]]],
    wall:[[4424,2.12],[4438,2.2],[4450,3.1],[4455.8,4.2],[4461.5,5.7],[4467,7.6],[4472.2,9.9],[4477.2,12.5],[4481.9,15.4],[4488.5,20.3]],shut:[2.05,8.6],back:3.8}};
export const junction=route=>{const P=PART[route],far=[[4424,-6.3],[4488.5,-6.3]],right=[[4424,2.12],[4488.5,2.12]];return{a:4424,b:4488,H:4.7,R:route=='c'?right:P.wall,L:route=='c'?P.wall:far,lines:P.L.map(k=>[k,1]),plats:[],zones:[],cars:[],cars2:[],brick:[],cl:2.15,part:P}};
export const hallOf=s=>Object.values(HALLS).find(h=>s>=h.a-.01&&s<h.b);
// builds the shared parts of a hall once the track is known
const ready=(tk,h)=>{if(h.far)return h;h.far=s=>-tk.sep(s);h.Rf=pl(h.R);h.Lf=pl(h.L);const K=[];for(let s=h.a-.5;s<=h.b+.5;s+=5)K.push([s,h.far(s)]);K.push([h.b+.6,h.far(h.b+.6)]);h.rail=[[[[h.a-1,0],...Array.from({length:Math.floor((h.b-h.a)/5)},(_,i)=>[h.a+(i+1)*5-1,0]),[h.b+1,0]],1],[K,1],...h.lines].map(([K,live,dy])=>({K,live,dy:dy||(()=>0),line:null}));
  for(const p of h.plats){p.R=s=>p.r(s,h.far,h.Lf);p.Lx=s=>p.l(s,h.far,h.Lf)}return h};
export const zoneAt=(h,s)=>h.zones.find(z=>s>=z.a&&s<z.b);
// is there room to stand here?
export const freeAt=(h,s,l,m=.5)=>h.plats.some(p=>s>p.a+1&&s<p.b-1&&l<p.R(s)-m&&l>p.Lx(s)+m&&!(p.st||[]).some(e=>{const[a,c,q]=e;return e[6]?onIt(e,s,l,.9,m+.1):q=='gate'?s>a-9.6&&s<a+5&&Math.abs(l-c)<2.35:s>a-4.4&&s<a+5&&Math.abs(l-c)<1.35}))&&!colsNear(h,s,l);
const colsAt=(h,s)=>{const P=h.plats.filter(p=>s>p.a+1.5&&s<p.b-1.5),T0=h.rail.flatMap(q=>q.dy(s)<-.8?[]:cross(q.K,s)).sort((a,b)=>b-a),o=[];
  const free=(lo,hi,max)=>{const w=hi-lo;if(w<.9)return;const n=w<max?1:w<max*2?2:3;for(let i=0;i<n;i++)o.push(lo+w*(i+1)/(n+1))};
  for(const p of P){const lo=p.Lx(s),hi=p.R(s);if(hi-lo>2.4)free(lo,p.er&&!p.el&&hi-lo<4?lo+.01:hi,6.4)}
  for(let i=0;i+1<T0.length;i++){const cl=h.cl||1.62,hi=T0[i]-cl,lo=T0[i+1]+cl;if(hi-lo<.35||P.some(p=>p.R(s)>lo&&p.Lx(s)<hi))continue;if(h.trench&&s>h.trench.a-3&&h.trench.l(s)<hi&&h.trench.r(s)>lo&&s<h.trench.b)continue;o.push(...(hi-lo>7?[lo+(hi-lo)/3,lo+(hi-lo)*2/3]:[(hi+lo)/2]))}return o};
const PITCH=4.9,colsNear=(h,s,l)=>{const k=Math.round((s-h.a-2)/PITCH)*PITCH+h.a+2;return Math.abs(k-s)<.6&&colsAt(h,k).some(x=>Math.abs(x-l)<.55)};
// light strips for a piece: along the platform edges, and lonely bulbs elsewhere
export function hallLamps(tk,h,a,b,r){ready(tk,h);const o=[],H=h.H-.24;for(let s=a+1.3;s<b;s+=2.72){const z=zoneAt(h,s);for(const p of h.plats){if(s<p.a+.5||s>p.b-.5)continue;if(z?.pk){o.push(...parkLamps(p,s,r));continue}
    if(z?.two){/* bare bulbs in tin shades, one of which is always out */if(Math.round((s-h.a)/2.72)%2)continue;const u=r(),q=u<.10?.02:u<.2?.55:.9+.15*r();for(const l of[p.er?p.R(s)-1.7:p.R(s)-2.6,p.el?p.Lx(s)+1.7:p.Lx(s)+2.6])o.push({s,l,y:H-.42,q:q*z.dim,w:u<.55?[1,.93,.78]:[1,.98,.92],bulb:1,f:9.5});continue}const w=p.R(s)-p.Lx(s),L=[];if(p.er)L.push(p.R(s)-Math.min(1.5,w/2));if(p.el&&w>3.4||!p.er)L.push(p.Lx(s)+1.5);if(w>8.6)L.push((p.R(s)+p.Lx(s))/2);for(const l of L){const u=r(),q=(u<.06?.05:u<.2?.5:.85+.15*r())*(z?.dim||1);o.push({s,l,y:H,q,w:q<.5?[1,.85,.62]:[1,.98,.92],st:1,f:3.3})}}}
  // the junction is lit by a string of big bulbs down the middle of the room
  if(h.part)for(let s=a+3;s<b-1;s+=13.2)for(const k of[.5]){const w=h.Rf(s)-h.Lf(s);if(w<12)continue;o.push({s,l:h.Lf(s)+w*k,y:h.H-.75,q:r()<.12?.05:.85+.25*r(),w:[1,.90,.70],bulb:1,f:13})}
  if(!h.part)for(let s=a+2+r()*3;s<b;s+=8.3){const L=[h.Rf(s)-.35,h.Lf(s)+.35];if(h.zones.some(z=>z.pk&&s>z.a+25&&s<z.b))L.pop();if(h.Rf(s)-h.Lf(s)>9)L.push(...colsAt(h,s).filter((_,i)=>i%2==0));for(const l of L){if(h.plats.some(p=>s>p.a-2&&s<p.b+2&&l<p.R(s)+2&&l>p.Lx(s)-2))continue;const u=r();if(u<.15)continue;o.push({s,l,y:3.1,q:dimmed(.35+.4*r(),s+l*.37),w:u<.6?[1,.82,.55]:[1,.95,.82],f:5})}}for(const q of h.zones.some(z=>z.pk)?wellLamps(h):[])if(q.s>=a&&q.s<b)o.push(q);return o}
export function*buildHall(c,{dress,corner,b,sg,em,board,track:tk,relics,lime,r}){
  const h=ready(tk,c.h),{a,b:z}=c,H=h.H,R=h.Rf,L=h.Lf,at=(s,l,y,ry=0)=>{const p=tk.point(s,l,y);return M(p[0],p[1],p[2],tk.yaw(s)+ry,Math.atan(tk.frame(s).grade))};
  const row=(f0,f1,y,n0=1.7)=>s=>{const x=f0(s),q=f1(s),n=Math.max(1,Math.min(20,Math.round(Math.abs(q-x)/n0)));return[x,q,n]};
  // flat strip between two lines. n is fixed over the piece, so the pieces of the loft always match
  const flat=(k,f0,f1,y,p,q,o={},down=0)=>{if(q-p<.05)return;let w=0;for(let s=p;s<=q;s+=4)w=Math.max(w,Math.abs(f1(s)-f0(s)));const n=Math.max(1,Math.round(w/1.7));loft(b(k),tk,s=>{const x=Math.min(f0(s),f1(s)),e=Math.max(f0(s),f1(s)),P=[];for(let i=0;i<=n;i++)P.push([x+(e-x)*i/n,typeof y=='function'?y(s):y]);return down?P.reverse():P},p,q,1.7,o)};
  // upright strip facing a track: dir 1 = its face looks left, -1 = right
  const up=(k,f,y0,y1,dir,p,q,o={})=>{if(q-p<.05)return;const n=Math.max(1,Math.round((y1-y0)/.7));loft(b(k),tk,s=>{const P=[],l=f(s);for(let i=0;i<=n;i++)P.push([l,y0+(y1-y0)*i/n]);return dir>0?P:P.reverse()},p,q,1.7,o)};
  const clip=(p,q)=>[Math.max(a,p),Math.min(z,q)],post=(s,l,y0,y1,w,col,k='tint')=>b(k).box(w,y1-y0,w,at(s,l,(y0+y1)/2),col);
  // ---- floor and tracks
  const tr=h.trench;if(tr){for(const[p,q]of[clip(h.a,tr.a),clip(tr.b,h.b)])flat('ballast',L,R,-.30,p,q,{uv:.45,col:[.6,.6,.58]});const[p,q]=clip(tr.a,tr.b);if(q>p){flat('ballast',L,tr.l,-.30,p,q,{uv:.45,col:[.6,.6,.58]});flat('ballast',tr.r,R,-.30,p,q,{uv:.45,col:[.6,.6,.58]});flat('ballast',tr.l,tr.r,s=>DIP(s)-.32,p,q,{uv:.45,col:[.6,.6,.58]});
      for(const[f,d]of[[tr.r,1],[tr.l,-1]]){loft(b('wall'),tk,s=>{const l=f(s),y=DIP(s)-.35,P=[0,1,2,3].map(i=>[l,y+(.5-y)*i/3]);return d>0?P:P.reverse()},p,q,1.7,{uv:.2});loft(b('wall'),tk,s=>{const l=f(s)+d*.25,P=[[l,-.3],[l,.5]];return d>0?P.reverse():P},p,q,1.7,{uv:.2});flat('wall',s=>f(s),s=>f(s)+d*.25,.5,p,q,{uv:.2});b('steel').sweep(tk,[[.02,1.05],[0,1.08],[-.02,1.05],[0,1.02],[.02,1.05]],p,q,2.4,{lat:s=>f(s)+d*.12});for(let s=Math.ceil(p/2)*2;s<q;s+=2)b('steel').box(.04,.55,.04,at(s,f(s)+d*.12,.78))}
      if(z>=tr.b&&a<tr.b){const s=tr.b,m=new T.Mesh(new T.PlaneGeometry(tr.r(s)-tr.l(s)+1,5),new T.MeshBasicMaterial({color:0}));m.applyMatrix4(at(s-.1,(tr.r(s)+tr.l(s))/2,-2.8));c.g.add(m);b('wall').box(tr.r(s)-tr.l(s)+.5,1.1,.5,at(s-.3,(tr.r(s)+tr.l(s))/2,-.1),[.9,.9,.9],.2)}}}
  else{// no ballast under Park's platforms, or it would fill the stairs that go down through them
    const K=h.plats.filter(p=>zoneAt(h,p.a+1)?.pk),C=[a,z,...K.flatMap(p=>[p.a,p.b])].filter(s=>s>=a&&s<=z).sort((p,q)=>p-q);for(let i=0;i+1<C.length;i++){const p=C[i],q=C[i+1],m=(p+q)/2;if(q-p<.05)continue;let hi=R;for(const P of K)if(m>P.a&&m<P.b){flat('ballast',P.R,hi,-.30,p,q,{uv:.45,col:[.6,.6,.58]});hi=P.wall?null:P.Lx}if(hi)flat('ballast',L,hi,-.30,p,q,{uv:.45,col:[.6,.6,.58]})}}yield;
  for(const q of h.rail){q.line??=new Line(tk,q.K,q.dy);const P=q.line;for(const[u,v]of P.runs(a,h.part?z+17:z)){b('ballast').sweep(P,[[-2.1,-.27,.7],[-1.2,-.165,.9],[-.5,-.185,.8],[.5,-.185,.8],[1.2,-.165,.9],[2.1,-.27,.7]],u,v,2.2,{uv:.45,smooth:true});
      for(const x of[-.7525,.7525]){b('rust').sweep(P,[[x-.07,-.17],[x-.012,-.13],[x-.012,-.04],[x-.034,-.03],[x-.034,-.004]],u,v,2.2);b('rust').sweep(P,[[x+.034,-.004],[x+.034,-.03],[x+.012,-.04],[x+.012,-.13],[x+.07,-.17]],u,v,2.2);b(q.live?'gleam':'rust').sweep(P,[[x-.034,-.004],[x-.026,0],[x+.026,0],[x+.034,-.004]],u,v,2.2,{smooth:true})}yield;
      let n=0;for(let s=u;s<v;s+=.61){const k=.6+.5*r(),p=P.point(s,0,-.245),f=P.frame(s);b('wood').box(2.4,.17,.23,M(p[0],p[1],p[2],P.yaw(s),Math.atan(f.grade)),[k,k*.97,k*.93],.5);if(++n%40==0)yield}
      if(q.live)b('dark').sweep(P,[[-.012,4.12],[0,4.135],[.012,4.12],[0,4.105],[-.012,4.12]],u,v,2.4,{col:[1.3,1,.7]})}}
  // ---- roof, with a beam every few steps
  const X={b,sg,em,board,at,track:tk,h,R,L,up,flat,r,freeAt};{const Z=h.zones.find(q=>q.pk),p=Z?Math.min(z,Math.max(a,Z.a)):a,q=Z?Math.max(a,Math.min(z,Z.b)):a;for(const[u,v,c]of[[a,p,[1.45,1.42,1.34]],[p,q,[.13,.127,.12]],...h.zones.some(e=>e.two)?[[q,Math.max(q,Math.min(z,1088)),[1.2,1.16,1.06]],[Math.max(q,1088),Math.max(q,z),[1.02,.97,.85]]]:[[q,z,[1.45,1.42,1.34]]]])if(v>u+.05)flat(h.part?'wall':c[0]<1?'pdk':'ceil',L,R,H,u,v,{uv:.25,col:c[0]<1?[1.5,1.5,1.55]:c},1);if(q>p)yield*parkCeil(X,p,q,s=>(t2(s)+inn(s))/2)}yield;
  let n=0;for(let s=Math.ceil((a+.3-h.a)/2.45)*2.45+h.a;s<z-.2&&!h.part;s+=2.45){const zo=zoneAt(h,s),x0=L(s)+.03,x1=R(s)-.03,m=Math.ceil((x1-x0)/3.4),w=(x1-x0)/m,q=zo?(zo.pk?[1.9,1.9,1.95]:zo.two?[1.05,1.0,.9]:[.9,.89,.86]):[.42,.40,.37];for(let i=0;i<m;i++){b(zo?.pk?'pdk':zo?'ceil':'beam').box(w,.24,.16,at(s,x0+(i+.5)*w,H-.12),q,.5);b(zo?.pk?'pdk':zo?'ceil':'beam').box(w,.03,.3,at(s,x0+(i+.5)*w,H-.25),q,.5)}if(++n%5==0)yield}
  // where the other branch goes: a wall across the end with a hole in it, and a stretch of its tunnel that bends away into the dark
  if(h.part){const P=h.rail[2].line,e=h.b-.02,[x0,x1]=h.part.shut,g=x0<-7?-1:1,o0=g<0?L(e):x1,o1=g<0?x0:R(e),m=Math.ceil((x1-x0)/1.6),w=(x1-x0)/m;for(let i=0;i<m;i++)b('wall').box(w,H+.5,.24,at(e-.12,x0+(i+.5)*w,H/2-.25),[.85,.82,.76],.2);b('wall').box(o1-o0,.5,.3,at(e-.12,(o0+o1)/2,H-.1),[.8,.77,.7],.2);
    // the tunnel's top corners are cut off at an angle, the room's are not: fill the difference, at both ends
    for(const[s,u,v]of[[e-.12,g<0?x1:L(e),g<0?R(e):x0],[h.a+.14,L(h.a),R(h.a)]]){for(const q of[s-.13,s+.13]){corner(q,v,1,H+.1);corner(q,u,-1,H+.1)}b('wall').box(v-u,H+.12-4.49,.26,at(s,(u+v)/2,(H+.12+4.49)/2),[.8,.77,.7],.2)}yield;
    let u0=0;while(u0<P.len&&P.get(u0)[4]<h.b-h.part.back)u0+=.2;const y=4.44,V=n=>Array.from({length:n+1},(_,i)=>i/n),S=[...V(5).map(t=>[2.35,-.4+(y+.4)*t]),...V(5).slice(1,-1).map(t=>[2.35-8.9*t,y]),...V(5).map(t=>[-6.55,y-(y+.4)*t])];loft(b('wall'),P,()=>S,u0,P.len-.2,1.6,{uv:.2,tint:(s,x,y)=>.8*(1-.6*(s-u0)/(P.len-u0))});loft(b('ballast'),P,()=>V(5).map(t=>[-6.6+9*t,-.29]),u0,P.len-.2,1.6,{uv:.45,col:[.55,.55,.53]});
    const q=new T.Mesh(new T.PlaneGeometry(12,7),new T.MeshBasicMaterial({color:0})),p=P.point(P.len-.3,-2,2.2);q.applyMatrix4(M(p[0],p[1],p[2],P.yaw(P.len-1)));c.g.add(q);yield}
  // the red pipe on the corner of the wall that parts the two tunnels
  if(h.part)for(const x of h.part.shut)if(x>L(h.b)+1&&x<R(h.b)-1){b('prop').add(new T.CylinderGeometry(.075,.075,H+.3,12),at(h.b-.36,x+(x<h.far(h.b)?-.16:.16)*(x<-7?-1:1),H/2-.15),[.42,.075,.03]);b('prop').add(new T.CylinderGeometry(.11,.11,.10,12),at(h.b-.36,x+(x<h.far(h.b)?-.16:.16)*(x<-7?-1:1),.5),[.36,.06,.03])}
  // ---- walls, a zone at a time
  const cuts=[a,z,...h.zones.flatMap(q=>[q.a,q.b])].filter(s=>s>=a&&s<=z).sort((p,q)=>p-q);for(let i=0;i+1<cuts.length;i++){const p=cuts[i],q=cuts[i+1];if(q-p<.05)continue;const zo=zoneAt(h,(p+q)/2),N={1:[],[-1]:[]};if(zo?.pk){yield*parkWalls(X,p,q);continue}
    for(const[f,d]of[[R,1],[L,-1]]){if(!zo){const o={uv:.2,col:[.95,.9,.8]},{w:nw,d:nd,top:nt}=NOOK;N[d]=nookAt(p,q,d,h.brick.map(e=>e[0])).filter(s=>s>p+1.4&&s<q-1.4&&Math.abs(f(s+.8)-f(s-.8))<.3);let at0=p;
      // the wall, with real holes to step into
      for(const s of N[d]){const A=s-nw,B=s+nw,k=t=>f(t)+d*nd,K=[.5,.48,.45];up('wall',f,-.5,H,d,at0,A,o);up('wall',f,nt,H,d,A,B,o);up('wall',f,-.5,-.02,d,A,B,o);up('wall',k,-.02,nt,d,A,B,{uv:.2,col:[.8,.76,.68]});flat('wall',f,k,-.02,A,B,{uv:.2,col:K});flat('wall',f,k,nt,A,B,{uv:.2,col:K},1);for(const t of[A,B]){const c=(l,y)=>tk.point(t,l,y),Q=[c(f(t),-.02),c(k(t),-.02),c(k(t),nt),c(f(t),nt)],u=[0,0,.12,0,.12,.4,0,.4];b('wall').quad(...Q,u,K);b('wall').quad(Q[1],Q[0],Q[3],Q[2],u,K)}at0=B}up('wall',f,-.5,H,d,at0,q,o);yield;for(let s=p+2+r()*4;s<q-2;s+=3+r()*6){const w=1.3+r()*r()*2.4;if(Math.abs(f(s+w/2)-f(s-w/2))<.35*w&&s-w/2>p&&s+w/2<q&&!N[d].some(e=>Math.abs(e-s)<w/2+NOOK.w+.12))tag(sg('tags'),tk,s,t=>f(t)-d*.02,Math.max(.5+w*.32,1+r()*.8),w,d,Math.floor(r()*16))}continue}up('white',f,-.5,H,d,p,q,{uv:.5,col:zo.tile});up('dark',s=>f(s)-d*.012,-.5,.42,d,p,q,{col:[.5,.5,.5]});up('tint',s=>f(s)-d*.02,2.62,3.0,d,p,q,{col:GRN});up('tint',s=>f(s)-d*.016,1.0,1.06,d,p,q,{col:zo.two?[.10,.05,.03]:GRN})}yield;
    if(!zo&&!h.part)oldTile(sg('otile'),b('white'),tk,(s,g)=>g>0?R(s):L(s),p,q,N,r,.9);if(!zo)frames(b('prop'),tk,(s,g)=>g>0?R(s):L(s),N);if(h.part)yield*dress({b,sg,em,track:tk,at,r,a:p,z:q,ed:(s,g)=>g>0?R(s):L(s),N,far:h.far,roof:()=>H});
    if(zo){const NAME=zo.n.toUpperCase();for(const[f,d]of[[R,1],[L,-1]]){for(let s=Math.ceil(p/13.5)*13.5;s<q-2;s+=13.5)if(Math.abs(f(s+1.3)-f(s-1.3))<.6)board(NAME,s,f(s)-d*.06,2.81,2.5,.36,d);for(let s=Math.ceil(p/13.5)*13.5+6.7,i=0;s<q-2;s+=13.5,i++)if(Math.abs(f(s+1.3)-f(s-1.3))<.6)for(const w of[0,1]){const u=((i*2+(d>0?0:1)+w)%6)/6;board('poster',s-w*1.05,f(s)-d*.05,1.75,.95,1.0,d,u,u+1/6)}}yield}}
  // ---- platforms
  for(const P of h.plats){const[p,q]=clip(P.a,P.b);if(q-p<.2)continue;const zo=zoneAt(h,(P.a+P.b)/2);if(!zo.pk)flat(zo.two?'conc':'gray',P.Lx,P.R,FL,p,q,{uv:zo.two?.17:.42,col:[1,1,1]});up('ceil',P.R,-.5,FL,-1,p,q,{col:[.8,.8,.8]});if(!P.wall)up('ceil',P.Lx,-.5,FL,1,p,q,{col:[.8,.8,.8]});yield;
    if(P.er)flat('yellow',P.R,s=>P.R(s)-.61,FL+.004,p,q,{uv:1.64});if(P.el)flat('yellow',P.Lx,s=>P.Lx(s)+.61,FL+.004,p,q,{uv:1.64});
    for(const[e,d]of[[P.a,1],[P.b,-1]])if(e>=a&&e<z){const w=P.R(e)-P.Lx(e);b('wall').box(w-.02,.85,.12,at(e+d*.05,(P.R(e)+P.Lx(e))/2,-.13),[.6,.6,.58])}yield;if(zo.pk){yield*parkPlat(X,P,p,q);continue}
    // the long green name band on its fence, in front of the track with the retired cars
    if(P.fence){const f=s=>P.fence>0?P.R(s)-.22:P.Lx(s)+.22,d=P.fence,Y=2.62;// a cage from floor to beam, so nobody rides the old ones
      flat('yellow',f,s=>f(s)-d*.42,FL+.006,p,q,{uv:.4,col:[.95,.95,.9]});
      for(let y=.10;y<Y;y+=.115)b('dark').sweep(tk,[[.006,y+FL],[0,y+FL+.007],[-.006,y+FL],[.006,y+FL]],p,q,4.8,{lat:f,col:[1.5,1.5,1.5]});let n=0;for(let s=Math.ceil(p/.17)*.17;s<q;s+=.17){b('dark').box(.007,Y-.05,.009,at(s,f(s),FL+Y/2),[1.5,1.5,1.5]);if(++n%120==0)yield}
      for(let s=Math.ceil(p/2.4)*2.4;s<q;s+=2.4)b('dark').box(.07,Y+.05,.07,at(s,f(s),FL+Y/2),[1.1,1.1,1.1]);for(const y of[.05,1.25,Y])b('dark').sweep(tk,[[.03,y+FL-.03],[.03,y+FL+.03],[-.03,y+FL+.03],[-.03,y+FL-.03],[.03,y+FL-.03]],p,q,2.4,{lat:f,col:[1.1,1.1,1.1]});
      for(let s=Math.ceil(p/9.6)*9.6+3.6;s<q-1.5;s+=9.6){b('ceil').box(.03,.56,2.5,at(s,f(s)-d*.03,FL+2.02),[1.7,1.7,1.62]);board(zo.n.toUpperCase(),s,f(s)-d*.052,FL+2.10,2.42,.34,d)}
      // ads in steel frames, bolted between two posts of that fence
      for(let s=Math.ceil(p/9.6)*9.6+8.4,i=Math.round(s/9.6);s<q-1.5;s+=9.6,i++){b('dark').box(.045,1.40,2.32,at(s,f(s)-d*.045,FL+1.22),[.9,.9,.9]);for(const e of[-.56,.56]){const u=((i*2+(e>0?1:0)+(d>0?0:3))%6)/6;board('poster',s+e,f(s+e)-d*.072,FL+1.22,1.0,1.26,d,u,u+1/6)}}yield}
    // benches, bins, hanging names, the board
    const mid=s=>(P.R(s)+P.Lx(s))/2,wide=P.R((P.a+P.b)/2)-P.Lx((P.a+P.b)/2);
    for(let s=Math.ceil((p-P.a-5)/19.6)*19.6+P.a+5+2.45,i=0;s<q-2;s+=19.6,i++){const l=P.wall?P.Lx(s)+.45:mid(s)+(wide>7?1.2:0);if(!freeAt(h,s,l,.35))continue;b('dark').box(.46,.06,2.2,at(s,l,FL+.46),[2.2,1.3,.7]);for(const e of[-.9,0,.9])b('steel').box(.38,.44,.06,at(s+e,l,FL+.22));b('dark').box(.05,.4,2.2,at(s,l-.24,FL+.75),[2.2,1.3,.7]);b('steel').add(new T.CylinderGeometry(.28,.25,.95,16),at(s+2.2,l,FL+.48),[.42,.5,.44])}
    const hang=(s,l,t,led)=>{for(const g of[1,-1]){const w=led?.88:1.1,k=led?.2:.17,m=at(s-g*(led?.08:.045),l,led?2.95:3.05,g>0?0:Math.PI),v=[[-w,-k],[w,-k],[w,k],[-w,k]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(m).toArray());sg(t).quad(...v,[0,0,1,0,1,1,0,1])}b('dark').box(led?1.9:2.3,led?.5:.4,led?.13:.06,at(s,l,led?2.95:3.05),[.5,.5,.5]);for(const e of[-.8,.8])b('dark').box(.03,H-3.15,.03,at(s,l+e,(H+3.15)/2))};
    for(let s=P.a+14,i=0;s<P.b-6;s+=21,i++)if(s>=p&&s<q){const l=P.er?P.R(s)-1.9:P.Lx(s)+1.9;if(P.R(s)-P.Lx(s)>3)hang(s,l,i%3==1?'LED':zo.n.toUpperCase(),i%3==1)}yield;
    // stairs to the street, in a tiled box that goes through the roof
    for(const[s0,l,kd]of P.st||[]){if(s0<p||s0>=q)continue;const col=zo.navy?[.30,.62,.54]:zo.two?[.95,.92,.82]:zo.tile;for(const e of[-1,1]){b('white').box(.14,1.0,8,at(s0,l+e*1.05,FL+.5),col);b('steel').box(.05,.05,8,at(s0,l+e*1.05,FL+1.06))}for(let i=0;i<15;i++)b('gray').box(1.96,.19,.5,at(s0-3.3+i*.47,l,FL+.1+i*.19),[1.3,1.3,1.3]);b('white').box(2.0,.10,7.5,at(s0,l,FL+1.20).multiply(M(0,0,0,0,.384)),[.62,.60,.55]);for(const e of[-1,1])b('white').box(.09,.46,7.6,at(s0,l+e*.99,FL+1.36).multiply(M(0,0,0,0,.384)),col);for(const e of[-.8,.8])b('steel').add(new T.CylinderGeometry(.025,.025,7.4,8),at(s0,l+e,FL+2.25).multiply(M(0,0,0,0,Math.PI/2+.385)));b('white').box(2.24,H-2.75,.14,at(s0+.1,l,(H+2.75)/2),col);b('dark').box(1.96,.02,3.6,at(s0+2,l,H-.03),[.25,.25,.25]);
      if(kd=='gate'){// the fare line is right here on the platform: gates at the foot of the stairs, black railings all round
        const e0=s0-8.6,w=1.95;for(const g of[1,-1]){for(const y of[.12,1.18])b('dark').box(.05,.05,s0+4-e0,at((e0+s0+4)/2,l+g*w,FL+y),[1,1,1]);for(let s=e0;s<=s0+4;s+=.14)b('dark').box(.022,1.08,.022,at(s,l+g*w,FL+.65),[1,1,1]);for(const s of[e0,s0-4,s0,s0+4])b('dark').box(.08,1.3,.08,at(s,l+g*w,FL+.65),[1,1,1])}yield;
        for(let i=0;i<=4;i++){const x=l-w+.05+i*(2*w-.1)/4;b('steel').box(.24,1.0,1.6,at(e0+.6,x,FL+.5),[.74,.75,.77]);b('dark').box(.25,.05,1.62,at(e0+.6,x,FL+1.02),[.6,.6,.6]);if(i<4){const ok=i!=2;em.box(.09,.09,.02,at(e0-.22,x,FL+.84),ok?[.1,1.6,.35]:[2.2,.12,.08]);b('prop').box(.62,.72,.03,at(e0+.6,x+w/4,FL+.62),ok?[.52,.60,.64]:[.55,.10,.08])}}
        b('tint').box(2.6,.36,.07,at(e0-.1,l,2.72),GRN);for(const e of[-1.1,1.1])b('dark').box(.03,H-2.9,.03,at(e0-.1,l+e,(H+2.9)/2));for(const[g,t]of[[1,'EXIT TO STREET'],[-1,'NO TRANSFER TO 1897']]){const m=at(e0-.1-g*.045,l,2.72,g>0?Math.PI:0).multiply(M(0,0,0)),v=[[-1.25,-.16],[1.25,-.16],[1.25,.16],[-1.25,.16]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(m).toArray());sg(t).quad(...v,[0,0,1,0,1,1,0,1])}
        b('dark').box(.62,1.85,.95,at(e0-1.6,l+(P.fence>0?1:-1)*1.2,FL+.92),[1.6,1.6,1.7]);em.box(.40,.32,.02,at(e0-2.09,l+(P.fence>0?1:-1)*1.2,FL+1.3),[.25,.5,.9])}}yield}
  // ---- posts
  let k=0;for(let s=Math.ceil((a-h.a-2)/PITCH)*PITCH+h.a+2;s<z;s+=PITCH){const zo=zoneAt(h,s);for(const l of colsAt(h,s)){const pf=h.plats.find(p=>s>p.a&&s<p.b&&l<=p.R(s)&&l>=p.Lx(s)-.05);if(pf&&(pf.st||[]).some(q=>q[6])?pf.st.some(q=>onIt(q,s,l,.4,.42)):pf&&(pf.st||[]).some(([e,x])=>s>e-4.6&&s<e+4.8&&Math.abs(x-l)<1.5))continue;const y0=pf?FL:-.3;if(zo?.pk){parkPost(X,s,l,!!pf,k);if(++k%6==0)yield;continue}
      if(zo&&pf&&zo.two){post(s,l,y0,1.75,.30,[.02,.36,.15]);post(s,l,1.75,H,.30,[.95,.93,.86]);for(const e of[-1,1])b('ceil').box(.9,.09,.09,at(s,l+e*.42,H-.55).multiply(M(0,0,0,0,0,e*.72)),[1.1,1.05,.95])}
      else if(zo&&pf){post(s,l,y0,H,.30,zo.post);b('dark').box(.38,.2,.38,at(s,l,y0+.1),[1.2,1.2,1.2])}
      else if(zo?.navy){post(s,l,y0,H,.28,[.045,.055,.095]);b('tint').box(.2,1.0,PITCH,at(s,l,.2),[.045,.055,.095])}
      else{const q=.6+.4*r();for(const e of[-1,1])b('beam').box(.03,H+.2,.26,at(s,l+e*.11,(H-.3)/2),[q,q,q],.5);b('beam').box(.2,H+.2,.03,at(s,l,(H-.3)/2),[q*.8,q*.8,q*.8],.5);b('wall').box(.5,.4,.5,at(s,l,-.1),[.85,.85,.85])}
      if(++k%6==0)yield}}
  // ---- where Pleasant Street used to be: bricked up
  for(const[s,x0,x1]of h.brick)if(s>=a&&s<z){const n=Math.ceil((x1-x0)/1.8),w=(x1-x0)/n;for(let i=0;i<n;i++)b('white').box(w,H+.5,.2,at(s-.5,x0+(i+.5)*w,H/2-.25),[.40,.15,.10]);const m=(x0+x1)/2;const q=at(s-.62,m,2.2),v=[[-1.5,-.28],[1.5,-.28],[1.5,.28],[-1.5,.28]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(q).toArray());sg('PLEASANT ST: SEE YOU IN 1962').quad(...v,[0,0,1,0,1,1,0,1]);yield}
  if(z<=780||h.a>3000)yield*buildWorks({b,sg,em,board,track:tk,at,r,a,z});
  for(const[L0,f]of[[h.cars,dr],[h.cars2,dl]]){const q=L0.filter(e=>e[0]>=a&&e[0]<z);if(q.length)yield*relics(q,f)}
  // ---- dirt of ages, thicker away from the platforms
  for(const zo of cuts.slice(0,-1).map((p,i)=>[p,cuts[i+1]]))if(zo[1]-zo[0]>6)yield*lime(b,r,zo[0],zo[1],()=>H-.02,L,R,zoneAt(h,(zo[0]+zo[1])/2)?4:12);
}
