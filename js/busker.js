// Now and then somebody is playing guitar on an underground platform, with the case open for coins. The music is the player's own recording of a busker at Harvard
// (28 Dec 2026): two stretches with no voices in them, sounds/busker.m4a, at 0 and at 30 s.
import*as T from'three';
import{Builder,M}from'./geo.js';import{crowdMesh,personShader,wear}from'./people.js';import{patch}from'./light.js';import{strict}from'./realism.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),I=new T.Matrix4(),R=Math.random,TUNES=[[0,29],[30,27.3]];
const COAT=[.055,.075,.050],SKIN=[.52,.30,.19],WOOD=[.62,.33,.10],SIDE=[.20,.075,.025],BLK=[.016,.015,.015],PLUSH=[.26,.022,.040];
const limb=(b,p,q,r1,r2,col)=>{const d=q.clone().sub(p),n=d.length();b.add(new T.CylinderGeometry(r2,r1,n,18,1),new T.Matrix4().compose(p.clone().add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)),col)};
const blob=(b,p,a,c,d,col,q=new T.Quaternion())=>b.add(new T.SphereGeometry(1,16,12),new T.Matrix4().compose(p,q,V(a,c,d)),col);
const smooth=b=>{const g=b.geometry();g.computeBoundingSphere();return g};
// everything in the person's own space: feet at 0, looking along -z, their right hand at +x
function guitar(b){const c=Math.cos(.36),s=Math.sin(.36),m=new T.Matrix4().makeBasis(V(-c,s,0),V(s,c,0),V(0,0,-1)).setPosition(.075,1.075,-.232),A=(x,y,z,rx=0,ry=0,rz=0)=>m.clone().multiply(M(x,y,z,ry,rx,rz));
  const w=[[-.250,.001],[-.247,.055],[-.225,.118],[-.180,.172],[-.115,.196],[-.050,.182],[.010,.143],[.055,.122],[.100,.127],[.150,.142],[.195,.133],[.228,.096],[.245,.045],[.247,.001]],up=new T.CatmullRomCurve3(w.map(p=>V(p[0],p[1],0))).getPoints(48),S=new T.Shape([...up.map(p=>new T.Vector2(p.x,p.y)),...up.reverse().map(p=>new T.Vector2(p.x,-p.y))]);
  const body=new T.ExtrudeGeometry(S,{depth:.084,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:2,curveSegments:1});b.add(body,A(0,0,-.046),SIDE);const top=new T.ShapeGeometry(S);b.add(top,A(0,0,.0445),WOOD);
  for(const[r0,r1,col]of[[0,.047,[.008,.007,.006]],[.047,.056,[.10,.05,.02]],[.056,.059,[.62,.55,.42]]])b.add(r0?new T.RingGeometry(r0,r1,40):new T.CircleGeometry(r1,40),A(.092,0,.0455),col);
  b.box(.030,.150,.010,A(-.115,0,.050),BLK);b.box(.004,.078,.012,A(-.112,0,.057),[.7,.66,.55]);
  b.box(.42,.050,.020,A(.440,0,.034),SIDE);b.box(.485,.053,.009,A(.395,0,.050),[.028,.018,.012]);for(let i=0;i<14;i++)b.box(.0022,.052,.0025,A(.637-.485*(1-Math.pow(2,-(i+1)/12))*1.35,0,.0552),[.62,.60,.55]);
  b.box(.155,.074,.016,A(.722,0,.036,0,-.20),SIDE);for(const y of[-1,1])for(let i=0;i<3;i++){b.add(new T.CylinderGeometry(.006,.006,.040,10),A(.685+i*.036,y*.048,.040),[.55,.55,.53]);b.box(.012,.018,.012,A(.685+i*.036,y*.074,.040),[.72,.68,.56])}
  for(let i=0;i<6;i++)b.box(.755,.0016,.0016,A(.265,-.0225+i*.009,.0585),[.60,.56,.44]);
  // the strap: from the tail, behind the back, over the left shoulder to the neck
  b.add(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.150,1.165,-.185),V(-.150,1.300,-.165),V(-.120,1.420,-.120),V(-.095,1.468,-.020),V(-.080,1.440,.085)]),24,.0125,8),I,[.11,.045,.018])}
