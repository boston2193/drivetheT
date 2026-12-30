import*as T from'three';import{SIGN}from'./park.js';import{gfx}from'../gfx.js';import{SPUD}from'../fade.js';import{PHONE}from'../phone.js';import{IN}from'../flip.js';
// THE stop marker: the trolley's stop point is 9 m past the middle of the platform and the operator's eyes are .3 m ahead of that, so at 12 the post stands just off the front corner of the cab when you are stopped right.
// At the spot where the front of the trolley stops: FIRST CAR STOP HERE on a post beside the track, at every stop. A little further on hangs the operator's door mirror, after a photo from
// Park Street: a tall flat panel on one thin pole from the ceiling, two black mounts on its back, tipped toward the cab. Outdoors the pole comes up from the platform and bends over.
// These mirrors and the ones on the trolley itself are real: a second little camera looks back along the doors and takes turns between them, one small picture at a time.
const PW=.66,PH=1.18,YC=2.92,ON=1.7;// size of a platform mirror, its middle above the rails, how far past the marker it hangs
export function stopPosts({R3,scene,kit,G,world,line,ahead=12}){
  const{frame,rail,under}=world,yaw=s=>{const f=frame(s);return Math.atan2(-f.tx,-f.tz)},pt=(s,l,y)=>{const f=frame(s);return[f.x+f.rx*l,rail(s)+y,f.z+f.rz*l]};
  const view=(w,h,fov,near=.3)=>{const k=PHONE?.6:SPUD.on?.5:1,rt=new T.WebGLRenderTarget(Math.round(w*k),Math.round(h*k),{type:T.HalfFloatType,samples:PHONE?2:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4}),cam=new T.PerspectiveCamera(fov,w/h,near,400);rt.texture.wrapS=T.RepeatWrapping;rt.texture.repeat.x=-1;rt.texture.offset.x=1;cam.layers.enable(1);return{rt,cam,m:new T.MeshBasicMaterial({map:rt.texture,color:0xffffff}),fresh:false}};
  const platM=[view(576,1024,40,4.2),view(576,1024,40,4.2)]/* nothing nearer than that: a sign hanging in front of it would hide the doors */,sideM={};
  const sm=new T.MeshBasicMaterial({map:SIGN.pkfirst()}),fr=new T.MeshBasicMaterial({color:0x8d9195}),bk=new T.MeshBasicMaterial({color:0x0c0d0e}),fr2=fr.clone(),bk2=bk.clone(),sm2=sm.clone(),dull=new T.MeshBasicMaterial({color:0x2a2e31});
  const mk=(parent,B)=>(g,m,x,y,z,rx=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.x=rx;parent.add(q);return q},bx=(w,h,e)=>new T.BoxGeometry(w,h,e),rod=(r,h)=>new T.CylinderGeometry(r,r,h,8);
  const mirror=(s,d,deep,name)=>{const g=new T.Group(),h=new T.Group(),F=deep?fr:fr2,B=deep?bk:bk2,add=mk(h),top=deep?(IN&&name=='North Station'?5.3:5.0):3.9;h.position.set(0,YC,0);h.rotation.x=.20;g.add(h);
    add(bx(PW+.05,PH+.05,.028),B,0,0,-.018);for(const x of[-1,1])add(bx(.016,PH+.05,.034),F,x*(PW/2+.018),0,-.014);for(const y of[-1,1])add(bx(PW+.05,.016,.034),F,0,y*(PH/2+.018),-.014);
    for(const y of[.20,-.20]){add(new T.SphereGeometry(.075,14,10),B,0,y,-.07);add(rod(.05,.05),B,0,y,-.11,Math.PI/2)}add(bx(.09,.10,.10),F,0,PH/2+.02,-.05);add(bx(.20,.05,.05),F,0,-PH/2-.02,-.04);
    const glass=add(new T.PlaneGeometry(PW,PH),dull,0,0,.002);const p=mk(g);
    if(deep){p(rod(.021,top-YC+.6),F,0,(top+YC-.6)/2,-.15);p(bx(.13,.09,.13),B,0,4.35,-.15)}
    else{const x=d*.42;p(rod(.045,top+.35),F,x,(top-.35)/2,-.16);p(bx(.52,.05,.05),F,x/2,top-.12,-.16);p(rod(.021,top-YC+.5),F,0,(top+YC-.5)/2,-.16);p(bx(.22,.10,.22),B,x,.33,-.16)}
    g.position.set(...pt(s,d*(deep?2.62:2.55),0));g.rotation.y=yaw(s)-d*.42;scene.add(g);return{g,s,d,glass}};
  const P=line.map(p=>{const s=p.s+ahead,g=new T.Group(),d=p.side,deep=under(p.s)<.5,F=deep?fr:fr2,B=deep?bk:bk2,add=mk(g);
    // the sign, black on white, on its post
    add(bx(.045,deep?2.25:2.35,.045),F,d*.02,deep?1.0:1.15,-.07);add(bx(.54,.67,.02),B,0,deep?1.72:1.95,-.02);add(new T.PlaneGeometry(.52,.65),deep?sm:sm2,0,deep?1.72:1.95,-.004);
    g.position.set(...pt(s,d*(deep?2.06:2.12),0));g.rotation.y=yaw(s)-d*.20;scene.add(g);return{g,s,deep,at:p.s,m:(p.both?[d,-d]:[d]).map(q=>mirror(s+ON,q,deep,p.name))}});
  let n=0,turn=0;const v3=new T.Vector3(),w3=new T.Vector3(),seenBy=(cam,o)=>{o.getWorldPosition(v3).project(cam);return v3.z<1&&v3.z>-1&&Math.abs(v3.x)<1.25&&Math.abs(v3.y)<1.35};
  const shoot=(V,far)=>{const cab=kit.cab.group,me=kit.rig.mine.group,v=[cab.visible,me.visible],seen=P.map(p=>[p.g.visible,...p.m.map(m=>m.g.visible)]),au=R3.shadowMap.autoUpdate,nu=R3.shadowMap.needsUpdate;if(V.cam.far!=far){V.cam.far=far;V.cam.updateProjectionMatrix()}V.cam.updateMatrixWorld();cab.visible=false;me.visible=true;for(const p of P){p.g.visible=false;for(const m of p.m)m.g.visible=false}R3.shadowMap.autoUpdate=R3.shadowMap.needsUpdate=false;
    R3.setRenderTarget(V.rt);R3.clear();R3.render(scene,V.cam);R3.setRenderTarget(null);R3.shadowMap.autoUpdate=au;R3.shadowMap.needsUpdate=nu;[cab.visible,me.visible]=v;P.forEach((p,i)=>{p.g.visible=seen[i][0];p.m.forEach((m,k)=>m.g.visible=seen[i][k+1])});V.fresh=true};
  return{P,draw(dark,cam){const day=G.time=='day'?1:G.time=='night'?.2:.62,c=(m,a,k)=>m.color.setRGB(a*k,a*k,a*k),lit=1+.55*dark;c(sm,.62,1);c(sm2,1.9,day);c(fr,.16,1);c(fr2,.55,day);c(bk,.01,1);c(bk2,.05,day);c(dull,.10,.2+.8*day*(1-dark));/* in a tunnel a mirror is a bit brighter than life, so that the doors can be made out */for(const V of platM)V.m.color.setScalar(lit);
    let near=null;for(const p of P){const e=p.s-G.s,on=Math.abs(e)<520;p.g.visible=on;for(const m of p.m){m.g.visible=on;m.glass.material=dull}if(e>-3&&e<(p.deep?70:45)&&G.mode=='ride')near=p}
    const at=G.mode=='ride'&&G.view=='cab'&&!G.off,jobs=[];if(!at){for(const V of[...platM,...Object.values(sideM)])V.fresh=false;return}
    if(near)near.m.forEach((m,i)=>{const V=platM[i];if(V.of!=near){V.of=near;V.fresh=false}if(V.fresh)m.glass.material=V.m;if(!cam||seenBy(cam,m.glass))jobs.push(()=>{V.cam.position.set(...pt(m.s-.25,m.d*2.42,3.05));V.cam.lookAt(...pt(m.s-15.5,m.d*1.62,1.12));shoot(V,cam?.far||400)})});
    // the trolley's own mirrors, left and right (a 10 has cameras and a screen)
    for(const o of kit.cab.mirrors||[]){const V=sideM[o.g]||=view(o.wide?512:384,o.wide?640:768,o.wide?44:36);V.m.color.setScalar(o.wide?1.15:1+.35*dark);o.mesh.material=V.fresh?V.m:dull;if(SPUD.on||cam&&!seenBy(cam,o.mesh))continue;jobs.push(()=>{const M=kit.cab.group;M.updateMatrixWorld();V.cam.position.copy(v3.set(...o.eye).applyMatrix4(M.matrixWorld));V.cam.lookAt(w3.set(...o.to).applyMatrix4(M.matrixWorld));shoot(V,cam?.far||400)})}
    if(!jobs.length||n++%(SPUD.on?6:PHONE?4:Math.max(2,Math.min(4,gfx.mirror||2))))return;jobs[turn++%jobs.length]()}}}
