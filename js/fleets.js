import * as T from 'three';
import{Builder,M,rng}from './geo.js';
import{patch,dynU}from './light.js';
import{crowdMesh,personShader}from './people.js';
import{CAR,GAP,cv,ctex,rr,tlogo,ledTexture,shared,tx,rig,ride,poleZ,ring as frame,cabGlow,string}from './train.js';
import{junkTex,junkGeometry}from './junk.js';
import{wear}from'./beacon/wear.js';import{cabin,cardMaterial,seats,fabric,railShader}from './interior.js';
// The older Red Line cars, each modelled from photos:
//  1500/1600 Pullman-Standard 1969 · 1700 UTDC 1987 · 1800 Bombardier 1993
const HL=CAR/2,lin=h=>new T.Color(h).toArray(),mul=(c,k)=>c.map(v=>v*k);
const DZ=[-5.9,.4,6.7],DW=.64,Y0=1.02,Y1=2.98;
const SPEC={
  // Orange Line, Hawker Siddeley 1979: only ever seen from outside, in the opening (js/montage.js), so its inside is left plain
  1200:{prof:[[.86,1.48],[1.0,1.51],[1.5,1.52],[1.9,1.52],[2.6,1.505],[3.06,1.46]],roof:[[1.46,3.06],[1.42,3.2],[1.31,3.35],[1.08,3.48],[.77,3.57],[.4,3.62],[0,3.63]],split:1.90,up:0xdcdbd4,low:0xd95a10,met:.05,ro:.36,roof0:0xa9a8a2,ribs:false,sign:'roll',bow:.15,win:[2.02,2.86],rad:.14,name:'0',gate:0xa7a6a2},
  1500:{prof:[[.86,1.48],[1.0,1.53],[1.5,1.55],[1.9,1.55],[2.6,1.53],[3.02,1.47]],roof:[[1.47,3.02],[1.42,3.17],[1.28,3.35],[1.05,3.49],[.75,3.59],[.4,3.65],[0,3.67]],split:1.84,up:0xe6e2d6,low:0xa8141e,met:.05,ro:.42,roof0:0xa9a79f,ribs:true,sign:'roll',bow:.20,win:[1.98,2.84],rad:.10,name:'0',gate:0x8d8a84},
  1700:{prof:[[.86,1.50],[1.0,1.52],[1.5,1.525],[1.9,1.525],[2.6,1.515],[3.06,1.48]],roof:[[1.48,3.06],[1.44,3.2],[1.33,3.35],[1.1,3.48],[.78,3.57],[.4,3.62],[0,3.63]],split:1.88,up:0xf0efe9,low:0xc0161f,met:.05,ro:.3,roof0:0x9b9b97,ribs:false,sign:'roll',bow:.13,win:[1.99,2.88],rad:.16,name:'0',gate:0xa7a6a2},
  1800:{prof:[[.86,1.50],[1.0,1.52],[1.5,1.525],[1.9,1.525],[2.6,1.515],[3.06,1.48]],roof:[[1.48,3.06],[1.44,3.2],[1.34,3.34],[1.12,3.47],[.8,3.56],[.4,3.61],[0,3.62]],split:1.56,up:0xc9ccce,low:0xa6171d,met:.78,ro:.34,roof0:0xc4c7c9,ribs:true,sign:'led',bow:.13,win:[1.96,2.88],rad:.13,name:'0',gate:0xc8cacc},
};
const WINS=[[-9.15,.98],[-7.62,.98],[-3.42,.98],[-2.08,.98],[2.88,.98],[4.22,.98],[8.35,.80],[9.45,.80]];
const BEN={benches:[[-2.75,4.75],[3.55,4.75],[8.82,2.55]]},IN={
  1500:{style:0,seat:[1,1,1],shell:[.30,.30,.28],wall:[.235,.24,.235],trim:[.19,.195,.19],pole:[.55,.55,.55],lamp:.95,lw:.24,glow:[1.55,1.5,1.25],mid:[.26,.265,.26]},
  1700:{style:0,led:1,seat:[1,1,1],shell:[.34,.34,.33],wall:[.275,.28,.275],trim:[.22,.225,.22],pole:[.58,.58,.58],lamp:.95,lw:.24,glow:[1.6,1.55,1.35],mid:[.29,.295,.29]},
  1800:{style:1,led:1,seat:[1,1,1],shell:[.42,.40,.33],wall:[.38,.36,.285],trim:[.26,.25,.21],sill:[.36,.34,.27],pole:[.58,.58,.58],lamp:.92,lw:.36,glow:[1.6,1.58,1.42],mid:[.17,.165,.145]}};
