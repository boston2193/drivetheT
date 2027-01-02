import{dayGlass}from'./dayglass.js';import * as T from 'three';
import{Builder,M,rng}from './geo.js';
import{patch,dynU}from './light.js';
import{crowdMesh,personShader}from './people.js';
import{CAR,GAP,cv,ctex,rr,tlogo,ledTexture,shared,tx,rig,ride,poleZ,ring as frame,cabGlow,string,seatAt}from './train.js';
import{halfOf}from'./cabskin.js';import{mark,turn,endGlow,endMat,endPanes}from'./ends.js';
import{noseKit,exitSign,sticker,runs}from'./noses.js';import{wear}from'./beacon/wear.js';import{cabin,cardMaterial,seats,fabric,railShader}from './interior.js';
// The older Red Line cars, each modelled from photos:
//  1500/1600 Pullman-Standard 1969 · 1700 UTDC 1987 · 1800 Bombardier 1993
const HL=CAR/2,lin=h=>new T.Color(h).toArray(),mul=(c,k)=>c.map(v=>v*k);
const DZ3=[-5.9,.4,6.7],/* the 1800s have four doors a side, like the 1900s (a player, 1 Jan 2027, and the drawings of them) */DZ4=[-6.7,-2.05,2.6,7.25],doorsOf=k=>k==1800?DZ4:DZ3,DW=.64,Y0=1.02,Y1=2.98;
const SPEC={
  // Orange Line, Hawker Siddeley 1979: in the opening (js/montage.js) and, a little shorter and narrower, on the Orange Line itself (js/orange/omain.js)
  1200:{prof:[[.86,1.48],[1.0,1.51],[1.5,1.52],[1.9,1.52],[2.6,1.505],[3.06,1.46]],roof:[[1.46,3.06],[1.42,3.2],[1.31,3.35],[1.08,3.48],[.77,3.57],[.4,3.62],[0,3.63]],split:1.90,up:0xdcdbd4,low:0xd95a10,met:.05,ro:.36,roof0:0xa9a8a2,ribs:false,sign:'roll',bow:.15,win:[2.02,2.86],rad:.14,name:'0',gate:0xa7a6a2},
  1500:{prof:[[.86,1.48],[1.0,1.53],[1.5,1.55],[1.9,1.55],[2.6,1.53],[3.02,1.47]],roof:[[1.47,3.02],[1.42,3.17],[1.28,3.35],[1.05,3.49],[.75,3.59],[.4,3.65],[0,3.67]],split:1.84,up:0xe6e2d6,low:0xa8141e,met:.05,ro:.42,roof0:0xa9a79f,ribs:true,sign:'roll',bow:.20,win:[1.98,2.84],rad:.10,name:'0',gate:0x8d8a84},
  1700:{prof:[[.86,1.50],[1.0,1.52],[1.5,1.525],[1.9,1.525],[2.6,1.515],[3.06,1.48]],roof:[[1.48,3.06],[1.44,3.2],[1.33,3.35],[1.1,3.48],[.78,3.57],[.4,3.62],[0,3.63]],split:1.88,up:0xf0efe9,low:0xc0161f,met:.05,ro:.3,roof0:0x9b9b97,ribs:false,sign:'roll',bow:.13,win:[1.99,2.88],rad:.16,name:'0',gate:0xa7a6a2},
  1800:{prof:[[.86,1.50],[1.0,1.52],[1.5,1.525],[1.9,1.525],[2.6,1.515],[3.06,1.48]],roof:[[1.48,3.06],[1.44,3.2],[1.34,3.34],[1.12,3.47],[.8,3.56],[.4,3.61],[0,3.62]],split:1.56,up:0xc9ccce,low:0xa6171d,met:.78,ro:.34,roof0:0xc4c7c9,ribs:true,sign:'led',bow:.13,win:[1.96,2.88],rad:.13,name:'0',gate:0xc8cacc},
};
export const halfOld=k=>{const h=halfOf(SPEC[k].prof,SPEC[k].roof);return k==1200?y=>h(y)*lean(y):h};
const WINS4=[[-9.15,.98],[-5.10,.98],[-3.65,.98],[-.45,.98],[1.0,.98],[4.2,.98],[5.65,.98],[9.25,.80]],WINS3=[[-9.15,.98],[-7.62,.98],[-3.42,.98],[-2.08,.98],[2.88,.98],[4.22,.98],[8.35,.80],[9.45,.80]];
const BEN3={benches:[[-2.75,4.75],[3.55,4.75],[8.82,2.55]]},BEN4={benches:[[-4.375,2.85],[.275,2.85],[4.925,2.85],[9.13,1.42]]},IN={
  // brown wood panels, cream doors and window frames, a terracotta floor (from photos)
  1200:{style:0,bare:true,seat:[1,1,1],shell:[.150,.070,.032],wall:[.175,.084,.038],trim:[.40,.365,.255],sill:[.46,.42,.29],pole:[.56,.56,.55],end:[.165,.078,.035],lamp:.95,lw:.24,glow:[1.6,1.52,1.18],mid:[.47,.425,.29]},
  1500:{style:0,seat:[1,1,1],shell:[.30,.30,.28],wall:[.235,.24,.235],trim:[.19,.195,.19],pole:[.55,.55,.55],lamp:.95,lw:.24,glow:[1.55,1.5,1.25],mid:[.26,.265,.26]},
  1700:{style:0,led:1,seat:[1,1,1],shell:[.34,.34,.33],wall:[.275,.28,.275],trim:[.22,.225,.22],pole:[.58,.58,.58],lamp:.95,lw:.24,glow:[1.6,1.55,1.35],mid:[.29,.295,.29]},
  1800:{style:1,led:1,seat:[1,1,1],shell:[.42,.40,.33],wall:[.38,.36,.285],trim:[.26,.25,.21],sill:[.36,.34,.27],pole:[.58,.58,.58],lamp:.92,lw:.36,glow:[1.6,1.58,1.42],mid:[.17,.165,.145]}};
