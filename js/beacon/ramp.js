import*as T from'three';import{lerp,clamp}from'./core.js';import{M,rng}from'../geo.js';import{ctex}from'../train.js';import{weeds}from'../weeds.js';import{SNOW}from'../snow.js';import{PHONE}from'../phone.js';
// The ramp from Blandford Street down to the Kenmore tunnel (drawn after photos; the user, 1 Jan 2027: it needs serious work): two old cream walls with everything ninety years of rain
// and road salt have left on them, pipes and cables, the concrete rail with its sunk panels, the square posts at its end, and a mouth that has seen a few trolleys.
const BLK=[.02,.021,.022],Q1=[0,0,1,0,1,1,0,1],A0=352,A1=459;
// water marks: long dark drips that start at the top and lose themselves on the way down. Four to a sheet
function drips(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),r=rng(311);for(let k=0;k<4;k++){const X=k*256;g.save();g.beginPath();g.rect(X+2,0,252,512);g.clip();const film=g.createLinearGradient(0,0,0,512);film.addColorStop(0,'rgba(32,28,22,.55)');film.addColorStop(.25,'rgba(40,34,26,.20)');film.addColorStop(1,'rgba(40,34,26,0)');g.fillStyle=film;g.fillRect(X,0,256,512);
    for(let i=0;i<46;i++){const x=X+r()*256,w=2+r()*r()*26,h=90+r()*r()*420,a=.10+.34*r(),q=r(),col=q<.62?'30,27,22':q<.82?'78,44,20':'44,56,30',l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,`rgba(${col},${a})`);l.addColorStop(.6,`rgba(${col},${a*.6})`);l.addColorStop(1,`rgba(${col},0)`);g.fillStyle=l;g.fillRect(x,0,w,h)}
    for(let i=0;i<5;i++){/* lime */const x=X+r()*240,h=100+r()*240,l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'rgba(226,222,208,.5)');l.addColorStop(1,'rgba(226,222,208,0)');g.fillStyle=l;g.fillRect(x,0,3+r()*9,h)}
    for(let i=0;i<30;i++){g.strokeStyle=`rgba(24,21,18,${.25+.4*r()})`;g.lineWidth=1+r();g.beginPath();let x=X+r()*256,y=r()*512;g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+=(r()-.5)*26,y+=8+r()*22);if(i%6==0)g.stroke()}g.restore()}const t=ctex(c);t.wrapS=T.ClampToEdgeWrapping;return t}