// years of shoes, hands and leaks: scuffed floors, dirt low on the walls, streaks down the panels
const WORN=`varying vec3 vOP;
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
const cache={};
function body(k){
  if(cache[k])return cache[k];const S=SPEC[k],F=-HL,pr=S.prof,fx=y=>{for(let i=1;i<pr.length;i++)if(y<=pr[i][0]){const[a,A]=pr[i-1],[b,B]=pr[i];return A+(B-A)*Math.max(0,(y-a)/(b-a))}return pr[pr.length-1][1]};
  const up=lin(S.up),low=lin(S.low),blkC=[.012,.012,.013],col=y=>y<.98&&k!=1800?mul(low,.8):k==1800?(y<.98?mul(up,.8):y<S.split-.06?low:y<S.split?[.8,.8,.78]:up):y<S.split?low:up;
  const b=new Builder(),blk=new Builder(),gls=new Builder(),inn=new Builder(),lit=new Builder(),chr=new Builder(),roof=new Builder(),scr=new Builder(),card=new Builder(),fab=new Builder(),stl=new Builder(),[wa,wb]=S.win;
  // side skin with real openings
  const zs=[F+.42,HL-.1];for(const d of DZ)zs.push(d-DW,d+DW);for(const[c,w]of WINS)zs.push(c-w/2,c+w/2);zs.sort((p,q)=>p-q);
  const ys=[.86,.98,Y0,1.3,S.split-.06,S.split,wa,2.4,wb,Y1,pr[pr.length-1][0]].sort((p,q)=>p-q),inD=z=>DZ.some(d=>Math.abs(z-d)<DW),inW=z=>WINS.some(([c,w])=>Math.abs(z-c)<w/2);
  for(const s of[-1,1])for(let i=0;i<zs.length-1;i++)for(let j=0;j<ys.length-1;j++){const a=zs[i],c=zs[i+1],y0=ys[j],y1=ys[j+1],zc=(a+c)/2,yc=(y0+y1)/2;if(c-a<.002||y1-y0<.002)continue;if(inD(zc)&&yc>Y0&&yc<Y1||inW(zc)&&yc>wa&&yc<wb)continue;
    const x0=fx(y0)*s,x1=fx(y1)*s,q=[[x0,y0,a],[x0,y0,c],[x1,y1,c],[x1,y1,a]],uv=[a*.5,y0*.5,c*.5,y0*.5,c*.5,y1*.5,a*.5,y1*.5];s<0?b.quad(...q,uv,col(yc)):b.quad(q[1],q[0],q[3],q[2],[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],col(yc))}
  for(const s of[-1,1]){b.box(.05,.045,CAR-.6,M(s*(fx(3)+.005),3.0,.15),mul(up,.9));b.box(.03,.05,CAR-.6,M(s*1.5,.88,.15),mul(col(.9),.8));if(k==1800)for(const y of[1.02,1.1])b.box(.014,.018,CAR-.7,M(s*(fx(y)+.004),y,.15),mul(up,.9));
    WINS.forEach(([c,w],i)=>{const e=.04,o=rr(-w/2-e,w/2+e,wa-e,wb+e,S.rad+.03);o.holes.push(rr(-w/2+.03,w/2-.03,wa+.03,wb-.03,S.rad,T.Path));const yc=(wa+wb)/2;blk.add(new T.ExtrudeGeometry(o,{depth:.03,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:6}),M(s*(fx(yc)-.014),0,c,s*Math.PI/2),blkC);
      gls.add(new T.PlaneGeometry(w-.02,wb-wa-.02),M(s*(fx(yc)-.006),yc,c,s*Math.PI/2));if(i==0&&k!=1700)blk.box(.03,wb-wa,.04,M(s*fx(yc),yc,c),k==1800?[.03,.03,.03]:[.35,.35,.34]);if(i==1&&k==1800||i==2&&k==1800)scr.add(new T.PlaneGeometry(w-.16,.18),M(s*(fx(yc)-.03),wb-.13,c,s*Math.PI/2))});
    for(const d of DZ){for(const e of[-1,1])blk.box(.1,Y1-Y0,.045,M(s*1.47,(Y0+Y1)/2,d+e*(DW-.01)),blkC);blk.box(.1,.04,DW*2,M(s*1.45,Y1-.01,d),blkC);b.box(.14,.03,DW*2,M(s*1.47,Y0,d),[.5,.5,.5])}}
  // sliding leaves with narrow round-cornered windows
  const leaf=(s,e)=>{const q=new Builder(),g=new Builder(),n=new Builder();for(const d of DZ){const c=d+e*(DW/2-.003),W=DW-.012,sh=(y0,y1,h)=>{const o=rr(-W/2,W/2,y0,y1,.012);if(h)o.holes.push(rr(-.17,.17,1.98,2.80,.085,T.Path));return new T.ExtrudeGeometry(o,{depth:.03,bevelEnabled:false,curveSegments:6})},m=M(s*1.452,0,c,s*Math.PI/2),sp=k==1800?S.split:S.split;q.add(sh(Y0+.02,sp,false),m,low);q.add(sh(sp,Y1-.02,true),m,up);
      const f=rr(-.195,.195,1.955,2.825,.1);f.holes.push(rr(-.155,.155,1.995,2.785,.075,T.Path));n.add(new T.ExtrudeGeometry(f,{depth:.01,bevelEnabled:false,curveSegments:6}),M(s*1.482,0,c,s*Math.PI/2),blkC);n.box(.034,Y1-Y0-.05,.02,M(s*1.468,(Y0+Y1)/2,d+e*.011),blkC);g.add(new T.PlaneGeometry(.34,.82),M(s*1.47,2.39,c,s*Math.PI/2))}return[q,n,g].map(x=>x.geometry())};
  const leaves={};for(const s of[-1,1])leaves[s]=[leaf(s,-1),leaf(s,1)];
  // roof, with vent boxes on the Pullmans and long shallow units on the later cars
  {const pts=[...S.roof.map(([x,y])=>[-x,y]),...S.roof.slice(0,-1).reverse()],z0=F+.42,z1=HL-.1;let u=0;for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=S.ribs?(k==1800?2.4:3.2):60;roof.quad([p[0],p[1],z1],[q[0],q[1],z1],[q[0],q[1],z0],[p[0],p[1],z0],[0,u/n,0,(u+l)/n,8,(u+l)/n,8,u/n]);u+=l}
    if(k==1500)for(let z=-7.5;z<9;z+=3)roof.box(.55,.10,1.1,M(0,3.69,z),[.8,.8,.8]);else for(const z of[-5,5.4]){roof.box(1.3,.12,3.2,M(0,3.65,z),[.85,.85,.85]);for(let i=0;i<9;i++)roof.box(1.0,.02,.1,M(0,3.72,z-1.3+i*.32),[.2,.2,.2])}
    for(const s of[-1,1])for(let z=-8.8;z<9.5;z+=5.2)for(let i=0;i<4;i++)blk.box(.012,.035,.26,M(s*(k==1500?1.40:1.41),3.21,z+i*.3,0,0,s*.6),blkC)}
  // cab end
  const O=(kx,ky=kx)=>{const p=[],add=(x,y)=>p.push([x*kx,2.2+(y-2.2)*ky]),L=[];pr.forEach(([y,x],i)=>{if(i&&pr[i-1][0]<S.split&&y>=S.split)L.push([S.split-.004,fx(S.split)],[S.split+.004,fx(S.split)]);L.push([y,x])});for(const[y,x]of L)add(-x,y);for(const[x,y]of S.roof.slice(1))add(-x,y);for(const[x,y]of S.roof.slice(0,-1).reverse())add(x,y);for(const[y,x]of L.slice().reverse())add(x,y);return p};
  const zf=x=>F+.05+S.bow*Math.pow(Math.abs(x)/1.55,2.6),ring=[[1,F+.42],[1.0,F+.26],[.992,F+.14],[.972,F+.065],[.945,F+.05]].map(([q,z])=>O(q,q<1?1-(1-q)*.8:q).map(([x,y])=>[x,y,z+S.bow*Math.pow(Math.abs(x)/1.55,2.6)*(z<F+.3?1:0)])),n=ring[0].length;
  {const P=[],I=[],C=[],U=[];ring.forEach((o,i)=>o.forEach((q,j)=>{P.push(...q);U.push(j/n,i/6);C.push(...(q[1]>pr[pr.length-1][0]+.06?mul(up,k==1200?.60:k==1500?.72:.8):col(2.2+(ring[0][j][1]-2.2))))}));for(let i=0;i<ring.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,c=a+n;I.push(a,a+1,c,a+1,c+1,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const at=b.p.length/3;b.add(g,M());for(let i=0;i<C.length;i++)b.c[at*3+i]=C[i]}
  const mask=(()=>{const o=O(.946,.957),p=[],u=[],ix=[],R=10,cy=2.05,c=o.concat([o[0]]),m=c.length;for(let r=0;r<=R;r++)for(const[x0,y0]of c){const t=r/R,x=x0*t,y=cy+(y0-cy)*t;p.push(x,y,zf(x));u.push(.5-x/3.12,(y-.75)/3.05)}for(let r=0;r<R;r++)for(let j=0;j<m-1;j++){const a=r*m+j,q=a+m;ix.push(a,a+1,q,a+1,q+1,q)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];q.setIndex(ix);q.computeVertexNormals();return q})();
  const on=(x,y,d=.02)=>M(x,y,zf(x)-d),head=new Builder(),tail=new Builder(),G=lin(S.gate);
  {const r=k==1500?.09:.14,f=blkC;if(k==1200){for(const g of[-1,1])frame(blk,zf,g>0?.50:-1.385,g>0?1.385:-.50,1.955,2.925,.15,.045,.03,f);frame(blk,zf,-.20,.20,1.97,2.90,.07,.04,.02,f)}else{for(const g of[-1,1])frame(blk,zf,g>0?.545:-1.335,g>0?1.335:-.545,1.975,2.875,r,.05,.024,f);frame(blk,zf,-.205,.205,1.935,2.865,r*.8,.045,.028,f)}frame(k==1800||k==1200?blk:chr,zf,-.50,.50,3.125,3.345,.08,.03,.02,k==1800?blkC:[.35,.35,.34]);
    // the Pullmans' front windows sit in riveted aluminium
    if(k==1500){const A=[.62,.61,.58];for(const g of[-1,1]){const x0=g>0?.545:-1.335,x1=x0+.79;frame(chr,zf,x0-.045,x1+.045,1.93,2.92,r+.04,.035,.014,A);for(let i=0;i<8;i++)for(const y of[1.905,2.945])chr.add(new T.SphereGeometry(.009,6,4),on(x0+.06+i*.096,y,.012),A);for(let i=0;i<9;i++)for(const x of[x0-.07,x1+.07])chr.add(new T.SphereGeometry(.009,6,4),on(x,2.02+i*.10,.012),A)}}
    // door hinges, latch, builder's seams and the step under the door
    for(const y of[1.35,2.0,2.75])blk.box(.05,.13,.03,on(-.40,y,.02),[.25,.25,.24]);chr.box(.04,.12,.04,on(.30,1.72,.03),[.7,.7,.7]);chr.box(.03,.03,.10,on(.30,1.70,.06),[.7,.7,.7]);blk.box(.80,.05,.10,on(0,1.02,.05),[.2,.2,.2]);if(k!=1800&&k!=1200)for(const y of[S.split,1.06])b.box(2.5,.022,.02,M(0,y,F+.10),mul(low,.75))}
  // the Orange Line's 1200s wear their lamps one above the other, in a square steel box low on each corner, behind a tall grab bar
  for(const s of k==1200?[-1,1]:[]){const x=s*1.0,A=[.40,.39,.34],B=[.30,.29,.255],z=zf(1)-.02;frame(chr,zf,s>0?.76:-1.24,s>0?1.24:-.76,1.17,1.80,.03,.05,.075,A);blk.box(.44,.59,.015,on(x,1.485,.004),[.10,.095,.085]);
    chr.add(new T.TorusGeometry(.115,.024,10,28),on(x,1.60,.03),[.62,.62,.60]);head.add(new T.SphereGeometry(.10,18,12),on(x,1.60,.01).multiply(new T.Matrix4().makeScale(1,1,.45)));chr.add(new T.TorusGeometry(.066,.013,8,22),on(x,1.325,.02),[.45,.45,.44]);tail.add(new T.SphereGeometry(.060,14,10),on(x,1.325,.01).multiply(new T.Matrix4().makeScale(1,1,.6)));
    chr.add(new T.TorusGeometry(.082,.018,8,24),on(s*.74,3.20,.03),[.30,.30,.28]);tail.add(new T.SphereGeometry(.074,16,12),on(s*.74,3.20,.01).multiply(new T.Matrix4().makeScale(1,1,.8)));
    chr.box(.085,1.20,.07,M(s*1.40,1.36,z-.15),B);for(const y of[.98,1.84]){chr.box(.075,.055,.22,M(s*1.40,y,z-.05),B);chr.box(.20,.055,.05,M(s*1.32,y,z-.15),B)}chr.box(.055,.95,.05,M(s*.66,1.36,z-.13),B);for(const y of[.95,1.80])chr.box(.05,.045,.18,M(s*.66,y,z-.05),B);
    chr.add(new T.CylinderGeometry(.013,.013,.95,8),on(s*.42,2.05,.05),[.55,.55,.53]);blk.box(.016,.62,.014,on(s*.86,2.62,.05).multiply(M(0,-.05,0,0,0,s*.42)),blkC);blk.box(.03,.5,.05,M(s*1.15,.62,F+.04),blkC);blk.box(.34,.03,.16,M(s*1.05,.38,F),blkC)}
  for(const s of k==1200?[]:[-1,1]){const hx=k==1500?.98:.86,hy=k==1800?1.34:1.42;chr.add(new T.TorusGeometry(.105,.02,10,28),on(s*hx,hy,.03),[.8,.8,.8]);head.add(new T.SphereGeometry(.09,18,12),on(s*hx,hy,.01).multiply(new T.Matrix4().makeScale(1,1,.4)));chr.add(new T.TorusGeometry(.068,.011,8,22),on(s*(hx-.24),hy,.02),[.55,.55,.55]);tail.add(new T.SphereGeometry(.062,14,10),on(s*(hx-.24),hy,.01).multiply(new T.Matrix4().makeScale(1,1,.5)));
    // marker lamps beside the destination sign
    const ml=k==1500?.098:k==1700?.082:.075;chr.add(new T.TorusGeometry(ml,.016,8,24),on(s*(k==1800?.86:.72),3.22,.03),[.6,.6,.6]);(k==1800?head:tail).add(new T.SphereGeometry(ml*.86,16,12),on(s*(k==1800?.86:.72),3.22,.01).multiply(new T.Matrix4().makeScale(1,1,k==1500?1:.6)));
    // passenger gates and grab rails
    const z=F-.24,g2=mul(G,.8);chr.box(.075,1.25,.06,M(s*1.24,1.60,z),G);chr.box(.075,.80,.05,M(s*.58,1.56,z+.02),G);for(const y of[1.22,1.56,1.90]){chr.box(.68,.055,.03,M(s*.91,y,z-.04),y==1.56?g2:G);chr.box(.36,.05,.03,M(s*1.41,y,z+.09,-s*.55),g2)}for(const y of[1.22,1.90]){chr.box(.045,.045,.28,M(s*1.24,y,z+.16),g2);chr.box(.045,.045,.24,M(s*.60,y,z+.14),g2)}
    chr.add(new T.CylinderGeometry(.013,.013,.8,8),on(s*.45,1.9,.05),[.7,.7,.7]);blk.box(.016,.55,.014,on(s*.80,2.62,.04).multiply(M(0,-.05,0,0,0,s*.5)),blkC);
    blk.box(.03,.5,.05,M(s*1.15,.62,F+.04),blkC);blk.box(.34,.03,.16,M(s*1.05,.38,F),blkC)}
  for(const x of[-.395,.395])blk.box(.022,2.0,.03,on(x,2.0,.0),mul(blkC,2));
  for(let i=0;i<3;i++){const q=new T.Shape();q.moveTo(-1.4,.25);q.quadraticCurveTo(0,-.36,1.4,.25);q.lineTo(1.4,.5);q.lineTo(-1.4,.5);blk.add(new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false,curveSegments:16}),M(0,.95-i*.08,F+.1,0,Math.PI/2),[.03,.03,.032])}
  chr.box(.52,.04,.34,M(0,.77,F-.22),[.4,.4,.39]);blk.box(.36,.15,.10,M(0,.32,F-.34),[.06,.055,.05]);for(let i=0;i<7;i++)blk.box(.022,.08,.02,M(-.12+i*.04,.32,F-.40),[.22,.17,.07]);blk.box(.09,.18,.10,M(-.2,.56,F-.45),[.13,.125,.12]);blk.add(new T.CylinderGeometry(.05,.05,.08,14),M(.18,.60,F-.46,0,Math.PI/2),[.2,.2,.2]);
  for(const q of[-1,1])for(const e of[0,.16]){blk.add(new T.TorusGeometry(.16+e*.3,.024,8,18,3.3),M(q*(.62+e),.60,F-.03,q*.4,0,Math.PI),[.03,.03,.032]);}
  blk.box(.42,.28,.7,M(0,.55,F),[.05,.05,.05]);blk.box(.55,.38,.14,M(0,.55,F-.36),[.09,.09,.09]);
  // plain end + interior: pale walls, long benches, fluorescent strips
  {const s=new T.Shape([...pr.map(([y,x])=>new T.Vector2(x,y)),...S.roof.slice(1).map(([x,y])=>new T.Vector2(x,y)),...S.roof.slice(0,-1).reverse().map(([x,y])=>new T.Vector2(-x,y)),...pr.slice().reverse().map(([y,x])=>new T.Vector2(-x,y))]);b.add(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),M(0,0,HL-.15),mul(up,.6));blk.box(.8,2,.06,M(0,2.05,HL-.09),blkC);for(const x of[-.5,.5])blk.box(.05,2.1,.3,M(x,2.05,HL),blkC)}
  inn.box(2.9,2.2,.05,M(0,2.05,-8.52),[.05,.05,.05]);inn.box(2.9,.05,CAR-1,M(0,1.12,.3),[.045,.045,.046]);inn.quad([-1.4,3.12,-9.2],[1.4,3.12,-9.2],[1.4,3.12,10.4],[-1.4,3.12,10.4],[0,0,0,0,0,0,0,0],[.60,.59,.54]);
  if(k==1200){for(const g of[-1,1]){lit.box(.24,.03,17.5,M(g*.6,3.08,.8),[.95,.93,.82]);inn.box(.46,.9,17.6,M(g*1.18,1.5,.8),[.34,.12,.04])}}else cabin(inn,lit,card,{x:1.385,cx:1.12,top:2.985,ceil:3.105,skin:fx,wins:WINS,wy:[wa,wb],rad:S.rad,doors:DZ,dw:DW,dy:Y1,z0:-8.45,z1:HL-.22,fab,stl,...BEN,...IN[k]});
  return cache[k]={b:b.geometry(),blk:blk.geometry(),gls:gls.geometry(),inn:inn.geometry(),lit:lit.geometry(),chr:chr.geometry(),roof:roof.geometry(),scr:scr.geometry(),card:card.geometry(),fab:fab.geometry(),stl:stl.geometry(),head:head.geometry(),tail:tail.geometry(),mask,leaves};
}
function face(k,dest,num){
  const S=SPEC[k],W=1024,H=1000,[a,A]=cv(W,H),[e,E]=cv(W,H),[o,O]=cv(W,H),X=x=>(x/3.12+.5)*W,Y=y=>H-(y-.75)/3.05*H,p=W/3.12,css=h=>'#'+h.toString(16).padStart(6,'0'),rough=k==1800?'rgb(0,96,185)':'rgb(0,'+(S.ro*255|0)+',12)';
  const box=(g,x0,x1,y0,y1,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(X(x0),Y(y1),(x1-x0)*p,(y1-y0)*H/3.05,r);g.fill()};
  A.fillStyle=css(S.up);A.fillRect(0,0,W,H);O.fillStyle=rough;O.fillRect(0,0,W,H);E.fillStyle='#000';E.fillRect(0,0,W,H);
  if(k==1500){A.fillStyle='#a8a59b';A.fillRect(0,0,W,Y(3.03))}else if(k==1700){A.fillStyle='#b9b8b2';A.fillRect(0,0,W,Y(3.05))}
  if(k==1800){box(A,-1.6,1.6,1.10,1.66,0,css(S.low));box(O,-1.6,1.6,1.10,1.66,0,'rgb(0,90,20)');A.fillStyle='#e8e8e4';A.fillRect(0,Y(1.69),W,9);A.fillRect(0,Y(1.12),W,7);box(A,-1.42,1.42,1.76,2.98,26,'#1b1c1e');box(O,-1.42,1.42,1.76,2.98,26,'rgb(0,90,20)')}
  else{A.fillStyle=css(S.low);A.fillRect(0,Y(S.split),W,H)}
  // road grime toward the bottom
  const gr=A.createLinearGradient(0,Y(1.5),0,H);gr.addColorStop(0,'rgba(30,22,16,0)');gr.addColorStop(1,'rgba(30,22,16,.5)');A.fillStyle=gr;A.fillRect(0,Y(1.5),W,H);
  const r=k==1500?30:46,wy=[1.95,2.90];if(k==1200){A.fillStyle='#8f8d81';A.fillRect(0,0,W,Y(3.045));A.fillStyle='rgba(20,16,12,.55)';A.fillRect(0,Y(3.05),W,5);/* the door stands a little back */for(const x of[-.40,.40]){A.fillStyle='rgba(12,9,7,.75)';A.fillRect(X(x)-4,Y(3.0),8,H)}A.fillStyle='rgba(70,60,45,.16)';for(let i=0;i<26;i++){const x=(i*389)%1024;A.fillRect(x,Y(1.95)+(i*67)%130,2+i%3,60+(i*53)%170)}}
  for(const q of k==1200?[[-1.39,-.495,1.95,2.93],[.495,1.39,1.95,2.93],[-.20,.20,1.97,2.90]]:[[-1.36,-.52,...wy],[.52,1.36,...wy],[-.22,.22,1.92,2.88]]){box(A,q[0]-.035,q[1]+.035,q[2]-.035,q[3]+.035,r+8,'#0a0a0b');box(A,...q,r,'#10181b');box(O,q[0]-.035,q[1]+.035,q[2]-.035,q[3]+.035,r+8,'rgb(0,140,0)');box(O,...q,r,'rgb(0,8,100)')}
  cabGlow(E,X,Y,p,k==1200?[[-1.385,-.50,1.955,2.925,r],[.50,1.385,1.955,2.925,r]]:[[-1.335,-.545,1.975,2.875,r],[.545,1.335,1.975,2.875,r]],.8);const g=E.createLinearGradient(0,Y(2.88),0,Y(1.92));g.addColorStop(0,'#4c493e');g.addColorStop(1,'#13120e');box(E,-.205,.205,1.935,2.865,r,g);if(k!=1200){box(E,-.17,.17,2.94,3.01,3,'#0d6a30');box(A,-.19,.19,2.92,3.03,4,'#07140b')}
  box(A,-.52,.52,3.11,3.36,26,'#0a0a0a');if(S.sign=='led'){const l=ledTexture(dest,640,140,20).image;E.drawImage(l,X(-.47),Y(3.34),.94*p,.21*H/3.05)}else{box(E,-.47,.47,3.13,3.34,16,k==1200?'#100d06':'#2a2418');E.fillStyle=k==1200?'#f0c02c':'#fff1cf';E.font='700 46px Helvetica,Arial';E.textAlign='center';E.fillText(dest,X(0),Y(3.18))}
  A.fillStyle=k==1800?'#1b1c1e':'#121212';A.font='700 34px Helvetica,Arial';A.textAlign='center';if(k==1200){A.fillStyle='#b9b6a8';A.font='700 26px Helvetica,Arial'}A.fillText('0'+num,X(k==1200?-1.0:-1.12),Y(k==1200?2.83:3.02));
  return{map:ctex(a),em:ctex(e),orm:new T.CanvasTexture(o)};
}
const JK={};
export function makeLegacy(track,{series=1500,dest='ALEWIFE',cars=6,first=series,seed=3}={}){
  const POW={value:1},S=SPEC[series],B=body(series),X=tx(),sh=shared(),U=dynU(),root=new T.Group(),P=(m,o)=>patch(m,U,o),st=o=>P(new T.MeshStandardMaterial(o)),list=[],r=rng(seed*17);
  const mt={b:st({...(series==1800?X.brush:{}),metalness:S.met,roughness:series==1800?1:S.ro,normalScale:new T.Vector2(.35,.35),vertexColors:true}),blk:st({roughness:.55,metalness:.15,vertexColors:true}),gls:st({depthWrite:false,color:0x1a2322,roughness:.03,transparent:true,opacity:.42,side:T.DoubleSide,envMapIntensity:1.6}),
    inn:P(new T.MeshStandardMaterial({roughness:.7,vertexColors:true,envMapIntensity:.1}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+WORN).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=aged(diffuseColor.rgb,vOP,'+(series==1500?'1.':series==1700?'.85':'.62')+');').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*.30*uPow;').replace('#include <common>','#include <common>\nuniform float uPow;');s.uniforms.uPow=POW}),fab:P(new T.MeshStandardMaterial({map:series==1200?null:fabric(series),roughness:.92,vertexColors:true,envMapIntensity:.1}),s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*.32*uPow; /*fabric*/').replace('#include <common>','#include <common>\nuniform float uPow;');s.uniforms.uPow=POW}),lit:new T.MeshBasicMaterial({vertexColors:true}),
    und:st({color:0x1c1a18,roughness:.85,metalness:.25,vertexColors:true}),whl:st({color:0xa5a3a0,roughness:.35,metalness:.9,vertexColors:true}),roof:st({map:S.ribs?X.ribs.map:null,normalMap:S.ribs?X.ribs.normalMap:null,color:S.roof0,roughness:.6,metalness:series==1800?.7:.1,vertexColors:true}),chr:st({roughness:.38,metalness:.7,vertexColors:true}),
    scr:new T.MeshBasicMaterial({map:ledTexture(dest)}),head:new T.MeshBasicMaterial({color:new T.Color(9,8,6)}),tailOn:new T.MeshBasicMaterial({color:new T.Color(5,.12,.06)}),off:st({color:0x8a857a,roughness:.2,metalness:.3}),redOff:st({color:0x5a0c0a,roughness:.25})};mt.scr.color.setScalar(1.8);
  // 1500s: rust that runs down from every seam and up from the floor
  if(series==1500)mt.b=P(new T.MeshStandardMaterial({metalness:S.met,roughness:S.ro+.12,vertexColors:true}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRu=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRu;float rh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vec2(vRu.z+20.+sign(vRu.x)*3.7+vRu.x*.3,vRu.y);float run=rn(vec2(q.x*7.,q.y*.9))*.6+rn(vec2(q.x*19.,q.y*1.7))*.4,seam=smoothstep(1.25,.95,q.y)+.55*smoothstep(1.55,1.90,q.y)*(1.-smoothstep(1.90,1.96,q.y))+.6*smoothstep(2.75,3.05,q.y);
float ru=smoothstep(.50,.76,run*.72+seam*.30+.10*rn(q*2.3)),pit=smoothstep(.63,.74,rn(q*vec2(3.1,4.3))*.6+rn(q*11.)*.4)*.8;ru=max(ru,pit*smoothstep(2.2,1.0,q.y));diffuseColor.rgb*=1.-.26*rn(q*vec2(1.3,.8));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.13,.045,.018),vec3(.26,.105,.035),rn(q*17.)),ru*.86);}`)});
  if(series==1500)mt.b.customProgramCacheKey=()=>'rust';
  // years outdoors, worked out per pixel: brake dust along the skirt, streaks under the roof edge, sheet metal that is never quite flat
  wear(mt.b,series==1500?.75:series==1800?.95:.85,.45);wear(mt.blk,.5,.45);wear(mt.roof,.9,.45);wear(mt.chr,.45,.45);
  mt.inn.customProgramCacheKey=()=>'innw'+series;mt.fab.customProgramCacheKey=()=>'fab';mt.stl=P(new T.MeshStandardMaterial({roughness:.3,metalness:.35,vertexColors:true,envMapIntensity:.4}),railShader);mt.stl.customProgramCacheKey=()=>'rail';
  const f=face(series,dest,first);mt.mask=st({map:f.map,roughnessMap:f.orm,metalnessMap:f.orm,roughness:1,metalness:1,emissiveMap:f.em,emissive:0xffffff,emissiveIntensity:1.8});
  const rm=P(new T.MeshStandardMaterial({roughness:.8,envMapIntensity:.1}),s=>{personShader(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vP*.42*uPow;').replace('#include <common>','#include <common>\nuniform float uPow;');s.uniforms.uPow=POW});
  for(let i=0;i<cars;i++){const c=new T.Group(),inner=new T.Group(),flip=i%2==1,q=c.userData;q.flip=flip;if(flip)inner.rotation.y=Math.PI;c.add(inner);const add=(g,m,p=inner,s=true)=>{if(!g.attributes.position.count)return;const e=new T.Mesh(g,m);e.castShadow=s;e.receiveShadow=true;p.add(e);return e};
    for(const k of['b','blk','inn','fab','stl','chr','roof']){const e=add(B[k],mt[k]);if(e)e.name=k}add(sh.und,mt.und);add(sh.whl,mt.whl);for(const[g,m]of[[B.lit,mt.lit],series!=1200&&[JK.g??=junkGeometry(1,-8.45+.0445,1.15),JK.m??=new T.MeshBasicMaterial({map:junkTex('pax'),color:0x8c8a84})],[B.card,cardMaterial()],series==1800&&[B.scr,mt.scr]].filter(Boolean)){const e=add(g,m,inner,false);if(e)e.name='trimmings'}add(B.gls,mt.gls,inner,false).renderOrder=4;add(B.mask,mt.mask);
    add(B.head,i==0?mt.head:mt.off,inner,false);add(B.tail,i==cars-1&&flip?mt.tailOn:mt.redOff,inner,false);
    q.leaves={};for(const s of[-1,1])q.leaves[s]=[0,1].map(k=>{const g=new T.Group();inner.add(g);B.leaves[s][k].forEach((x,j)=>{const m=add(x,[mt.b,mt.blk,mt.gls][j],g,j==0);if(j==2)m.renderOrder=4});return g});
    const[pc,pg]=cv(256,420);pg.font='700 60px Helvetica,Arial';pg.textAlign='center';pg.fillStyle='#141414';pg.fillText('0'+(first+i),128,60);const pt=ctex(pc),pm=st({map:pt,transparent:true,roughness:.4}),[lc,lg]=cv(256,256);tlogo(lg,128,128,120,'#111',series==1800?'#c9ccce':'#f0eee6');const lm=st({map:ctex(lc),transparent:true,roughness:.4});
    for(const s of[-1,1]){const n=add(new T.PlaneGeometry(.5,.82),pm,inner,false);n.position.set(s*1.532,2.58,-7.62+(series==1800?1.0:0));n.position.y=series==1800?2.35:2.63;n.rotation.y=s*Math.PI/2;n.renderOrder=2;const t=add(new T.PlaneGeometry(.56,.56),lm,inner,false);t.position.set(s*(series==1200?1.528:1.562),series==1800?2.25:series==1200?2.42:1.42,series==1800?-8.4:series==1200?-8.385:-7.62);if(series==1200)t.scale.setScalar(.86);t.rotation.y=s*Math.PI/2;t.renderOrder=2}
    ride(inner,rm,r,seats(BEN),seed*90+i*7,i==2,-2.15,6,1.115,.895,poleZ(BEN.benches,series==1800?1:0));
    root.add(c);list.push(c)}
  return{group:root,cars:list,...rig(track,list,U,DZ,.60,series==1200?null:{x:1.385,top:2.985,style:0,dw:DW}),holiday(on){if(on&&!root.userData.x)root.userData.x=string(list,true);root.userData.x?.set(on)},twinkle(t){root.userData.x?.tick(t)},// the lights inside: 1 on, near 0 out
    power(k){if(POW.value==k)return;POW.value=k;mt.lit.color.setScalar(k)},len:cars*(CAR+GAP)-GAP,series,mats:mt};
}
