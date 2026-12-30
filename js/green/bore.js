import*as T from'three';
import{M,loft,flip}from'../geo.js';import{surface,fbm}from'../textures.js';import{grimy}from'../grime.js';import{wire}from'../clutter.js';import{PHONE}from'../phone.js';import{cv,ctex}from'../train.js';import{NOOK}from'../nooks.js';import{fate}from'../tubes.js';
// What the Green Line's running tunnels are made of, from the user's own photo of the place where the D leaves the C: big grey blocks between rusty posts, a shelf at shoulder height
// with a hundred years of black cable lying on it, one row of lamps above that, a black pebbly roof with pale blooms of lime, brown dirt instead of clean stones, a kerb along the right and yellow distance boards.
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},hash=(a,b)=>((Math.sin(a*91.7+b*37.3)*43758.5)%1+1)%1;
export function boreMats(m){const f1=fbm(4,6,161),f2=fbm(16,5,162),g4=fbm(64,3,163),std=s=>new T.MeshStandardMaterial({...s,roughness:1,metalness:0,vertexColors:true});
  // blocks of 62 x 31 cm, no two the same grey
  m.wall=grimy(std(surface((x,y)=>{const n=f1(x,y),k=f2(x,y),g=g4(x,y),R=Math.floor(y*16),u=x*8+(R%2)*.5,U=u-Math.floor(u),V=y*16-R,h=hash(R,Math.floor(u)%8),e=Math.min(Math.min(U,1-U)*.625,Math.min(V,1-V)*.3125),j=1-ss(.004,.016+.010*k,e),chip=ss(.60,.72,k)*ss(.09,.0,e),v=(.155+.11*n+.055*g)*(.82+.34*h)*(1-.40*j*(.3+1.1*n))*(1-.35*chip);
    return[h*.035+n*.10+g*.06-j*.10*(.3+1.1*n)-chip*.12,v*1.04,v*.98,v*.88,.9]},{bump:.9,size:1024})),'bore');m.cable=grimy(new T.MeshStandardMaterial({color:0x2c2a27,roughness:.62,metalness:0,vertexColors:true}),'mark');return m}
export function dirt(tm,mats){tm.gleam=grimy(mats.steel,'gleam');const f1=fbm(4,6,171),f2=fbm(20,5,172),g4=fbm(72,3,173);
  // what lies between the ties: brake dust, sand from the sanders, rust, and the stones it has buried
  const q=grimy(new T.MeshStandardMaterial({...surface((x,y)=>{const n=f1(x,y),k=f2(x,y),g=g4(x,y),st=ss(.60,.70,k*.55+g*.45),v=(.17+.13*n+.10*g)*(1-.25*ss(.55,.30,k));return[n*.25+k*.18+g*.10+st*.22,v*(1.10-.14*st),v*(.93-.02*st),v*(.69+.12*st),.95]},{bump:1.1,size:1024}),roughness:1,metalness:0,vertexColors:true}),'dirt');q.defines={...q.defines,...tm.ballast.defines};tm.ballast=q;return tm}
