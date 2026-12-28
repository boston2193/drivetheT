// The trail that crosses the D branch between Houghton Garden and the Webster woods, past Chestnut Hill. A player asked for it (issue 6 on GitHub).
// No gates, bells or lights: trolleys slow to walking pace by themselves. The spot is OpenStreetMap's. Turkeys, a deer or a coyote stand near it on some rides.
import*as T from'three';import{Builder,M}from'../geo.js';import{cv,ctex}from'../train.js';import{ball,pipe}from'../critters.js';
export const TRAIL=11897.8,TRAIL_SLOW=[TRAIL-42,TRAIL+5,10];
const HALF=2.2;
const look=()=>{const[c,g]=cv(256,320);g.fillStyle='#efeee8';g.fillRect(0,0,256,320);g.strokeStyle='#111';g.lineWidth=7;g.strokeRect(9,9,238,302);g.fillStyle='#111';g.textAlign='center';for(const[t,y,z]of[['LOOK',84,70],['BOTH',156,70],['WAYS',228,70],['TROLLEYS DO NOT SWERVE',282,17]]){g.font=`700 ${z}px "Helvetica Neue",Helvetica,Arial,sans-serif`;g.fillText(t,128,y)}return ctex(c)};
// grid = the corners the ground is drawn with, so that the path lies on it and not under it
export function trail({tk,B,X,land,yawOf,sep,sign,grid}){
  const s0=TRAIL,pt=(g,s,a,y)=>tk.point(s,X(g,s,a),y),gh=(g,s,a)=>{const{S0,ds,W}=grid,k=S0+ds*Math.floor((s-S0)/ds),f=(s-k)/ds;let i=0;while(i<W.length-2&&W[i+1]<a)i++;const u=Math.max(0,(a-W[i])/(W[i+1]-W[i])),h=q=>land(q,g,W[i])*(1-u)+land(q,g,W[i+1])*u;return h(k)*(1-f)+h(k+ds)*f-tk.height(s)};
  // boards level with the rails, on both tracks and between them
  const S=-sep(s0);for(const[l0,l1]of[[-.68,.68],[S-.68,S+.68],[S+.80,-.80],[.80,2.3],[S-2.3,S-.80]])for(const e of[-1,1])B.at(s0,'concrete').box(...tk.point(s0+e*HALF/2,(l0+l1)/2,-.30),l1-l0,.27,HALF-.03,yawOf(s0),[.40,.38,.35],.4);
  const dirt=[.86,.72,.54],wob=a=>Math.sin(a*.21)*Math.min(1.3,Math.max(0,a-4)*.12);
  for(const g of[1,-1]){const A=[2.3,3.5,4.5,6,8,10.5,13.5,17,21,26,31,38,46],y=(a,s)=>a<3.4?-.04:gh(g,s,a)+.05,w=a=>a<4?HALF:Math.max(.95,HALF-(a-4)*.16);
    for(let i=0;i<A.length-1;i++){const[a,b]=[A[i],A[i+1]],P=(q,e)=>{const s=s0+wob(q)+e*w(q);return pt(g,s,q,y(q,s))},v=[P(a,-1),P(b,-1),P(b,1),P(a,1)],t=q=>[q[0]*.35,q[2]*.35],c=i<1?[.62,.55,.46]:dirt;const o=g>0?v:[v[1],v[0],v[3],v[2]];B.at(s0,'ballast').quad(...o,o.flatMap(t),c)}
    // the sign faces whoever comes out of the woods
    const s=s0-g*2.9,a=4.7,y0=gh(g,s,a);B.at(s0,'metal').bar(pt(g,s,a,y0-.2),pt(g,s,a,y0+2.35),.035,[.32,.33,.33],6);const p=pt(g,s,a+.05,y0+1.95);sign(look.t??=look(),M(p[0],p[1],p[2],yawOf(s)+g*Math.PI/2),.56,.70,s);B.at(s0,'metal').box(...pt(g,s,a+.028,y0+1.6),.02,.70,.56,yawOf(s),[.42,.43,.43])}
  return gh}
