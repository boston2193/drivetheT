import*as T from'three';import{Builder,M}from'../geo.js';import{fold}from'../people.js';
// Two scuba divers who take the train under the harbor instead of swimming it (a player's wish). They get on at the last stop before the water and off at the first one behind it,
// sit side by side with their tanks worn in front, as the announcement asks of backpacks, and nobody looks up.
const WORDS=['Two scuba divers got on. Nobody looked up.','The divers say the train is drier. Mostly.','Two scuba divers, tanks in front, like the sign says.'];
function gear(){const g=new T.Group(),black=new Builder(),col=new Builder(),pane=new Builder(),tube=(a,b,r,c,B=black)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),l=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());B.add(new T.CylinderGeometry(r,r,l,8),new T.Matrix4().compose(A.add(d.multiplyScalar(l/2)),q,new T.Vector3(1,1,1)),c)};
  const K=[.03,.035,.04],Y=[.50,.30,.012];
  const hose=(P,r,c,B=black)=>B.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),18,r,8),M(0,0,0),c);
  // mask: a soft black frame with one pane, and its strap round the head
  black.add(new T.BoxGeometry(.165,.088,.045),M(0,1.258,-.118),K);black.add(new T.BoxGeometry(.05,.04,.05),M(0,1.212,-.122),K);pane.add(new T.BoxGeometry(.138,.060,.010),M(0,1.262,-.142),[.16,.30,.34]);{const s=new T.TorusGeometry(.112,.010,6,28).rotateX(Math.PI/2);s.scale(.93,1.6,1.12);black.add(s,M(0,1.268,-.005),K)}
  // snorkel, up past the ear
  hose([[.005,1.178,-.128],[.055,1.168,-.135],[.100,1.20,-.095],[.118,1.27,-.03]],.011,K);hose([[.118,1.27,-.03],[.126,1.36,-.012],[.130,1.45,-.004]],.012,Y,col);hose([[.130,1.45,-.004],[.131,1.48,-.002],[.132,1.505,0]],.0125,[.62,.06,.03],col);
  // the tank on the lap, two straps and the hose to the mouth
  const z=-.275;col.add(new T.CylinderGeometry(.080,.080,.40,20),M(0,.775,z),Y);col.add(new T.SphereGeometry(.080,20,8,0,Math.PI*2,0,Math.PI/2),M(0,.975,z),Y);black.add(new T.CylinderGeometry(.084,.084,.05,20),M(0,.58,z),K);black.add(new T.CylinderGeometry(.082,.082,.028,20),M(0,.87,z),K);black.add(new T.CylinderGeometry(.018,.022,.06,10),M(0,1.07,z),[.30,.30,.32]);tube([-.045,1.075,z],[.045,1.075,z],.011,[.30,.30,.32]);
  hose([[.045,1.075,z],[.115,1.085,z+.01],[.125,1.14,-.19],[.06,1.172,-.145],[.005,1.176,-.13]],.008,K);for(const e of[-1,1])hose([[e*.065,.90,-.235],[e*.115,1.0,-.15],[e*.135,1.065,-.03],[e*.13,1.03,.09]],.011,K);
  // fins, pointed up a little so that people can step over them
  for(const e of[-1,1]){const x=e*.10;black.add(new T.BoxGeometry(.115,.085,.26),M(x,.055,-.50),K);const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute([-.05,0,0,.05,0,0,.095,.10,-.40,-.05,0,0,.095,.10,-.40,-.095,.10,-.40],3));f.setAttribute('uv',new T.Float32BufferAttribute(new Array(12).fill(0),2));f.computeVertexNormals();col.add(f,M(x,.05,-.60,e*-.12),Y)}
  const mat=o=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...o});g.add(black.mesh(mat({roughness:.55}),false,true),col.mesh(mat({roughness:.35}),false,true),pane.mesh(mat({roughness:.08,metalness:.3}),false,true));return g}
export class Divers{
  // car = the car you can see into; stops: which stations they use
  constructor(car,{on,off,force=false,chance=.3}){Object.assign(this,{car,on,off,force,chance});this.up=false;this.sit=null;car.traverse(o=>{if(!this.sit&&o.isInstancedMesh&&o.userData.riders=='sit')this.sit=o})}
  pair(){const m=new T.Matrix4(),L=[];for(let i=0;i<this.sit.count;i++){this.sit.getMatrixAt(i,m);const e=m.elements;if(e[13]>0)L.push([i,e[12],e[14]])}let b=null,d=1e9;for(const p of L)for(const q of L)if(p[0]<q[0]&&p[1]*q[1]>0){const D=Math.abs(p[2]-q[2]);if(D>.5&&D<d){d=D;b=[p[0],q[0]]}}return d<2.4?b:null}
  show(v){if(!this.sit||v==this.up)return false;if(v){const p=this.pair();if(!p)return false;this.ids=p;this.g||=[gear(),gear()];const C=this.sit.geometry.attributes.aC;this.was=p.map(i=>[C.getX(i),C.getY(i),C.getZ(i),C.getW(i)]);p.forEach((i,k)=>{this.g[k].matrixAutoUpdate=false;this.sit.add(this.g[k]);this.sit.userData.kept=(this.sit.userData.kept||new Set()).add(i);const w=fold([.028,.032,.04]);C.setY(i,w);C.setZ(i,w)});C.needsUpdate=true}
    else{const C=this.sit.geometry.attributes.aC;this.ids.forEach((i,k)=>{this.sit.remove(this.g[k]);this.sit.userData.kept?.delete(i);C.setXYZW(i,...this.was[k])});C.needsUpdate=true}this.up=v;return v}
  // doors open at a stop: who gets on, who gets off. Gives the line to say
  stop(name){if(name==this.on&&(this.force||Math.random()<this.chance))return this.show(true)?WORDS[Math.floor(Math.random()*WORDS.length)]:null;if(this.up&&name!=this.on)this.show(false);return null}
  tick(){if(this.up)this.ids.forEach((i,k)=>{this.sit.getMatrixAt(i,this.g[k].matrix);this.g[k].matrixWorldNeedsUpdate=true})}}