// a flat roof that comes down to the walls in a round corner. rr = its radius
export const round=(a,L,H,rr)=>{const p=[[a,-.5,.5],[a,.4,.75],[a,1.2],[a,2.0],[a,2.7],[a,H-rr]];for(let i=1;i<=6;i++){const t=i/6*Math.PI/2;p.push([a-rr+rr*Math.cos(t),H-rr+rr*Math.sin(t)])}for(let i=1;i<6;i++)p.push([a-rr+(L+rr-a+rr)*i/6,H]);for(let i=0;i<=6;i++){const t=Math.PI/2+i/6*Math.PI/2;p.push([L+rr+rr*Math.cos(t),H-rr+rr*Math.sin(t)])}p.push([L,2.7],[L,2.0],[L,1.2],[L,.4,.75],[L,-.5,.5]);return p};
// the same outline, d metres smaller all round
const inset=(P,d)=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[p[0]-y/l*d,p[1]+x/l*d,p[2]]});
// a stout frame right round the tunnel
export function rib(b,track,sec,bulk,s,w=.42,d=.085){const f=t=>inset(sec(t),d);loft(b('wall'),track,f,s,s+w,w,{uv:.2,col:[.74,.70,.62]});for(const t of[s,s+w])bulk(t,sec(t),f(t),'wall')}
// the wall between the two tracks, which opens out into the roof on both sides
export const DW=.24,DR=.85;
export const flank=(m,g,y0,H)=>{const P=[],y1=Math.max(y0,H-DR);for(let i=0;i<=5;i++)P.push([m+g*DW,y0+(y1-y0)*i/5]);for(let i=1;i<=6;i++){const t=i/6*Math.PI/2;P.push([m+g*(DW+DR-DR*Math.cos(t)),H-DR+DR*Math.sin(t)])}return g>0?P.reverse():P};
export function nose(b,at,s,m,H){const P=[...flank(m,-1,-.45,H),...flank(m,1,-.45,H)],sh=new T.Shape(P.map(q=>new T.Vector2(q[0],q[1]))),g=new T.ShapeGeometry(sh),h=g.clone();b('wall').add(g,at(s,0,0),[.95,.92,.84],.2);flip(h);b('wall').add(h,at(s,0,0),[.95,.92,.84],.2)}
// where a room with square corners meets the round ones: the piece that is missing
export function corner(b,at,s,x,g,H,rr,top){const P=[[x+g*.02,H-rr],[x+g*.02,top],[x-g*rr,top],[x-g*rr,H]];for(let i=5;i>0;i--){const t=i/6*Math.PI/2;P.push([x-g*rr+g*rr*Math.cos(t),H-rr+rr*Math.sin(t)])}const G=new T.ShapeGeometry(new T.Shape(P.map(q=>new T.Vector2(q[0],q[1])))),h=G.clone();b('wall').add(G,at(s,0,0),[.8,.77,.7],.2);flip(h);b('wall').add(h,at(s,0,0),[.8,.77,.7],.2)}
// ---- the lamps: one row high on the right, cold white floods and old warm tubes by turns, and a few for the other track
export function lampRow(o,{a,z,edge,sep,track,r,dim,lamps,lone=false,step=5.6}){for(let s=a+1+r()*2,n=Math.round(s/step);s<z-.5;s+=step,n++)for(const g of n%4==1&&!lone?[1,-1]:[1]){const led=n%2==0,e=edge(s,g)-g*.17,y=led?3.12:3.16,u=r(),d=r(),ft=fate(d),q=dim(!ft?0:u<.2?.40+.3*r():.85+.3*r(),s),w=led?[1,.975,.90]:u<.8?[1.10,.80,.46]:[1.05,.92,.70],k=led?3.7:3.9,c=w.map((v,i)=>v*k*q*(ft<0&&i==2?-.8-.4*u:1));o.push({s,l:e,y,g,led,q,w,c,tb:1});
    if(q>.02){const f=track.frame(s);lamps.tube({s:s+12000,p:track.point(s,e,y),yaw:track.yaw(s),c,wall:edge(s,g)+sep(s)/2},[-g*.5*f.rx,-g*.5*f.rz])}}return o}
export function lampBody({b,em,halo,at},q){const{s,l,y,g,led}=q,on=q.q>.02,c=on?q.c.map(v=>v*.8):[.05,.045,.035];
  if(led){b('dark').box(.10,.20,.34,at(s,l+g*.09,y+.02,0),[1.6,1.6,1.6]);b('dark').box(.05,.05,.05,at(s,l+g*.14,y+.18),[1.4,1.4,1.4]);em.box(.05,.15,.28,at(s,l,y),c.map(v=>v*1.5));b('dark').box(.022,.5,.022,at(s+.05,l+g*.13,y-.30),[1.2,1.2,1.2])}
  else{b('dark').box(.10,.09,1.24,at(s,l+g*.05,y+.09),[1.5,1.45,1.35]);for(const z of[-.60,.60])b('dark').box(.12,.13,.05,at(s+z,l+g*.01,y+.02),[1.3,1.25,1.1]);em.box(.06,.055,1.12,at(s,l,y),c)}
  if(on)halo.push([s,l-g*.05,y,q.c])}
