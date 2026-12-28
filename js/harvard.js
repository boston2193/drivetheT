import * as T from 'three';
import{M,loft as _loft}from'./geo.js';import{PHONE as PH}from'./phone.js';
import{span,wayOut}from'./exits.js';
// Harvard, the lower platform, after photographs of it. From left to right: a wall of grey concrete slabs with a tray of slack cables, a row of lit posters
// above that and a rounded cove up to the ceiling; the track and the platform edge under the low brown underside of the northbound platform; a slot in the
// middle that is open to the roof, crossed by steel tubes; brushed steel columns as thick as trees; and a second low ceiling over red tiled alcoves with benches.
// D = edge of the northbound platform, S = far side of the slot, C = the columns
export const HV={D:2.9,S:5.0,C:5.42,Y0:4.25,bay:8.16};
const TAN=[.80,.60,.335],MAR=[.235,.030,.042],RED=[.60,.045,.05],DK=[.235,.200,.170],SLAB=[.62,.55,.45];
// row, height, strength, kind
export const rows=H=>[[2.15,HV.Y0-.07,.66,'strip'],[6.35,HV.Y0-.07,.70,'strip'],[-1.93,3.28,.42,'wash'],[4.0,H-.3,.85,'roof'],[.6,H-.3,.8,'roof'],[-2.6,H-.3,.6,'roof']];
export function*harvard({c,b,sg,em,board,bulk,r,track,sec,prev,next,q}){
  const{a,b:z,X:XO}=c,F=1.165,{D,S,C,Y0,bay}=HV,at=(s,l,y,ry=0)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry,Math.atan(track.frame(s).grade))};
  const line=(x0,y0,x1,y1,m=.8)=>{const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/m)),o=[];for(let i=0;i<=n;i++)o.push([x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);return o},L=-2.15,N='HARVARD';
  const sw=(B,P,o={},p=a,e=z)=>_loft(b(B),track,()=>P,p,e,1.6,{u0:a,...o});
  const s0=c.p.s-9,n=27,s1=s0+n*.30,y1=F+n*.17,m1=s1+9,busy=(s,w=.6)=>s>s0-1.2-w&&s<m1+w;// the stairs and the bridge they lead to fill part of the slot
  const pipe=(l,y,rad,col,B='steel',p=a,e=z)=>b(B).sweep(track,Array.from({length:7},(_,i)=>{const t=Math.PI*(1.5-i/3);return[Math.cos(t)*rad,Math.sin(t)*rad]}),p,e,3,{lat:()=>l,y:()=>y,col,smooth:true});
  // brushed steel shows the room as long bright and dark streaks: painted on, because there is no mirror down here
  const shiny=(g,m,col,ax=0)=>{const B=b('hsteel'),k0=B.c.length,P=g.attributes.position;B.add(g,m,col);for(let i=0;i<P.count;i++){const t=ax?Math.atan2(P.getZ(i),P.getY(i)):Math.atan2(P.getZ(i),P.getX(i)),h=(ax?P.getX(i):P.getY(i)),e=(c,w)=>{let d=t-c;d-=Math.round(d/6.2832)*6.2832;return Math.exp(-d*d/w)},k=.34+.95*e(2.55,.030)+.55*e(-2.7,.10)+.50*e(.5,.05)+.30*e(-.9,.02)+.30*e(1.5,.25)+.10*Math.sin(t*23+h*.6);for(let q=0;q<3;q++)B.c[k0+i*3+q]*=k*[1,.95-.06*Math.sin(h*1.7),.86-.10*Math.sin(h*1.7)][q]}};
  // ---- the shell
  sw('ceil',q.roof(),{uv:.25,col:[.20,.19,.185]});
  const RIM=[[q.R+.55,-.55],[q.R+.55,Y0],[S,Y0],[S,q.H],[q.U,q.H],[q.U,Y0-.1],[L,Y0-.1],[L,-.55]];for(const[s,p]of[[a,prev],[z,next]])if(p){bulk(s,RIM,sec[p.k](s),'wall');const f=new T.PlaneGeometry(4,3.9);for(const e of[0,Math.PI])sg('dark0').add(f,at(s+(s==a?.06:-.06),q.tr,q.Y1-1.1+1.95,e),[0,0,0])}yield;
  // ---- the platform: grey bricks, a yellow edge, a long stripe of pale slabs beside the columns and thin ones across
  sw('ceil',[[1.64,-.5,.35],[1.64,.4,.8],[1.64,F]]);sw('yellow',[[1.64,F+.001],[2.25,F+.001]],{uv:1.64});sw('paver',line(2.25,F,q.R+.02,F),{uv:.8,col:[1.06,1.06,1.07]});sw('kt',[[C+.62,F+.004],[C+1.04,F+.004]],{uv:.2,col:[1.0,1.08,1.16]});for(let s=a+2.7;s<z;s+=5.44)b('kt').box(q.R-2.3,.008,.16,at(s,(q.R+2.3)/2,F+.001),[.95,1.03,1.1],.2);yield;
  // ---- the wall across the track
  sw('ceil',line(L,1.72,L,-.5,.7),{uv:.3,col:SLAB});sw('ceil',line(L,3.32,L,1.72,.6),{uv:.3,col:[1.55,1.32,.98]});
  {const o=[];for(let i=0;i<=7;i++){const t=Math.PI/2*(1+i/7);o.push([-1.22+.93*Math.cos(t),3.32+.93*Math.sin(t)])}sw('ceil',o,{uv:.3,smooth:true,col:[1.02,.80,.54]});const k=o.map(([x,y])=>[x+.012,y-.006]);for(let s=a+1.36;s<z;s+=1.36)_loft(b('dark'),track,()=>k,s,s+.03,1,{col:[.5,.42,.35],smooth:true})}yield;
  for(let s=a+1.36;s<z;s+=1.36){b('dark').box(.02,1.45,.03,at(s,L+.012,2.5),[1.1,.95,.75]);if(Math.round((s-a)/1.36)%2)b('dark').box(.02,2.0,.045,at(s,L+.012,.72),[.7,.65,.6])}
  b('dark').sweep(track,[[-.02,.0],[-.02,.03],[.22,.03],[.22,.0]],a,z,3,{lat:()=>L,y:()=>1.70,col:[1.2,1.15,1.1]});for(let s=a+.7;s<z;s+=1.36)b('dark').box(.2,.26,.03,at(s,L+.1,1.6),[1.1,1.05,1]);
  for(const[x,y,rad,w,f,col]of[[.07,.06,.016,.022,.9,[.62,.60,.55]],[.11,.075,.014,.03,.62,[.72,.70,.65]],[.16,.05,.018,.018,1.2,[.12,.12,.12]],[.13,.03,.016,.012,.8,[.5,.48,.44]]])b('prop').sweep(track,[[-rad,0],[0,rad],[rad,0],[0,-rad],[-rad,0]],a,z,.7,{lat:s=>L+x+w*Math.sin(s*f*1.7+x*50),y:s=>1.74+y+w*1.4*Math.sin(s*f+x*90)+w*Math.sin(s*f*2.3),col,smooth:true});yield;
  // posters, shoulder to shoulder the way the real ones hang, with bare stretches where nobody paid
  for(let s=a+3.4,i=0;s<z-2;s+=1.36,i++){if(i%11>7)continue;const u=(i*5)%6/6;b('steel').box(.03,1.40,.98,at(s,L+.02,2.55),[.75,.74,.70]);board('poster',s,L+.042,2.55,.96,1.16,-1,u,u+1/6)}
  for(let s=a+7,i=0;s<z-3;s+=10.88,i++)board(i==4?'DANGER. ALSO THIRD RAIL':'DANGER THIRD RAIL',s,L+.03,1.28,1.5,.26,-1);yield;
  // ---- the low brown ceiling over the track, in big panels; its edge is glazed tile, and carries the maroon wall people lean on upstairs
  sw('hpan',line(D,Y0,-1.24,Y0,.9),{uv:.22,col:DK});for(let s=a+2.04;s<z;s+=2.72)b('dark').box(D+1.24,.012,.03,at(s,(D-1.24)/2,Y0-.004),[.35,.33,.3]);for(const x of[-.2,1.35])b('dark').sweep(track,[[.02,0],[-.02,0]],a,z,3,{lat:()=>x,y:()=>Y0-.006,col:[.4,.36,.32]});
  sw('hv',line(D,q.Y1+.34,D,Y0-.02,.7),{uv:.83,col:TAN});sw('dark',[[D+.015,Y0+.02],[D+.015,Y0-.05],[D-.12,Y0-.05]],{col:[1.4,1.25,1.05]});yield;
  const pt=q.Y1+1.12;for(const P of[[[D+.03,pt],[D+.03,q.Y1+.34]],[[D-.22,q.Y1],[D-.22,pt]],[[D+.06,pt],[D-.25,pt]]].map((P,i)=>i==2?P.reverse():P))sw('hv',P,{uv:.83,col:MAR});for(let s=a+8;s<z-3;s+=13.5)board(N,s,D+.06,q.Y1+.74,1.9,.27,-1);
  // the northbound platform and its track
  const ue=q.tr+1.64;sw('paver',line(ue+.61,q.Y1,D-.1,q.Y1,.9),{uv:.8});sw('yellow',[[ue,q.Y1+.001],[ue+.61,q.Y1+.001]],{uv:1.64});sw('ceil',[[ue,q.Y1-1.2,.4],[ue,q.Y1]]);sw('ceil',[[q.U,q.Y1-1.35],[ue,q.Y1-1.35]],{col:[.3,.3,.3]});for(const x of[-.75,.75])b('steel').sweep(track,[[x-.035,q.Y1-1.17],[x-.035,q.Y1-1.16],[x+.035,q.Y1-1.16],[x+.035,q.Y1-1.17]],a,z,3,{lat:()=>q.tr});
  sw('ceil',line(q.U,q.H,q.U,q.Y1-1.4,.8),{uv:.3,col:[1.35,1.1,.78]});for(let s=a+6;s<z-3;s+=13.5)board(N,s,q.U+.05,q.Y1+2.02,1.7,.24,-1);yield;
  // ---- the far side of the slot: glossy tan tile going up past the northbound platform, a maroon band, and a dark gap under the roof
  sw('hv',line(S,Y0,S,q.H-1.55,.7),{uv:.83,col:TAN});sw('hv',[[S-.02,q.H-1.55],[S-.02,q.H-.95]],{uv:.83,col:MAR});sw('ceil',[[S,q.H-.95],[S,q.H]],{col:[.09,.085,.08]});sw('red',[[S-.03,q.Y1+1.95],[S-.03,q.Y1+2.18]]);for(let s=a+6;s<z-3;s+=13.5)board(N,s,S-.05,q.Y1+2.065,1.7,.22,1);pipe(S-.06,5.72,.025,[.55,.53,.50]);pipe(S-.05,7.95,.03,[.40,.36,.33]);yield;
  sw('hpan',line(q.R+.02,Y0,S,Y0,.9),{uv:.22,col:DK});sw('dark',[[S+.1,Y0-.04],[S-.015,Y0-.04],[S-.015,Y0+.06]],{col:[1.5,1.35,1.1]});for(let s=a+2.04;s<z;s+=2.72)b('dark').box(q.R-S,.012,.03,at(s,(q.R+S)/2,Y0-.004),[.35,.33,.3]);yield;
  // ---- steel: a column in every bay, and a tube from its head across the slot into the edge of the platform above
  let i=0;for(let s=a+4.3;s<z-1;s+=bay,i++){const col=[.86+.1*r(),.84+.1*r(),.80+.1*r()];shiny(new T.CylinderGeometry(.42,.42,Y0-F,PH?20:40,5,true),at(s,C,(Y0+F)/2),col);b('dark').add(new T.CylinderGeometry(.432,.432,.05,24,1,true),at(s,C,F+.025),[.6,.6,.6]);b('dark').add(new T.CylinderGeometry(.426,.426,.018,24,1,true),at(s,C,F+2.35),[.7,.7,.7]);
    if(!busy(s,.5)){const e=new T.CylinderGeometry(.42,.42,S-D+.2,PH?20:40,4,true);e.rotateZ(Math.PI/2);shiny(e,at(s,(S+D)/2,5.02),col,1);for(const x of[D+.02,S-.02]){const w=new T.CylinderGeometry(.47,.47,.05,24);w.rotateZ(Math.PI/2);b('dark').add(w,at(s,x,5.02),[1.1,1,.9])}}
    // a hanging lamp on a bracket from the tiled wall, and now and then a fan
    const h=s+bay/2;if(h<z-1&&!busy(h,.2)){b('steel').box(.62,.035,.035,at(h,S-.31,5.80),[.8,.8,.8]);b('steel').box(.14,.26,.14,at(h,S-.60,5.62),[.7,.7,.68]);const k=new T.CylinderGeometry(.09,.24,.26,18,1,true);b('prop').add(k,at(h,S-.60,5.38),[.75,.75,.72]);em.add(new T.SphereGeometry(.205,14,8),at(h,S-.60,5.27),[3.3,3.2,2.9]);
      if(i%3==1){const f=h+1.5;b('dark').box(.5,.05,.05,at(f,S-.25,5.35),[1.5,1.5,1.5]);const g=new T.TorusGeometry(.34,.018,6,24);for(const x of[0,.14]){const w=g.clone();w.rotateX(-.35);b('dark').add(w,at(f+x,S-.62,5.25),[.9,.9,.9])}for(let j=0;j<4;j++){const w=new T.BoxGeometry(.13,.30,.015);w.translate(0,.16,0);w.rotateZ(j*Math.PI/2+.3);w.rotateX(-.35);b('dark').add(w,at(f+.07,S-.62,5.25),[.8,.8,.8])}b('dark').add(new T.SphereGeometry(.09,10,8),at(f+.07,S-.62,5.25),[1.1,1.1,1.1])}}}yield;
  // ---- the wall behind the platform: alcoves in red and maroon tile with a wooden bench, between piers with a steel edge
  const R=q.R,B=R+.55,yb=F+.50,yt=F+1.98,gaps=[];for(const e of XO)gaps.push([e.s-e.w/2-(e.hole?0:.35),e.s+e.w/2+(e.hole?0:.35),e.hole]);gaps.sort((p,q)=>p[0]-q[0]);const free=[];{let s=a;for(const[p,e]of gaps){free.push([s,p]);s=e}free.push([s,z])}
  for(const[p,e,h]of gaps)if(!h){sw('hv',line(R,F,R,yt,.7),{uv:.83,col:MAR},p,e)}
  let k=0;for(const[p,e]of free){const L_=e-p;if(L_<.05)continue;const m=Math.max(0,Math.floor((L_-1.0)/5.44)),w=m?(L_-1.0)/m-1.0:0;for(let j=0;j<=m;j++){const u=p+j*(w+1.0),v=m?u+1.0:e,mid=(u+v)/2;b('hv').box(.56,yt-F,v-u,at(mid,R+.28,(F+yt)/2),k%2?TAN.map(x=>x*.92):MAR,.83);for(const x of[u+.05,v-.05])b('hsteel').box(.03,yt-F,.10,at(x,R-.006,(F+yt)/2),[.8,.79,.76]);k++;
      if(j<m){const s=v,t=v+w,col=k%2?RED:MAR;sw('hv',line(B,yb,B,yt,.7),{uv:.83,col},s,t);sw('dark',[[B,yt],[R,yt]],{col:[.6,.3,.3]},s,t);b('prop').box(.62,.07,w,at((s+t)/2,R+.25,yb),[.20,.105,.045]);sw('hv',[[R-.03,F],[R-.03,yb-.03]],{uv:.83,col:RED.map(x=>x*.9)},s,t);board(N,(s+t)/2-w*.28,R-.045,F+.24,.95,.17,1);
        for(let x=s+.55;x<t-.3;x+=.85){b('dark').box(.40,.025,.025,at(x,R+.24,yb+.36),[.8,.8,.8]);for(const y of[.05,.43])b('dark').box(.025,.34,.025,at(x,R+y,yb+.20),[.8,.8,.8])}
        if(k%6==4){b('prop').box(.03,1.14,1.56,at((s+t)/2,B-.03,F+1.38),[.3,.3,.3]);board('panel|Harvard|RED LINE - ASHMONT/BRAINTREE',(s+t)/2,B-.05,F+1.38,1.50,1.10,1)}else if(k%3==1){b('prop').box(.03,1.02,1.5,at((s+t)/2,B-.03,F+1.38),[.82,.81,.77]);const u0=k%6/6;for(const g of[-.36,.36])board('poster',(s+t)/2+g,B-.05,F+1.38,.62,.84,1,(u0+(g>0)/6)%1,(u0+(g>0)/6)%1+1/6)}}}yield}
  // the white and red band that carries the name, tan tile over it, and pipes in the dark under the ceiling
  const up=(m,y0,y1,off,o)=>{for(const[p,e,A,Z]of span(XO,1,a,z,y0,y1))sw(m,line(R-off,A,R-off,Z,.7),o,p,e)};up('prop',yt-.02,yt+.17,.04,{col:[.80,.80,.77]});up('red',yt+.17,yt+.47,.04,{});up('hv',yt+.47,Y0,0,{uv:.83,col:TAN});for(let s=a+5;s<z-3;s+=9.5)if(!XO.some(e=>Math.abs(e.s-s)<e.w/2+1.1))board(N,s,R-.055,yt+.32,1.7,.25,1);for(const[y,d]of[[4.06,.035],[4.14,.022],[3.96,.022]])pipe(R-.09,y,d,[.42,.40,.37]);yield;
  // ---- upstairs: a northbound train, holding for a schedule adjustment since you arrived, and people waiting for it to explain itself
  {const P=[[-1.38,.12],[-1.42,1.0],[-1.42,1.9],[-1.30,2.35],[-.8,2.62],[.8,2.62],[1.30,2.35],[1.42,1.9],[1.42,1.0],[1.38,.12]],Y=q.Y1-1.2;for(let i=0;i<3;i++){const p=a+27+i*21.4,e=p+20.9,W=(u,v,col)=>b('prop').sweep(track,P.slice(u,v).map(p=>[p[0],p[1]+Y]),p,e,2,{lat:()=>q.tr,col,smooth:true});W(0,2,[.62,.05,.06]);W(1,9,[.80,.79,.76]);W(8,10,[.62,.05,.06]);
      for(let j=0;j<7;j++){const s=p+2+j*2.8;if(j%3==1){b('prop').box(.03,1.85,1.25,at(s,q.tr+1.425,Y+1.15),[.55,.045,.05]);for(const x of[.3,-.3])em.box(.02,.7,.42,at(s+x,q.tr+1.45,Y+1.55),[1.3,1.25,1.1])}else{b('dark').box(.03,.85,1.9,at(s,q.tr+1.425,Y+1.48),[.4,.4,.4]);em.box(.02,.7,1.7,at(s,q.tr+1.45,Y+1.5),[1.5,1.45,1.25])}}for(const s of[p,e])b('dark').box(2.7,2.4,.05,at(s,q.tr,Y+1.4),[.5,.5,.5]);yield}}
  for(let i=0;i<18;i++){const s=a+3+r()*(z-a-6),l=D-.55-r()*r()*1.6,h=1.55+r()*.3,c=[[.05,.07,.12],[.30,.05,.05],[.10,.16,.10],[.22,.18,.12],[.03,.03,.035],[.28,.26,.24]][Math.floor(r()*6)],sk=[[.62,.42,.31],[.36,.22,.14],[.18,.10,.065]][Math.floor(r()*3)];b('prop').add(new T.CapsuleGeometry(.20,h*.42,4,10),at(s,l,q.Y1+h*.60),c);b('prop').add(new T.SphereGeometry(.105,12,10),at(s,l,q.Y1+h-.10),sk);b('prop').add(new T.SphereGeometry(.112,12,8,0,6.3,0,1.6),at(s,l,q.Y1+h-.08),[.05,.035,.025]);b('prop').box(.26,h*.45,.2,at(s,l,q.Y1+h*.22),[.04,.045,.07])}yield;
  // ---- lights
  for(const e of c.l){const v=e.q,W=e.w;if(e.t=='roof'){em.box(1.1,.05,.44,at(e.s,e.l,e.y+.12),[2.9*v*W[0],2.8*v*W[1],2.5*v*W[2]])}else if(e.t=='wash'){em.box(.05,.045,2.5,at(e.s,L+.07,e.y+.03),[3.0*v*W[0],2.8*v*W[1],2.3*v*W[2]]);b('dark').box(.12,.06,2.72,at(e.s,L+.05,e.y+.085),[1.2,1.1,1])}else{em.box(.20,.04,2.35,at(e.s,e.l,e.y),[3.6*v*W[0],3.5*v*W[1],3.2*v*W[2]]);b('dark').box(.34,.06,2.72,at(e.s,e.l,e.y+.035),[1.6,1.5,1.35])}}yield;
  let m=0;for(let s=a+.62;s<z;s+=1.36){b('ceil').box(S-q.U,.55,.16,at(s,(S+q.U)/2,q.H-.24),[.36,.32,.26]);if(++m%16==0)yield}
  // ---- the stairs up through the slot, between tiled sides, to the bridge over it
  {const l=(D+S)/2,W=1.5;for(let i=0;i<n;i++){const y=F+i*.17,s=s0+i*.30;b('paver').box(W,.17,.32,at(s,l,y+.085),[1.4,1.35,1.3],.8);b('yellow').box(W-.04,.012,.05,at(s-.13,l,y+.176),[.8,.8,.8])}yield;
    for(const g of[-1,1]){const x=l+g*(W/2+.09),K=9;for(let i=0;i<K;i++){const p=i/K,e=(i+1)/K,A=t=>s0-.2+(s1-s0+.2)*t,Y=t=>F+(y1-F)*t,lo=t=>Math.max(F-.02,Y(t)-.55);for(const f of[1,-1]){const X=x+f*.08,V=[[A(p),lo(p)],[A(e),lo(e)],[A(e),Y(e)+.98],[A(p),Y(p)+.98]],Q=V.map(([s,y])=>track.point(s,X,y)),u=V.map(([s,y])=>[(s-a)*.83,(y-F)*.83]);const o=f>0?[1,0,3,2]:[0,1,2,3];b('hv').quad(...o.map(i=>Q[i]),o.flatMap(i=>u[i]),TAN)}
        const t0=[[A(p),x-.08,Y(p)+.98],[A(e),x-.08,Y(e)+.98],[A(e),x+.08,Y(e)+.98],[A(p),x+.08,Y(p)+.98]].map(([s,x,y])=>track.point(s,x,y));b('hv').quad(...t0,[0,0,.25,0,.25,.13,0,.13],MAR)}
      const p=new T.Vector3(...track.point(s0,l+g*(W/2-.05),F+.92)),e=new T.Vector3(...track.point(s1,l+g*(W/2-.05),y1+.92)),d=e.clone().sub(p),H=d.length();b('hsteel').add(new T.CylinderGeometry(.024,.024,H,8),new T.Matrix4().compose(p.add(e).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),[1,1,1])}yield;
    // the underside, so nobody on the platform looks through the steps
    for(let i=0;i<9;i++){const p=i/9,e=(i+1)/9,A=t=>s0-.2+(s1-s0+.2)*t,Y=t=>Math.max(F-.02,F+(y1-F)*t-.55);b('hv').quad(...[[A(p),l+W/2+.17,Y(p)],[A(e),l+W/2+.17,Y(e)],[A(e),l-W/2-.17,Y(e)],[A(p),l-W/2-.17,Y(p)]].map(([s,x,y])=>track.point(s,x,y)),[0,0,.83,0,.83,1.5,0,1.5],TAN.map(v=>v*.7))}
    for(let s=s1;s<m1-.1;s+=2.25){b('paver').box(S-D+.2,.05,2.25,at(s+1.125,l,y1),[1.1,1.05,1],.8);b('ceil').box(S-D+.1,.05,2.25,at(s+1.125,l,y1-.45),DK);b('ceil').box(S-D+.1,.42,.05,at(s,l,y1-.22),[.4,.36,.3])}
    b('hv').box(S-D,1.55,.16,at(m1,l,y1+.32),TAN,.83);b('hv').box(S-D,.05,.22,at(m1,l,y1+1.12),MAR,.83);
    // up here the little wall along the northbound platform has a gap to walk through; from below the bridge just looks solid
    sg('EXIT').quad(...[[-.42,-.13],[.42,-.13],[.42,.13],[-.42,.13]].map(([u,v])=>track.point(s0-.02,l+u,F+3.0+v)),[0,0,1,0,1,1,0,1]);b('dark').box(.95,.32,.06,at(s0+.03,l,F+3.0),[.6,.6,.6]);for(const g of[-.4,.4])b('dark').box(.03,Y0+1.2-(F+3.1),.03,at(s0+.03,l+g,(Y0+1.2+F+3.1)/2),[.6,.6,.6]);b('dark').box(S-D,.05,.05,at(s0+.03,l,Y0+1.2),[.8,.8,.8])}yield;
  // hanging signs under the right-hand ceiling, and bins you could hide a tuba in
  for(const s of[a+22,z-30]){for(const g of[1,-1]){const m=at(s-g*.05,6.95,3.72,g>0?0:Math.PI);sg(N).quad(...[[-.8,-.13],[.8,-.13],[.8,.13],[-.8,.13]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(m).toArray()),[0,0,1,0,1,1,0,1])}b('dark').box(1.7,.32,.08,at(s,6.95,3.72),[.6,.6,.6]);for(const g of[-.6,.6])b('dark').box(.03,.4,.03,at(s,6.95+g,4.05),[.6,.6,.6])}
  for(let s=a+16;s<z-4;s+=17)if(!XO.some(e=>Math.abs(e.s-s)<e.w/2+.6))b('dark').add(new T.CylinderGeometry(.34,.32,.95,18),at(s,R-.55,F+.48),[.5,.5,.52]);
  for(const e of XO)yield*wayOut({b,sg,em,tk:track},e);
}