// ---- the animals, looking up at the trolley now and then. -Z is forward
const mesh=b=>{const m=new T.Mesh(b.geometry(),beast.m??=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));m.castShadow=true;return m};
const beast=(b,n,x,y,z)=>{const G=new T.Group(),h=mesh(n);G.add(mesh(b));h.position.set(x,y,z);G.add(h);G.head=h;return G};
function turkey(){const b=new Builder(),n=new Builder(),d=[.050,.036,.026],l=[.115,.080,.050],q=[.30,.22,.14],r=[.34,.085,.07],s=[.20,.13,.10];
  ball(b,0,.50,.02,.165,.175,.27,d,22,16,(x,y,z)=>[x*(1-.25*Math.max(0,z)),y-.15*z,z]);ball(b,0,.50,-.17,.12,.135,.13,[.075,.050,.032],16,12);for(const g of[-1,1]){ball(b,g*.145,.51,.05,.045,.115,.21,l,14,10);for(let i=0;i<5;i++)ball(b,g*.172,.555-.032*i,.10+.012*i,.010,.010,.13,q,6,5);pipe(b,[[g*.065,.38,.0],[g*.07,.22,.045],[g*.07,.03,.01]],.013,s,7);for(const t of[-.35,0,.35])pipe(b,[[g*.07,.02,.01],[g*.07+Math.sin(t)*.05,.012,-.05],[g*.07+Math.sin(t)*.08,.008,-.085]],.007,s,5)}
  for(let i=-3;i<=3;i++)ball(b,i*.030,.455-.006*i*i,.36,.026,.012,.19,i%2?l:d,8,6,(x,y,z)=>[x,y-1.2*z*(1/12)*2,z]);ball(b,0,.41,.53,.10,.016,.022,q,10,6);
  pipe(n,[[0,-.06,.05],[0,.08,-.03],[0,.19,-.035],[0,.27,-.045]],.027,r,9);ball(n,0,.29,-.062,.027,.029,.040,[.30,.25,.27],12,9);n.add(new T.ConeGeometry(.012,.045,7),M(0,.284,-.115,0,-Math.PI/2),[.42,.33,.20]);ball(n,0,.23,-.082,.011,.030,.010,[.50,.05,.05],8,6);for(const g of[-1,1])ball(n,g*.025,.297,-.074,.005,.006,.006,[.01,.01,.01],6,5);return beast(b,n,0,.55,-.24)}
function deer(){const b=new Builder(),n=new Builder(),c=[.235,.140,.075],u=[.50,.42,.33],k=[.035,.028,.024];
  ball(b,0,.86,.0,.170,.215,.50,c,24,16,(x,y,z)=>[x*(1-.12*z*z),y+(z>0?.06*z:-.02),z]);ball(b,0,.75,.02,.125,.125,.40,u,16,10);ball(b,0,.88,-.36,.145,.215,.20,c,18,12);ball(b,0,.90,.36,.155,.205,.20,c,18,12);
  for(const g of[-1,1])for(const z of[-.36,.38]){const f=z<0?-1:1;pipe(b,z<0?[[g*.095,.80,z],[g*.095,.46,z-.015],[g*.095,.07,z]]:[[g*.10,.84,z],[g*.10,.58,z-.07],[g*.10,.43,z+.07],[g*.10,.07,z+.02]],.030,c,8);ball(b,g*.097,.74,z,.055,.17,.085,c,12,9);ball(b,g*.097,.045,z+(f>0?.015:-.01),.027,.045,.040,k,8,6)}
  ball(b,0,.93,.55,.035,.085,.035,c,8,6);ball(b,0,.91,.575,.025,.075,.025,[.75,.72,.66],8,6);
  // the neck leans forward and gets thinner toward the head
  for(let i=0;i<=9;i++){const u=i/9,w=.112-.052*u;ball(n,0,-.10+.33*u,.09-.24*u,w*.78,w*1.05,w,c,14,10)}ball(n,0,.075,-.105,.030,.075,.032,u,10,8);
  const Y=-.165,Z=-.075;ball(n,0,.44+Y,-.17+Z,.064,.070,.100,c,16,12);ball(n,0,.405+Y,-.285+Z,.036,.037,.100,c,14,10);ball(n,0,.408+Y,-.378+Z,.021,.019,.018,k,8,6);ball(n,0,.382+Y,-.30+Z,.027,.018,.070,u,10,7);
  for(const g of[-1,1]){ball(n,g*.055,.455+Y,-.215+Z,.012,.015,.017,[.012,.010,.009],8,6);const e=(x,y,z)=>{const q=1-.55*Math.max(0,x*g);return[x,y*q+.75*x*g,z*q]};ball(n,g*.108,.505+Y,-.105+Z,.082,.036,.016,c,12,8,e);ball(n,g*.108,.505+Y,-.116+Z,.060,.022,.012,u,10,6,e)}return beast(b,n,0,.94,-.46)}