// years of shoes, hands and leaks: scuffed floors, dirt low on the walls, streaks down the panels
export const WORN=`varying vec3 vOP;
float wh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float wn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float worn(vec3 p,float w){p+=20.;float y=p.y-20.;
  if(y<1.16){float t=smoothstep(.35,.0,abs(p.x-20.)-.35),a=wn(p*vec3(3.,1.,1.3)),b=wn(p*vec3(38.,1.,9.)),c=wn(p*vec3(60.,1.,60.));return 1.+w*(.9*t*a+3.2*smoothstep(.72,.9,b)*a*t+2.4*smoothstep(.86,.95,c))-w*.35*(1.-t);}
  float g=wn(p*vec3(2.,2.,2.3))*.6+wn(p*7.)*.4,s=wn(vec3(p.x*9.,p.y*.7,p.z*11.)),low=smoothstep(2.0,1.15,y);
  return 1.-w*(.34*smoothstep(.35,.8,g)+.30*smoothstep(.55,.85,s)*g+.42*low*g);}
// forty years of elbows, bags and boots: yellowed plastic, spots, scratches, scuffs by the floor, and paint that has given up
vec3 aged(vec3 c,vec3 p0,float w){float k=worn(p0,w);c*=k;vec3 p=p0+20.;float y=p0.y,ax=abs(p0.x),wall=smoothstep(1.20,1.27,ax)*step(1.17,y),up=smoothstep(3.02,3.06,y);
  if(y<1.17)return c;float g=wn(p*vec3(1.3,1.7,1.1)),yel=smoothstep(.30,.75,g)*(.35+.65*up+.3*wall);c*=mix(vec3(1.),vec3(1.03,.95,.78),yel*.75*w);
  float cl=smoothstep(.42,.72,wn(p*vec3(2.6,2.1,2.4))),s1=smoothstep(.80,.88,wn(p*vec3(46.,46.,46.))),s2=smoothstep(.84,.90,wn(p*vec3(19.,21.,19.)));c*=1.-w*(.50*s1*cl+.42*s2*cl);
  vec2 q=ax>1.2?vec2(p.z,p.y):vec2(p.z,p.x);float a1=smoothstep(.80,.88,wn(vec3(q.x*2.1+q.y*1.4,q.y*150.-q.x*34.,1.)))*smoothstep(.45,.70,wn(vec3(q*3.1,7.))),a2=smoothstep(.82,.90,wn(vec3(q.x*170.+q.y*46.,q.y*2.6,3.)))*smoothstep(.5,.72,wn(vec3(q*2.3,11.)));
  c=mix(c,c*1.55+.02,min(1.,a1+a2)*.55*w*(1.-up*.6));
  if(wall>.0&&y<2.0){float low=smoothstep(1.62,1.22,y),sc=smoothstep(.66,.82,wn(vec3(q.x*3.4,q.y*62.,5.)))*low;c*=1.-w*.62*sc*wall;
    float e=wn(vec3(q*vec2(5.,6.5),2.))*.62+wn(vec3(q*vec2(19.,23.),4.))*.38+.10*low+.05*smoothstep(1.80,1.94,y),pe=smoothstep(.655,.675,e+.055*(w-.6))*wall;float rim=smoothstep(.635,.655,e+.055*(w-.6))*wall-pe;c=mix(c,vec3(.115,.108,.098)*(.8+.5*wn(vec3(q*31.,1.))),pe*.85);c*=1.+rim*.35;}
  float dr=smoothstep(.60,.80,wn(vec3(p.z*13.,y*.8,ax)))*smoothstep(1.55,1.93,y)*(1.-smoothstep(1.93,1.96,y))*wall;c*=1.-.35*w*dr;return c;}`;
// The 1200s are widest at the belt: the white part leans in towards the roof, the orange tucks in towards the platform.
// Everything is modelled upright and leaned over at the end, so doors, windows and walls all stay together. Triangles that cross the belt are cut there first.
const BELT=1.90,lean=y=>y>BELT?1-.085*Math.min(1,(y-BELT)/1.18):1-.050*Math.min(1,(BELT-y)/1.04),leanD=y=>y>BELT?(y<3.08?-.085/1.18:0):(y>.86?.050/1.04:0);
export function leaned(g){const n=g.index?g.toNonIndexed():g,A=n.attributes,K=Object.keys(A),out={},P=A.position;for(const k of K)out[k]=[];const read=(k,i)=>{const a=A[k],z=a.itemSize;return Array.prototype.slice.call(a.array,i*z,i*z+z)},mix=(u,v,t)=>{const o={};for(const k of K)o[k]=u[k].map((x,j)=>x+(v[k][j]-x)*t);return o};
  for(let i=0;i<P.count;i+=3){const v=[0,1,2].map(j=>{const o={};for(const k of K)o[k]=read(k,i+j);return o}),h=v.map(q=>q.position[1]-BELT),up=h.some(q=>q>1e-4),dn=h.some(q=>q<-1e-4);
    const emit=(p,m)=>{for(let j=1;j<p.length-1;j++)for(const q of[p[0],p[j],p[j+1]])for(const k of K){let a=q[k];if(k=='position')a=[a[0]*lean(a[1]),a[1],a[2]];else if(k=='normal'){const[x,y]=q.position,s=lean(y),d=leanD(m>0?Math.max(y,BELT+.001):Math.min(y,BELT-.001)),b=[a[0]/s,a[1]-x*d*a[0]/s,a[2]],l=Math.hypot(...b)||1;a=b.map(c=>c/l)}for(let z=0;z<a.length;z++)out[k].push(a[z])}};
    if(!(up&&dn)){emit(v,up?1:-1);continue}for(const m of[1,-1]){const p=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3],x=h[j]*m,y=h[(j+1)%3]*m;if(x>=0)p.push(a);if(x*y<0)p.push(mix(a,b,x/(x-y)))}if(p.length>2)emit(p,m)}}
  const r=new T.BufferGeometry();for(const k of K)r.setAttribute(k,new T.Float32BufferAttribute(out[k],A[k].itemSize));if(r.attributes.position.count)r.computeBoundingSphere();return r}
// The fronts, measured from photos and the user's videos. w: the big windows [inner edge, outer edge, bottom, top], d: the door's [half its width, bottom, top], r: their corners, dw: half the door, s: the sign [half its width, bottom, top],
// m: the red lamps beside it [x, r], h: headlight and red lamp [x, x, y], wipe: [x, y, length, angle]
const NOSE={1200:{w:[.50,1.385,1.955,2.925],d:[.20,1.97,2.90],r:.15,dw:.395,s:[.50,3.125,3.345],m:[.80,.070],wipe:[.88,3.00,.60,-.42]},
  1500:{w:[.555,1.325,1.95,2.90],d:[.205,1.92,2.90],r:.09,dw:.395,s:[.50,3.125,3.345],m:[.80,.086],h:[1.00,.76,1.42],wipe:[.98,3.00,.80,.04]},
  1700:{w:[.555,1.335,1.94,2.88],d:[.240,1.87,2.90],r:.10,dw:.370,s:[.50,3.125,3.345],m:[.82,.068],h:[1.06,.85,1.42],wipe:[1.22,2.99,.60,-.80]},
  1800:{w:[.515,1.350,1.91,2.965],d:[.275,1.885,2.965],r:.13,dw:.405,s:[.56,3.13,3.37],m:[.86,.074],h:[1.02,.70,1.375],wipe:[1.00,3.05,.82,.34]}};
