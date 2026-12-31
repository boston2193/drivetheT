import{calmly}from'./rest.js';import * as T from 'three';
import{rng}from './geo.js';import{PHONE}from './phone.js';
// Every surface is generated here: colour, normal and roughness come from one height function.
// Stones that never repeat: the same picture is read twice at shifted places that change every metre or so, and dirt, rust and grease are laid over it on a larger scale
const ST=`
#ifdef STONES
float stH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float stN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(stH(i),stH(i+vec2(1,0)),f.x),mix(stH(i+vec2(0,1)),stH(i+vec2(1,1)),f.x),f.y);}
vec4 stones(sampler2D t,vec2 u){float k=stN(u*.83+3.7)*.7*9.+stN(u*2.3+11.)*.3*9.,i=floor(k),f=smoothstep(.36,.64,fract(k));vec2 a=vec2(stH(vec2(i,1.7)),stH(vec2(i,9.1))),b=vec2(stH(vec2(i+1.,1.7)),stH(vec2(i+1.,9.1))),dx=dFdx(u),dy=dFdy(u);return mix(textureGrad(t,u+a,dx,dy),textureGrad(t,u+b,dx,dy),f);}
#endif
`;
T.ShaderChunk.map_pars_fragment+=ST;
const twice=(k,a,b,more='')=>{const s=T.ShaderChunk[k];if(!s.includes(a))console.warn('stones: '+k);T.ShaderChunk[k]=s.replace(a,`\n#ifdef STONES\n${b}\n#else\n${a}\n#endif\n`)+more};
twice('map_fragment','vec4 sampledDiffuseColor = texture2D( map, vMapUv );','vec4 sampledDiffuseColor = stones( map, vMapUv );',`
#ifdef STONES
{float a=stN(vMapUv*.41),b=stN(vMapUv*.13+9.),c=stN(vMapUv*1.35+3.);diffuseColor.rgb*=(.58+.30*a+.34*b+.20*c)*mix(vec3(1.12,.99,.84),vec3(.92,1.,1.07),smoothstep(.25,.75,stN(vMapUv*.27+21.)));}
#endif
`);
twice('roughnessmap_fragment','vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );','vec4 texelRoughness = stones( roughnessMap, vRoughnessMapUv );');
twice('normal_fragment_maps','vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 mapN = stones( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;');
// a copy of a material forgets its switches; this one has to be remembered
{const P=T.MeshStandardMaterial.prototype,old=P.copy;P.copy=function(m){old.call(this,m);for(const k of['STONES','ARCHLIT'])if(m.defines?.[k]!=null)this.defines[k]='';return this}}
const SZ=512;
function lattice(per,seed){const r=rng(seed),a=new Float32Array(per*per);for(let i=0;i<a.length;i++)a[i]=r();
  return(x,y)=>{const X=x*per,Y=y*per,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),m=q=>((q%per)+per)%per,A=m(i),B=m(i+1),C=m(j)*per,D=m(j+1)*per;
    return(a[C+A]*(1-u)+a[C+B]*u)*(1-w)+(a[D+A]*(1-u)+a[D+B]*u)*w}}
export function fbm(per,oct,seed,gain=.5){const L=[];for(let o=0;o<oct;o++)L.push(lattice(per<<o,seed+o*17));
  return(x,y)=>{let s=0,a=1,t=0;for(const l of L){s+=l(x,y)*a;t+=a;a*=gain}return s/t}}
function cells(per,seed){const r=rng(seed),p=[];for(let i=0;i<per*per;i++)p.push([r(),r(),r()]);const m=q=>((q%per)+per)%per;
  return(x,y)=>{const X=x*per,Y=y*per,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9,id=0,dx=0,dy=0;
    for(let q=-1;q<2;q++)for(let w=-1;w<2;w++){const c=p[m(j+w)*per+m(i+q)],d=Math.hypot(i+q+c[0]-X,j+w+c[1]-Y);if(d<a){b=a;a=d;id=c[2];dx=X-(i+q+c[0]);dy=Y-(j+w+c[1])}else if(d<b)b=d}return[a,b,id,dx,dy]}}
