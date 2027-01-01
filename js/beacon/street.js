import{C,E,W as WY}from'./way.js';import{rest}from'../rest.js';import * as T from 'three';
import{Blocks,Buf,clamp,lerp,ss,TRACK2,PORTAL,LAST}from './core.js';
import{M,rng}from '../geo.js';
import{STOPS,CC0,platAt,backOf}from './stops.js';
// Beacon Street from kerb to kerb: two one-way roads with the tracks on their own strip between them.
const K=.155,GR=[.92,.92,.95],WHT=[.80,.80,.77],YEL=[.78,.52,.05];
export async function buildStreet(R,mats){
  await rest();const B=new Blocks(),d=R.d,r=rng(91),END=R.end-8,group=new T.Group();
  // ---------- how far the pavement runs back: to the shop fronts, or to the front gardens
  await rest();const n=d.yT.length,back={1:new Float32Array(n),[-1]:new Float32Array(n)},shopAt={1:new Uint8Array(n),[-1]:new Uint8Array(n)};
  await rest();for(const g of[1,-1]){const O=g>0?d.nO:d.sO,near=new Float32Array(n).fill(99);for(const b of d.b){if(b.s==null||Math.sign(b.w)!=g||Math.abs(b.w)>46)continue;const lot=/star/.test(b.lm);let a=1e9,z=-1e9;for(let i=0;i<b.p.length;i+=2){const q=(b._l??=[])[i>>1]??=R.loc(b.p[i],b.p[i+1]);a=Math.min(a,q[0]);z=Math.max(z,q[0])}b.s0=a;b.s1=z;if(lot)continue;const shop=/retail|supermarket|commercial/.test(b.t)||Math.abs(b.w)-O[clamp(Math.round(b.s/4),0,n-1)]<4.6;for(let i=Math.max(0,Math.floor(a/4));i<=Math.min(n-1,Math.ceil(z/4));i++){near[i]=Math.min(near[i],Math.abs(b.w));if(shop)shopAt[g][i]=1}}
    for(let i=0;i<n;i++)back[g][i]=shopAt[g][i]?near[i]+1.2:Math.min(O[i]+3.5,near[i]-1.2);for(let k=0;k<2;k++){const o=back[g].slice();for(let i=1;i<n-1;i++)back[g][i]=shopAt[g][i]?o[i]:(o[i-1]+o[i]*2+o[i+1])/4}}
  await rest();const bk=(g,s)=>{const f=clamp(s/4,0,n-1.001),i=Math.floor(f);return lerp(back[g][i],back[g][i+1],f-i)},shop=(g,s)=>!!shopAt[g][clamp(Math.round(s/4),0,n-1)];
  await rest();const I=(g,s)=>R.g(g>0?'nI':'sI',s),O=(g,s)=>R.g(g>0?'nO':'sO',s),Y=(g,s)=>R.g(g>0?'yN':'yS',s),diag=(g,s)=>(g>0?d.dN:d.dS)[clamp(Math.round(s/4),0,n-1)]&&I(g,s)>10.4&&!R.gap(s,7)&&s>560;
  await rest();const kerb=(g,s)=>I(g,s)-(diag(g,s)?5.3:0); // inner kerb line
  await rest();const road=(g,s,w)=>{const a=I(g,s),b=O(g,s),t=(w-(a+b)/2)/((b-a)/2);return Y(g,s)+.09*(1-Math.min(1,t*t))}; // crowned
  // ---------- strips
  await rest();const S=[];{const m=new Set();for(let s=8;s<=END;s+=4)m.add(s);const cut=(c,w)=>{for(const e of[-1,1]){m.add(c+e*w);m.add(c+e*(w+.01))}};for(const g of R.gaps)cut(g[0],g[1]/2);for(const q of d.mouths)cut(q[0],q[2]/2+1.2);for(const q of STOPS)for(const p of[...q.o,...q.i])cut((p.wa+p.wb)/2,(p.wb-p.wa)/2);if(C){m.add(CC0);m.add(CC0+.01)}else for(let i=1;i<n;i++)if(!!d.st[i]!=!!d.st[i-1]){m.add(i*4-2);m.add(i*4-1.99)}S.push(...[...m].filter(s=>s>=8&&s<=END).sort((a,b)=>a-b))}
  await rest();const fr=new Map(),F=s=>{let f=fr.get(s);if(!f)fr.set(s,f=R.frame(s));return f},P=(s,w,y)=>{const f=F(s);return[f.x+f.rx*w,y,f.z+f.rz*w]};
  await rest();const cell=(k,s,e,a,b,uv,col,ca)=>{const[w0,y0]=a(s),[w1,y1]=b(s),[w2,y2]=a(e),[w3,y3]=b(e);if(Math.abs(w1-w0)+Math.abs(y1-y0)<1e-4&&Math.abs(w3-w2)+Math.abs(y3-y2)<1e-4)return;const v=(w,y)=>(Math.abs(w1-w0)>Math.abs(y1-y0)?w:y)*uv;const A=P(s,w0,y0),Bq=P(s,w1,y1),C=P(e,w3,y3),D=P(e,w2,y2);
    // turn so that it faces up, or the way the caller lists its edges
    B.at(s,k).quad(A,Bq,C,D,[v(w0,y0),s*uv,v(w1,y1),s*uv,v(w3,y3),e*uv,v(w2,y2),e*uv],col||[1,1,1],ca||col||[1,1,1])};
  await rest();const up=(k,s,e,a,b,uv,col)=>cell(k,s,e,a,b,uv,col); // a = smaller w, b = larger w  -> faces up
  await rest();const W=T.MathUtils.clamp;
  for(let i=0;i<S.length-1;i++){await rest();const s=S[i],e=S[i+1],m=(s+e)/2;if(e-s<.002)continue;const pav=m>CC0||R.street(m),gp=pav||R.gap(m);
    for(const g of[1,-1]){const sgn=(f)=>g>0?f:q=>{const[w,y]=f(q);return[-w,y]},flat=(k,a,b,uv,col)=>g>0?up(k,s,e,sgn(a),sgn(b),uv,col):up(k,s,e,sgn(b),sgn(a),uv,col),wall=(k,w,y0,y1,out,uv,col)=>{const A=q=>[g*w(q),y0(q)],C=q=>[g*w(q),y1(q)];(out==g>0)?cell(k,s,e,A,C,uv,col):cell(k,s,e,C,A,uv,col)};
      const mid=q=>(I(g,q)+O(g,q))/2,mo=R.mouth(m,g),dg=diag(g,m),yb=q=>Y(g,q);
      flat('asphalt',q=>[I(g,q),yb(q)],q=>[mid(q),road(g,q,mid(q))],.16);flat('asphalt',q=>[mid(q),road(g,q,mid(q))],q=>[O(g,q),yb(q)],.16);
      if(dg)flat('asphalt',q=>[I(g,q)-5.3,yb(q)],q=>[I(g,q),yb(q)],.16,[.92,.92,.92]);
      // outer pavement, or the mouth of a side street
      if(mo){flat('asphalt',q=>[O(g,q),yb(q)],q=>[O(g,q)+9,Math.max(R.H(q,g*(O(g,q)+9)),yb(q)-.4)+.02],.16);if(mo[2]>30)flat('asphalt',q=>[O(g,q)+9,Math.max(R.H(q,g*(O(g,q)+9)),yb(q)-.4)+.02],q=>[46,R.H(q,g*46)+.06],.16)}
      else{const near=R.mouth(m,g,1.4)?.4:1,h=K*near;wall('granite',q=>O(g,q),yb,q=>yb(q)+h,true,.5,GR);flat('granite',q=>[O(g,q),yb(q)+h],q=>[O(g,q)+.17,yb(q)+h],.5,GR);
        const sh=shop(g,m),town=C&&(m<640||m>1600&&m<2060||m>2840&&m<3110),L=q=>Math.max(O(g,q)+1.6,bk(g,q)),e0=q=>O(g,q)+.17+(town?1.05:.0);if(town)flat('pavers',q=>[O(g,q)+.17,yb(q)+h],q=>[e0(q),yb(q)+h],.8);else if(!sh){}flat('paving',q=>[e0(q),yb(q)+h],q=>[L(q),yb(q)+K+.02],.17);
        flat('grass',q=>[L(q),yb(q)+K-.01],q=>[Math.max(L(q)+.1,O(g,q)+5),yb(q)+K+.06],.35);
        const L2=q=>Math.max(L(q)+.1,O(g,q)+5);const far=town||sh?'lot':'grass',b1=q=>L2(q)+1.6,b2=q=>Math.max(b1(q)+.1,40,O(g,q)+12),at=w=>q=>[w(q),R.H(q,g*w(q))+.02];flat(far,q=>[L2(q),yb(q)+K+.06],at(b1),.35);flat(far,at(b1),at(b2),.35);if(b2(m)<45.9)flat(far,at(b2),at(()=>46),.35)}
      // median side
      if(gp){ // crossing: tarmac right across, dipping to the rails
        const e0=g>0?1.62:4.72,yR=q=>R.yT(q)+.115;flat('asphalt',q=>[e0,yR(q)],q=>[I(g,q)-(dg?5.3:0),yb(q)],.16,[.86,.86,.86])}
      else if(m>PORTAL){const t=m<480,e1=g>0?(t?1.86:1.62):(t?4.76:4.72),k=q=>kerb(g,q),pz=platAt(m,g),e0=pz?q=>Math.min(backOf(pz,g,k(q)),k(q)-.17):()=>e1;
        wall('granite',k,yb,q=>yb(q)+K,false,.5,GR);flat('granite',q=>[k(q)-.17,yb(q)+K],q=>[k(q),yb(q)+K],.5,GR);
        if(k(m)-.17-e0(m)>.05){const wv=q=>.055*Math.sin(q*.41)+.045*Math.sin(q*1.13+g),w1=q=>lerp(e0(q),k(q)-.17,.34+wv(q)),w2=q=>lerp(e0(q),k(q)-.17,.67+wv(q+9)),bank=C&&g>0&&m>2212&&m<2832?'forest':'grass',hh=(q,w,b)=>R.H(q,g*w)+b;
          if(t)flat('grass',q=>[e0(q),yb(q)+K],q=>[k(q)-.17,yb(q)+K],.35);
          else{flat(bank=='forest'?bank:pz?'grass':'soil',q=>[e0(q),R.yT(q)+(pz?.2:-.03)],q=>[w1(q),hh(q,w1(q),.07)],.4);flat(bank,q=>[w1(q),hh(q,w1(q),.07)],q=>[w2(q),hh(q,w2(q),.14)],.35);flat(bank,q=>[w2(q),hh(q,w2(q),.14)],q=>[k(q)-.17,yb(q)+K-.01],.35)}}
        if(m<463){wall('concrete',()=>e1-.04,q=>R.yT(q)-.4,q=>yb(q)+.55,true,.25,[.62,.60,.56]);flat('concrete',q=>[e1-.04,yb(q)+.55],q=>[e1+.26,yb(q)+.55],.25,[.86,.84,.8]);wall('concrete',()=>e1+.26,q=>yb(q),q=>yb(q)+.55,false,.25,[.8,.78,.74])}}
      else if(m<=PORTAL)flat('grass',()=>[g>0?-1.55:1.55,Y(g,m)+K],q=>[I(g,q),yb(q)+K],.35)}
    // track bed
    if(m>300){if(gp){const y=q=>R.yT(q)+.115;up('panel',s,e,q=>[-4.72,y(q)],q=>[1.62,y(q)],.3,[.95,.95,.95])}
      else{const y=R.yT.bind(R);up('ballast',s,e,q=>[-4.9,y(q)-.12],q=>[-4.3,y(q)-.03],.45,[.86,.80,.74]);up('ballast',s,e,q=>[-4.3,y(q)-.03],q=>[1.2,y(q)-.03],.45,[.92,.86,.80]);up('ballast',s,e,q=>[1.2,y(q)-.03],q=>[1.8,y(q)-.12],.45,[.86,.80,.74])}}
  }
  // ---------- rails and sleepers
  await rest();const prof=[[-.07,-.02],[-.012,.0],[-.012,.085],[-.036,.09],[-.036,.12],[.036,.12],[.036,.09],[.012,.085],[.012,0],[.07,-.02]];
  for(let i=0;i<S.length-1;i++){await rest();const s=S[i],e=WY.split>S[i]?Math.min(S[i+1],WY.split):S[i+1];if(s<300||s>=CC0||s>=WY.split||e-s<.02)continue;const gp=R.gap((s+e)/2)||R.street((s+e)/2);for(const c of[0,TRACK2])for(const g of[-.7525,.7525]){const a=c+g;if(!gp)for(let k=0;k<prof.length-1;k++){if(k==4)continue;const[p,q]=[prof[k],prof[k+1]];cell('rust',s,e,z=>[a+p[0],R.yT(z)+p[1]],z=>[a+q[0],R.yT(z)+q[1]],1,[1,1,1])}
      up('steel',s,e,z=>[a-.035,R.yT(z)+.1205],z=>[a+.035,R.yT(z)+.1205],1,[.60,.56,.52]);if(gp){const h=-Math.sign(g);up('black',s,e,z=>[a+h*.066-.028,R.yT(z)+.1195],z=>[a+h*.066+.028,R.yT(z)+.1195],1,[.02,.02,.02])}}}
  for(let s=302;s<Math.min(CC0,WY.split);s+=.62){await rest();if(R.gap(s,.2)||R.street(s))continue;const f=R.frame(s),y=R.yT(s),yaw=Math.atan2(-f.tx,-f.tz);for(const c of[0,TRACK2]){const j=(r()-.5)*.05,k=.7+.5*r();B.at(s,'wood').box(f.x+f.rx*(c+j),y-.13,f.z+f.rz*(c+j),2.5,.125+r()*.015,.225,yaw+(r()-.5)*.03,[k*.50,k*.46,k*.42],.45);for(const g of[-.7525,.7525])B.at(s,'rust').box(f.x+f.rx*(c+g),y-.005,f.z+f.rz*(c+g),.34,.018,.17,yaw,[.8,.75,.7])}}
  // ---------- the portal just east of St. Mary's, where the line climbs out of the Kenmore tunnel
  await rest();{const s=PORTAL,y0=R.yT(s)-.4,y1=R.g('yN',s)+.95,f=R.frame(s),yaw=R.yaw(s),con=[.70,.68,.64],b=B.at(s,'concrete');const at=(w,y)=>[f.x+f.rx*w,y,f.z+f.rz*w];const top=R.yT(s)+4.35;
    b.box(...at(-1.55,top),7.2,y1-top,.6,yaw,con,.25,true);b.box(...at(-5.05,y0),.7,y1-y0+.12,.8,yaw,con,.25);b.box(...at(1.95,y0),.7,y1-y0+.12,.8,yaw,con,.25);b.box(...at(-1.55,y1),8.3,.22,.95,yaw,[.82,.8,.75],.25,true);
    for(let i=0;i<17;i++)B.at(s,'iron').box(...at(-5.3+i*.47,y1+.22),.03,1.05,.03,yaw);B.at(s,'iron').box(...at(-1.55,y1+1.25),7.8,.05,.05,yaw);
    for(let q=302;q<PORTAL;q+=6){const e=Math.min(PORTAL,q+6),t=z=>R.yT(z)+4.35;cell('concrete',q,e,()=>[-4.7,t(q)],()=>[-4.7,R.yT(q)-.3],.2,[.13,.12,.11]);cell('concrete',q,e,()=>[1.6,R.yT(q)-.3],()=>[1.6,t(q)],.2,[.13,.12,.11]);cell('concrete',q,e,()=>[1.6,t(q)],()=>[-4.7,t(q)],.2,[.10,.095,.09]);for(const w of[-4.6,1.5]){const p=R.at(q+3,w,R.yT(q)+3.3);B.at(q,'glow').box(...p,.08,.16,.9,yaw,[7,6,4.4])}}}
  // ---------- paint on the road
  await rest();const mark=(s,e,g,w0,w1,col=WHT,k=1)=>{for(let q=s;q<e-.01;q+=4){const z=Math.min(e,q+4),A=(t,w)=>R.at(t,g*w,road(g,t,Math.max(w,I(g,t)))+.013),a=typeof w0=='function'?w0:()=>w0,b=typeof w1=='function'?w1:()=>w1,q0=A(q,a(q)),q1=A(q,b(q)),q2=A(z,b(z)),q3=A(z,a(z)),c=col.map(v=>v*k);g>0?B.at(q,'paint').quad(q0,q1,q2,q3,[0,0,1,0,1,1,0,1],c):B.at(q,'paint').quad(q1,q0,q3,q2,[0,0,1,0,1,1,0,1],c)}};
  await rest();for(const g of[1,-1]){const ln=s=>(g>0?d.lN:d.lS)[clamp(Math.round(s/4),0,n-1)];
    for(let s=60;s<END-8;s+=4){if(E){lines(s,g);continue}const c=R.gap(s,3.5)||R.mouth(s,g,4)&&R.gap(s,9)||s>4196&&s<4280;if(c)continue;const L=ln(s),a=I(g,s)+.35,w=3.2;mark(s,s+4,g,q=>I(g,q)+.22,q=>I(g,q)+.32,YEL,.9);if(!R.mouth(s,g,0))mark(s,s+4,g,q=>I(g,q)+.35+L*w,q=>I(g,q)+.46+L*w,WHT,.9);
      if((s-60)%12==0)for(let k=1;k<L;k++)mark(s,s+3,g,q=>I(g,q)+.33+k*w,q=>I(g,q)+.44+k*w);
      const edge=I(g,s)+.4+L*w+1.45;if(O(g,s)-edge>1.7&&!R.mouth(s,g,2)){mark(s,s+4,g,q=>I(g,q)+1.85+L*w,q=>I(g,q)+1.95+L*w,WHT,.85);if((s-60)%8==0)mark(s,s+.1,g,()=>edge,()=>O(g,s)-.2)}
      // red bus lane through Coolidge Corner
      if(L==3&&s>1600&&s<1890)mark(s,s+4,g,q=>I(g,q)+.5+2*w,q=>I(g,q)+.3+3*w,[.24,.06,.05]);
      if(diag(g,s)){for(let q=s;q<s+4;q+=2.85){const u=I(g,q)-5.1,v=I(g,q)-.1;const A=R.at(q,g*u,Y(g,q)+.014),D=R.at(q+.13,g*u,Y(g,q)+.014),X=R.at(q+3.2*(g>0?1:-1)*1,g*v,Y(g,q)+.014),X2=R.at(q+3.2*(g>0?1:-1)+.13,g*v,Y(g,q)+.014);g>0?B.at(s,'paint').quad(A,X,X2,D,[0,0,1,0,1,1,0,1],WHT):B.at(s,'paint').quad(X,A,D,X2,[0,0,1,0,1,1,0,1],WHT)}}}}
  // the E: one lane and a red lane for the buses beside the tracks; where the trolleys share the road a double yellow line down the middle, a broken one beside the rails and parked cars
  function lines(s,g){if(s<330&&s<60||R.gap(s,3.5)||R.gap(s+4,1))return;const m=R.mouth(s+2,g,2);if(R.street(s+2)){if(s%8<4&&s<WY.split+400)mark(s,s+3,g,()=>g>0?2.28:5.3,()=>g>0?2.39:5.41);if(g<0)for(const w of[1.42,1.62])mark(s,s+4,-1,()=>w,()=>w+.1,YEL,.9);if(!m){const O0=O(g,s),p=O0-2.15;if(p>(g>0?4.9:7.9)){mark(s,s+4,g,()=>p,()=>p+.1,WHT,.85);if(s%8<4)mark(s,s+.1,g,()=>p,()=>O0-.2)}}return}
    mark(s,s+4,g,q=>I(g,q)+.22,q=>I(g,q)+.32,YEL,.9);if(s<420)return;const l=(g>0?d.lN:d.lS)[clamp(Math.round(s/4),0,n-1)],x=l>1?6.5:3.75;if(s%12<4&&l>1)mark(s,s+3,g,q=>I(g,q)+3.5,q=>I(g,q)+3.61);if(m)return;mark(s,s+4,g,q=>I(g,q)+x,q=>I(g,q)+x+.12);if(O(g,s)-I(g,s)>x+2.4){/* red only in short blocks after the crossings, with who may drive there written on it */const q0=R.gaps.find(q=>{const e=(s-q[0])*g-q[1]/2;return e>(g>0?3:7)&&e<(g>0?27:31)})||(Math.floor(s/4)%34<5?1:0);if(q0){mark(s,s+4,g,q=>I(g,q)+x+.18,q=>O(g,q)-.16,[.20,.050,.045]);const k=q0===1?Math.floor(s/4)%34:Math.floor(((s-q0[0])*g-q0[1]/2-(g>0?3:7))/4);const t=(g>0?['BUS','BIKE','ONLY']:['BUS','BIKE','ONLY'])[g>0?k-1:k-1];if(t)word(t,s+2,g,(I(g,s)+x+O(g,s))/2)}}}
  // letters on the road, stretched the way they are so that a driver can read them
  function word(t,s,g,w){const F={B:[[0,0,0,1],[0,1,.8,.85],[.8,.85,.8,.6],[.8,.6,0,.5],[0,.5,.9,.4],[.9,.4,.9,.12],[.9,.12,0,0]],U:[[0,1,0,.15],[0,.15,.45,0],[.45,0,.9,.15],[.9,.15,.9,1]],S:[[.9,.88,.45,1],[.45,1,0,.82],[0,.82,0,.62],[0,.62,.9,.38],[.9,.38,.9,.16],[.9,.16,.45,0],[.45,0,0,.12]],I:[[.45,0,.45,1]],K:[[0,0,0,1],[.9,1,0,.45],[.25,.58,.9,0]],E:[[0,0,0,1],[0,1,.9,1],[0,.5,.75,.5],[0,0,.9,0]],O:[[.45,1,0,.82],[0,.82,0,.18],[0,.18,.45,0],[.45,0,.9,.18],[.9,.18,.9,.82],[.9,.82,.45,1]],N:[[0,0,0,1],[0,1,.9,0],[.9,0,.9,1]],L:[[0,1,0,0],[0,0,.9,0]],Y:[[0,1,.45,.5],[.9,1,.45,.5],[.45,.5,.45,0]]},W2=2.5,n=t.length,cw=W2/n,H=2.4;
    [...t].forEach((c,i)=>{for(const[a,b,e,f]of F[c]||[]){const P=(u,v)=>{const x=(i+u*.78+.1)*cw-W2/2,ww=w+x,ss=s+g*(v-.5)*H;return[ss,ww]},A=P(a,b),Z=P(e,f),dx=Z[0]-A[0],dy=Z[1]-A[1],l=Math.hypot(dx,dy)||1,hx=-dy/l*.11,hy=dx/l*.055,V=(p,k)=>R.at(p[0]+hx*k,g*(p[1]+hy*k),road(g,p[0],Math.max(p[1],I(g,p[0])))+.019),q=[V(A,-1),V(A,1),V(Z,1),V(Z,-1)];const cr=(q[1][2]-q[0][2])*(q[3][0]-q[0][0])-(q[1][0]-q[0][0])*(q[3][2]-q[0][2]);B.at(s,'paint').quad(...(cr>0?q:[q[3],q[2],q[1],q[0]]),[0,0,1,0,1,1,0,1],WHT,undefined,[0,1,0])}})}
  // ladder crossings at every signal, both roads and across the tracks
  await rest();for(const q of R.gaps)for(const e of[-1,1]){const c=q[0]+e*(q[1]/2-1.6);for(const g of[1,-1]){for(let w=I(g,c)+.45;w<O(g,c)-.5;w+=1.15)mark(c-1.35,c+1.35,g,()=>w,()=>w+.52);const st=q[0]-g*(q[1]/2+1.6);if(e<0&&!q[3])mark(st-.2,st+.2,g,s=>I(g,s)+.4,s=>O(g,s)-2.4)}
      for(const w of[-6.0,2.1]){const p=R.at(c,w,R.yT(c)+.13);B.at(c,'paint').box(...p,.62,.012,2.6,R.yaw(c),YEL)}}
  await rest();for(const m of d.mouths){if(m[2]<8||m[2]>30||R.gap(m[0],1))continue;const g=m[1],w=O(g,m[0])+1.0;for(let k=-m[2]/2+.5;k<m[2]/2-.3;k+=1.15){const s=m[0]+k,a=R.at(s,g*w,Y(g,s)+.03),b=R.at(s,g*(w+2.6),Y(g,s)+.03),c=R.at(s+.52,g*(w+2.6),Y(g,s)+.03),e=R.at(s+.52,g*w,Y(g,s)+.03);g>0?B.at(s,'paint').quad(a,b,c,e,[0,0,1,0,1,1,0,1],WHT):B.at(s,'paint').quad(b,a,e,c,[0,0,1,0,1,1,0,1],WHT)}}
  // ---------- manholes and patches
  await rest();for(let s=400;s<(C?LAST:END-20);s+=17+r()*20)for(const g of[1,-1]){const w=I(g,s)+1+r()*(O(g,s)-I(g,s)-2),y=road(g,s,w);if(r()<.5)B.at(s,'rust').add(new T.CylinderGeometry(.34,.34,.02,20),M(...R.at(s,g*w,y+.003)),[.5,.5,.5]);else{const L=2+r()*7,W2=.8+r()*1.5,c=.55+.75*r(),A=(q,u)=>R.at(q,g*u,road(g,q,u)+.006),a=A(s,w),b=A(s,w+W2),e=A(s+L,w+W2),f=A(s+L,w);if(w+W2<O(g,s)-.3)g>0?B.at(s,'asphalt').quad(a,b,e,f,[0,0,.2,0,.2,1,0,1],[c,c,c]):B.at(s,'asphalt').quad(b,a,f,e,[0,0,.2,0,.2,1,0,1],[c,c,c])}}
  // ---------- side streets climbing away between the houses
  await rest();for(const x of d.streets){const p=[];for(let i=0;i<x.p.length;i+=2)p.push([x.p[i],x.p[i+1]]);const q=[];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(L/6));for(let j=0;j<k;j++)q.push([lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k)])}q.push(p[p.length-1]);
    const z=q.map((c,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,[s,w]=R.loc(c[0],c[1]);return{x:c[0],z:c[1],nx:-dz/l,nz:dx/l,s,w,ok:s>30&&s<END-20&&!(E&&w<0&&w>-130&&s>2955&&s<3190)&&(w>0?w>O(1,clamp(s,0,END))+6:-w>O(-1,clamp(s,0,END))+6)}});let v=0;
    const pt=(c,o,up)=>{const X=c.x+c.nx*o,Z=c.z+c.nz*o,[s,w]=R.loc(X,Z);return[X,R.H(s,w)+up+(Math.abs(w)<46?.17:0),Z]};
    for(let i=0;i<z.length-1;i++){const a=z[i],b=z[i+1];if(!a.ok||!b.ok||Math.max(Math.abs(a.w),Math.abs(b.w))>235)continue;const L=Math.hypot(b.x-a.x,b.z-a.z),h=x.w/2,V=v*.16;v+=L;const hv=x.n=='Harvard Street',pw=hv?5.4:2.1,clear=o=>{const X=(a.x+b.x)/2+a.nx*o,Z=(a.z+b.z)/2+a.nz*o;return!d.streets.some(t=>{if(t==x)return false;for(let i=0;i<t.p.length-2;i+=2){const[e,f,g,h]=t.p.slice(i,i+4),dx=g-e,dz=h-f,k=clamp(((X-e)*dx+(Z-f)*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(X-e-dx*k,Z-f-dz*k)<t.w/2-.2)return true}return false})};const st=(k,o0,o1,u,uv,col)=>B.at(a.s,k).quad(pt(a,o0,u),pt(a,o1,u),pt(b,o1,u),pt(b,o0,u),[o0*uv,V,o1*uv,V,o1*uv,V+L*uv,o0*uv,V+L*uv],col);
      st('asphalt',-h,0,.07,.16,[1.05,1.05,1.05]);st('asphalt',0,h,.07,.16,[1.05,1.05,1.05]);if(!x.c&&Math.abs(a.w)<150&&!(a.s>4190&&a.s<4305&&Math.abs(a.w)<72)){if(clear(-h-1))st('paving',-h-pw,-h,.14,.17);if(clear(h+1))st('paving',h,h+pw,.14,.17)}}}
  // ---------- the land beyond the first row of houses
  await rest();{const C=10,mn=[1e9,1e9],mx=[-1e9,-1e9];for(let i=0;i<R.n;i++)for(let k=0;k<2;k++){mn[k]=Math.min(mn[k],R.a[i*2+k]-330);mx[k]=Math.max(mx[k],R.a[i*2+k]+330)}const nx=Math.ceil((mx[0]-mn[0])/C),nz=Math.ceil((mx[1]-mn[1])/C),V=new Map(),q=(i,j)=>{const k=i*4096+j;let v=V.get(k);if(!v){const x=mn[0]+i*C,z=mn[1]+j*C,[s,w]=R.loc(x,z),a=Math.abs(w);V.set(k,v={x,z,s,a,ok:a<320&&s>-60&&s<END+200,y:R.H(clamp(s,0,END),w)-1.6*(1-ss(38,47,a))})}return v};
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=q(i,j);if(!a.ok)continue;const b=q(i+1,j),c=q(i+1,j+1),e=q(i,j+1);if(Math.max(a.a,b.a,c.a,e.a)<36&&a.s>8&&a.s<END-10)continue;const t=.35,p=v=>[v.x,v.y,v.z];B.at(clamp(a.s,0,END),'land').quad(p(e),p(c),p(b),p(a),[e.x*t,e.z*t,c.x*t,c.z*t,b.x*t,b.z*t,a.x*t,a.z*t])}}
  // height of whatever is paved at (s,w): tracks, roads, side streets, car parks
  await rest();const surf=(s,w)=>{const g=w>=-1.55?1:-1,a=Math.abs(w),e=g>0?1.62:4.72,i=I(g,s),o=O(g,s),y=Y(g,s);if(a<e)return R.yT(s)+.115;if(a<i)return lerp(R.yT(s)+.115,y,(a-e)/(i-e));if(a<=o)return road(g,s,a);const h=R.H(s,w);if(a<o+9)return lerp(y,Math.max(R.H(s,g*(o+9)),y-.4)+.02,(a-o)/9);return h+(a<46?.24:.07)};
  return{B,I,O,Y,bk,shop,diag,kerb,road,surf,END};
}