// ---- yellow boards: how many hundred feet it is from wherever they began to count
let sheet=null;const digits=()=>{if(sheet)return sheet;const[c,g]=cv(1024,128),L=['0','1','2','3','4','5','6','7','8','9','+','CW'];g.fillStyle='#e2cf86';g.fillRect(0,0,1024,128);g.fillStyle='#15130e';g.textAlign='center';g.textBaseline='middle';L.forEach((t,i)=>{g.save();g.translate(i*80+40,66);if(t=='CW'){g.scale(.62,1);g.font='800 74px Helvetica,Arial'}else g.font='800 104px Helvetica,Arial';g.fillText(t,0,0);g.restore()});for(let i=0;i<260;i++){g.fillStyle=`rgba(70,52,26,${.05+.16*hash(i,3)})`;g.beginPath();g.arc(hash(i,1)*1024,hash(i,2)*128,1+9*hash(i,4)**2,0,7);g.fill()}return sheet=ctex(c)};
export const boardTex=digits;
function mark({b,sg,at},s,l,y,g,n){const T3=[11,Math.floor(n/100)%10,Math.floor(n/10)%10,n%10,10,0,0],q=at(s,l-g*.13,y,g*.42),h=.092,w=.15,H=h*T3.length;b('dark').box(.18,H+.04,.02,q.clone().multiply(M(0,0,-.012)),[2.2,2,1.4]);b('dark').box(.16,.03,.03,at(s-.03,l-.06*g,y),[1.5,1.5,1.5]);
  T3.forEach((d,i)=>{const Y=H/2-(i+.5)*h,V=[[-w/2,Y-h/2],[w/2,Y-h/2],[w/2,Y+h/2],[-w/2,Y+h/2]].map(([x,v])=>new T.Vector3(x,v,.002).applyMatrix4(q).toArray()),u=(d*80+3)/1024,v=(d*80+77)/1024;sg('chain').quad(...V,[u,0,v,0,v,1,u,1])})}