// while a page is loading, the pictures of the materials are only noted down here, and painted a few rows at a time by cook()
const oven={on:false,todo:[]};export const preheat=()=>{oven.on=true};export async function cook(){while(oven.todo.length)await calmly(oven.todo.shift());oven.on=false}
// the same as part of a longer piece of work
export function*ovenJobs(){while(oven.todo.length){for(const _ of oven.todo.shift())yield}oven.on=false}
export function surface(fn,{size=SZ,bump=2,srgb=true}={}){if(PHONE)size>>=1;
  const H=new Float32Array(size*size),C=new Uint8Array(size*size*4),R=new Uint8Array(size*size*4),N=new Uint8Array(size*size*4);
  const paint=function*(){
  for(let j=0;j<size;j++){if(j%8==7)yield;for(let i=0;i<size;i++){const k=j*size+i,[h,r,g,b,ro,me=0]=fn((i+.5)/size,(j+.5)/size);H[k]=h;
    const e=v=>Math.max(0,Math.min(255,255*(srgb?Math.pow(Math.max(v,0),1/2.2):v)));C.set([e(r),e(g),e(b),255],k*4);R.set([255,ro*255,me*255,255],k*4)}}
  for(let j=0;j<size;j++){if(j%16==15)yield;for(let i=0;i<size;i++){const g=(a,b)=>H[((j+b+size)%size)*size+(i+a+size)%size];
    const x=(g(-1,0)-g(1,0))*bump*size/64,y=(g(0,-1)-g(0,1))*bump*size/64,l=1/Math.hypot(x,y,1);N.set([(x*l*.5+.5)*255,(y*l*.5+.5)*255,(l*.5+.5)*255,255],(j*size+i)*4)}}};
  if(oven.on)oven.todo.push(paint());else for(const _ of paint());
  const mk=(d,s)=>{const t=new T.DataTexture(d,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=PHONE?4:16;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
  return{map:mk(C,srgb),normalMap:mk(N),roughnessMap:mk(R),metalnessMap:null};
}
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function makeMaterials(){
  const f1=fbm(4,6,1),f2=fbm(16,5,2),f3=fbm(3,4,3),f4=fbm(64,3,4),st=cells(26,5),st2=cells(48,9);
  const std=(s,o={})=>new T.MeshStandardMaterial({...s,roughness:1,metalness:0,vertexColors:true,...o});
  const course=(rows,cols,joint)=>(x,y)=>{const r=Math.floor(y*rows),fx=x*cols+(r%2)*.5,c=Math.floor(fx)%cols,u=fx-Math.floor(fx),w=y*rows-r;
    const e=Math.min(Math.min(u,1-u)/cols,Math.min(w,1-w)/rows);return[ss(joint*.3,joint,e),((Math.sin(r*91.7+c*37.3)*43758.5)%1+1)%1]};
  const gb=course(6,3,.012),bk=course(16,6,.006),pv=course(4,4,.006);
  return{
    granite:std({defines:{STANDARD:'',ARCHLIT:''},...surface((x,y)=>{const[e,id]=gb(x,y),n=f2(x,y),g=f4(x,y),s=f1(x,y),k=mix(.22,(.40+id*.13)*(.72+.56*n)*(.86+.3*g)*(.8+.4*s),e);return[e*.5+n*.28+g*.07,k*1.03,k*.985,k*.9,.86-.1*g]},{bump:1.6})}),
    concrete:std(surface((x,y)=>{const n=f1(x,y),g=f4(x,y),s=ss(.5,.75,f3(x,y*.35)),k=(.44+.16*n+.05*g)*(1-.25*s);return[n*.25+g*.05,k*1.02,k*.98,k*.91,.88]},{bump:.4})),
    asphalt:std(surface((x,y)=>{const n=f1(x,y),g=f4(x,y),c=f2(x,y),k=.075+.05*n+.045*g*g;return[g*.12+c*.05,k,k*.99,k*.97,.86-.12*n]},{bump:1.4})),
    paving:std(surface((x,y)=>{const[e,id]=pv(x,y),n=f1(x,y),g=f4(x,y),k=mix(.24,.42+.1*id+.12*n+.05*g,e);return[e*.2+g*.04,k*1.03,k*.98,k*.88,.85]},{bump:1.2})),
    // crushed stone: every one its own colour, tilted its own way, small ones wedged between
    ballast:std({defines:{STANDARD:'',STONES:''},...surface((x,y)=>{const[a,b,id,dx,dy]=st(x,y),[a2,b2,i2,ex,ey]=st2(x,y),q=k=>((Math.sin(id*k)*4375.5)%1+1)%1,p=k=>((Math.sin(i2*k)*4375.5)%1+1)%1,e=ss(.02,.16,b-a),e2=ss(.03,.22,b2-a2),n=f1(x,y),g=f4(x,y),big=id>.30?1:0;
      const H=big*e*(.55+.45*id+(q(91)-.5)*1.3*dx+(q(57)-.5)*1.3*dy),h2=e2*(.10+.32*i2+(p(33)-.5)*.6*ex+(p(77)-.5)*.6*ey),up=H>h2,k=up?(.10+.24*q(13))*(.72+.5*g)*(.45+.55*e):(.05+.15*p(19))*(.7+.5*g)*(.3+.7*e2),w=up?q(29):p(41);
      return[Math.max(H,h2)+g*.10,k*(1.0+.28*w)*(.8+.4*n),k*(.97+.06*w)*(.8+.4*n),k*(.92-.22*w)*(.8+.4*n),.93]},{bump:2.2})}),
    wood:std(surface((x,y)=>{const g=f2(x*.12%1,y),h=f4(x*.25%1,y),c=ss(.62,.7,f2(x*.06,y*1)),k=(.1+.12*g+.05*h)*(1-.5*c);return[g*.4-c*.4+h*.1,k*1.15,k*.92,k*.7,.9]},{bump:1.6})),
    grass:std({defines:{STANDARD:'',TURF:'1.'},...surface((x,y)=>{const n=f1(x,y),g=f4(x,y),c=f2(x,y),k=.55+.6*g*c+.4*n;return[g*.4,.17*k,.24*k,.07*k,1]},{bump:2})}),
    ground:std(surface((x,y)=>{const n=f1(x,y),g=f4(x,y),k=.22+.12*n+.04*g;return[g*.1,k,k*.98,k*.92,.92]},{bump:.8})),
    iron:new T.MeshStandardMaterial({color:0x14161a,roughness:.42,metalness:.35,vertexColors:true}),
    ochre:new T.MeshStandardMaterial({color:0x7a5526,roughness:.5,metalness:.3,vertexColors:true}),
    girder:std({defines:{STANDARD:'',ARCHLIT:''},...surface((x,y)=>{const n=f1(x,y),r=ss(.62,.8,f2(x,y)),k=.8+.4*n;return[n*.1,mix(.12*k,.17,r*.3),mix(.165*k,.10,r*.3),mix(.15*k,.06,r*.3),.62+.2*r]},{bump:.5})}),
    steel:new T.MeshStandardMaterial({color:0xaeb2b8,roughness:.28,metalness:1,vertexColors:true}),
    rust:new T.MeshStandardMaterial({color:0x3a2519,roughness:.85,metalness:.25,vertexColors:true}),
    paint:new T.MeshStandardMaterial({color:0xffffff,roughness:.7,vertexColors:true}),
    copper:std(surface((x,y)=>{const n=f1(x,y),r=ss(.6,.78,f2(x,y*.4)),k=.75+.5*n;return[n*.2,mix(.2*k,.2,r*.7),mix(.42*k,.1,r*.7),mix(.32*k,.05,r*.7),.75]},{bump:.8})),
    brick:std(surface((x,y)=>{const[e,id]=bk(x,y),n=f2(x,y),k=mix(.3,1,e);return[e*.3+n*.1,mix(.3,.3+.14*id,e)*(.7+.5*n),mix(.27,.12+.05*id,e)*(.7+.5*n),mix(.23,.08+.03*id,e)*(.7+.5*n),.9]},{bump:1})),
  };
}
export function waterNormals(){
  const a=fbm(5,6,31,.55),b=fbm(9,5,77,.5),s=512;
  const t=surface((x,y)=>{const h=1-Math.abs(a(x,y)*2-1);return[h*.6+b(x,y)*.4,0,0,0,0]},{size:s,bump:.9}).normalMap;return t;
}
// thin repeating railings drawn as alpha textures (mip-mapped, so they fade cleanly with distance)
export function railTexture(kind){
  const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle=g.strokeStyle='#fff';
  if(kind=='picket')for(let i=0;i<20;i++){g.fillRect(i*25.6+9,18,7,238);g.beginPath();g.arc(i*25.6+12.5,16,6,0,7);g.fill()}
  else{g.lineWidth=11;for(let i=0;i<8;i++){const x=i*64+32;for(const y of[60,128,196]){g.beginPath();g.arc(x,y,25,0,7);g.stroke()}g.fillRect(i*64-4,0,8,256);g.beginPath();g.moveTo(x-28,94);g.lineTo(x+28,94);g.moveTo(x-28,162);g.lineTo(x+28,162);g.stroke()}g.fillRect(0,0,512,14);g.fillRect(0,242,512,14)}
  const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.anisotropy=16;return t;
}
export function leafTexture(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(4);
  for(let i=0;i<330;i++){const a=r()*6.28,d=Math.sqrt(r())*112,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,l=.55+.45*r();g.save();g.translate(x,y);g.rotate(r()*6.28);
    g.fillStyle=`rgb(${l*118|0},${l*134|0},${l*62|0})`;g.beginPath();g.ellipse(0,0,11+r()*5,5+r()*3,0,0,7);g.fill();g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
