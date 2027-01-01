// The hardware on the front of a subway car: gates that keep people from stepping between two trains, handrails, wipers, horns, the coupler with its two boxes of contacts, the ladder at the corner.
// Modelled from the user's videos and from press photos of every fleet. One kit for all of them; each fleet picks its own pieces.
// blk, chr: the Builders for dull black and for bright metal. kb, kc: what a colour has to be multiplied by there. F: where the front is; zf(x): how far back it curves towards the corners
import*as T from'three';import{M}from'./geo.js';
export function noseKit({blk,chr,F,zf,kb=1,kc=1}){
  const mb=(c,g=c,b=g)=>[c*kb,g*kb,b*kb],mc=(c,g=c,b=g)=>[c*kc,g*kc,b*kc],BL=mb(.013),up=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3();
  const slope=x=>(zf(x+.01)-zf(x-.01))/.02,on=(x,y,d=.02)=>M(x,y,zf(x)-d,-Math.atan(slope(x)));
  // a bent tube: straight pieces with a ball in every corner
  const pipe=(P,r,c,Q=chr,n=9)=>P.forEach((p,i)=>{if(i){A.set(...P[i-1]);B.set(...p);const l=A.distanceTo(B),m=new T.Matrix4().compose(A.clone().lerp(B,.5),new T.Quaternion().setFromUnitVectors(up,B.clone().sub(A).normalize()),new T.Vector3(1,1,1));Q.add(new T.CylinderGeometry(r,r,l,n,1,true),m,c)}Q.add(new T.SphereGeometry(r,n,6),M(...p),c)});
  const bolt=(x,y,d=.012,r=.009,c=mc(.40),Q=chr)=>Q.add(new T.SphereGeometry(r,7,5),on(x,y,d),c);
  // a flat strip that follows the curve of the front
  const strip=(Q,x0,x1,y0,y1,h,c,N=14)=>{const u=[0,0,0,0,0,0,0,0];for(let i=0;i<N;i++){const a=x0+(x1-x0)*i/N,b=x0+(x1-x0)*(i+1)/N,p=(x,y,d)=>[x,y,zf(x)-d];Q.quad(p(b,y0,h),p(a,y0,h),p(a,y1,h),p(b,y1,h),u,c);Q.quad(p(b,y1,h),p(a,y1,h),p(a,y1,-.02),p(b,y1,-.02),u,c);Q.quad(p(b,y0,-.02),p(a,y0,-.02),p(a,y0,h),p(b,y0,h),u,c)}};
  const kit={mb,mc,on,pipe,bolt,strip,
    // a handrail on two feet
    rail(x,y0,y1,r=.014,c=mc(.62),foot=BL){const z=zf(x);pipe([[x,y0,z-.055],[x,y1,z-.055]],r,c);for(const y of[y0+.02,y1-.02]){chr.add(new T.CylinderGeometry(r*.8,r*.8,.06,8),M(x,y,z-.03,0,Math.PI/2),c);blk.box(r*2.8,.075,.022,on(x,y,.008),foot);blk.box(r*2.9,.05,.03,M(x,y,z-.055),foot)}},
    // a wiper with its motor cover, arm, second rod and blade. dir: 1 hangs from above, -1 stands up from below
    wiper(x,y,l,a,dir=-1){const q=Math.sin(a),k=-dir*Math.cos(a),z=zf(x)-.055,e=[x+q*l*.62,y+k*l*.62,z-.012];blk.add(new T.CylinderGeometry(.030,.036,.05,14),on(x,y,.03).multiply(M(0,0,0,0,Math.PI/2)),mb(.02));blk.add(new T.CylinderGeometry(.013,.013,.06,8),on(x+.055,y,.04).multiply(M(0,0,0,0,Math.PI/2)),BL);pipe([[x,y,z],e],.009,BL,blk,6);pipe([[x+.055,y,z],[e[0]+.022,e[1]+.02,e[2]]],.005,BL,blk,6);
      const b0=[x+q*l*.30,y+k*l*.30,z+.012],b1=[x+q*l,y+k*l,z+.012];pipe([b0,b1],.008,mb(.008),blk,6);const o=[(b0[0]+b1[0])/2,(b0[1]+b1[1])/2,z-.006];blk.add(new T.BoxGeometry(.026,.09,.02),M(...o,0,0,-a*-dir),mb(.02))},
    // the round horn with its rings
    horn(x,y,r=.065){chr.add(new T.TorusGeometry(r,.012,8,26),on(x,y,.026),mc(.20,.19,.17));blk.add(new T.CylinderGeometry(r*.98,r*.98,.022,26),on(x,y,.010).multiply(M(0,0,0,0,Math.PI/2)),mb(.012));for(const q of[.68,.40])blk.add(new T.TorusGeometry(r*q,.007,6,22),on(x,y,.026),mb(.055,.052,.046));blk.add(new T.SphereGeometry(r*.17,10,6),on(x,y,.028),mb(.08,.075,.065))},
    // a lamp: bezel with screws, a hood of dark paint behind it, the glass
    lamp(Q,x,y,r,{c=mc(.62),w=r*.20,flat=.5,screws=0,out=.012}={}){chr.add(new T.TorusGeometry(r*1.10,w,9,32),on(x,y,.022),c);chr.add(new T.CylinderGeometry(r*1.10,r*1.16,.03,32,1,true),on(x,y,.008).multiply(M(0,0,0,0,Math.PI/2)),c.map(v=>v*.6));for(let i=0;i<screws;i++){const a=i/screws*6.283+.4;chr.add(new T.SphereGeometry(.007,6,4),on(x,y,.026+w*.6).multiply(M(Math.cos(a)*r*1.12,Math.sin(a)*r*1.12,0)),c.map(v=>v*.45))}Q.add(new T.SphereGeometry(r,20,12),on(x,y,out).multiply(new T.Matrix4().makeScale(1,1,flat)))},
    // three upright bars of red light in a dark plate (the CRRC cars)
    bars(Q,x,y,h=.19){for(let k=-1;k<2;k++){const m=on(x,y,.018).multiply(M(k*.074,0,0)),g=new T.CapsuleGeometry(.0185,h-.037,4,10);Q.add(g,m);chr.add(new T.CapsuleGeometry(.0265,h-.030,3,10),on(x,y,.006).multiply(M(k*.074,0,0)),mc(.20))}},
    // the gate of the older cars: a tall post at the corner, two flat bars, on most an upright at the inner end; a wire loop to hold on to. kind: 'frame' or 'bars' (1800)
    gateOld(s,{x=1.45,xi=.74,y0=.76,y1=2.02,a=1.03,b=1.84,c=.50,kind='frame',z=F-.15}={}){const C=mc(c,c*.985,c*.95),D=mc(c*.72,c*.70,c*.66),w=x-xi,m=(x+xi)/2;
      // the post, cut at a slant at both ends
      const sh=new T.Shape([[-.042,y0+.05],[.042,y0],[.042,y1-.05],[-.042,y1]].map(q=>new T.Vector2(q[0]*(s>0?1:-1),q[1])));if(s<0)sh.curves.reverse();chr.add(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:1}),M(s*x,0,z-.03),C);
      for(const y of[a,b]){chr.box(w,.074,.030,M(s*m,y,z),C);for(const e of[-.024,.024])chr.box(w-.10,.006,.004,M(s*m,y+e,z-.017),D);/* what holds it to the car */chr.box(.055,.055,Math.abs(zf(xi)-z)+.06,M(s*(xi+.02),y,(z+zf(xi))/2+.02),D);chr.box(.06,.05,Math.abs(zf(1.38)-z)+.08,M(s*1.36,y,(z+zf(1.38))/2+.02),D);
        if(kind=='bars'){chr.box(.135,.125,.016,M(s*(xi+.05),y,z-.022),C);for(const i of[-1,1])for(const j of[-1,1])chr.add(new T.SphereGeometry(.010,7,5),M(s*(xi+.05)+i*.040,y+j*.036,z-.031),D)}else for(const i of[-1,1])chr.add(new T.SphereGeometry(.009,7,5),M(s*(xi+i*.018),y+i*.014,z-.030),D)}
      if(kind!='bars'){chr.box(.066,b-a+.074,.028,M(s*xi,(a+b)/2,z-.006),C);for(const y of[a+.24,b-.24]){chr.box(.05,.045,.06,M(s*(xi-.030),y,z+.02),D);chr.add(new T.CylinderGeometry(.014,.014,.09,8),M(s*(xi-.045),y,z),D)}}
      for(const i of[.26,.52,.80])chr.add(new T.SphereGeometry(.010,7,5),M(s*x,y0+(y1-y0)*i,z-.036),D);
      const W=mc(.66),r=.008;pipe([[s*(x-.02),b-.17,z+.03],[s*1.18,b-.17,z+.03],[s*1.18,b-.04,z+.02]],r,W);pipe([[s*(x-.02),a+.17,z+.03],[s*1.18,a+.17,z+.03],[s*1.18,a+.04,z+.02]],r,W)},
    // the gate of the CRRC cars: a broad plate of brushed steel at the corner, two short bars closed at the end, and bent tubes
    gateNew(s){const z=F-.13,C=mc(.60),D=mc(.40),x=1.485;chr.box(.13,1.42,.030,M(s*x,1.445,z),C);chr.box(.030,1.42,.10,M(s*(x+.05),1.445,z+.055),mc(.48));for(const y of[1.592,1.372]){chr.box(.70,.092,.034,M(s*1.125,y,z-.012),C);chr.box(.66,.010,.012,M(s*1.125,y+(y>1.5?-.05:.05),z-.02),D)}chr.box(.225,.312,.030,M(s*.885,1.482,z-.016),C);chr.box(.018,.312,.10,M(s*.777,1.482,z+.035),D);
      for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])chr.add(new T.SphereGeometry(.010,7,5),M(s*.885+i*.085,1.482+j*.125,z-.034),D);for(const y of[.86,1.10,1.90,2.06])chr.add(new T.SphereGeometry(.011,7,5),M(s*x,y,z-.018),D);
      const T0=mc(.66);pipe([[s*1.46,1.80,z+.03],[s*1.33,1.80,z+.03],[s*1.285,1.755,z+.03],[s*1.285,1.62,z+.02]],.015,T0);pipe([[s*1.285,1.34,z+.02],[s*1.285,1.16,z+.03],[s*1.33,1.115,z+.03],[s*1.46,1.115,z+.03]],.015,T0);
      for(const y of[1.40,1.60])for(const X of[.86,1.40])chr.box(.05,.05,Math.abs(zf(X)-z)+.05,M(s*X,y,(z+zf(X))/2+.01),D)},
    // the cast coupler: a hollow square with a tongue in it, a box of electric contacts on either side. crrc: the contacts sit below, under a tin cover
    coupler({y=.56,z=F-.40,crrc=false}={}){const I=mb(.12,.105,.09),R=mb(.075,.062,.050),K=mb(.012);blk.box(.24,.22,1.0,M(0,y,z+.56),mb(.03));for(const[w,h,X,Y]of[[.40,.075,0,.140],[.40,.075,0,-.140],[.085,.21,-.158,0],[.085,.21,.158,0]])blk.box(w,h,.17,M(X,y+Y,z),I);blk.box(.24,.21,.02,M(0,y,z+.055),K);
      // the hook in its hole, and the pin of the other one
      blk.add(new T.CylinderGeometry(.062,.070,.15,18),M(-.045,y,z-.035),R);blk.box(.075,.15,.13,M(-.075,y,z-.05,.35),R);blk.box(.05,.11,.09,M(.075,y-.01,z-.02,-.3),mb(.05,.042,.036));for(const i of[-1,1])for(const j of[-1,1])blk.add(new T.CylinderGeometry(.020,.020,.03,6),M(i*.158,y+j*.140,z-.092,0,Math.PI/2),mb(.20,.18,.15));
      blk.add(new T.TorusGeometry(.038,.014,7,16),M(0,y-.215,z-.02),I);
      for(const s of[-1,1]){const X=s*(crrc?.300:.285),w=crrc?.15:.125,h=.31;blk.box(w,h,.19,M(X,y-(crrc?.0:.005),z+.010),crrc?mb(.10,.105,.11):mb(.045,.043,.040));if(crrc){blk.box(w*.86,h*.9,.008,M(X,y,z-.088),mb(.16,.165,.17));blk.box(.17,.10,.14,M(s*.12,y-.255,z+.01),mb(.13));for(let i=0;i<6;i++)for(let j=0;j<2;j++)blk.box(.012,.018,.012,M(s*.12-.062+i*.025,y-.273+j*.036,z-.062),mb(.62,.58,.46))}
        else for(let i=0;i<4;i++)for(let j=0;j<9;j++)blk.box(.0125,.0125,.012,M(X-.039+i*.026,y-.135+j*.032,z-.086),mb(.36,.31,.20));
        // the yellowed air hoses and the chain that ought to be hooked up
        pipe([[s*.44,y+.20,F+.02],[s*.47,y+.02,F-.10],[s*.52,y-.12,F-.12],[s*.60,y-.10,F-.08],[s*.64,y+.12,F+.02]],.021,mb(.022),blk,8);blk.add(new T.CylinderGeometry(.030,.030,.05,8),M(s*.44,y+.20,F-.01),mb(.10,.09,.075))}
      blk.box(.46,.030,.34,M(0,y+.215,z+.16),mb(.06))},
    // the ladder below the corner of the older cars, and the bent step of the new ones
    ladder(s,c=mb(.022)){for(const x of[.98,1.30])blk.box(.030,.60,.035,M(s*x,.60,F+.05),c);for(const y of[.32,.50,.68])blk.box(.34,.026,y<.4?.13:.045,M(s*1.14,y,F+.05-(y<.4?.045:0)),y<.4?mb(.07):c)},
    stepNew(s){const C=mc(.42),z=F+.02;pipe([[s*1.40,.80,z+.04],[s*1.435,.42,z],[s*1.40,.335,z],[s*1.00,.300,z],[s*.965,.355,z]],.026,C,chr,8);chr.box(.40,.016,.13,M(s*1.20,.335,z-.02),mc(.34));for(let i=0;i<8;i++)chr.box(.010,.010,.12,M(s*1.20-.17+i*.049,.347,z-.02),mc(.18))},
    // chequered plate on top of the step in front of the door
    tread(y,x=.62,d0=.02,d1=.20){chr.box(x*2,.008,d1-d0,M(0,y,F+.05-(d0+d1)/2),mc(.13));for(let i=0;i<Math.round(x*2/.05);i++)for(let j=0;j<4;j++)chr.box(.026,.004,.006,M(-x+.03+i*.05,y+.006,F+.05-d0-.025-j*(d1-d0-.04)/3,(i+j)%2?.78:-.78),mc(.30))},
    // a little lamp under a hood, over the door
    porch(Q,x,y){blk.box(.11,.030,.055,on(x,y+.020,.030),mb(.03));Q.add(new T.SphereGeometry(.021,10,6),on(x,y,.030).multiply(new T.Matrix4().makeScale(1.7,.8,1)))}};
  return kit}
