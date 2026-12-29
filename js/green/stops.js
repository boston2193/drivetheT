import*as T from'three';import{SIGN}from'./park.js';
// THE stop marker: the trolley's stop point is 9 m past the middle of the platform and the operator's eyes are .3 m ahead of that, so at 12 the post stands just off the front corner of the cab when you are stopped right.
// At the spot where the front of the trolley stops: FIRST CAR STOP HERE on a post beside the track, at every stop. Underground the same post carries the operator's
// door mirror, a real one: a second little camera looks back along the doors, only while you are close.
export function stopPosts({R3,scene,kit,G,world,line,ahead=12}){
  const{frame,rail,under}=world,yaw=s=>{const f=frame(s);return Math.atan2(-f.tx,-f.tz)},pt=(s,l,y)=>{const f=frame(s);return[f.x+f.rx*l,rail(s)+y,f.z+f.rz*l]};
  const rt=new T.WebGLRenderTarget(640,480,{type:T.HalfFloatType,samples:2}),mc=new T.PerspectiveCamera(32,4/3,.3,400);rt.texture.wrapS=T.RepeatWrapping;rt.texture.repeat.x=-1;rt.texture.offset.x=1;mc.layers.enable(1);
  const sm=new T.MeshBasicMaterial({map:SIGN.pkfirst()}),gm=new T.MeshBasicMaterial({map:rt.texture,color:0xd8dcdc}),fr=new T.MeshBasicMaterial({color:0x8d9195}),bk=new T.MeshBasicMaterial({color:0x0c0d0e}),fr2=fr.clone(),bk2=bk.clone(),sm2=sm.clone();
  const P=line.map(p=>{const s=p.s+ahead,g=new T.Group(),d=p.side,deep=under(p.s)<.5,F=deep?fr:fr2,B=deep?bk:bk2,put=(w,h,e,m,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,e),m);q.position.set(x,y,z);g.add(q);return q};let glass=null;
    // the sign, black on white, on its post
    put(.045,deep?2.25:2.35,.045,F,d*.02,deep?1.42:1.15,-.07);put(.54,.67,.02,B,0,deep?1.72:1.95,-.02);const q=new T.Mesh(new T.PlaneGeometry(.52,.65),deep?sm:sm2);q.position.set(0,deep?1.72:1.95,-.004);g.add(q);
    if(deep){put(.86,.66,.05,F,0,2.56,-.04);put(.81,.61,.02,B,0,2.56,-.006);glass=new T.Mesh(new T.PlaneGeometry(.77,.5775),gm);glass.position.set(0,2.56,.006);glass.visible=false;g.add(glass)}
    g.position.set(...pt(s,d*(deep?2.06:2.12),0));g.rotation.y=yaw(s)-d*.20;scene.add(g);return{g,s,d,deep,glass,at:p.s}});let flip=0;
  return{P,draw(dark){const o=1-dark,day=G.time=='day'?1:G.time=='night'?.2:.62,c=(m,a,k)=>m.color.setRGB(a*k,a*k,a*k);c(sm,.62,1);c(sm2,1.9,day);c(fr,.16,1);c(fr2,.55,day);c(bk,.01,1);c(bk2,.05,day);
    let near=null;for(const p of P){const e=p.s-G.s;p.g.visible=Math.abs(e)<520;if(p.glass)p.glass.visible=false;if(p.deep&&e>-1&&e<60&&G.mode=='ride')near=p}
    if(!near||G.view!='cab')return;near.glass.visible=true;if(flip=!flip)return;
    mc.position.set(...pt(near.s-.15,near.d*2.0,2.72));const b=pt(near.s-26,near.d*1.62,1.75);mc.lookAt(...b);mc.updateMatrixWorld();
    const c0=kit.cab.group,me=kit.rig.mine.group,v=[c0.visible,me.visible],seen=P.map(p=>p.g.visible),au=R3.shadowMap.autoUpdate,nu=R3.shadowMap.needsUpdate;c0.visible=false;me.visible=true;for(const p of P)p.g.visible=false;R3.shadowMap.autoUpdate=R3.shadowMap.needsUpdate=false;
    R3.setRenderTarget(rt);R3.clear();R3.render(scene,mc);R3.setRenderTarget(null);R3.shadowMap.autoUpdate=au;R3.shadowMap.needsUpdate=nu;[c0.visible,me.visible]=v;P.forEach((p,i)=>p.g.visible=seen[i])}}}
