import*as T from'three';import{Builder,loft}from'../geo.js';import{bakedMat}from'../light.js';import{trackPiece}from'../outdoor.js';import{COVER,PLAT,EDGE,under}from'../orange/otrack.js';
// The lids over the line: north of Wellington it dives under a freight branch, and on the way to Forest Hills streets, parks and stations lie on top of the trench.
// Below them: ribbed dark walls, a curved shoulder over each side, beams, a cable trunk, white lamps, and the railway beyond a row of columns.
const H=5.25,HN=4.75,south=c=>c[0]>5000;
// ---- the lamps, known from the start, because the people on the platforms stand in their light. [s, metres to the side, height, colour, how long]
export function lampRows(track){const L=[],sep=s=>track.sep(s),st=s=>PLAT.find(p=>p.ext&&Math.abs(p.s-s)<64);
  for(const c of COVER)for(let s=c[0]+(south(c)?5:9);s<c[1]-3;s+=9)if(!st(s)){L.push([s,3.1,3.6,[4.6,4.4,3.9],1.5]);if(south(c))L.push([s+4.5,-sep(s)-2.9,3.9,[4.6,4.4,3.9],1.5]);else L.push([s+4.5,-sep(s)-2.3,3.6,[4.4,4.1,3.5],1.5])}
  // a white line of light over the edge of every platform with a roof
  for(const p of PLAT)if(p.ext)for(const[a,z]of roofs(p))for(let s=a+2;s<z-1;s+=4)for(const l of[-EDGE-.75,-sep(s)+EDGE+.75])L.push([s,l,p.s<0?4.55:4.32,p.s<0?[3.6,3.4,3.0]:[4.4,4.25,3.85],3.7,1]);
  return L}
// where the platforms have a roof
export const roofs=p=>({'Oak Grove':[[p.s-18,p.s+62.5]],'Malden Center':[[p.s-44,p.s+50]],'Roxbury Crossing':[[p.s-62.5,p.s+18]],'Green Street':[[p.s-62.5,p.s+30]],Ruggles:[[p.s-62.5,p.s+62.5]]})[p.name]||[[p.s-62.5,p.s+62.5]];
export const lampsFor=(track,lamps)=>{for(const[s,l,y,c]of lampRows(track))lamps.add(track.point(s,l,y-.15),c)};
// ---- everything that stands under a roof gets materials that only know the light of these lamps (and what daylight comes in at the ends)
const own=new Map(),dry=m=>{let q=own.get(m);if(!q){q=bakedMat(m);q.userData={...m.userData,dry:true};own.set(m,q)}return q};
export function*indoors(G,lamps,sOf){let n=0;G.traverse(o=>{const m=o.material;if(o.isMesh&&m&&!Array.isArray(m)&&m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.userData.dry)o.material=dry(m)});G.updateMatrixWorld(true);yield;
  const it=lamps.bake(G);while(!it.next().done)yield;const L=[];G.traverse(o=>{if(o.isInstancedMesh)L.push(o)});
  for(const e of L){const k=e.count,A=new Float32Array(k*3),D=new Float32Array(k*4),q=new T.Matrix4(),o=[];for(let i=0;i<k;i++){e.getMatrixAt(i,q);const x=q.elements;lamps.at(x[12],x[13]+.1,x[14],o);A.set([o[0],o[1],o[2]],i*3);D.set([o[3],o[4],o[5],under(sOf(x[12],x[14]))],i*4);if(++n%400==0)yield}e.geometry=e.geometry.clone();e.geometry.setAttribute('aL',new T.InstancedBufferAttribute(A,3));e.geometry.setAttribute('aD',new T.InstancedBufferAttribute(D,4))}}
