import*as T from'three';
import{crowdMesh,personShader}from'../people.js';import{patch}from'../light.js';import{strict}from'../realism.js';
// Now and then the man from the 1949 song is aboard. His wife still comes down to the old Scollay Square station with lunch, and the trolley waits for her.
const AHEAD=['Is that... Charlie?','He\'s been on here since 1949.','He was a nickel short. A NICKEL.','Hold the train! His wife\'s on the stairs!'],GOT=['It\'s turkey. It\'s always turkey.','Why doesn\'t she hand him the nickel?',['Anybody got a nickel?','It\'s $2.40 now.']];
const lerp=(a,b,t)=>a+(b-a)*t,ez=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
export function charlie({scene,kit,G,deep,stops,ann,odds=.07,force=false}){
  const run=kit.run,D=run.D,gov=stops[0],side=gov.side;const face=side<0?Math.PI*1.5:Math.PI*.5;let st=0,t=0,m=null,bag=null,q=[],ph=0;const Y=new T.Vector3(0,1,0),e=new T.Vector3(),r=new T.Quaternion(),one=new T.Vector3(.97,.97,.97),mt=new T.Matrix4(),o=[];
  const make=()=>{m=crowdMesh(1,patch(new T.MeshStandardMaterial({roughness:.82}),null,personShader),19,false,1);m.castShadow=false;m.frustumCulled=false;const A=m.geometry.attributes;A.aCo.setXYZ(0,.17,.014,.022);A.aPa.setXYZ(0,.05,.05,.075);A.aHa.setXYZ(0,.19,.105,.05);m.at.aA.setZ(0,1<<3|1<<9|1<<7|1<<13);scene.add(m);
    // a brown paper bag, folded at the top
    bag=new T.Group();const pm=patch(new T.MeshStandardMaterial({color:0x9a7446,roughness:.95}),null),b=(w,h,d,y,z=0,x=0)=>{const g=new T.Mesh(new T.BoxGeometry(w,h,d),pm);g.position.set(0,y,z);g.rotation.x=x;bag.add(g)};const n=pm;n.emissive.setHex(0x9a7446);n.emissiveIntensity=.10;b(.17,.20,.10,0);b(.172,.045,.035,.115,.012,.25);scene.add(bag)};
  const at=(s,l,y)=>{const f=deep.track.frame(s+deep.OFF);return[f.x+f.rx*l,f.y+y,f.z+f.rz*l]};
  const place=(s,l,yaw,move)=>{const f=deep.track.frame(s+deep.OFF),y0=.18;e.set(...at(s,l,y0));r.setFromAxisAngle(Y,Math.atan2(-f.tx,-f.tz)+yaw);m.setMatrixAt(0,mt.compose(e,r,one));m.at.aA.setXY(0,move?Math.sin(ph)*.42:0,move?Math.abs(Math.cos(ph))*.02:0);deep.tube.lamps.at(e.x,e.y+1.3,e.z,o);m.at.aL.setXYZ(0,o[0],o[1],o[2]);m.at.aD.setXYZW(0,o[3],o[4],o[5],0);m.instanceMatrix.needsUpdate=true;for(const k in m.at)m.at[k].needsUpdate=true};
  const later=(s,f)=>q.push([t+s,f]),say=(L,i=0)=>kit.talk.say(L,i);
  const end=()=>{if(!st)return;st=0;q=[];G.sandwich=false;G.peek=0;D.lock=false;if(m)m.visible=bag.visible=false};
  return{get on(){return st>0},end,
    // a ride begins at Government Center: is he on this one?
    start(){end();if(strict()||G.mode!='ride')return;if(!force&&Math.random()>odds)return;st=1;t=0;G.sandwich=true},
    step(dt){if(!st||!dt)return;if(strict()||G.mode!='ride'||Math.abs(G.s-(gov.s+9))>6&&st<4){end();return}
      t+=dt;for(let i=q.length-1;i>=0;i--)if(q[i][0]<=t)q.splice(i,1)[0][1]();
      const s1=G.s-.34,s0=gov.s+37,l=side*2.02,walk=(s0-s1)/1.75;
      if(st==1&&t>3.2){st=2;if(!m)make();m.visible=bag.visible=true;D.lock=true;t=0;AHEAD.forEach((x,i)=>later(.8+i*3.1,()=>say(x)));run.say('Hold here. Charlie is aboard, and his wife is bringing him a sandwich',6500);ann?.('Government Center, formerly Scollay Under')}
      else if(st==2){const u=Math.min(1,t/walk);if(u<1)ph+=dt*8.4;const s=lerp(s0,s1,u);place(s,l,u<1?Math.PI:lerp(Math.PI,face,ez((t-walk)/.5)),u<1);bag.position.set(...at(s+(u<1?-.24:0),l-side*(u<1?-.12:.30),1.02+.02*Math.sin(ph)));bag.rotation.y=ph*0;
        G.peek=side<0&&t>walk-2.2?1.02:0;if(t>walk+.7){st=3;t=0;q=[]}}
      else if(st==3){place(s1,l,face,false);const u=ez(t/1.4);bag.position.set(...at(s1,lerp(l-side*.30,side*1.18,u),lerp(1.02,1.98,u)));if(t>1.9){bag.visible=false;st=4;t=0;later(2.4,()=>G.peek=0);D.lock=false;G.sandwich=false;kit.snd.wake();kit.snd.gong();GOT.forEach((x,i)=>later(1.2+i*4.2,()=>say(x)));run.say('Sandwich delivered. Nobody thought to include the nickel. Close the doors and go',6500)}}
      // she waves until the trolley is out of sight
      else if(st==4){const g=G.s-s1;place(this.p??=s1,l,side*Math.PI/2*(1-ez(g/6)),false);m.at.aA.setY(0,.012*Math.abs(Math.sin(t*6)));m.at.aA.needsUpdate=true;if(g>75||t>90){this.p=null;end()}}}}}
