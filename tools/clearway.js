// Is anything standing in the way of a train? Shoots lines along a track at the height of the cab and of the buffers and reports what they hit.
// point(s,l,y) -> [x,y,z]; settle(s) builds what is near; skip = objects that may be there (trains).
import*as T from'three';
export async function clearway({scene,point,settle,from,to,step=16,skip=[],lat=()=>0,rays=[[0,2.6],[-1.05,1.5],[1.05,1.5],[0,.9]],max=38000}){
  const rc=new T.Raycaster(),t0=performance.now(),out=[],bad=new Set(skip),a=new T.Vector3(),b=new T.Vector3(),sp=new T.Sphere();let s=from;
  for(;s<to&&performance.now()-t0<max;s+=step){await settle?.(s);const L=[];const mid=new T.Vector3(...point(s+step/2,lat(s),1.8));scene.updateMatrixWorld();
    const walk=o=>{if(bad.has(o)||!o.visible&&!o.userData.lazy)return;if(o.isMesh&&!(o.isInstancedMesh&&o.count>400)&&!o.isSkinnedMesh){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(o.isInstancedMesh&&o.boundingSphere||g.boundingSphere).applyMatrix4(o.matrixWorld);if(o.isInstancedMesh&&!o.boundingSphere||sp.center.distanceTo(mid)<sp.radius+step)L.push(o)}for(const c of o.children)walk(c)};walk(scene);
    for(const[l,y]of rays){a.set(...point(s,lat(s)+l,y));b.set(...point(s+step,lat(s+step)+l,y));const d=b.clone().sub(a),n=d.length();rc.set(a,d.normalize());rc.near=0;rc.far=n;const h=rc.intersectObjects(L,false).filter(q=>!q.object.material?.transparent&&q.object.material?.side!==T.BackSide)[0];if(h)out.push([Math.round(s+h.distance),l,y,h.object.name||h.object.parent?.name||h.object.material?.name||h.object.type,h.object.geometry.attributes.position.count])}
    if(Math.round((s-from)/step)%6==5)await new Promise(r=>setTimeout(r))}
  return{next:s<to?s:null,n:out.length,out:out.slice(0,60)}}
