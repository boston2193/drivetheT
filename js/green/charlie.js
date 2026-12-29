import*as T from'three';
import{crowdMesh,personShader,wear}from'../people.js';import{patch}from'../light.js';import{strict}from'../realism.js';import{CAR}from'../beacon/trolley3d.js';import{inCar}from'./payers.js';
// Now and then the man from the 1949 song is aboard. His wife still comes down to the old Scollay Square station with lunch, and the trolley waits for her.
// He hangs out of an open window in his fedora, she wears what one wore in 1949, and the operator slides the cab window open and leans out to watch (user).
const AHEAD=['Is that... Charlie?','He\'s been on here since 1949.','He was a nickel short. A NICKEL.','Hold the train! His wife\'s on the stairs!'],GOT=['It\'s turkey. It\'s always turkey.','Why doesn\'t she hand him the nickel?',['Anybody got a nickel?','It\'s $2.40 now.']];
const lerp=(a,b,t)=>a+(b-a)*t,ez=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const SUIT=[.060,.040,.026],RED=[.17,.014,.022],FELT=[.030,.024,.020],BLACK=[.010,.010,.011],CREAM=[.55,.48,.36],NYLON=[.46,.27,.18];
const cloth=(c,r=.92)=>{const m=patch(new T.MeshStandardMaterial({roughness:r,side:T.DoubleSide}),null);m.color.setRGB(...c);m.emissive.setRGB(...c);m.emissiveIntensity=.10;return m};
const turned=(pts,m,n=36,sz=1)=>{const o=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),m);o.scale.z=sz;return o};
// the clothes nobody has worn since, in the person's own space: feet at 0, looking along -z
function fedora(){const g=new T.Group(),f=cloth(FELT);g.add(turned([[.112,.012],[.116,.030],[.112,.085],[.100,.112],[.080,.120],[.045,.108],[0,.098]],f,36,1.16),turned([[.112,.014],[.140,.004],[.172,.002],[.186,.012],[.184,.018],[.170,.008],[.140,.010],[.112,.020]],f,36,1.12),turned([[.118,.014],[.119,.044],[.115,.046]],cloth(BLACK,.6),36,1.16));g.position.set(0,1.672,.004);g.rotation.set(-.05,0,.07);return g}
function tie(){const g=new T.Group(),s=new T.Shape();s.moveTo(-.018,0);s.lineTo(.018,0);s.lineTo(.030,-.24);s.lineTo(0,-.275);s.lineTo(-.030,-.24);const t=new T.Mesh(new T.ShapeGeometry(s),cloth([.16,.02,.025],.7)),k=new T.Mesh(new T.BoxGeometry(.038,.034,.022),cloth([.13,.016,.02],.7));t.position.z=-.008;t.rotation.x=.12;g.add(t,k);g.position.set(0,1.445,-.112);return g}
function skirt(){const g=new T.LatheGeometry([[.150,1.02],[.185,.92],[.215,.78],[.245,.62],[.268,.47],[.262,.465]].map(p=>new T.Vector2(...p)),72),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=Math.atan2(z,x),k=1+.05*Math.cos(a*14)*(1.02-P.getY(i))/.55;P.setXYZ(i,x*k,P.getY(i),z*k*.80)}g.computeVertexNormals();return new T.Mesh(g,cloth(RED))}
function ladyHat(){const g=new T.Group(),f=cloth(BLACK,.8);g.add(turned([[.098,0],[.102,.026],[.088,.052],[0,.058]],f,30,1.08),turned([[.098,.002],[.122,.008],[.122,.013],[.098,.012]],f,30,1.08));const b=new T.Mesh(new T.SphereGeometry(.016,12,8),cloth(CREAM,.5));b.position.set(.085,.03,-.06);g.add(b);g.position.set(.026,1.785,-.012);g.rotation.set(-.16,0,-.26);g.scale.setScalar(1.12);return g}
function dressUp(){const g=new T.Group(),blk=cloth(BLACK,.45),cr=cloth(CREAM,.8),belt=turned([[.158,1.035],[.162,1.012],[.158,.988]],blk,36,.84),buckle=new T.Mesh(new T.BoxGeometry(.034,.040,.010),cloth([.45,.36,.16],.35));buckle.position.set(0,1.012,-.140);
  // her handbag, on the arm she does not need
  const bag=new T.Mesh(new T.BoxGeometry(.060,.135,.19),blk),strap=new T.Mesh(new T.TorusGeometry(.062,.006,8,20,Math.PI),blk),clasp=new T.Mesh(new T.BoxGeometry(.066,.014,.034),cloth([.45,.36,.16],.35));bag.position.set(-.262,.74,-.03);strap.position.set(-.262,.805,-.03);strap.rotation.y=Math.PI/2;clasp.position.set(-.262,.803,-.03);
  g.add(skirt(),belt,buckle,ladyHat(),bag,strap,clasp);return g}