function coyote(){const b=new Builder(),n=new Builder(),c=[.215,.170,.120],u=[.46,.40,.32],k=[.05,.042,.036];
  ball(b,0,.46,.0,.105,.125,.34,c,20,14);ball(b,0,.42,-.02,.085,.095,.28,u,14,10);ball(b,0,.47,-.24,.105,.140,.14,c,14,10);ball(b,0,.51,.03,.055,.090,.30,k,12,8);
  for(const g of[-1,1])for(const z of[-.24,.25]){pipe(b,z<0?[[g*.06,.43,z],[g*.06,.24,z+.012],[g*.06,.035,z]]:[[g*.065,.44,z],[g*.065,.31,z-.04],[g*.065,.19,z+.05],[g*.065,.035,z+.015]],.020,[.30,.235,.165],7);ball(b,g*.063,.38,z,.035,.095,.055,c,10,8);ball(b,g*.062,.018,z-.012,.024,.018,.036,[.27,.21,.15],8,6)}
  pipe(b,[[0,.47,.30],[0,.38,.42],[0,.24,.48],[0,.14,.50]],.046,c,9);ball(b,0,.12,.50,.030,.055,.032,k,8,6);
  pipe(n,[[0,-.05,.10],[0,.07,0],[0,.15,-.07]],.070,c,10);ball(n,0,.19,-.10,.062,.058,.075,c,14,10);ball(n,0,.165,-.185,.028,.026,.075,u,12,8);ball(n,0,.180,-.185,.022,.018,.070,c,10,7);ball(n,0,.176,-.262,.013,.012,.012,[.01,.01,.01],8,6);for(const g of[-1,1]){n.add(new T.ConeGeometry(.028,.095,8),M(g*.040,.275,-.075),c);ball(n,g*.034,.205,-.150,.007,.008,.008,[.01,.01,.01],6,5)}return beast(b,n,0,.52,-.32)}
export function wildlife(group,{tk,X,gh,yawOf}){const R=Math.random,q=new URLSearchParams(location.search).get('animal'),pick=R(),what=q||(pick<.45?'turkey':pick<.60?'deer':pick<.72?'coyote':''),L=[],g=R()<.6?1:-1;
  const put=(m,ds,a,ry)=>{const s=TRAIL+ds;m.position.set(...tk.point(s,X(g,s,a),gh(g,s,a)+.01));m.rotation.y=yawOf(s)+ry;m.t=R()*9;m.a=R()*.4+.5;group.add(m);L.push(m)};
  if(what=='turkey')for(let i=0,n=3+Math.floor(R()*3);i<n;i++)put(turkey(),-1.1+R()*2.2,6.6+i*1.5+R()*.6,R()*6.283);if(what=='deer')put(deer(),.2,8.8,g*(.9+R()*.5));if(what=='coyote')put(coyote(),-.1,7.6,g*(1+R()*.6));
  return{what,update(s){const on=Math.abs(s-TRAIL)<260;for(const m of L){m.visible=on;if(!on)continue;const t=performance.now()*.001*m.a+m.t,e=Math.sin(t*.7),d=what=='turkey'?Math.max(0,Math.sin(t*1.3)-.35)*1.5:0;m.head.rotation.set(-d,e*(what=='turkey'?.8:.45)*(1-Math.min(1,d)),0)}}}}