const BAND=[.046,.043,.054],BAR=[.62,.63,.63],nose18=(y,up,low)=>y<1.12?mul(up,.8):y<1.60?low:y<1.72?BAR:y<3.056?BAND:up;
const cache={};
function body(k){
  if(cache[k])return cache[k];const DZ=doorsOf(k),WINS=k==1800?WINS4:WINS3,BEN=k==1800?BEN4:BEN3,S=SPEC[k],F=-HL,pr=S.prof,fx=y=>{for(let i=1;i<pr.length;i++)if(y<=pr[i][0]){const[a,A]=pr[i-1],[b,B]=pr[i];return A+(B-A)*Math.max(0,(y-a)/(b-a))}return pr[pr.length-1][1]};
  const up=lin(S.up),low=lin(S.low),blkC=[.012,.012,.013],col=y=>k==1200&&y<.98?[.30,.28,.235]:y<.98&&k!=1800?mul(low,.8):k==1800?(y<.98?mul(up,.8):y<S.split-.06?low:y<S.split?[.8,.8,.78]:up):y<S.split?low:up;
  const b=new Builder(),blk=new Builder(),gls=new Builder(),inn=new Builder(),lit=new Builder(),chr=new Builder(),roof=new Builder(),scr=new Builder(),card=new Builder(),fab=new Builder(),stl=new Builder(),[wa,wb]=S.win;
  // side skin with real openings
  const zs=[F+.42,HL-.42];for(const d of DZ)zs.push(d-DW,d+DW);for(const[c,w]of WINS)zs.push(c-w/2,c+w/2);zs.sort((p,q)=>p-q);
  const ys=[.86,.98,Y0,1.3,S.split-.06,S.split,wa,2.4,wb,Y1,pr[pr.length-1][0]].sort((p,q)=>p-q),inD=z=>DZ.some(d=>Math.abs(z-d)<DW),inW=z=>WINS.some(([c,w])=>Math.abs(z-c)<w/2);
  for(const s of[-1,1])for(let i=0;i<zs.length-1;i++)for(let j=0;j<ys.length-1;j++){const a=zs[i],c=zs[i+1],y0=ys[j],y1=ys[j+1],zc=(a+c)/2,yc=(y0+y1)/2;if(c-a<.002||y1-y0<.002)continue;if(inD(zc)&&yc>Y0&&yc<Y1||inW(zc)&&yc>wa&&yc<wb)continue;
    const x0=fx(y0)*s,x1=fx(y1)*s,q=[[x0,y0,a],[x0,y0,c],[x1,y1,c],[x1,y1,a]],uv=[a*.5,y0*.5,c*.5,y0*.5,c*.5,y1*.5,a*.5,y1*.5];s<0?b.quad(...q,uv,col(yc)):b.quad(q[1],q[0],q[3],q[2],[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],col(yc))}
  for(const s of[-1,1]){b.box(.05,.045,CAR-.9,M(s*(fx(3)+.005),3.0,0),mul(up,.9));b.box(.03,.05,CAR-.9,M(s*1.5,.88,0),mul(col(.9),.8));if(k==1800)for(const y of[1.02,1.1])b.box(.014,.018,CAR-.9,M(s*(fx(y)+.004),y,0),mul(up,.9));
    WINS.forEach(([c,w],i)=>{const e=.04,o=rr(-w/2-e,w/2+e,wa-e,wb+e,S.rad+.03);o.holes.push(rr(-w/2+.03,w/2-.03,wa+.03,wb-.03,S.rad,T.Path));const yc=(wa+wb)/2;blk.add(new T.ExtrudeGeometry(o,{depth:.03,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:6}),M(s*(fx(yc)-.014),0,c,s*Math.PI/2),blkC);
      gls.add(new T.PlaneGeometry(w-.02,wb-wa-.02),M(s*(fx(yc)-.006),yc,c,s*Math.PI/2));if(i==0&&k!=1700)blk.box(.03,wb-wa,.04,M(s*fx(yc),yc,c),k==1800?[.03,.03,.03]:[.35,.35,.34]);if(k==1800&&(i==1||i==4))scr.add(new T.PlaneGeometry(w-.16,.18),M(s*(fx(yc)-.03),wb-.13,c,s*Math.PI/2))});
    for(const d of DZ){for(const e of[-1,1])blk.box(.1,Y1-Y0,.045,M(s*1.47,(Y0+Y1)/2,d+e*(DW-.01)),blkC);blk.box(.1,.04,DW*2,M(s*1.45,Y1-.01,d),blkC);b.box(.14,.03,DW*2,M(s*1.47,Y0,d),[.5,.5,.5])}}
  // three ridges pressed into the orange sheet metal, from door to door but not on the doors; a dark little grille beside each of them
  if(k==1200)for(const s of[-1,1]){const e=[F+.44,...DZ.flatMap(d=>[d-DW-.03,d+DW+.03]),HL-.44];for(let i=0;i<e.length;i+=2){const c=(e[i]+e[i+1])/2,w=e[i+1]-e[i];for(const y of[1.838,1.535,1.215]){const x=s*fx(y);b.box(.030,.020,w,M(x,y,c),mul(low,1.12));b.box(.016,.012,w,M(x,y+.015,c),mul(low,.95));blk.box(.012,.014,w,M(x,y-.016,c),[.10,.028,.008])}for(const z of[e[i],e[i+1]])blk.box(.012,1.0,.012,M(s*fx(1.4),1.44,z),[.10,.045,.02])}
    for(const d of DZ){const z=d+DW+.42;if(z>HL-.6)continue;blk.box(.02,.13,.15,M(s*(fx(1.1)+.002),1.095,z),[.09,.085,.075]);for(let i=0;i<4;i++)blk.box(.026,.010,.12,M(s*(fx(1.1)+.002),1.05+i*.03,z),[.02,.02,.02])}}
  // sliding leaves with narrow round-cornered windows
  const leaf=(s,e)=>{const q=new Builder(),g=new Builder(),n=new Builder();for(const d of DZ){const c=d+e*(DW/2-.003),W=DW-.012,sh=(y0,y1,h)=>{const o=rr(-W/2,W/2,y0,y1,.012);if(h)o.holes.push(rr(-.17,.17,1.98,2.80,.085,T.Path));return new T.ExtrudeGeometry(o,{depth:.03,bevelEnabled:false,curveSegments:6})},m=M(s*1.452,0,c,s*Math.PI/2),sp=k==1800?S.split:S.split;q.add(sh(Y0+.02,sp,false),m,low);q.add(sh(sp,Y1-.02,true),m,up);
      const f=rr(-.195,.195,1.955,2.825,.1);f.holes.push(rr(-.155,.155,1.995,2.785,.075,T.Path));n.add(new T.ExtrudeGeometry(f,{depth:.01,bevelEnabled:false,curveSegments:6}),M(s*1.482,0,c,s*Math.PI/2),blkC);n.box(.034,Y1-Y0-.05,.02,M(s*1.468,(Y0+Y1)/2,d+e*.011),blkC);g.add(new T.PlaneGeometry(.34,.82),M(s*1.47,2.39,c,s*Math.PI/2));if(k==1200){/* cream inside, with a steel plate for the boots */const h=rr(-W/2,W/2,Y0+.16,Y1-.02,.012);h.holes.push(rr(-.17,.17,1.98,2.80,.085,T.Path));q.add(new T.ExtrudeGeometry(h,{depth:.004,bevelEnabled:false,curveSegments:6}),M(s*1.446,0,c,s*Math.PI/2),[.50,.455,.32]);q.box(.006,.14,W,M(s*1.448,Y0+.09,c),[.33,.33,.32])}}return[q,n,g].map(x=>k==1200?leaned(x.geometry()):x.geometry())};
  const leaves={};for(const s of[-1,1])leaves[s]=[leaf(s,-1),leaf(s,1)];
  // roof, with vent boxes on the Pullmans and long shallow units on the later cars
  {const pts=[...S.roof.map(([x,y])=>[-x,y]),...S.roof.slice(0,-1).reverse()],z0=F+.42,z1=HL-.42;let u=0;for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=S.ribs?(k==1800?2.4:3.2):60;roof.quad([p[0],p[1],z1],[q[0],q[1],z1],[q[0],q[1],z0],[p[0],p[1],z0],[0,u/n,0,(u+l)/n,8,(u+l)/n,8,u/n]);u+=l}
    if(k==1500)for(let z=-7.5;z<9;z+=3)roof.box(.55,.10,1.1,M(0,3.69,z),[.8,.8,.8]);else for(const z of[-5,5.4]){roof.box(1.3,.12,3.2,M(0,3.65,z),[.85,.85,.85]);for(let i=0;i<9;i++)roof.box(1.0,.02,.1,M(0,3.72,z-1.3+i*.32),[.2,.2,.2])}
    for(const s of[-1,1])for(let z=-8.8;z<9.5;z+=5.2)for(let i=0;i<4;i++)blk.box(.012,.035,.26,M(s*(k==1500?1.40:1.41),3.21,z+i*.3,0,0,s*.6),blkC)}
  // cab end
  const at0=[b,blk,chr].map(mark);
  const O=(kx,ky=kx)=>{const p=[],add=(x,y)=>p.push([x*kx,2.2+(y-2.2)*ky]),L=[];pr.forEach(([y,x],i)=>{for(const c of k==1800?[1.12,1.60,1.72,3.056]:[S.split])if(i&&pr[i-1][0]<c&&y>=c)L.push([c-.004,fx(c)],[c+.004>y?y-.0005:c+.004,fx(c)]);L.push([y,x])});for(const[y,x]of L)add(-x,y);for(const[x,y]of S.roof.slice(1))add(-x,y);for(const[x,y]of S.roof.slice(0,-1).reverse())add(x,y);for(const[y,x]of L.slice().reverse())add(x,y);return p};
  const zf=x=>F+.05+S.bow*Math.pow(Math.abs(x)/1.55,2.6),ring=[[1,F+.42],[1.0,F+.262],[1.0,F+.258],[.992,F+.14],[.972,F+.065],[.945,F+.05]].map(([q,z])=>O(q,q<1?1-(1-q)*.8:q).map(([x,y])=>[x,y,z+S.bow*Math.pow(Math.abs(x)/1.55,2.6)*(z<F+.3?1:0)])),n=ring[0].length;
  {const P=[],I=[],C=[],U=[];ring.forEach((o,i)=>o.forEach((q,j)=>{P.push(...q);U.push(j/n,i/6);C.push(...(k==1800&&i>1?nose18(ring[0][j][1],up,low):q[1]>pr[pr.length-1][0]+.06?mul(up,k==1200?.60:k==1500?.72:.8):col(2.2+(ring[0][j][1]-2.2))))}));for(let i=0;i<ring.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,c=a+n;I.push(a,a+1,c,a+1,c+1,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const at=b.p.length/3;b.add(g,M());for(let i=0;i<C.length;i++)b.c[at*3+i]=C[i]}
  const mask=(()=>{const o=O(.946,.957),p=[],u=[],ix=[],R=10,cy=2.05,c=o.concat([o[0]]),m=c.length;for(let r=0;r<=R;r++)for(const[x0,y0]of c){const t=r/R,x=x0*t,y=cy+(y0-cy)*t;p.push(x,y,zf(x));u.push(.5-x/3.12,(y-.75)/3.05)}for(let r=0;r<R;r++)for(let j=0;j<m-1;j++){const a=r*m+j,q=a+m;ix.push(a,a+1,q,a+1,q+1,q)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];q.setIndex(ix);q.computeVertexNormals();return q})();
  const head=new Builder(),tail=new Builder(),N=NOSE[k],K=noseKit({blk,chr,F,zf}),{on,mc}=K,AL=[.62,.61,.58];
  // the windows in their rubber; the Pullmans' sit in riveted aluminium, and so does the motorman's on the 1700s
  for(const g of[-1,1]){const x0=g>0?N.w[0]:-N.w[1],x1=g>0?N.w[1]:-N.w[0],[,,y0,y1]=N.w;frame(blk,zf,x0,x1,y0,y1,N.r,.046,.026,blkC);frame(blk,zf,x0+.010,x1-.010,y0+.010,y1-.010,N.r,.012,.034,mul(blkC,2.6));
    if(k==1500||k==1700&&g>0){const o=.046;frame(chr,zf,x0-o,x1+o,y0-o,y1+o,N.r+o,.036,.016,AL);const nx=9,ny=11;for(let i=0;i<nx;i++)for(const y of[y0-o-.019,y1+o+.019])K.bolt(x0+.05+i*(x1-x0-.1)/(nx-1),y,.018,.0075,mul(AL,.7));for(let i=0;i<ny;i++)for(const x of[x0-o-.019,x1+o+.019])K.bolt(x,y0+.06+i*(y1-y0-.12)/(ny-1),.018,.0075,mul(AL,.7))}
    else for(let i=0;i<7;i++)for(const y of[y0-.022,y1+.022])K.bolt(x0+.12+i*(x1-x0-.24)/6,y,.028,.006,mc(.10));
    if(k==1800)K.strip(chr,x0+.10,x1-.10,y0-.040,y0-.022,.034,[.50,.50,.50],5)}
  frame(blk,zf,-N.d[0],N.d[0],N.d[1],N.d[2],N.r*.8,.044,.030,blkC);
  // the sign in its frame, the red lamps on either side of it, the horn next to one of them
  frame(k==1800||k==1200?blk:chr,zf,-N.s[0],N.s[0],N.s[1],N.s[2],k==1800?.03:.08,.032,.022,k==1800?[.05,.05,.052]:k==1200?[.10,.092,.07]:[.35,.33,.30]);
  for(const s of[-1,1])K.lamp(tail,s*N.m[0],3.22,N.m[1],{c:k==1200?[.26,.24,.19]:k==1800?[.62,.62,.62]:[.40,.36,.31],w:N.m[1]*.24,flat:k==1500?1.05:.62});
  if(k!=1800)K.horn(-.632,3.225,.054);else{K.lamp(chr,N.m[0],3.098,.026,{c:[.5,.5,.5],flat:.8});chr.add(new T.SphereGeometry(.0268,12,8),on(N.m[0],3.098,.013),[.90,.30,.03])}
  if(k==1200)K.lamp(tail,0,3.080,.026,{c:[.16,.12,.08],flat:1.1});else K.porch(k==1800?head:chr,k==1500?.27:0,3.022);
  // a gutter keeps the rain off the glass
  if(k!=1800)K.strip(b,-1.36,1.36,3.040,3.066,.030,mul(up,k==1200?.52:.66));
  // the door: joints, hinges, the way in, the rails either side of it
  for(const x of[-N.dw,N.dw]){blk.box(.020,2.02,.026,on(x,2.0,.0),mul(blkC,1.2));b.box(.010,2.0,.028,on(x*1.045,2.0,.006),mul(k==1800?BAND:mul(up,.8),k==1800?1.5:0));}
  for(const y of[1.30,2.0,2.78])blk.box(.045,.14,.030,on(-N.dw,y,.020),k==1800?[.16,.16,.165]:[.25,.245,.235]);
  if(k==1200){blk.box(.050,.22,.030,on(.315,2.02,.014),blkC);blk.box(.030,.14,.040,on(.315,2.02,.036),[.03,.03,.03])}else if(k==1800){chr.add(new T.CylinderGeometry(.012,.016,.16,10),on(.325,2.03,.070).multiply(M(0,0,0,0,0,Math.PI/2)),[.70,.70,.70]);chr.add(new T.CylinderGeometry(.024,.024,.06,12),on(.365,2.03,.040).multiply(M(0,0,0,0,Math.PI/2)),[.45,.45,.45])}
  else{const x=k==1700?.322:.300;chr.box(.062,.20,.014,on(x,2.02,.012),[.62,.62,.60]);blk.box(.030,.12,.010,on(x,2.03,.022),blkC);chr.box(.022,.085,.030,on(x,2.045,.036),[.72,.72,.70]);chr.add(new T.CylinderGeometry(.017,.017,.02,12),on(x,1.945,.022).multiply(M(0,0,0,0,Math.PI/2)),[.42,.36,.20])}
  for(const s of[-1,1]){const x=s*(N.dw+(k==1200?.045:.070));k==1800?K.rail(x,1.40,2.46,.0125,[.74,.74,.74],[.40,.40,.40]):k==1200?K.rail(x,1.52,2.52,.010,[.60,.58,.52],[.30,.29,.25]):K.rail(x,1.44,2.40,.0115,[.80,.79,.74],[.50,.49,.46])}
  if(k==1800){K.strip(chr,-1.43,1.43,1.625,1.715,.010,[.74,.75,.75]);K.strip(chr,-1.43,1.43,1.035,1.115,.010,[.70,.71,.71])}else if(k!=1200)K.strip(b,-1.42,1.42,1.045,1.065,.012,mul(low,.62));
  // the 1200s wear their lamps one above the other in a black shell, sunk into a square of orange
  if(k==1200)for(const s of[-1,1]){const x=s*.955,x0=x-.205,x1=x+.205;frame(b,zf,x0,x1,1.185,1.735,.05,.022,.020,mul(low,.62));frame(b,zf,x0+.03,x1-.03,1.215,1.705,.04,.012,.004,mul(low,.45));const h=rr(-.125,.125,1.235,1.690,.085);blk.add(new T.ExtrudeGeometry(h,{depth:.030,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:8}),M(0,0,0).multiply(on(x,0,.034)),[.030,.028,.026]);
    K.lamp(head,x,1.555,.088,{c:[.50,.49,.46],flat:.45,out:.034,screws:3});chr.add(new T.TorusGeometry(.098,.013,8,30),on(x,1.555,.050),[.46,.45,.42]);tail.add(new T.SphereGeometry(.043,16,10),on(x,1.320,.046).multiply(new T.Matrix4().makeScale(1,1,.8)));chr.add(new T.TorusGeometry(.049,.010,8,22),on(x,1.320,.050),[.36,.35,.33]);for(const i of[-1,1])for(const j of[1.225,1.695])K.bolt(x+i*.165,j,.012,.009,mc(.30));
    K.gateOld(s,{x:1.42,xi:.625,y0:.80,y1:1.99,a:1.075,b:1.795,c:.30})}
  else for(const s of[-1,1]){const[hx,rx,hy]=N.h;chr.add(new T.CylinderGeometry(.128,.136,.022,32),on(s*hx,hy,.006).multiply(M(0,0,0,0,Math.PI/2)),k==1800?[.66,.66,.66]:[.50,.48,.44]);K.lamp(head,s*hx,hy,.092,{c:[.76,.75,.72],flat:.42,out:.016,screws:4});K.lamp(tail,s*rx,hy,.052,{c:k==1800?[.66,.66,.66]:mul(low,.7),w:.012,flat:.7,screws:3});
    K.gateOld(s,k==1800?{x:1.44,xi:.60,y0:.74,y1:1.97,a:1.075,b:1.670,c:.66,kind:'bars'}:{x:1.45,xi:.635,y0:.78,y1:2.03,a:1.045,b:1.835,c:k==1500?.40:.48})}
  K.wiper(...N.wipe,1);for(const s of[-1,1])K.ladder(s);
  // the black step across the front, rib over rib, worn bright where people climb down to the track
  for(let i=0;i<4;i++){const q=new T.Shape(),w=1.42-i*.03;q.moveTo(-w,.25);q.quadraticCurveTo(0,-.52+i*.03,w,.25);q.lineTo(w,.5);q.lineTo(-w,.5);blk.add(new T.ExtrudeGeometry(q,{depth:.040,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:1,curveSegments:26}),M(0,.985-i*.066,F+.1,0,Math.PI/2),i?[.022,.022,.024]:[.034,.033,.034])}K.tread(.994,.40,-.02,.16);
  K.coupler();
  // the other end looks just the same, with its lamps out
  {const B=mark(chr);[b,blk,chr].forEach((q,i)=>turn(q,at0[i],q,null,i==2?B:mark(q)));turn(head,[0,0],blk,[.25,.24,.2]);turn(tail,[0,0],blk,[.10,.004,.003])}
  inn.box(2.9,2.2,.05,M(0,2.05,-8.52),[.05,.05,.05]);inn.box(2.9,.05,CAR-1,M(0,1.12,.3),k==1200?[.195,.076,.026]:[.045,.045,.046]);inn.quad([-1.4,3.12,-9.2],[1.4,3.12,-9.2],[1.4,3.12,10.22],[-1.4,3.12,10.22],[0,0,0,0,0,0,0,0],[.60,.59,.54]);
  cabin(inn,lit,card,{x:1.385,cx:1.12,top:2.985,ceil:3.105,skin:fx,wins:WINS,wy:[wa,wb],rad:S.rad,doors:DZ,dw:DW,dy:Y1,z0:-8.45,z1:HL-.38,fab,stl,...BEN,...IN[k]});
  const out={b:b.geometry(),blk:blk.geometry(),gls:gls.geometry(),inn:inn.geometry(),lit:lit.geometry(),chr:chr.geometry(),roof:roof.geometry(),scr:scr.geometry(),card:card.geometry(),fab:fab.geometry(),stl:stl.geometry(),head:head.geometry(),tail:tail.geometry(),mask,leaves};if(k==1200)for(const q in out)if(q!='leaves'&&out[q].attributes.position.count)out[q]=leaned(out[q]);return cache[k]=out;
}
function face(k,dest,num){
  const S=SPEC[k],N=NOSE[k],W=1024,H=1000,[a,A]=cv(W,H),[e,E]=cv(W,H),[o,O]=cv(W,H),X=x=>(x/3.12+.5)*W,Y=y=>H-(y-.75)/3.05*H,p=W/3.12,css=h=>'#'+h.toString(16).padStart(6,'0'),rough=k==1800?'rgb(0,96,185)':'rgb(0,'+(S.ro*255|0)+',12)';
  const box=(g,x0,x1,y0,y1,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(X(x0),Y(y1),(x1-x0)*p,(y1-y0)*H/3.05,r);g.fill()};
  A.fillStyle=css(S.up);A.fillRect(0,0,W,H);O.fillStyle=rough;O.fillRect(0,0,W,H);E.fillStyle='#000';E.fillRect(0,0,W,H);
  if(k==1500){A.fillStyle='#b4b0a4';A.fillRect(0,0,W,Y(3.05))}else if(k==1700){A.fillStyle='#b9b8b2';A.fillRect(0,0,W,Y(3.05))}
  if(k==1800){box(A,-1.6,1.6,1.12,1.60,0,css(S.low));box(O,-1.6,1.6,1.12,1.60,0,'rgb(0,90,20)');const g='#3c3a41';box(A,-1.6,1.6,1.72,3.056,0,g);box(O,-1.6,1.6,1.72,3.056,0,'rgb(0,96,40)');A.fillStyle='rgba(16,15,18,.8)';A.fillRect(0,Y(3.062),W,4)}
  else{A.fillStyle=css(S.low);A.fillRect(0,Y(S.split),W,H)}
  // road grime toward the bottom
  const gr=A.createLinearGradient(0,Y(1.5),0,H);gr.addColorStop(0,'rgba(30,22,16,0)');gr.addColorStop(1,'rgba(30,22,16,.5)');A.fillStyle=gr;A.fillRect(0,Y(1.5),W,H);
  const r=N.r*p*.95;if(k==1200){A.fillStyle='#8f8d81';A.fillRect(0,0,W,Y(3.045));A.fillStyle='rgba(20,16,12,.55)';A.fillRect(0,Y(3.05),W,5);/* the door stands a little back */for(const x of[-.40,.40]){A.fillStyle='rgba(12,9,7,.75)';A.fillRect(X(x)-4,Y(3.0),8,H)}A.fillStyle='rgba(70,60,45,.16)';for(let i=0;i<26;i++){const x=(i*389)%1024;A.fillRect(x,Y(1.95)+(i*67)%130,2+i%3,60+(i*53)%170)}}
  // dirt and rust under the lamps, the gutter and the windows
  runs(A,X,Y,p,[[-1.45,1.45,3.05],[-1.3,1.3,N.w[2]-.05],[-1.45,1.45,3.44]],{n:k==1500?120:k==1700?90:k==1200?80:50,rgb:k==1800?'40,38,36':'86,56,30',a:k==1800?.14:.26,l:.34,seed:k});for(const s of[-1,1])runs(A,X,Y,p,[[s*N.m[0]-.05,s*N.m[0]+.05,3.17]],{n:10,rgb:k==1800?'50,46,42':'92,52,24',a:.34,l:.16,seed:k+s});
  const FW=[[-N.w[1],-N.w[0],N.w[2],N.w[3],r],[N.w[0],N.w[1],N.w[2],N.w[3],r]],FD=[-N.d[0],N.d[0],N.d[1],N.d[2],r*.8];
  for(const q of[...FW,FD]){const o=.028;box(A,q[0]-o,q[1]+o,q[2]-o,q[3]+o,r+8,'#0a0a0b');box(A,q[0],q[1],q[2],q[3],q[4],'#10181b');box(O,q[0]-o,q[1]+o,q[2]-o,q[3]+o,r+8,'rgb(0,140,0)');box(O,q[0],q[1],q[2],q[3],q[4],'rgb(0,8,100)')}
  cabGlow(E,X,Y,p,FW,.8);const g=E.createLinearGradient(0,Y(N.d[2]),0,Y(N.d[1]));g.addColorStop(0,'#4c493e');g.addColorStop(1,'#13120e');box(E,...FD,g);
  if(k==1500||k==1800)exitSign(A,E,X,Y,p,0,N.d[2]-.075,k==1800?.19:.17);if(k!=1200){sticker(A,X,Y,p,-.02,N.d[1]+.075,.15,.066,'#b3202a',['NO RIDING','BETWEEN CARS']);sticker(A,X,Y,p,.095,N.d[1]+.075,.06,.066,'#e6e6e2',['','T'],'#222')}
  if(k==1700)sticker(A,X,Y,p,-1.02,1.225,.075,.10,'#d9b21c',['CAUTION','LAMP','HOT'],'#1a1a1a');if(k==1500)sticker(A,X,Y,p,-1.30,1.22,.07,.12,'#d8d6cd',['CAR','1504','SEE','LOG'],'#333');
  box(A,-N.s[0]-.01,N.s[0]+.01,N.s[1]-.01,N.s[2]+.01,k==1800?10:26,'#0a0a0a');if(S.sign=='led'){const l=ledTexture(dest,640,140,20).image;E.drawImage(l,X(-.53),Y(3.36),1.06*p,.22*H/3.05)}else{box(E,-.47,.47,3.13,3.34,16,k==1200?'#100d06':'#2a2418');E.fillStyle=k==1200?'#f0c02c':'#fff1cf';E.font='700 46px Helvetica,Arial';E.textAlign='center';E.fillText(dest,X(0),Y(3.18))}
  {const[c,f,x,y]={1200:['#b9b6a8',26,-1.0,2.83],1500:['#27324e',28,-1.075,3.18],1700:['#17181c',31,-.90,2.955],1800:['#eef0ef',36,-1.16,3.115]}[k];A.fillStyle=c;A.font=`700 ${f}px Helvetica,Arial`;A.textAlign='center';A.fillText('0'+num,X(x),Y(y))}
  const dim=mode=>{const[d,D]=cv(W/2,H/2);D.scale(.5,.5);D.fillStyle='#000';D.fillRect(0,0,W,H);endGlow(D,X,Y,p,[...FW,FD],mode=='pax'?.5:.8,mode,k==1200?'#4a2a12':'#4a0d10');if(mode=='cab')D.drawImage(e,0,0,W,Y(3.10),0,0,W,Y(3.10));return ctex(d)};
  return{map:ctex(a),em:ctex(e),orm:new T.CanvasTexture(o),cab:dim('cab'),pax:PX[k]??=dim('pax')};
}
const PX={};
export function makeLegacy(track,{series=1500,dest='ALEWIFE',cars=6,first=series,seed=3,kx=1,kz=1}={}){
  const POW={value:1},DZ=doorsOf(series),BEN=series==1800?BEN4:BEN3,S=SPEC[series],B=body(series),X=tx(),sh=shared(),U=dynU(),root=new T.Group(),P=(m,o)=>patch(m,U,o),st=o=>P(new T.MeshStandardMaterial(o)),list=[],r=rng(seed*17);
  const mt={b:st({...(series==1800?X.brush:{}),metalness:S.met,roughness:series==1800?1:S.ro,normalScale:new T.Vector2(.35,.35),vertexColors:true}),blk:st({roughness:.55,metalness:.15,vertexColors:true}),gls:dayGlass(st({depthWrite:false,color:0x1a2322,roughness:.03,transparent:true,opacity:.42,side:T.DoubleSide,envMapIntensity:1.6})),
    inn:P(new T.MeshStandardMaterial({roughness:.7,vertexColors:true,envMapIntensity:.1}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+WORN).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=aged(diffuseColor.rgb,vOP,'+(series==1200?'.7':series==1500?'1.':series==1700?'.85':'.62')+');'+(series==1200?'\n{float br=diffuseColor.r/max(.001,diffuseColor.b),wd=smoothstep(2.6,3.4,br)*step(1.18,vOP.y);vec3 g=vec3((vOP.z+20.)*34.+(vOP.x+20.)*21.,vOP.y*1.3,3.);float a=wn(g)*.55+wn(g*vec3(2.7,1.6,1.))*.45;diffuseColor.rgb*=mix(1.,.58+.92*a,wd);}':'')).replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*.30*uPow;').replace('#include <common>','#include <common>\nuniform float uPow;');s.uniforms.uPow=POW}),fab:P(new T.MeshStandardMaterial({map:fabric(series),roughness:.92,vertexColors:true,envMapIntensity:.1}),s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*.32*uPow; /*fabric*/').replace('#include <common>','#include <common>\nuniform float uPow;');s.uniforms.uPow=POW}),lit:new T.MeshBasicMaterial({vertexColors:true}),
    und:st({color:0x1c1a18,roughness:.85,metalness:.25,vertexColors:true}),whl:st({color:0xa5a3a0,roughness:.35,metalness:.9,vertexColors:true}),roof:st({map:S.ribs?X.ribs.map:null,normalMap:S.ribs?X.ribs.normalMap:null,color:S.roof0,roughness:.6,metalness:series==1800?.7:.1,vertexColors:true}),chr:st({roughness:.38,metalness:.7,vertexColors:true}),
    scr:new T.MeshBasicMaterial({map:ledTexture(dest)}),head:new T.MeshBasicMaterial({color:new T.Color(9,8,6)}),tailOn:new T.MeshBasicMaterial({color:new T.Color(2.5,.030,.022)}),off:st({color:0x8a857a,roughness:.2,metalness:.3}),redOff:st({color:0x5a0c0a,roughness:.25}),/* the red lamps of the leading car burn as well, a little duller (the user's videos) */markOn:new T.MeshBasicMaterial({color:new T.Color(1.7,.020,.018)})};mt.scr.color.setScalar(1.8);
  // 1500s: rust that runs down from every seam and up from the floor
  if(series==1500||series==1200)mt.b=P(new T.MeshStandardMaterial({metalness:S.met,roughness:S.ro+.12,vertexColors:true}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRu=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRu;float rh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vec2(vRu.z+20.+sign(vRu.x)*3.7+vRu.x*.3,vRu.y);float run=rn(vec2(q.x*7.,q.y*.9))*.6+rn(vec2(q.x*19.,q.y*1.7))*.4,seam=smoothstep(1.25,.95,q.y)+.55*smoothstep(1.55,1.90,q.y)*(1.-smoothstep(1.90,1.96,q.y))+.6*smoothstep(2.75,3.05,q.y);
float ru=smoothstep(.50,.76,run*.72+seam*.30+.10*rn(q*2.3)),pit=smoothstep(.63,.74,rn(q*vec2(3.1,4.3))*.6+rn(q*11.)*.4)*.8;ru=max(ru,pit*smoothstep(2.2,1.0,q.y));diffuseColor.rgb*=1.-.26*rn(q*vec2(1.3,.8));${series==1200?'if(q.y<1.90&&q.y>.98)diffuseColor.rgb*=.90+.22*rn(vec2(q.x*2.3,q.y*9.))-.10*smoothstep(.55,.9,rn(q*vec2(26.,31.)));':''}diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.13,.045,.018),vec3(.26,.105,.035),rn(q*17.)),ru*${series==1200?'.55':'.86'});}`)});
  if(mt.b.onBeforeCompile&&series<=1500)mt.b.customProgramCacheKey=()=>series==1200?'rust12':'rust';
  // years outdoors, worked out per pixel: brake dust along the skirt, streaks under the roof edge, sheet metal that is never quite flat
  wear(mt.b,series<=1500?.75:series==1800?.95:.85,.45);wear(mt.blk,.5,.45);wear(mt.roof,.9,.45);wear(mt.chr,.45,.45);
  mt.inn.customProgramCacheKey=()=>'innw'+series;mt.fab.customProgramCacheKey=()=>'fab';mt.stl=P(new T.MeshStandardMaterial({roughness:.3,metalness:.35,vertexColors:true,envMapIntensity:.4}),railShader);mt.stl.customProgramCacheKey=()=>'rail';
  const f=face(series,dest,first);mt.mask=st({map:f.map,roughnessMap:f.orm,metalnessMap:f.orm,roughness:1,metalness:1,emissiveMap:f.em,emissive:0xffffff,emissiveIntensity:1.8});for(const[k,m]of[['maskC',f.cab],['maskP',f.pax]])mt[k]=st({map:f.map,roughnessMap:f.orm,metalnessMap:f.orm,roughness:1,metalness:1,emissiveMap:m,emissive:0xffffff,emissiveIntensity:1.8});
  const rm=P(new T.MeshStandardMaterial({roughness:.8,envMapIntensity:.1}),s=>{personShader(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vP*.42*uPow;').replace('#include <common>','#include <common>\nuniform float uPow;');s.uniforms.uPow=POW});
  for(let i=0;i<cars;i++){const c=new T.Group(),inner=new T.Group(),flip=i%2==1,q=c.userData;inner.scale.set(kx,1,kz);q.flip=flip;if(flip)inner.rotation.y=Math.PI;c.add(inner);const add=(g,m,p=inner,s=true)=>{if(!g.attributes.position.count)return;const e=new T.Mesh(g,m);e.castShadow=s;e.receiveShadow=true;p.add(e);return e};
    for(const k of['b','blk','inn','fab','stl','chr','roof']){const e=add(B[k],mt[k]);if(e)e.name=k}add(sh.und,mt.und);add(sh.whl,mt.whl);for(const[g,m]of[[B.lit,mt.lit],[endPanes(series,i,{z0:-8.45,z1:HL-.38,a:[.92,.56,2.12,2.88],b:[.88,.56,2.04,2.80],shape:series==1200?leaned:undefined}),endMat(series)],[B.card,cardMaterial()],series==1800&&[B.scr,mt.scr]].filter(Boolean)){const e=add(g,m,inner,false);if(e)e.name='trimmings'}add(B.gls,mt.gls,inner,false).renderOrder=4;add(B.mask,i?mt.maskC:mt.mask);add(B.mask,mt.maskP).rotation.y=Math.PI;
    add(B.head,i==0?mt.head:mt.off,inner,false);add(B.tail,i==cars-1&&flip?mt.tailOn:i?mt.redOff:mt.markOn,inner,false);
    q.leaves={};for(const s of[-1,1])q.leaves[s]=[0,1].map(k=>{const g=new T.Group();inner.add(g);B.leaves[s][k].forEach((x,j)=>{const m=add(x,[mt.b,mt.blk,mt.gls][j],g,j==0);if(j==2)m.renderOrder=4});return g});
    const[pc,pg]=cv(256,420);pg.font='700 60px Helvetica,Arial';pg.textAlign='center';pg.fillStyle=series==1200?'#a8322a':'#141414';pg.fillText('0'+(first+i),128,60);const pt=ctex(pc),pm=st({map:pt,transparent:true,roughness:.4}),[lc,lg]=cv(256,256);tlogo(lg,128,128,120,'#111',series==1800?'#c9ccce':'#f0eee6');const lm=st({map:ctex(lc),transparent:true,roughness:.4});
    for(const s of[-1,1]){const n=add(new T.PlaneGeometry(.5,.82),pm,inner,false);n.position.set(s*1.532,2.58,series==1800?-7.72:-7.62);n.position.y=series==1800?2.35:2.63;n.rotation.y=s*Math.PI/2;n.renderOrder=2;const t=add(new T.PlaneGeometry(.56,.56),lm,inner,false);t.position.set(s*(series==1200?1.528:1.562),series==1800?2.25:series==1200?2.42:1.42,series==1800?-8.4:series==1200?-8.385:-7.62);if(series==1200)t.scale.setScalar(.86);t.rotation.y=s*Math.PI/2;t.renderOrder=2;if(series==1200)for(const e of[n,t]){const y=e.position.y;e.position.x=s*(1.516*lean(y)+.012);e.rotateOnWorldAxis(new T.Vector3(0,0,1),s*Math.atan(-leanD(y)*1.516))}}
    ride(inner,rm,r,seats(BEN),seed*90+i*7,i==2,seatAt(series),6,1.115,.895,poleZ(BEN.benches,series==1800?1:0));
    root.add(c);list.push(c)}
  return{group:root,cars:list,...rig(track,list,U,DZ,.60,{x:series==1200?1.28:1.385,top:2.985,style:0,dw:DW},kz,series==1200),wreck:series==1200,holiday(on){if(on&&!root.userData.x)root.userData.x=string(list,{old:true,kx,kz,bow:SPEC[series].bow*kz,w:y=>1.51*kx*(series==1200?lean(y):1)});root.userData.x?.set(on)},twinkle(t){root.userData.x?.tick(t)},// the lights inside: 1 on, near 0 out
    power(k){if(POW.value==k)return;POW.value=k;mt.lit.color.setScalar(k)},len:cars*(CAR*kz+GAP)-GAP,series,mats:mt};
}