export function charlie({scene,kit,G,deep,stops,ann,odds=.07,force=false}){
  const run=kit.run,D=run.D,gov=stops[0],side=gov.side;const face=side<0?Math.PI*1.5:Math.PI*.5;let st=0,t=0,m=null,he=null,her=null,his=null,bag=null,W=null,q=[],ph=0,mine=false;const Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0),e=new T.Vector3(),r=new T.Quaternion(),r2=new T.Quaternion(),one=new T.Vector3(.95,.95,.95),mt=new T.Matrix4(),h1=new T.Vector3(),h2=new T.Vector3(),o=[];
  const person=(seed,look)=>{const p=crowdMesh(1,patch(new T.MeshStandardMaterial({roughness:.82}),null,personShader),seed,false,1);p.castShadow=false;p.frustumCulled=false;wear(p,0,look);scene.add(p);return p},own=g=>{g.matrixAutoUpdate=false;scene.add(g);return g};
  const make=()=>{m=person(19,{wear:['curls','coat','armL','pole'],co:RED,pa:NYLON,ha:[.12,.055,.025],sk:[.62,.38,.27],fat:-.03});he=person(23,{wear:['crop','coat','shirt','armL','pole'],co:SUIT,pa:[.05,.045,.04],ha:[.05,.032,.02],sk:[.58,.36,.25],fat:.04});her=own(dressUp());his=own(new T.Group());his.add(fedora(),tie());
    // a brown paper bag, folded at the top
    bag=new T.Group();const pm=cloth([.32,.175,.06],.95),b=(w,h,d,y,z=0,x=0)=>{const g=new T.Mesh(new T.BoxGeometry(w,h,d),pm);g.position.set(0,y,z);g.rotation.x=x;bag.add(g)};b(.17,.20,.10,-.13);b(.172,.045,.035,-.015,.012,.25);
    // his window is open: the dark of the car behind him, in a rubber frame
    W=own(new T.Group());scene.add(bag)};
  const at=(s,l,y)=>{const f=deep.track.frame(s+deep.OFF);return[f.x+f.rx*l,f.y+y,f.z+f.rz*l]},hand=(z,out)=>{const c=Math.cos(z),n=Math.sin(z),y=.015,k=-.325;return out.set(.255,1.39+c*y-n*k,n*y+c*k)};
  // put somebody (and what they wear) at e, turned r, with the right arm at angle arm
  const pose=(p,g,arm,sw=0,up=0)=>{mt.compose(e,r,one);p.setMatrixAt(0,mt);g.matrix.copy(mt);g.matrixWorldNeedsUpdate=true;p.geometry.attributes.aB.setZ(0,arm);p.geometry.attributes.aB.needsUpdate=true;p.at.aA.setXY(0,sw,up);if(up)g.matrix.elements[13]+=up*.95;deep.tube.lamps.at(e.x,e.y+1.3,e.z,o);p.at.aL.setXYZ(0,o[0],o[1],o[2]);p.at.aD.setXYZW(0,o[3],o[4],o[5],0);p.instanceMatrix.needsUpdate=true;for(const k in p.at)p.at[k].needsUpdate=true};
  const place=(s,l,yaw,move,arm)=>{const f=deep.track.frame(s+deep.OFF);e.set(...at(s,l,.18));r.setFromAxisAngle(Y,Math.atan2(-f.tx,-f.tz)+yaw);pose(m,her,arm,move?Math.sin(ph)*.34:0,move?Math.abs(Math.cos(ph))*.02:0);hand(arm,h1).applyMatrix4(her.matrix)};
  // which window he has: the one some four metres behind the nose
  const pick=()=>{const S=CAR[G.kind],L=(side<0?S.L_:S.R_||S.L_)||[{a:3.7,b:4.6,y0:1.3,y1:2.3}];return L.reduce((a,b)=>Math.abs((b.a+b.b)/2-4.1)<Math.abs((a.a+a.b)/2-4.1)?b:a)};
  let win=null;const lean=(out,arm)=>{const d=(win.a+win.b)/2+.10;inCar(kit.rig.mine,G.kind,side*lerp(.30,.80,out),win.y0-.74,d,e,r);r.multiply(r2.setFromAxisAngle(Y,-side*Math.PI/2)).multiply(r2.setFromAxisAngle(X,-.44*out));pose(he,his,arm);hand(arm,h2).applyMatrix4(his.matrix)};
  const spot=()=>{inCar(kit.rig.mine,G.kind,side*2,0,(win.a+win.b)/2-.18,h2);let s=G.s;for(let i=0;i<4;i++){const f=deep.track.frame(s+deep.OFF);s+=(h2.x-f.x)*f.tx+(h2.z-f.z)*f.tz}return s};
  const later=(s,f)=>q.push([t+s,f]),say=(L,i=0)=>kit.talk.say(L,i),show=(a,b,c)=>{if(m){m.visible=her.visible=a;he.visible=his.visible=b;bag.visible=c}};
  // the operator's head: only from the cab, and only if you are not already doing something else with it
  const watch=on=>{if(on){if(G.view!='cab'||G.lean||G.wide||G.pax)return;G.look=[0,0];G.lean=mine=true}else if(mine){G.lean=mine=false}};
  const end=()=>{if(!st)return;st=0;q=[];G.sandwich=false;D.lock=false;watch(false);show(false,false,false)};let s1=0;
  return{get on(){return st>0},end,
    // a ride begins at Government Center: is he on this one?
    start(){end();if(strict()||G.mode!='ride')return;if(!force&&Math.random()>odds)return;st=1;t=0;G.sandwich=true},
    step(dt){if(!st||!dt)return;if(strict()||G.mode!='ride'||Math.abs(G.s-(gov.s+9))>6&&st<4){end();return}
      t+=dt;for(let i=q.length-1;i>=0;i--)if(q[i][0]<=t)q.splice(i,1)[0][1]();
      const s0=gov.s+37;
      if(st==1&&t>3.2){st=2;if(!m)make();win=pick();s1=spot();show(true,true,true);D.lock=true;t=0;AHEAD.forEach((x,i)=>later(.8+i*3.1,()=>say(x)));run.say('Hold here. Charlie is aboard, and his wife is bringing him a sandwich',6500);ann?.('Government Center, formerly Scollay Under')}
      else if(st==2){const walk=(s0-s1)/1.75,u=Math.min(1,t/walk),s=lerp(s0,s1,u);if(u<1)ph+=dt*8.4;place(s,side*lerp(2.16,2.75,ez((s-s1)/3)),u<1?Math.PI:lerp(Math.PI,face,ez((t-walk)/.5)),u<1,-.75);bag.position.copy(h1);bag.quaternion.copy(r);lean(ez((t-walk+4)/1.4),lerp(-1.0,.10+.12*Math.sin(t*5),ez((t-walk+3)/1)));
        if(s<G.s+2.6&&!mine&&u<1&&!this.saw){this.saw=true;watch(true)}if(t>walk+.7){st=3;t=0;q=[]}}
      else if(st==3){const u=ez(t/1.2);place(s1,side*2.16,face,false,lerp(-.75,.62,u));lean(1,lerp(.10,-.10,u));bag.position.copy(h1).lerp(h2,ez((t-1.1)/.6));if(t>2.3){st=4;t=0;this.saw=false;later(4.2,()=>watch(false));later(3.2,()=>{D.lock=false;G.sandwich=false;run.say('Sandwich delivered. Nobody thought to include the nickel. Close the doors and go',6500)});kit.snd.wake();kit.snd.gong();GOT.forEach((x,i)=>later(1.2+i*4.2,()=>say(x)))}}
      // she waves until the trolley is out of sight; he goes in with his lunch
      else if(st==4){const g=G.s-gov.s-9;place(s1,side*2.16,side*Math.PI/2*(1-ez(g/6))+(side<0?0:0),false,t<1.6?lerp(.62,-.2,ez(t/1.2)):1.05+.28*Math.sin(t*6.5)*ez((t-1.6)/.6));const inn=ez((t-5)/1.6);if(inn<1){lean(1-inn,lerp(-.10,-.75,ez((t-.6)/1)));bag.position.copy(h2);bag.quaternion.copy(r)}else if(he.visible)show(true,false,false);if(g>75||t>90)end()}}}}