export function ramp({R,St,B,mats,r}){
  mats.drips=new T.MeshStandardMaterial({map:drips(),transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const top=(g,s)=>R.g(g>0?'yN':'yS',s)+.55,inn=g=>g>0?1.82:-4.72,rail=s=>R.yT(s)+.12,P=(s,w,y)=>R.at(s,w,y),CON=[.80,.77,.69];
  const face=(s0,s1,g,y0,y1,key,col,uv,o=.012)=>{const w=inn(g)-g*o,a=P(s0,w,y0(s0)),b=P(s1,w,y0(s1)),c=P(s1,w,y1(s1)),d=P(s0,w,y1(s0)),[u0,v0,u1,v1]=uv,q=g>0?[b,a,d,c]:[a,b,c,d];B.at(s0,key).quad(...q,[u0,v0,u1,v0,u1,v1,u0,v1],col)};
  for(const g of[1,-1]){let n=0;for(let s=A0;s<A1;s+=3,n++){const e=Math.min(A1,s+3),h=top(g,s)-rail(s),yw=R.yaw(s+1.5),k=Math.floor(r()*4);
      // drips from the top edge; a second, lower set where the wall is tall
      face(s,e,g,z=>Math.max(rail(z)-.1,top(g,z)-3.4),z=>top(g,z),'drips',[1,1,1],[(k+.01)/4,clamp(1-h/3.4,0,1),(k+.99)/4,1]);
      if(h>2.6&&r()<.75){const j=Math.floor(r()*4);face(s,e,g,z=>rail(z)-.1,z=>rail(z)+1.5,'drips',[.9,.95,.8],[(j+.01)/4,1,(j+.99)/4,.45])}
      // joints between the pours, and the lines the boards left
      {const a=P(s,inn(g)-g*.01,rail(s)-.2),b=P(s,inn(g)-g*.01,top(g,s));B.at(s,'stone').bar(a,b,.022,[.20,.185,.16],4)}
      for(let y=top(g,s)-.62;y>rail(s)+.2;y-=.62)B.at(s,'fine').bar(P(s,inn(g)-g*.002,y),P(e,inn(g)-g*.002,y+(top(g,e)-top(g,s))),.006,[.42,.39,.34],3);
      // weep holes with what comes out of them
      if(h>1.5&&n%2){const y=rail(s)+.75,p=P(s+1.5,inn(g),y);B.at(s,'stone').add(new T.CylinderGeometry(.055,.055,.04,10),M(p[0],p[1],p[2],yw+Math.PI/2,Math.PI/2),BLK);const q=(u,v)=>P(s+1.5+u,inn(g)-g*.016,y+v),Z=g>0?[q(.16,-.9),q(-.13,-.9),q(-.06,0),q(.06,0)]:[q(-.13,-.9),q(.16,-.9),q(.06,0),q(-.06,0)];B.at(s,'drips').quad(...Z,[.26,.35,.30,.35,.30,1,.26,1],[1.2,.75,.5])}
      // the odd patch where somebody fixed something, in another gray
      if(h>1&&r()<.16){const a=.5+r()*1.2,b=.4+r()*.8,y=rail(s)+.3+r()*Math.max(.1,h-b-.5),p=P(s+1.4,inn(g)-g*.004,y);B.at(s,'concrete').box(...p,.02,b,a,yw,r()<.5?[.62,.61,.58]:[1.02,.99,.92],.3)}
    }
    // pipes and cables on brackets, down into the dark; they come up out of a steel cabinet at the top
    for(const[y,rr,c]of g<0?[[2.55,.055,[.30,.17,.10]],[2.36,.035,BLK],[2.24,.030,BLK],[2.13,.030,[.24,.25,.25]]]:[[2.45,.035,BLK],[2.34,.030,[.26,.27,.27]]])for(let s=A0;s<404;s+=4)B.at(s,'metal').bar(P(s,inn(g)-g*.10,rail(s)+y-.02*Math.sin(s)),P(s+4,inn(g)-g*.10,rail(s+4)+y-.02*Math.sin(s+4)),rr,c,7);
    for(let s=A0+1;s<405;s+=2)B.at(s,'metal').box(...P(s,inn(g)-g*.07,rail(s)+2.02),.14,.66,.05,R.yaw(s),[.17,.11,.075]);
    {const s=405.5,p=P(s,inn(g)-g*.18,rail(s)+1.45);B.at(s,'metal').box(...p,.34,1.2,.85,R.yaw(s),[.44,.46,.46]);B.at(s,'metal').box(p[0],p[1]+1.2,p[2],.40,.04,.92,R.yaw(s),[.34,.35,.35]);B.at(s,'metal').bar(P(s,inn(g)-g*.12,rail(s)+2.65),P(s,inn(g)-g*.12,top(g,s)+.9),.05,[.30,.17,.10],7)}
    // the rail along the top: posts, a sunk panel between them, a coping, the drips it leaves; a square post with a cap where it ends
    const wr=g>0?2.02:-4.92;for(let s=A0;s<A1;s+=3){const y=Math.max(R.g(g>0?'yN':'yS',s+1.5),R.yT(s+1.5))+.5,yw=R.yaw(s+1.5),c=B.at(s,'concrete'),v=.94+.12*r(),C=CON.map(x=>x*1.25*v);c.box(...P(s+1.5,wr,y),.16,1.12,3.02,yw,C.map(x=>x*.86),.3);c.box(...P(s+1.5,wr,y),.30,.20,3.02,yw,C,.3);c.box(...P(s+1.5,wr,y+.90),.30,.22,3.02,yw,C,.3,true);c.box(...P(s+.02,wr,y+.2),.30,.72,.34,yw,C,.3);c.box(...P(s+1.5,wr,y+1.12),.44,.13,3.02,yw,C.map(x=>x*.92),.3,true);
      for(const f of[1,-1]){const w=wr+f*.155,a=P(s,w,y+.1),b=P(s+3,w,y+.1),q=f*g>0?0:0,k=Math.floor(r()*4)/4,A=f<0?[a,b]:[b,a];B.at(s,'drips').quad(A[0],A[1],[A[1][0],A[1][1]+1.0,A[1][2]],[A[0][0],A[0][1]+1.0,A[0][2]],[k+.003,.35,k+.247,.35,k+.247,1,k+.003,1],[1,1,1]);void q}}
    {const s=A1+.1,y=R.yT(s)-.1,p=P(s,wr,y),yw=R.yaw(s);B.at(s,'concrete').box(...p,.62,2.0,.62,yw,CON.map(x=>x*1.3),.3);B.at(s,'concrete').box(p[0],p[1]+2.0,p[2],.78,.14,.78,yw,CON.map(x=>x*1.15),.3,true);B.at(s,'concrete').box(p[0],p[1]+2.14,p[2],.52,.10,.52,yw,CON.map(x=>x*1.3),.3);B.at(s,'stone').box(p[0],p[1],p[2],.64,.16,.64,yw,[.26,.13,.06])}
    // shrubs between the rail and the road, thick enough that nobody prunes them
    for(let s=A0-50;s<A1-3;s+=.95){if(r()<.08)continue;const k=.62+.5*r(),w=g>0?lerp(2.9,3.7,r()):-lerp(5.7,6.9,r());if(Math.abs(w)>St.kerb(g,s)-.55)continue;B.at(s,'hedge').add(new T.IcosahedronGeometry(.62,PHONE?1:2),M(...P(s,w,R.g(g>0?'yN':'yS',s)+.13+k*.36),r()*3).multiply(new T.Matrix4().makeScale(k*1.45,k*1.25,k*1.5)),[.8+.35*r(),.9+.25*r(),.65+.25*r()],.7)}}
  // the mouth: a deep lintel with a drip edge, rust where the bars show, two bulkhead lamps, the cables going in, and the plate nobody reads
  {const s=A0,y=rail(s)+4.23,yw=R.yaw(s),hi=R.g('yN',s)+.95,wall=(w,u)=>P(s+.32,w,u),b=B.at(s,'concrete');b.box(...P(s+.34,-1.55,y),6.9,.30,.14,yw,[.66,.63,.56],.3,true);b.box(...P(s+.36,-1.55,hi-.14),8.3,.16,.16,yw,[.84,.81,.74],.3,true);
    for(let k=0;k<5;k++){const w0=-4.9+k*1.36,w1=w0+1.34,j=(k*3%4)/4,a=wall(w0,y+.25),c=wall(w1,y+.25),H=hi-y-.35;B.at(s,'drips').quad(a,c,[c[0],c[1]+H,c[2]],[a[0],a[1]+H,a[2]],[j+.003,.1,j+.247,.1,j+.247,1,j+.003,1],[1,1,1])}
    for(const[w,l]of[[-3.9,.9],[-.4,.6],[.6,1.1]]){const a=P(s+.42,w,y-.01),c=P(s+.42,w+l,y-.01);for(const u of[.05,.13])B.at(s,'stone').bar([a[0],a[1]+u,a[2]],[c[0],c[1]+u,c[2]],.014,[.30,.13,.05],5)}
    for(const w of[-4.15,1.05]){const p=P(s+.5,w,y+.42);B.at(s,'metal').box(...p,.34,.24,.22,yw,BLK);B.at(s,'bulb').add(new T.SphereGeometry(.13,12,8),M(...P(s+.62,w,y+.50)))}
    const p=P(s+.35,-1.55,y+.62);B.at(s,'metal').box(...p,1.25,.52,.03,yw,[.78,.78,.74]);B.at(s,'metal').box(p[0],p[1]+.36,p[2],1.15,.12,.05,yw,[.55,.03,.02]);for(let k=0;k<2;k++)B.at(s,'metal').box(p[0],p[1]+.08+k*.12,p[2],[.95,.7][k],.05,.05,yw,[.06,.06,.06])}
  // the gray steel cabinet and the three little lamps at the end of the inbound platform
  {const s=461.5,w=-5.25,y=St.surf(s,w),p=P(s,w,y),yw=R.yaw(s),m=B.at(s,'metal');m.box(...p,.55,1.85,.95,yw,[.46,.48,.49]);m.box(p[0],p[1],p[2],.58,.16,.98,yw,[.26,.12,.05]);m.box(p[0],p[1]+1.85,p[2],.62,.05,1.02,yw,[.36,.38,.38]);const q=P(s-.9,w+.3,y+1.1);m.box(...q,.20,.72,.24,yw,BLK);m.bar(P(s-.9,w+.3,y),q,.035,BLK,6);for(const[k,c]of[[0,[.05,.5,.12]],[1,[.6,.35,.03]],[2,[.6,.04,.03]]])m.add(new T.SphereGeometry(.06,8,6),M(...P(s-.77,w+.3,y+1.22+k*.22)),c)}
}
// Weeds: knee high at the foot of the walls, along the fence and in the stones of the stops nobody has rebuilt yet
export function wild({R,scene}){const r=rng(77),L=[],put=(s,w,y,z)=>{const p=R.at(s,w,y);L.push([p[0],p[1],p[2],z])},step=PHONE?2.2:.6;
  for(let s=A0+2;s<560;s+=step)for(const w of[-4.6,-1.55,1.7])if(r()<(w==-1.55?.75:.5)&&!R.gap(s,1))put(s,w+(r()-.5)*.3,R.yT(s)-.06,.16+.38*r()*r());
  for(const[a,b]of[[2560,2680],[3380,3540],[3660,3840],[3900,3974],[4930,5010]])for(let s=a;s<b;s+=step*1.3)if(!R.gap(s,1.5)&&!R.paved(s)&&r()<.7)put(s,-1.55+(r()-.5)*.9,R.yT(s)-.04,.2+.45*r()*r());
  const G=weeds(L,{far:PHONE?55:100});scene.add(G);return{g:G,draw(c,on){if(on&&!!G.snow!=SNOW.on)G.winter(SNOW.on);G.visible=on&&!SNOW.on;if(G.visible)G.userData.show(c)}}}