function fingers(b,at,dirs,col,r=.0085){for(const d of dirs){const p=at.clone().add(V(...d[0])),q=at.clone().add(V(...d[1]));limb(b,p,q,r,r*.86,col);blob(b,q,r*.86,r*.86,r*.86,col)}}
function player(){const b=new Builder(),sl=V(-.185,1.372,.004),el=V(-.318,1.140,-.075),hl=V(-.398,1.205,-.232),sr=V(.185,1.372,.004),er=V(.322,1.165,-.120);guitar(b);
  for(const[s,e]of[[sl,el],[sr,er]]){blob(b,s,.068,.066,.066,COAT);limb(b,s,e,.062,.050,COAT);blob(b,e,.051,.051,.051,COAT)}
  const wr=hl.clone().lerp(el,.20);limb(b,el,wr,.050,.036,COAT);limb(b,wr,hl,.026,.024,SKIN);blob(b,hl.clone().add(V(.004,.030,.010)),.026,.044,.028,SKIN);
  fingers(b,hl,[0,1,2,3].map(i=>[[-.030+i*.019,.060,.012],[-.026+i*.019,.078-.004*i,-.052]]),SKIN);fingers(b,hl,[[[.030,.018,-.006],[.022,.072,.022]]],SKIN,.010);return smooth(b)}
// the strumming arm, from the elbow (its own zero)
function strum(){const b=new Builder(),h=V(-.272,-.052,-.205),w=h.clone().multiplyScalar(.80);limb(b,V(0,0,0),w,.050,.035,COAT);limb(b,w,h,.026,.024,SKIN);const p=h.clone().add(V(-.034,-.012,-.006));blob(b,p,.042,.030,.022,SKIN,new T.Quaternion().setFromEuler(new T.Euler(0,.2,.32)));
  fingers(b,p,[0,1,2,3].map(i=>[[-.030,-.016+i*.012,-.002],[-.062+i*.004,-.036+i*.013,.018]]),SKIN,.0080);fingers(b,p,[[[-.006,.022,.004],[-.050,.016,.020]]],SKIN,.0090);return smooth(b)}
function things(){const b=new Builder(),r=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
  // the case, open towards the track: guitar shaped enough, red plush inside
  const cs=k=>{const w=[[-.50,.13],[-.47,.19],[-.36,.225],[-.22,.215],[-.10,.165],[0,.165],[.08,.175],[.15,.13],[.20,.075],[.46,.07],[.50,.085],[.62,.085],[.64,.06]].map(p=>[p[0]*k,p[1]*k]),S=new T.Shape();w.forEach((p,i)=>i?S.lineTo(...p):S.moveTo(...p));[...w].reverse().forEach(p=>S.lineTo(p[0],-p[1]));return S};
  const outer=(d,m,l)=>{b.add(new T.ExtrudeGeometry(cs(1),{depth:d,bevelEnabled:true,bevelSize:.006,bevelThickness:.004,bevelSegments:1}),m,BLK);b.add(new T.ShapeGeometry(cs(.93)),m.clone().multiply(M(0,0,d+.006)),PLUSH);const e=new T.ShapeGeometry(cs(.80));b.add(e,m.clone().multiply(M(0,0,d+.0075)),PLUSH.map(v=>v*.62))};
  const base=M(-.10,.008,-.92,0,-Math.PI/2);outer(.095,base);outer(.055,M(-.10,.325,-.655,0,Math.PI+.24));
  for(let i=0;i<34;i++){const x=-.10+(r()-.62)*.52,z=-.92+(r()-.5)*.24;b.add(new T.CylinderGeometry(.0115,.0115,.0022,14),M(x,.114+r()*.004,z,r()*6,(r()-.5)*.25,(r()-.5)*.25),r()<.25?[.52,.27,.14]:[.62,.62,.60])}
  for(let i=0;i<5;i++)b.box(.155,.0022,.066,M(-.26+(r()-.5)*.36,.118+i*.002,-.92+(r()-.5)*.18,r()*3,(r()-.5)*.12,(r()-.5)*.1),[.30,.37,.27]);b.box(.086,.0024,.054,M(.02,.122,-.98,.5,.04),[.05,.42,.24]);
  // a little practice amp and a coffee
  b.box(.37,.35,.22,M(.70,.185,-.12,-.18),[.030,.029,.028]);b.box(.33,.235,.006,M(.7195,.155,-.2305,-.18),[.115,.100,.080]);b.box(.33,.050,.006,M(.7195,.318,-.2305,-.18),[.33,.30,.22]);for(let i=0;i<5;i++)b.add(new T.CylinderGeometry(.011,.012,.016,14),M(.60+i*.052,.318,-.219-.0095*i*-1-.028,-.18,Math.PI/2),BLK);b.box(.12,.018,.03,M(.70,.372,-.12,-.18),BLK);
  b.add(new T.CylinderGeometry(.043,.034,.115,24),M(.66,.418,-.10),[.72,.70,.66]);b.add(new T.CylinderGeometry(.0445,.0425,.046,24),M(.66,.412,-.10),[.80,.24,.035]);b.add(new T.CylinderGeometry(.044,.044,.010,24),M(.66,.479,-.10),[.62,.61,.58]);return smooth(b)}