// ---- everything on the walls of one piece. ed(s,g) = where the wall stands, N = the holes to step into, div = is there a wall between the tracks
export function*dress({b,sg,em,track,at,r,a,z,ed,N,far,roof,lone,old,div,curb}){const free=(s,g,d)=>!N[g].some(q=>Math.abs(q-s)<d),flat=(s,g)=>Math.abs(ed(Math.min(z,s+.5),g)-ed(Math.max(a,s-.5),g))<.2,G=[1,-1];
  if(!lone)for(const g of G){
    // posts with the paint coming off, and the shelf they carry
    let n=0;for(let s=Math.ceil((a+.2)/1.87)*1.87;s<z-.15;s+=1.87){if(!free(s,g,NOOK.w+.24)||!flat(s,g))continue;const u=r(),c=u<.16?[.40,.33,.20]:null,q=.8+.7*r();b(c?'prop':'beam').box(.10,2.66,.17,at(s,ed(s,g)-g*.04,1.12),c||[q*1.25,q*.86,q*.62],.5);if(++n%14==0)yield}
    const y=2.46;loft(b('wall'),track,s=>{const e=ed(s,g),P=[[e,y-.13],[e-g*.16,y-.07],[e-g*.17,y+.02],[e-g*.16,y+.05],[e,y+.06]];return g>0?P:P.reverse()},a,z,1.8,{uv:.2,col:[.8,.76,.68]});yield}
  // the cables: laid on the shelf, one over another, none of them straight, all of them needed according to somebody
  for(const g of G){const n=PHONE?3:g>0?10:6,y0=lone?2.25:2.545;for(let i=0;i<n;i++){const k=r()*9,q=i<3?.018+.012*r():.007+.008*r(),c=.12+.42*r()*r(),u=r(),col=u<.12?[c*3.6,c*3.3,c*2.7]:u<.2?[c*3.6,c*1.0,c*.5]:[.35+c*1.3,.34+c*1.25,.31+c*1.15],h=y0+(i<3?.02:.03+.052*(i-2)),o=i<3?.05+.05*i:.03+.05*r();
      wire(b('cable'),track,s=>[ed(s,g)-g*(o+.028*Math.sin(s*1.9+k)+.02*Math.sin(s*.61+k*2)),h+.030*Math.sin(s*1.31+k*3)+.022*Math.sin(s*3.3+k)-(i>5?.05*Math.abs(Math.sin(s*.8727+k*.2)):0)],a,z,PHONE?1.1:.55,q,col);yield}
    if(!PHONE)for(let s=a+1;s<z-.4;s+=1.87)b('dark').box(.02,.56,.035,at(s,ed(s,g)-g*.02,y0+.27),[1.3,1.1,.85]);yield;
    // slack somebody meant to come back for
    for(let s=a+2+r()*3;s<z-2;s+=(PHONE?14:4)*(.5+1.2*r())){const w=.4+r()*1.1,h=.10+r()*.5,q=.006+.007*r(),c=.4+1.3*r()*r();wire(b('cable'),track,t=>{const u=Math.min(1,Math.max(0,(t-s)/w));return[ed(t,g)-g*(.12+.09*Math.sin(u*Math.PI)),y0+.04-h*Math.sin(Math.PI*Math.pow(u,.8))]},s,s+w,w/9,q,[c,c*.95,c*.85]);if(r()<.35){const x=s+r()*w,d=.3+r()*1.1;wire(b('cable'),track,t=>{const u=(t-x)/.12;return[ed(t,g)-g*(.19+.03*Math.sin(u*2.5)),y0-u*d]},x,x+.12,.03,q,[c,c*.9,c*.8])}}yield;
    // grey conduit coming down to a box, with a round one above it
    for(let s=a+3+r()*7;s<z-1.5;s+=9+r()*12){if(lone||!free(s,g,1)||!flat(s,g))continue;const e=ed(s,g)-g*.06,c=[4.6,4.5,4.1];b('dark').box(.030,2.5,.030,at(s,e,1.22),c);b('dark').box(.030,2.5,.030,at(s+.11,e,1.22),[3.2,3,2.6]);b('dark').box(.13,.44,.17,at(s,e-g*.04,1.45),c);for(const y of[.6,.95,2.0])b('dark').box(.05,.03,.2,at(s+.05,e,y),[2,2,2]);b('dark').add(new T.CylinderGeometry(.075,.075,.10,12),at(s+.05,e-g*.03,2.16).multiply(M(0,0,0,0,0,Math.PI/2)),c)}yield}
  // the kerb on the right, laid in lengths that have settled each its own way, and the fat cable that lives on it
  // on the long stretches it is a proper curb instead, six inches high, close to the wall and black with a century of brake dust (the player)
  const TOP=-.035,runsOf=g=>{const R=[];let u=null;for(let s=a;s<=z;s+=.5){const ok=flat(s,g);if(ok&&u==null)u=s;if(!ok&&u!=null){if(s-u>1.5)R.push([u,s-.5]);u=null}}if(u!=null&&z-u>1)R.push([u,z]);return R};
  if(curb&&!lone)for(const g of G){for(const[u,v]of runsOf(g)){const n=s=>Math.sin(s*2.7+g)*Math.sin(s*1.13+g*2),chip=s=>Math.max(0,n(s)-.55)*.12;
      loft(b('wall'),track,s=>{const e=ed(s,g),c=chip(s),w=.235+.006*Math.sin(s*.7),q=.008*Math.sin(s*.43+g),P=[[e-g*(w+.01),-.36],[e-g*w,TOP-.05-c+q],[e-g*(w-.03-c),TOP+q],[e-g*.10,TOP+.004+q],[e+g*.03,TOP+.012+q]];return g>0?P:P.reverse()},u,v,.45,{uv:.35,col:[1,.93,.80],tint:(s,x,y)=>(1.25+.42*Math.sin(s*.53+g*3)*Math.sin(s*.19)+.30*n(s*1.7))*(y<-.2?.45:y<-.08?.80:1)});
      for(let s=Math.ceil(u/3.05)*3.05;s<v-.2;s+=3.05)b('dark').box(.245,.30,.014,at(s,ed(s,g)-g*.12,TOP-.146),[.35,.3,.25])}yield}
  for(const g of lone?[]:[1,-1]){let s=curb?z:a;while(s<z-.05){const w=Math.min(z-s,2.2+r()*2.6),h=.03+.07*r()-(g<0?.10:0),c=.85+.4*r(),m=s+w/2;if(flat(m,g)&&r()<.95)b('wall').box(.44,h+.32,w-.04,at(m,ed(m,g)-g*(.235+.02*r()),(h-.32)/2,(r()-.5)*.012),[c*1.08,c,c*.84],.2);s+=w}yield;
    if(g>0||!PHONE)wire(b('cable'),track,s=>{const o=.26+.13*Math.sin(s*.21+g)+.05*Math.sin(s*.93),f=ss(.42,.50,o);return curb&&!lone?[ed(s,g)-g*(.115+.045*Math.sin(s*.21+g)+.02*Math.sin(s*.93)),TOP+.034]:[ed(s,g)-g*(o+.10*f),.125-.24*f-(g<0?.10:0)]},a,z,.8,.028,[1.15,1.0,.8],6);yield}
  // the boards, and little orange squares that shine back at the headlights
  if(!lone||1){const O=s=>s>4060?21+Math.round((s-4440)/30.48):Math.abs(Math.round(s/30.48));for(let i=Math.ceil((a-4440)/30.48);;i++){const s=4440+i*30.48;if(s>=z)break;if(s<a+.1)continue;mark({b,sg,at},s,ed(s,1)-(lone?.1:0),2.02,1,O(s));if(div)mark({b,sg,at},s+9,far(s+9)/2+DW,2.02,-1,O(s+9))}
    for(let s=a+2+r()*4;s<z;s+=6.1)for(const g of G){const l=ed(s,g)-g*(lone?.12:.20);em.box(.055,.065,.012,at(s,l,2.30,g*.5),[.50,.20,.03])}}yield;
  if(div)for(let s=a+4+r()*6;s<z-2;s+=8+r()*9){const l=far(s)/2+DW+.03;b('dark').box(.028,3.2,.028,at(s,l,1.5),[2.4,2.2,1.9]);if(r()<.5)b('dark').box(.10,.30,.22,at(s,l+.04,1.55),[3.4,3.3,3])}
  // under the roof: a pipe or two, and wires that hang down to nothing
  const mid=s=>lone||div?0:far(s)/2;for(const[l,q,c]of old?[]:[[.62,.022,1.3],[-.55,.016,1.7]]){const k=r()*9;wire(b('cable'),track,s=>[l+.06*Math.sin(s*.13+k),roof(s)-.04],a,z,1.8,q,[c,c*.92,c*.82],5);yield}
  if(!old)for(let s=a+2+r()*5;s<z-2;s+=(PHONE?20:7)*(.5+1.1*r())){const l=(r()<.5?1:-1)*(1.0+.5*r())*(lone?.6:1),h=.12+r()*.4,w=.5+r()*1.4,q=.005+.004*r();wire(b('cable'),track,t=>{const u=(t-s)/w;return[l+.3*Math.sin(u*3+s),roof(t)-.03-(lone?.12:0)-h*u*u]},s,s+w,w/8,q,[1.6,1.5,1.3])}yield}
