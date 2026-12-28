import*as T from'three';
import{Buf}from'../beacon/core.js';import{M}from'../geo.js';import{cv,ctex}from'../train.js';import{as,KIND}from'./cablit.js';import{strict}from'../realism.js';
// Everything in an operator's cab that is not the desk, after photos of the real ones: a lamp, a vent, a loudspeaker and a hatch in the ceiling, seams and screws,
// a heater under the window, the vest on its hook, a fire extinguisher, a first aid box, the red door release, and thirty years of stickers and taped-up notices.
const U1=[0,0,1,0,1,1,0,1],W=1024,CELL={smoke:[0,0,250,250],only:[256,0,384,120],step:[256,130,384,120],aid:[650,0,180,240],rel:[840,0,180,240],paper:[0,260,300,400],memo:[310,260,240,240],insp:[560,260,220,140],low:[560,410,440,70],keys:[790,260,220,140],vestb:[310,510,200,150],cal:[520,520,260,300],tag:[790,490,220,120]};
let sheet=null;const pic=()=>{if(sheet)return sheet;const[c,g]=cv(W,W),j=!strict(),box=(k,f)=>{const[x,y,w,h]=CELL[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()},t=(s,x,y,z,col='#17191a',al='center',fw=700,fit)=>{g.fillStyle=col;g.font=`${fw} ${z}px Helvetica,Arial`;g.textAlign=al;g.textBaseline='middle';fit?g.fillText(s,x,y,fit):g.fillText(s,x,y)};
  box('smoke',(w,h)=>{g.fillStyle='#ecebe4';g.fillRect(0,0,w,h);g.fillStyle='#222';g.fillRect(50,112,120,22);g.fillStyle='#b9541c';g.fillRect(170,112,24,22);g.strokeStyle='#c4161c';g.lineWidth=20;g.beginPath();g.arc(125,122,92,0,7);g.moveTo(60,57);g.lineTo(190,187);g.stroke()});
  box('only',(w,h)=>{g.fillStyle='#c4161c';g.fillRect(0,0,w,h);t('OPERATOR ONLY',w/2,44,40,'#fff');t(j?'and whoever left this coffee':'NO ADMITTANCE',w/2,86,24,'#fff','center',500)});
  box('step',(w,h)=>{g.fillStyle='#f0c400';g.fillRect(0,0,w,h);t('WATCH YOUR STEP',w/2,44,37);t(j?'the floor is older than you':'EXIT WITH CARE',w/2,86,24,'#17191a','center',500)});
  box('aid',(w,h)=>{g.fillStyle='#e6e8e4';g.fillRect(0,0,w,h);g.fillStyle='#11743c';g.fillRect(65,34,50,120);g.fillRect(30,69,120,50);t('FIRST AID',w/2,186,27,'#11743c');if(j)t('one bandage, used',w/2,216,17,'#555','center',500)});
  box('rel',(w,h)=>{g.fillStyle='#c4161c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(8,8,w-16,80);t('EMERGENCY',w/2,34,23,'#c4161c');t('DOOR RELEASE',w/2,64,20,'#c4161c');t('PULL',w/2,214,27,'#fff')});
  box('paper',(w,h)=>{g.fillStyle='#f2efe3';g.fillRect(0,0,w,h);t('SPEED RESTRICTIONS',w/2,30,23);t(j?'(short version)':'BULLETIN 41',w/2,56,16,'#444','center',500);const L=j?['Park St - Boylston: slow','Boylston - Arlington: slow','Arlington - Copley: slow','Copley - Hynes: slow','Hynes - Kenmore: guess','Everywhere else: see above']:['Park St - Boylston  10','Boylston curve  6','Copley Jct  10','Hynes  25','Kenmore  10','Portal  15'];L.forEach((s,i)=>{t(s,20,96+i*44,18,'#222','left',500);g.fillStyle='#bbb6a6';g.fillRect(20,116+i*44,w-40,2)});g.fillStyle='rgba(120,80,30,.20)';g.beginPath();g.arc(226,340,42,0,7);g.arc(226,340,36,0,7,true);g.fill();g.fillStyle='rgba(235,225,170,.8)';g.fillRect(110,-4,80,18)});
  box('memo',(w,h)=>{g.fillStyle='#f3dc62';g.fillRect(0,0,w,h);const L=j?['if the wipers stop,','drive faster.','if the train stops,','that is the T.','- night shift']:['LOST ITEMS:','turn in at','RIVERSIDE','before end','of shift'];L.forEach((s,i)=>t(s,w/2,40+i*40,23,'#2b2817','center',600,w-20))});
  box('insp',(w,h)=>{g.fillStyle='#e9ebe6';g.fillRect(0,0,w,h);t('INSPECTED',w/2,24,22,'#11743c');for(let i=0;i<4;i++){t(['MAR','JUN','SEP','DEC'][i],14,52+i*24,16,'#333','left',500);t(j&&i==3?'soon':['ok','ok','ok','ok'][i],w-20,52+i*24,18,'#1b3f8c','right',600)}});
  box('low',(w,h)=>{g.fillStyle='#17191a';g.fillRect(0,0,w,h);t('VEHICLE HEIGHT 11 FT 9 IN    600 V DC',w/2,h/2,21,'#e8e6da')});
  box('keys',(w,h)=>{g.fillStyle='#22262a';g.fillRect(0,0,w,h);t('CIRCUIT BREAKERS',w/2,26,20,'#e8e6da');for(let i=0;i<16;i++){g.fillStyle='#d5d3c8';g.fillRect(16+i%8*25,48+(i>>3)*42,17,26);g.fillStyle='#17191a';g.fillRect(19+i%8*25,(i==6?62:51)+(i>>3)*42,11,10)}});
  box('vestb',(w,h)=>{g.fillStyle='#d9d8cc';g.fillRect(0,0,w,h);t('T',w/2,h/2,90,'#17191a')});
  box('cal',(w,h)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,w,h);g.fillStyle='#11743c';g.fillRect(0,0,w,60);t(j?'DAYS WITHOUT':'SAFETY FIRST',w/2,22,22,'#fff');t(j?'A DELAY':'EVERY TRIP',w/2,45,18,'#fff');t(j?'0':'T',w/2,170,150,'#c4161c');if(j)t('(record: 0)',w/2,268,22,'#444','center',500)});
  box('tag',(w,h)=>{g.fillStyle='#f1eee2';g.fillRect(0,0,w,h);t('CHARGE GAUGE',w/2,28,20);g.fillStyle='#11743c';g.fillRect(24,50,w-48,24);t('NEXT CHECK 06/27',w/2,98,18,'#444','center',500)});
  sheet=ctex(c);sheet.anisotropy=8;return sheet};
// o: C the middle of the car, hw(z) half its width inside, top / bot ceiling and floor, z0..z1 how far the ceiling reaches, hdr the slope over the windscreen
// [y, z, y, z], wall colour, zP the face of the wall behind you with vest / note places in x, strip a bare bit of the left wall (z), post one of the right wall (z)
export function fitCab({b,e,G,mats,box:rb},o){const f=new Buf(),{C,hw,top,bot,wall:w,zP}=o,mul=(c,k)=>c.map(v=>v*k),DK=[.030,.031,.033],GR=[.33,.335,.34],ST=[.60,.61,.60],B=(x,y,z,W_,H,D,col,k=0,ry=0,rx=0)=>as(e,k,()=>e.add(rb(W_,H,D),M(x,y,z,ry,rx),col)),seam=mul(w,.42),
    // flat pictures: p(u,v) gives the place of a point on them
    put=(k,p)=>{const[x,y,cw,ch]=CELL[k],a=(x+1)/W,c=(x+cw-1)/W,d=1-(y+ch-1)/W,h=1-(y+1)/W;f.quad(p(0,0),p(1,0),p(1,1),p(0,1),[a,d,c,d,c,h,a,h])},
    screw=(x,y,z,rx=0,rz=0)=>as(e,1,()=>e.add(new T.CylinderGeometry(.0052,.0052,.003,10),M(x,y,z,0,rx,rz),ST));
  // ---- ceiling
  {const y=top-.004,X=z=>hw(z)-.26,z0=o.z0,z1=o.z1;for(const z of[z0+.015,(z0+z1)/2])B(C,y,z,2*X(z),.004,.007,seam);for(const s of[-.48,.48]){B(C+s,y,(z0+z1)/2,.006,.004,z1-z0,seam);for(let z=z0+.09;z<z1;z+=.21)for(const q of[-.022,.022])screw(C+s+q,y-.001,z)}
    const lz=o.lamp??.16,lx=o.lx??C-.10;B(lx,y-.008,lz,.60,.024,.20,[.50,.505,.50],4);B(lx,y-.020,lz,.54,.012,.145,[.86,.87,.83],2);for(let i=0;i<17;i++)B(lx-.25+i*.03125,y-.0262,lz,.003,.0012,.14,[.62,.63,.60]);for(const s of[-.285,.285])for(const q of[-.08,.08])screw(lx+s,y-.021,lz+q);
    const vx=C-.70,vz=o.vent??.22;B(vx,y-.004,vz,.24,.012,.36,mul(w,.82),4);for(let i=0;i<11;i++)B(vx,y-.010,vz-.145+i*.029,.20,.004,.012,DK);for(const s of[-.105,.105])for(const q of[-.165,.165])screw(vx+s,y-.011,vz+q);
    const sx=C+.70,sz=o.spk??.30;as(e,4,()=>e.add(new T.CylinderGeometry(.088,.092,.012,32),M(sx,y-.004,sz),mul(w,.86)));for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(i*i+j*j<18)e.add(new T.CylinderGeometry(.0052,.0052,.002,8),M(sx+i*.0155,y-.0108,sz+j*.0155),DK);
    // the hatch, with two turn-locks
    if(o.hatch!=null){const hz=o.hatch,hs=.20;for(const s of[-1,1]){B(C+s*hs,y-.001,hz,.010,.008,2*hs,DK);B(C,y-.001,hz+s*hs,2*hs+.01,.008,.010,DK);as(e,1,()=>e.add(new T.CylinderGeometry(.018,.018,.008,18),M(C+s*.12,y-.006,hz-hs+.05),ST));B(C+s*.12,y-.012,hz-hs+.05,.006,.006,.026,[.2,.2,.2])}}
    // a rubber-covered cable from the lamp to the wall that somebody meant to box in
    as(e,5,()=>{let p=[lx+.30,y-.010,lz];for(let i=1;i<=7;i++){const q=[lx+.30+(sx-.09-lx-.30)*i/7,y-.010-.010*Math.sin(i/7*3.14),lz+(sz-lz)*i/7];e.bar(p,q,.0055,DK,7);p=q}})}
  // ---- the slope over the windscreen
  if(o.hdr){const[ya,za,yb,zb]=o.hdr,l=Math.hypot(yb-ya,zb-za),nx=[0,-(zb-za)/l,(yb-ya)/l],p=(x,v,h=.004)=>[x,ya+(yb-ya)*v+nx[1]*h,za+(zb-za)*v+nx[2]*h],rx=Math.atan2(zb-za,yb-ya)*-1,pl=(k,x0,x1,v0,v1,h=.005)=>put(k,(u,v)=>p(x0+(x1-x0)*u,v0+(v1-v0)*v,h)),bx=(x,v,W_,H,D,col,k=0,h=0)=>{const q=p(x,v,h);B(...q,W_,D,H,col,k,0,-Math.atan2(yb-ya,zb-za))};
    bx(C,.60,.50,.23,.012,mul(w,.90),4);pl('keys',C-.10,C+.10,.40,.78,.0085);for(const s of[-.235,.235])for(const v of[.44,.76])screw(...p(C+s,v,.007));as(e,1,()=>e.add(new T.CylinderGeometry(.013,.013,.010,16),M(...p(C+.19,.60,.010)),ST));
    pl('low',C-.80,C-.42,.40,.54);pl('insp',C+.44,C+.62,.42,.66);for(const s of[-.36,.36])bx(C+s,.5,.005,l*.94,.004,seam);
    // the little round mirror for watching the saloon without turning round
    {const q=p(o.mir??C+.52,.16,.05);as(e,1,()=>{const s=new T.SphereGeometry(.16,26,8,0,6.29,0,.48);s.translate(0,-.142,0);e.add(s,M(q[0],q[1]-.045,q[2]+.045,0,1.25),[.80,.82,.83])});as(e,5,()=>e.add(new T.TorusGeometry(.074,.007,8,32),M(q[0],q[1]-.045,q[2]+.045,0,-.32),DK));e.bar([q[0],q[1]+.035,q[2]-.01],[q[0],q[1]-.035,q[2]+.03],.008,DK,8)}
    // close the hole above the first bit of side wall, and run a bead along the joint
    for(const g of[1,-1]){const z=o.zs,X=hw(z),q=(dx,y)=>[C+g*(X-dx),y,z],yc=top-.20,pts=[q(0,yc),q(.07,yc+.12),q(.24,top)];for(let i=0;i<2;i++)b.quad(pts[i],pts[i+1],q(0,top),q(0,top),U1,mul(w,.62));for(let i=0;i<2;i++)e.bar(pts[i],pts[i+1],.007,mul(w,.72),7);e.bar(q(0,yc),q(0,o.sill),.007,mul(w,.72),7)}}
  // ---- left wall: panel joints, a heater under the window
  const L=(z,y,x=0)=>[C-hw(z)+x,y,z],yaw=z=>Math.atan2(hw(z+.1)-hw(z-.1),.2);
  for(const z of o.seams||[]){const p=L(z,(bot+o.sill)/2,.003);B(...p,.005,o.sill-bot-.02,.006,seam);for(let y=bot+.10;y<o.sill-.04;y+=.17)for(const q of[-.022,.022])screw(...L(z+q,y,.003),0,Math.PI/2)}
  if(o.heat){const[a,c]=o.heat,m=(a+c)/2,y=bot+.14,q=L(m,y,.035);B(...q,.07,.22,c-a,mul(w,.72),4,-yaw(m));for(let i=0;i<(c-a)/.022-3;i++){const z=a+.035+i*.022;for(const v of[-.045,.03])B(...L(z,y+v,.071),.004,.055,.008,DK,0,-yaw(m))}}
  // the first aid box, or where the wall is too narrow just its sign
  if(o.strip!=null){const z=o.strip,y=o.aidY??-.02;B(...L(z,y,.030),.06,.25,.185,[.70,.71,.69],4,-yaw(z));put('aid',(u,v)=>L(z+.085-.17*u,y-.115+.23*v,.0615+(z-.085-(z+.085))*0));B(...L(z,y-.133,.045),.02,.012,.04,ST,1)}
  // ---- right wall, between the window and the door: the red release
  if(o.post!=null){const z=o.post,R=(zz,y,x)=>[C+hw(zz)-x,y,zz],y=.02,wd=o.postW??.13;B(...R(z,y,.018),.036,wd*1.42,wd*1.06,[.42,.02,.02],4,yaw(z));put('rel',(u,v)=>R(z-wd/2+wd*u,y-wd*.665+wd*1.33*v,.038));as(e,4,()=>{for(const q of[-1,1])e.bar(R(z+q*wd*.24,y-.01,.036),R(z+q*wd*.24,y-.025,.062),.0055,[.80,.79,.74],8);e.bar(R(z-wd*.24,y-.025,.062),R(z+wd*.24,y-.025,.062),.0062,[.80,.79,.74],8)});if(o.stepY!=null)put('step',(u,v)=>R(z-wd*.53+wd*1.06*u,o.stepY-wd*.166+wd*.332*v,.006))}
  // ---- the wall behind you. x runs the other way when you look back
  const K=(k,x,y,W_,H,d=.004,rot=0)=>put(k,(u,v)=>{const a=(u-.5)*W_,c=(v-.5)*H;return[x-(a*Math.cos(rot)-c*Math.sin(rot)),y+a*Math.sin(rot)+c*Math.cos(rot),zP-d]});
  for(const[k,x,y,W_,H,rot]of o.notes||[]){K(k,x,y,W_,H,.005,rot||0)}
  // a yellow-green vest on a hook, folds and all
  if(o.vest!=null){const x=o.vest,y=o.vestY??.20,z=zP-.030,Y1=[.55,.72,.02],SV=[.62,.63,.60],n=14;as(e,1,()=>{e.add(new T.CylinderGeometry(.016,.016,.006,16),M(x,y+.035,zP-.004,0,Math.PI/2),ST);e.bar([x,y+.03,zP],[x,y+.012,zP-.045],.0055,ST,8);e.bar([x,y+.012,zP-.045],[x,y+.032,zP-.058],.0055,ST,8)});
    const wd=v=>.055+.115*Math.min(1,v*3.2)+.018*v,P=(i,v,dz=0)=>{const u=i/n*2-1,s=Math.sin(i*1.9+.6)*.016*(.25+v)+Math.sin(i*.8)*.012*v;return[x+u*wd(v)+.02*v*Math.sin(3*v),y-.60*v-(1-Math.abs(u))*.0-Math.abs(u)*.05*(1-v),z-.018-s-.016*(1-u*u)+dz]},V=[0,.10,.22,.38,.46,.60,.68,.84,1],S0=b.n;
    for(let j=0;j<V.length-1;j++)for(let i=0;i<n;i++){const mid=i==n/2||i==n/2-1,refl=j==3||j==5,sh=.72+.38*Math.abs(Math.sin(i*1.9+1.4)),c=mul(refl?SV:j==0||Math.abs(i-n/2+.5)<1?[.70,.26,.02]:Y1,sh);b.quad(P(i,V[j+1]),P(i+1,V[j+1]),P(i+1,V[j]),P(i,V[j]),U1,c);if(mid&&j>0&&i==n/2)b.quad(P(i,V[j+1],-.002),P(i+.12,V[j+1],-.002),P(i+.12,V[j],-.002),P(i,V[j],-.002),U1,DK)}
    for(let k=S0;k<b.n;k++)b.f[k*11+6]=60.5}
  // fire extinguisher in its bracket
  if(o.ext){const[x,z]=o.ext,y=bot+.05,RD=[.52,.018,.014];as(e,2,()=>{e.add(new T.CylinderGeometry(.056,.056,.34,28),M(x,y+.19,z),RD);const s=new T.SphereGeometry(.056,24,8,0,6.29,0,1.571);s.scale(1,.55,1);e.add(s,M(x,y+.36,z),RD)});e.add(new T.CylinderGeometry(.058,.058,.02,28),M(x,y+.012,z),DK);as(e,1,()=>{e.add(new T.CylinderGeometry(.0585,.0585,.022,28,1,true),M(x,y+.24,z),ST);e.add(new T.CylinderGeometry(.015,.018,.05,14),M(x,y+.41,z),[.50,.45,.26])});B(x+.02,y+.445,z,.115,.014,.022,DK);B(x+.03,y+.475,z,.105,.012,.022,DK,0,0,0);let p=[x-.02,y+.43,z];for(let i=1;i<=10;i++){const a=i/10,q=[x-.02-.075*Math.sin(a*2.6),y+.43-.26*a,z-.03*Math.sin(a*3)];e.bar(p,q,.0085,DK,8);p=q}put('tag',(u,v)=>{const a=(u-.5)*1.5+Math.PI;return[x+Math.sin(a)*.0572,y+.12+.075*v,z+Math.cos(a)*.0572]})}
  const m=new T.MeshBasicMaterial({map:pic(),side:T.DoubleSide});mats.push(m);const q=new T.Mesh(f.geometry(),m);G.add(q);return m}
export const fitMap=()=>sheet;
