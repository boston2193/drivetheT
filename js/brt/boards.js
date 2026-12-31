import*as T from'three';import{Builder,M}from'../geo.js';import{speedSign}from'../tunnel.js';import{IN}from'../flip.js';import{LIMITS}from'../branch.js';import{helpers}from'../outdoor.js';
// The speed boards beside the track to Braintree: one wherever the limit changes, on a post on the outside of the track you drive on. From a to z; wall(s) = how far away the wall is there, if there is one.
export function*boards({track,mats,a,z,wall=()=>0}){
  const L=LIMITS.filter(q=>q[0]>=a&&q[0]<z);if(!L.length)return;const st=new Builder(),pt=new Builder(),{at}=helpers(track);
  for(const[s,n]of L){const w=wall(s),e=Math.min(2.95,w?w-.36:9),l=IN?-track.sep(s)-e:e,m=at(s,l,0,IN?Math.PI:0);st.box(.06,3.6,.06,m.clone().multiply(M(0,.9,-.055)),[.9,.9,.92]);pt.box(.46,.64,.02,m.clone().multiply(M(0,2.45,-.012)),[.8,.8,.78]);for(const y of[2.25,2.65])st.box(.2,.03,.03,m.clone().multiply(M(0,y,-.03)),[.7,.7,.7]);
    const q=new T.Mesh(new T.PlaneGeometry(.42,.6),new T.MeshStandardMaterial({map:speedSign(n),roughness:.5,color:0xdddddd}));q.applyMatrix4(m.clone().multiply(M(0,2.45,.004)));yield q}
  yield st.mesh(mats.iron,true);yield pt.mesh(mats.paint??mats.concrete,true)}