// ---- the lids that lie in this piece. con and iron are the builders for what is seen from outside
export function*decks({d,track,mats,Z,S0,S1,at,abs,sep,con,iron,r}){
  for(const c of d.decks){const a=Math.max(S0,c[0]),z=Math.min(S1,c[1]),S=south(c);if(z-a<1)continue;
    const h=S?H:HN,Rt=S?3.6:2.75,wl=s=>S?-track.nec(s,2)+2.9:sep(s)+2.75,Lt=s=>-wl(s),K=s=>S?-sep(s)-3.55:0,dr=s=>S?track.drop(s):0;
    for(let p0=a;p0<z-.5;){const p=p0,q=z-p<75?z:p+60,G=new T.Group(),b=new Builder(),k=new Builder(),st=new Builder(),wh=new Builder(),ga=[.64,.60,.53];p0=q;
      const run=(B,f,o={})=>loft(B,track,f,p,q,3,o);
      // floor, walls and ceiling
      run(b,s=>S?[[Lt(s),-.62-dr(s)],[K(s)-.15,-.62-dr(s)]]:[[Lt(s),-.6],[Rt,-.6]],{uv:.25,col:[.50,.47,.42]});if(S)run(b,s=>[[K(s)+.15,-.6],[Rt,-.6]],{uv:.25,col:[.52,.49,.44]});
      run(b,s=>[[Rt,-.65,.5],[Rt,.9,.8],[Rt,2.5],[Rt,h-1.55]],{uv:.22,col:[.34,.31,.27]});run(b,s=>[[Lt(s),h-1.55],[Lt(s),2.5],[Lt(s),.9,.8],[Lt(s),-.65-dr(s),.5]],{uv:.22,col:[.34,.31,.27]});
      // the shoulders: a quarter circle over the outer side of each edge
      const arc=(x,g)=>Array.from({length:7},(_,i)=>{const t=i/6*Math.PI/2;return[x-g*1.45*(1-Math.cos(t)),h-1.55+1.45*Math.sin(t)+.1*(i/6)]});
      run(b,s=>[...arc(Rt,1),[S?K(s):(Lt(s)+Rt)/2,h],...arc(Lt(s),-1).reverse()],{uv:.2,col:ga});
      for(let s=Math.ceil(p/5)*5;s<q;s+=5){const w=Rt-Lt(s);b.box(w-2.8,.36,.42,at(s,(Rt+Lt(s))/2,h-.17),[.52,.48,.42]);for(const[x,g]of[[Rt,1],[Lt(s),-1]]){b.box(.2,h-1.5+dr(s)*(g<0),.42,at(s,x-g*.08,(h-1.5)/2-.3-dr(s)*(g<0)/2),[.46,.42,.36]);for(let i=0;i<3;i++){const t=(i+.5)/3*Math.PI/2;b.box(.2,.80,.42,at(s,x-g*(1.45*(1-Math.cos(t))+.08),h-1.5+1.42*Math.sin(t)).multiply(new T.Matrix4().makeRotationZ(g*t)),[.52,.48,.42])}}}
      // black ribbed panels low on the walls, and the cables above them
      for(let s=p+.3;s<q;s+=.62){k.box(.06,2.2,.2,at(s,Rt-.05,.75),[1.25,1.2,1.1]);if(S)k.box(.06,2.2,.2,at(s,Lt(s)+.05,.75-dr(s)),[1.25,1.2,1.1])}
      for(const[x,g]of[[()=>Rt,1],[Lt,-1]]){for(const y of[2.35,2.5,2.65])run(k,s=>{const l=x(s)-g*.12;return[[l-.04,y-.04],[l-.04,y+.04],[l+.04,y+.04],[l+.04,y-.04],[l-.04,y-.04]].reverse()},{col:[1.1,1.05,1]});if(S)run(wh,s=>{const l=x(s)-g*.16;return[[l-.13,2.92],[l-.13,3.18],[l+.13,3.18],[l+.13,2.92],[l-.13,2.92]].reverse()},{col:[.62,.61,.57]})}
      if(S){// a low wall with a black fence, and columns, between us and the railway
        run(b,s=>[[K(s)-.15,-.65-dr(s)],[K(s)-.15,.35],[K(s)+.15,.35],[K(s)+.15,-.65]].reverse(),{uv:.25,col:[.66,.62,.55]});for(let s=p+1.5;s<q;s+=3)k.box(.05,1.3,.05,at(s,K(s),.98),[.8,.8,.8]);for(const y of[.45,1.0,1.55])run(k,s=>[[K(s)-.02,y-.02],[K(s)-.02,y+.02],[K(s)+.02,y+.02],[K(s)+.02,y-.02],[K(s)-.02,y-.02]].reverse(),{col:[.8,.8,.8]});for(let s=p+.4;s<q;s+=.42)k.box(.012,1.15,.012,at(s,K(s),.98),[.9,.9,.9]);
        for(let s=Math.ceil(p/10)*10;s<q;s+=10)b.box(.62,h+dr(s)+.4,.9,at(s,K(s),(h-dr(s))/2-.3),[.60,.56,.49])}
      const kon=mats.concrete;G.add(b.mesh(kon,false),k.mesh(dk,false));if(wh.i.length)G.add(wh.mesh(kon,false));
      G.add(trackPiece(track,mats,p,q,[{lat:()=>0,third:'sb'},{lat:s=>-sep(s),third:'nb'},...(S?[0,1,2].map(i=>({lat:s=>track.nec(s,i),y:s=>-track.drop(s)})):[])],{bed:false,seed:3,blocks:p>10884&&p<12484}));yield G;yield}
    // the lamps themselves
    {const e=new Builder();for(const[s,l,y,,n,plat]of lampRows(track))if(!plat&&s>=a&&s<z){e.box(.14,.10,n,at(s,l,y),[3.6,3.45,3.1])}if(e.i.length){const G=new T.Group();G.add(e.mesh(new T.MeshBasicMaterial({vertexColors:true}),false,false));yield G}}
    // ---- the mouths, seen from outside: a deep beam with a parapet and a fence on it
    for(const[s,g]of[[c[0],-1],[c[1],1]]){if(s<S0-.5||s>S1+.5)continue;if(s>14640){/* where the tracks end, the dark goes on */iron.box(wl(s)+Rt,9,.3,at(s-1,(Rt+Lt(s))/2,2),[.004,.004,.004]);continue}const l0=Lt(s)-1.2,l1=Rt+1.2,n=Math.max(2,Math.round((l1-l0)/4)),top=l=>{const p=track.point(s-g*.6,l);return Math.max(h+.75,Z.ground(p[0],p[2],[s-g*.6,l])-track.height(s))+.55};
      for(let i=0;i<n;i++){const u=l0+(l1-l0)*i/n,v=l0+(l1-l0)*(i+1)/n,y0=h-.06,y1=(top(u)+top(v))/2;con.box(v-u+.02,y1-y0,.8,at(s+g*.3,(u+v)/2,(y0+y1)/2),[.80,.76,.68]);iron.box(v-u,.05,.05,at(s+g*.3,(u+v)/2,y1+1.0),[1,1,1]);for(let e=0;e<8;e++)iron.box(.03,1,.03,at(s+g*.3,u+(v-u)*e/8,y1+.5),[1,1,1])}
      for(const[x,e]of[[Rt,1],[Lt(s),-1]])con.box(1.2,h+1+dr(s)*(e<0),.8,at(s+g*.3,x+e*.6,h/2-.5-dr(s)*(e<0)/2),[.74,.70,.62])}yield}}
const dk=new T.MeshStandardMaterial({color:0x1d1c1b,roughness:.8,vertexColors:true});