// ---- for the painted front: signs and stickers that sit behind or on the glass, and the marks of the weather. X, Y, p: metres to pixels
export function exitSign(A,E,X,Y,p,x,y,w=.16,man=true){const h=w*.34;for(const[g,k]of[[A,1],[E,.30]]){if(!g)continue;g.save();g.globalAlpha=1;g.fillStyle=k==1?'#e9efe9':'#3a4640';g.fillRect(X(x-w/2)-2,Y(y+h/2)-2,w*p+4,h*p+4);g.fillStyle=k==1?'#1d7a4c':'#0a3a20';g.fillRect(X(x-w/2),Y(y+h/2),w*p,h*p);g.fillStyle=k==1?'#fff':'#5d7568';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${h*p*.92}px Helvetica,Arial`;g.fillText('EXIT',X(x-(man?w*.13:0)),Y(y)+1,w*p*.66);if(man){const a=X(x+w*.36),b=Y(y),r=h*p*.12;g.beginPath();g.arc(a,b-r*2.6,r,0,7);g.fill();g.fillRect(a-r,b-r*1.4,r*2,r*2.6);g.fillRect(a-r*1.6,b+r,r*1.1,r*2.2);g.fillRect(a+r*.6,b+r,r*1.1,r*2.2)}g.restore()}}
export function sticker(A,X,Y,p,x,y,w,h,bg,L=[],ink='#fff'){A.save();A.fillStyle=bg;A.fillRect(X(x-w/2),Y(y+h/2),w*p,h*p);A.fillStyle=ink;A.textAlign='center';A.textBaseline='middle';L.forEach((t,i)=>{A.font=`700 ${h*p/L.length*.74}px Helvetica,Arial`;A.fillText(t,X(x),Y(y+h/2-h*(i+.5)/L.length)+1,w*p*.9)});A.restore()}
// runs of rust and dirt down from [x0,x1,y] seams and from single points
export function runs(A,X,Y,p,seams,{n=60,rgb='70,48,28',a=.26,l=.30,seed=5}={}){let s=seed*7919+1;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const[x0,x1,y]=seams[i%seams.length],x=X(x0+(x1-x0)*R()),q=l*p*(.2+R()*R()*1.4),k=A.createLinearGradient(0,Y(y),0,Y(y)+q);k.addColorStop(0,`rgba(${rgb},${a*(.35+R()*.8)})`);k.addColorStop(1,`rgba(${rgb},0)`);A.fillStyle=k;A.fillRect(x,Y(y),1.5+R()*6,q)}}