function sign(){const c=document.createElement('canvas');c.width=512;c.height=340;const g=c.getContext('2d');g.fillStyle='#a87c4e';g.fillRect(0,0,512,340);for(let i=0;i<150;i++){g.fillStyle=`rgba(${R()<.5?'70,42,18':'220,180,130'},${R()*.10})`;g.fillRect(R()*512,0,1+R()*4,340)}
  g.fillStyle='#17120d';g.textAlign='center';const L=strict()?[['THANK YOU',74],['HAPPY HOLIDAYS',44]]:[['I ARRIVE',66],['EVERY 4 MINUTES',50],['(the train does not)',33]];let y=strict()?160:112;for(const[t,z]of L){g.save();g.translate(256,y);g.rotate(-.02);g.font=`700 ${z}px "Marker Felt","Comic Sans MS",cursive`;g.fillText(t,0,0,470);g.restore();y+=z+22}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// where they can stand: right by the window of the cab, a step or two ahead of it, so that you see them when you stop. Measured with spots() in tools/busktest.js:
// metres from the middle of the station (as the crowd counts them), and from the track
const at=(l,...s)=>[s,l];
export const RED_SPOTS={out:{Porter:at(-5.09,63,64),Harvard:at(4.24,62,63),Central:at(4.89,66),'Kendall/MIT':at(4.89,66),'Park Street':at(4.89,66),'Downtown Crossing':at(3.84,65),'South Station':at(5.49,66),Broadway:at(-4.19,65),Andrew:at(3.84,66)},
  in:{Andrew:at(4.59,66),Broadway:at(-4.24,67),'South Station':at(5.49,66),'Downtown Crossing':at(3.84,66),'Park Street':at(4.89,65),'Kendall/MIT':at(4.89,66),Central:at(4.89,66),Harvard:at(-3.84,66)}};
export const GREEN_SPOTS={out:{'Government Center':at(-6.55,11.5),'Park Street':at(-6.55,11.5),Boylston:at(3.7,16),Arlington:at(4.45,16),Copley:at(4.45,16),'Hynes Convention Center':at(4.45,16),Kenmore:at(-6.55,11.5)},
  /* going in, the platforms lie along the other track, some way off: which way to face (1 = back across the tracks), and how far the track is turned there */
  in:{'Government Center':[[1.4],-63.0,1,-1.01],'Park Street':[[-27.8],-22.9,1,-.04],Boylston:[[40.2],-8.1,-1],Arlington:[[-16],-8.75,-1],Copley:[[-16],-8.75,-1],'Hynes Convention Center':[[-16],-8.75,-1],Kenmore:[[-35.8],-17.8,1]}};
/* a step back from the railing at the end of the platform */export const ORANGE_SPOTS={'North Station':at(5.0,60.3),Haymarket:at(4.1,59.6),State:at(-4.25,59.4),'Downtown Crossing':at(4.6,55.5),Chinatown:at(4.15,59.6),'Tufts Medical Center':at(4.5,59.6),'Back Bay':at(-4.4,59.8)};
export const ORANGE_SPOTS_IN={'North Station':at(4.6,59.8),Haymarket:at(4.1,59.6),State:at(4.15,59.4),'Downtown Crossing':at(4.2,55.5),Chinatown:at(4.15,59.6),'Tufts Medical Center':at(4.5,59.6),'Back Bay':at(-4.4,59.8)};
export const BLUE_SPOTS={Bowdoin:at(-3.9,42.5),'Government Center':at(-3.9,42.5),State:at(3.5,42.5),Aquarium:at(3.9,42.5),Maverick:at(-3.9,42.5)};
export function busker({scene,track,lamps,crowd,y=1.165,spots,ok=()=>true,force=false}){
  let P=null,on=null,rolled=new Set(),buf=null,asked=false,echo=null,tapped=null,src=null,gain=null,lp=null,wetG=null,ctx=null,tune=0,until=0,t=0,last=1e9;const ST=crowd.st,o=[];
  const make=()=>{const mat=(q={})=>patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide,...q}),null),mesh=(g,m)=>{const n=g.attributes.position.count;g.setAttribute('aL',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aD',new T.BufferAttribute(new Float32Array(n*4),4));const e=new T.Mesh(g,m);e.castShadow=false;return e};
    const him=crowdMesh(1,patch(new T.MeshStandardMaterial({roughness:.82}),null,personShader),41,false,1);him.castShadow=false;him.frustumCulled=false;wear(him,0,{wear:['jacket','beanie','crop','beard'],co:COAT,pa:[.035,.045,.075],ha:[.085,.050,.026],sk:SKIN,fat:.03});him.setMatrixAt(0,I);him.at.aA.setXY(0,0,0);
    const g=new T.Group(),up=new T.Group(),pl=mesh(player(),mat({roughness:.5})),fo=mesh(strum(),mat({roughness:.7})),th=mesh(things(),mat()),sg=mesh(new T.PlaneGeometry(.44,.292),mat({map:sign(),vertexColors:false,roughness:.95}));fo.position.set(.322,1.165,-.120);sg.position.set(-.80,.150,-.80);sg.rotation.set(0,Math.PI,0);sg.rotation.order='YXZ';sg.rotation.x=.22;up.add(him,pl,fo);up.scale.setScalar(.94);g.add(up,th,sg);scene.add(g);P={g,up,him,pl,fo,th,sg}};
  const shine=(x,Y,z)=>{lamps.at(x,Y+1.3,z,o);const k=lamps.sky(x,z);for(const m of[P.pl,P.fo,P.th,P.sg]){const A=m.geometry.attributes;for(let i=0;i<A.aL.count;i++){A.aL.setXYZ(i,o[0],o[1],o[2]);A.aD.setXYZW(i,o[3],o[4],o[5],k)}A.aL.needsUpdate=A.aD.needsUpdate=true}P.him.at.aL.setXYZ(0,o[0],o[1],o[2]);P.him.at.aD.setXYZW(0,o[3],o[4],o[5],k);for(const q in P.him.at)P.him.at[q].needsUpdate=true};
  // one of the station's own spots; whoever is waiting right there moves along, so that the case has some room
  const put=k=>{const st=ST[k],q=spots[st.name],z=q?.[2]??(st.lat<0?-1:1);if(!q)return false;    P||make();const s=st.s+q[0][Math.floor(R()*q[0].length)],l=q[1];const moved=[];for(const p of crowd.p)if(p.k==k&&p.on&&!p.far){if(Math.abs(p.s-s)<1.5&&(p.l-l)*z>-2.2){moved.push([p,p.on]);p.on=false}}moved.forEach(([p])=>crowd.put(p,crowd.p.indexOf(p)));crowd.flush();undo?.();undo=crowd.fl?.[k]?.block(s-st.s,l,1.5);
    const f=track.frame(s),Y=f.y+(st.y??y),x=f.x+f.rx*l,zz=f.z+f.rz*l;P.g.position.set(x,Y,zz);P.g.rotation.y=Math.atan2(-f.tx,-f.tz)+(z<0?-1.57:1.57)+(q[3]||0);P.g.visible=true;shine(x,Y,zz);on={k,s,moved};return true};
  let undo=null;const hush=()=>{if(!src)return;try{src.stop()}catch{}src=null},end=()=>{hush();undo?.();undo=null;if(P)P.g.visible=false;if(on){for(const[p]of on.moved)if(!p.go){p.on=true;crowd.put(p,crowd.p.indexOf(p))}crowd.flush();on=null}};
  const sound=(snd,out,g,open)=>{const c=snd.c;if(!asked){asked=true;fetch('sounds/busker.m4a').then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(b=>buf=b).catch(()=>{})}if(!buf)return;const n=c.currentTime;
    if(ctx!=c){ctx=c;src=null;gain=c.createGain();gain.gain.value=0;lp=c.createBiquadFilter();lp.type='lowpass';const ir=c.createBuffer(2,c.sampleRate*1.8,c.sampleRate);for(let k=0;k<2;k++){const x=ir.getChannelData(k);for(let i=0;i<x.length;i++)x[i]=(R()*2-1)*Math.pow(1-i/x.length,3.2)}const w=c.createConvolver();w.buffer=ir;wetG=c.createGain();lp.connect(gain).connect(out);gain.connect(wetG).connect(w).connect(out);echo=w}if(B.tap&&B.tap!=tapped){/* a second way out, for a recording of nothing but the music */tapped=B.tap;gain.connect(tapped);echo.connect(tapped)}
    if(!src||n>until){const[a,d]=TUNES[tune++%2];src=c.createBufferSource();src.buffer=buf;src.connect(lp);src.start(n+.05,a,d);until=n+d+3.5+R()*3}
    gain.gain.setTargetAtTime(g*(open?1.6:.55),n,.25);lp.frequency.setTargetAtTime(open?2200+9000*g:1200+900*g,n,.25);wetG.gain.setTargetAtTime(.35+.9*(1-g),n,.4)};
  const B=(dt,s,snd,out,open)=>{if(Math.abs(s-last)>260){end();rolled.clear()}last=s;
    if(!on)for(let k=0;k<ST.length;k++)if(!rolled.has(k)&&Math.abs(ST[k].s-s)<(rolled.size||force?300:420)){if(Math.abs(ST[k].s-s)<90&&!force){rolled.add(k);continue}/* nobody appears out of thin air */rolled.add(k);if(ok(ST[k])&&B.not!==k&&(force||R()<.16)&&put(k)){for(let j=0;j<ST.length;j++)if(Math.abs(j-k)<2)rolled.add(j);break}}
    if(!on)return;const d=Math.abs(on.s-s);if(d>430){end();return}t+=dt;const w=Math.sin(t*6.9);P.fo.rotation.set(w*.05,w*.02,w*.115+.02*Math.sin(t*13.8));P.up.rotation.set(0,.05*Math.sin(t*.9),.012*Math.sin(t*3.45));
    if(snd.on&&snd.c&&(d<170||src))sound(snd,out,d>185?0:1/(1+Math.pow(d/62,2.4))/* there is an amp: it carries the whole platform */,open)};
  B.env={scene,track,ST,y,crowd};B.end=()=>{end();rolled.clear();last=1e9};B.put=k=>{end();return put(k)};Object.defineProperty(B,'at',{get:()=>on});Object.defineProperty(B,'mesh',{get:()=>P?.g});return B}
