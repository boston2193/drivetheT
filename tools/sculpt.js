// Dev helper: sculpts the people. Every piece (head, hair, coats, sleeves, hands, trousers, shoes, bags) is a soft solid described by a distance function,
// turned into a mesh here once and stored in data/people.bin, which js/people.js reads. Run `await (await import('/tools/sculpt.js')).run()` and copy shots/people.png to data/people.bin.
// People stand at the origin, feet at y = 0, 1.79 m tall, facing -Z. Right hand is +X.
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},hy=Math.hypot,ab=Math.abs;
const smin=(a,b,k)=>{const h=Math.max(k-ab(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k0=hy(x/a,y/b,z/c),k1=hy(x/a/a,y/b/b,z/c/c);return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1};
const cone=(x,y,z,A,B,ra,rb)=>{const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],px=x-A[0],py=y-A[1],pz=z-A[2],h=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return hy(px-bx*h,py-by*h,pz-bz*h)-mix(ra,rb,h)};
const rbox=(x,y,z,a,b,c,r)=>{x=ab(x)-a+r;y=ab(y)-b+r;z=ab(z)-c+r;return hy(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r};
const hs=(i,j,k)=>{let n=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return n-Math.floor(n)};
const no=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);return mix(mix(mix(hs(i,j,k),hs(i+1,j,k),x),mix(hs(i,j+1,k),hs(i+1,j+1,k),x),y),mix(mix(hs(i,j,k+1),hs(i+1,j,k+1),x),mix(hs(i,j+1,k+1),hs(i+1,j+1,k+1),x),y),z)*2-1};
const ridge=n=>1-Math.min(1,ab(n)*2.6);
// ---- the head. Local: y up from the eyes (1.675), f forward
const EY=1.675;
const skull=(ax,y,f)=>{let d=ell(ax,y,f,0,.034,-.012,.0745,.0815,.0955);d=smin(d,ell(ax,y,f,0,-.030,.028,.0575,.080,.0600),.04);return d};
const neck=(ax,y,f)=>smin(cone(ax,y,f,[0,-.075,-.022],[0,-.235,-.026],.0465,.0560),cone(ax,y,f,[.052,-.055,-.022],[.016,-.215,.018],.012,.014),.03);
let FAR=false;// from a distance the lids, lip line and nostrils are paint, not shape
function face(x,y,f){const a=ab(x);let d=skull(a,y,f);
  d=smin(d,cone(a,y,f,[.0500,-.050,-.004],[.0155,-.1010,.0620],.0140,.0140),.034);d=smin(d,ell(a,y,f,0,-.1015,.0705,.020,.0155,.0155),.022);
  d=smin(d,ell(a,y,f,.0430,-.0235,.0530,.0230,.0160,.0200),.030);// cheekbones
  d=smin(d,ell(a,y,f,.0400,-.0560,.0420,.0215,.0300,.0260),.040);// the cheek itself, so the face is not hollow
  d=smin(d,cone(a,y,f,[.008,.0170,.0815],[.044,.0185,.0660],.0085,.0070),.020);// brow
  d=smax(d,-ell(a,y,f,.0310,-.0005,.0965,.0195,.0125,.0190),.014);// sockets
  d=smin(d,ell(a,y,f,0,-.0670,.0760,.0270,.0220,.0190),.022);// mouth stands forward a little
  let n=cone(a,y,f,[0,.012,.0845],[0,-.0330,.1035],.0058,.0082);n=smin(n,ell(a,y,f,0,-.0385,.1060,.0105,.0088,.0098),.008);n=smin(n,ell(a,y,f,.0118,-.0415,.0945,.0072,.0070,.0092),.007);d=smin(d,n,.013);
  if(!FAR)d=smax(d,-ell(a,y,f,.0060,-.0500,.1010,.0036,.0040,.0055),.003);
  // lips and the line between them
  d=smax(d,-cone(a,y,f,[0,-.0545,.1005],[0,-.0610,.0990],.0022,.0030),.006);
  d=smin(d,smin(cone(a,y,f,[.0045,-.0655,.0935],[.0215,-.0715,.0815],.0040,.0022),cone(a,y,f,[0,-.0782,.0905],[.0190,-.0735,.0820],.0056,.0024),.002),.006);
  d=smax(d,-ell(a,y,f,0,-.0890,.0930,.0150,.0030,.0050),.008);
  // eyelids: a shell round the eyeball with an almond cut out
  if(!FAR){const ex=a-.0310,ey=y+.0005,ef=f-.0735,r=hy(ex,ey,ef);let l=r-.0136;const w=cl(ex/.0145,-1,1),up=.0043*(1-w*w*.92)+ex*.07,lo=-.0040*(1-w*w*.85)+ex*.07;l=Math.max(l,-smax(smax(ey-up,lo-ey,.001),-(ef-.002),.001));d=smin(d,l,.0055);
    const hole=smax(smax(ey-up,lo-ey,.0015),-(f-.0660),.002);d=Math.max(d,-Math.max(hole,ex-.0142,-.0112-ex));d=Math.min(d,ell(ex+.0122,ey+.0006,f-.0772,0,0,0,.0040,.0032,.0060))}
  // ears
  {const u=a-.0755-(-.012-f)*.30,v=y+.0120,w=f+.0100+v*.22;let e=ell(u,v,w,0,0,0,.0062,.0305,.0175);e=smin(e,ell(u,v,w,.004,.004,0,.0060,.0265,.0150),.004);e=smax(e,-ell(u,v,w,.0085,.0020,.0025,.0062,.0190,.0092),.004);e=smin(e,ell(u,v,w,0,-.0260,.006,.0050,.0085,.0070),.006);d=smin(d,e,.007)}
  return smin(d,neck(a,y,f),.030)}
const faceTint=(x,y,f)=>{const a=ab(x);let r=1,g=1,b=1,w=0;const mul=(p,q,s,k)=>{r*=mix(1,p,k);g*=mix(1,q,k);b*=mix(1,s,k)},G=(cx,cy,cf,rx,ry,rf)=>Math.exp(-(((a-cx)/rx)**2+((y-cy)/ry)**2+((f-cf)/rf)**2));
  mul(1.08,.92,.90,.55*G(.040,-.036,.070,.020,.016,.03));mul(1.08,.90,.88,.5*G(0,-.040,.108,.012,.010,.014));mul(1.12,.80,.78,.45*G(.080,-.012,-.01,.012,.026,.03));mul(.92,.86,.87,.40*G(.031,-.013,.084,.016,.006,.02));
  // lips
  const mw=cl(a/.0240),top=-.0600-.0035*Math.exp(-(((a-.0065)/.005)**2))*-1-.0110*mw*mw,bot=-.0860+.0125*mw*mw,lip=f>.074&&a<.0235?ss(top+.0016,top-.0010,y)*ss(bot-.0016,bot+.0010,y):0;mul(.80,.47,.46,lip*.72);mul(.30,.16,.16,f>.078&&a<.0235?Math.exp(-(((y+.0724)/.0021)**2))*.95*ss(.0225,.0170,a):0);
  mul(.35,.24,.22,G(.0060,-.0490,.101,.0032,.0030,.006)*.9);
  // lashes along the rim of the upper lid, a softer lower one
  {const ex=a-.0310,q=cl(ex/.0145,-1,1),up=.0043*(1-q*q*.92)+ex*.07,lo=-.0040*(1-q*q*.85)+ex*.07,ey=y+.0005,on=f>.074&&ab(ex)<.0150?1:0;mul(.16,.12,.11,on*Math.exp(-(((ey-up)/.0013)**2)));mul(.55,.42,.40,on*.8*Math.exp(-(((ey-lo)/.0011)**2)))}
  // brows, in the colour of the hair
  {const t=cl((a-.0125)/.0360),yy=mix(.0165,.0225,ss(0,.62,t))-.0085*ss(.60,1,t),h=mix(.0042,.0022,t);if(f>.050&&a>.0095&&a<.0510)w=.88*Math.exp(-(((y-yy)/h)**4))*ss(.0095,.0135,a)*ss(.0510,.0440,a)}
  return[r,g,b,w]};
// from further off a face is only soft shadows: eyes, brows, mouth
const farTint=(x,y,f)=>{const a=ab(x),k=f>.045?1:0,e=k*Math.exp(-(((a-.031)/.013)**2+((y+.001)/.008)**2)),b=k*Math.exp(-(((a-.031)/.018)**2+((y-.018)/.006)**2)),m=k*Math.exp(-((a/.021)**2+((y+.072)/.008)**2));return[1-.60*e-.22*m,1-.64*e-.50*m,1-.64*e-.50*m,.75*b]};
// the zone where hair grows: positive inside, metres from the hairline
const scalpZone=(x,y,f)=>{const a=ab(x),front=y-(.066-.10*Math.max(0,a-.045)+(a<.02?-.002:0)),side=(-.022-f)*.9+Math.max(0,y-.012)*1.15,burn=Math.min(.012-ab(f-.006)*.9,y+.032),back=Math.min(-.030-f,y+.060-.16*Math.max(0,a-.02));return Math.max(Math.min(front,.05),Math.min(side,y+.005+Math.max(0,-.03-f)*3),burn*.6,Math.min(back,.05))};
const scalp=(x,y,f)=>smin(skull(ab(x),y,f),neck(ab(x),y,f),.030);
const shell=(t,o=.006)=>(x,y,f)=>{const z=scalpZone(x,y,f),n=.0045*no(x*85,y*60,f*85),k=ss(-.003,o,z+n),e=ss(-.002,.030,z);return scalp(x,y,f)-mix(-.005,mix(.0030,t(x,y,f),e),k)};
const strand=(x,y,f,k=1)=>.0022*k*no(x*95+no(x*20,y*14,f*14)*2.2,y*26,f*34)+.0035*k*no(x*42,y*12+4,f*15);
const HAIR={
  crop:shell((x,y,f)=>.0060+.0100*ss(.03,.10,y)+.0050*ss(.03,.08,f)*ss(.065,.095,y)+strand(x,y,f,1.1)),
  swept:shell((x,y,f)=>{const s=ss(-.055,.045,x);return .0085+.0220*ss(.015,.085,y)*mix(.55,1.05,s)+.0100*ss(.02,.085,f)*ss(.045,.08,y)*s-.006*Math.exp(-(((x+.036)/.006)**2))*ss(.05,.08,y)+strand(x*.6+f*.5,y,f*.5-x*.6,1.25)},.006),
  long:(x,y,f)=>{const a=ab(x);let d=shell((x,y,f)=>.0110+.0050*ss(0,.08,y)-.005*Math.exp(-((x/.0045)**2))*ss(.06,.09,y)+strand(x,y*.5,f,1.1),.006)(x,y,f);
    const wv=.0045*Math.sin(y*34+x*22)+.004*no(x*46,y*9,f*30),s=ss(-.24,-.10,y);let c=ell(a,y,f,.066,-.075,-.030,.0230,.165,.0420)+wv;c=smin(c,ell(a,y,f,0,-.085,-.092,.0830,.175,.0310)+wv,.03);c=smin(c,ell(a,y,f,.074,-.165,-.006,.0240,.085,.030)+wv,.03);
    c=smax(c,-(y+.262+.012*no(x*60,1,f*40)),.012);c=smax(c,-(-f+.040+(y<-.05?0:0)),.01);return smin(d,c,.018)},
  tail:(x,y,f)=>{let d=shell((x,y,f)=>.0060+strand(x,y,f,.75),.006)(x,y,f);const k=.003*Math.sin(Math.atan2(y-.052,x)*3+hy(x,y-.052)*190+f*60);return smin(d,ell(x,y,f,0,.052,-.128,.0330,.0330,.0270)+k,.006)},
  curls:shell((x,y,f)=>{const n=no(x*70,y*70,f*70),m=no(x*38+7,y*38,f*38);return .022+.026*ss(-.02,.09,y)+.0075*(1-ab(n)*2.2)+.006*m},.010)};
const beard=(x,y,f)=>{const a=ab(x),n=.0030*no(x*120,y*90,f*120),top=mix(-.050,-.006,ss(.050,.012,f))-.004*ss(.030,.0,a),low=-.074-.048*ss(-.005,.060,f),mouth=(hy(a/.0255,(y+.0735)/.0120)-1)*.012,chin=a<.012&&y<-.082?.004:0,z=Math.min(top-y+chin,y-low,f>.05?mouth:9,f+.004,.05)+n;return face(x,y,f)-mix(-.005,.0020+.0052*ss(0,.016,z)+.0014*no(x*170,y*60,f*110),ss(-.002,.004,z))};
const hatT=(x,y,f)=>y-f*.30-.030;// tilt of a hat: lower at the back
const beanie=(x,y,f)=>{const s=skull(ab(x),y,f),h=hatT(x,y,f),up=.0235+.014*ss(.05,.12,y)*ss(.05,-.08,f);let d=s-up-.0015*no(x*26,y*20,f*26);d=smax(d,-h+.004,.006);const c=smax(s-.0275,ab(h-.018)-.0200,.009);return smin(d,c,.004)};
const capD=(x,y,f)=>{const s=skull(ab(x),y,f),h=y-f*.10-.040;let d=smax(s-.0190-.004*ss(.05,.1,y),-h,.004);const by=y-.0455-f*.06+x*x*3.2,r=hy(x/.074,(f-.074)/.082)-1;d=Math.min(d,smax(smax(r*.074,ab(by+(f-.08)*.10)-.0046,.003),.05-f,.004));return smin(d,ell(x,y,f,0,.1355,-.012,.007,.005,.007),.002)};
const phones=(x,y,f)=>{const a=ab(x);let d=ell(a,y,f,.0960,-.010,-.008,.0170,.0390,.0330);d=smax(d,-(a-.082),.004);const R=hy(x/.95,y-.034)-.1115,b=smax(smax(ab(R)-.0040,ab(f+.010)-.0120,.004),-(y-.010),.004);return Math.min(d,b)};
// ---- the body under the clothes
const torso=(x,y,z)=>{const a=ab(x);let d=ell(a,y,z,0,1.300,.004,.1520,.1650,.1060);d=smin(d,ell(a,y,z,0,1.100,.002,.1470,.1700,.1020),.06);d=smin(d,ell(a,y,z,0,.935,.010,.1650,.1300,.1230),.06);d=smin(d,cone(a,y,z,[.042,1.470,.018],[.138,1.418,.010],.032,.0400),.055);return smin(d,ell(a,y,z,.070,1.325,-.060,.075,.075,.048),.05)};
// cloth: long soft creases that run mostly across, deeper at the waist
const crease=(x,y,z,amt=1)=>{const w=no(x*5,y*6,z*5)*1.3,n=no(x*6+w,y*13+x*6*(z<0?1:-1)+w*1.4,z*6);return amt*(.0062*ridge(n)-.003)*(.45+.9*ss(1.28,1.05,y)*ss(.80,.92,y)+.35*ss(.10,.18,ab(x)))};
const slot=(x,y,z,w,lo,hi)=>Math.max(ab(x)-w,lo-y,y-hi,z-.0);// the open front of a coat (negative = open)
const collar=(x,y,z,y1,r,t,open)=>{const c=hy(x,(z-.006)*1.02),R=r+(y-1.47)*-.10,h=y1+.012*ss(-.04,.06,z);let d=smax(ab(c-R)-t,Math.max(1.435-y,y-h),.008);return smax(d,-(Math.max(ab(x)-open*(y-1.43)*1.0,z)),.006)};
const jacket=(x,y,z)=>{const o=.0165+.010*Math.exp(-(((y-.955)/.045)**2)),rib=ss(.905,.893,y)*.010;let d=torso(x,y,z)-o-crease(x,y,z)+rib;d=smax(d,.852-y,.012);d=smax(d,y-1.492,.01);d=smin(d,collar(x,y,z,1.532,.0720,.0085,.32),.010);
  // side pockets, a seam down the front
  const pk=ab(ab(x)-.098-(y-.98)*.28);if(z<0)d+=.0035*Math.exp(-((pk/.004)**2))*ss(.915,.93,y)*ss(1.05,1.035,y)+.0030*Math.exp(-((x/.0035)**2));return d};
const openJ=(x,y,z)=>{const d=torso(x,y,z)-.0200-crease(x,y,z,1.1),cut=slot(x-.006*Math.sin(y*9),y,z,.044+.040*ss(1.25,1.48,y)+.012*ss(1.05,.86,y),0,2);let e=smax(d,.838-y+.012*Math.sin(x*14),.012);e=smax(e,y-1.492,.01);e=smin(e,collar(x,y,z,1.527,.0790,.0095,.95),.012);return smax(e,-Math.max(cut,-(torso(x,y,z)+.006)),.007)};
const puffer=(x,y,z)=>{const q=(y-.86)/.082,s=Math.pow(ab(Math.sin(q*Math.PI)),.55),n=no(x*22,q*3,z*22);let d=torso(x,y,z)-.0260-.0170*s-.0035*n*s;d=smax(d,.846-y,.016);d=smax(d,y-1.500,.012);const c=(y-1.43)/.060,k=.0060*Math.pow(ab(Math.sin(c*Math.PI)),.6);d=smin(d,collar(x,y,z,1.556,.0830,.0125+k,.16),.010);if(z<0)d+=.007*Math.exp(-((x/.006)**2));return d};
const coat=(x,y,z)=>{const low=ss(1.02,.86,y),rx=.180+(.95-y)*.13,rz=.142+(.95-y)*.14,an=Math.atan2(z,x),fl=1+.030*low*Math.sin(an*7+no(x*4,y*2,z*4)*2)*ss(.95,.62,y);
  let d=torso(x,y,z)-.0200-crease(x,y,z,.8)*(1-low);const sk=smax((hy(x/rx,(z-.006)/rz)/fl-1)*rz,Math.max(.545-y,y-1.02),.01);d=smin(d,sk,.05);d=smax(d,y-1.492,.01);d=smin(d,collar(x,y,z,1.525,.0790,.0105,1.0),.012);
  const e=ab(x)-(y-1.13)*.215,cut=Math.max(e,1.13-y,z);d=smax(d,-Math.max(cut,-(torso(x,y,z)+.006)),.006);
  if(z<0){const wd=.012+.060*ss(1.13,1.36,y)*(y>1.375?.62:1);d-=.0085*ss(-.002,.003,e)*ss(wd+.004,wd-.002,e)*ss(1.12,1.15,y)*ss(1.475,1.455,y);// lapels
    d-=.0055*ss(.010,.013,x)*ss(1.145,1.12,y)*ss(.10,.09,x)*1;d+=.0035*Math.exp(-((ab(ab(x)-.112)/.030)**4))*Math.exp(-(((y-.985)/.004)**2));d-=.0040*ss(.076,.080,ab(x))*ss(.150,.146,ab(x))*ss(.984,.988,y)*ss(1.030,1.026,y)}
  // the split at the back
  if(z>0)d+=.012*Math.exp(-((x/.006)**2))*ss(.86,.80,y);return d};
const shirt=(x,y,z)=>{let d=torso(x,y,z)-.0085-crease(x,y,z,.45);d=smax(d,.88-y,.01);d=smax(d,y-1.488,.01);return smin(d,smax(ab(hy(x,z-.008)-.0640)-.0055,Math.max(1.455-y,y-1.503+z*-.10),.005),.008)};
const hoodDown=(x,y,z)=>{let d=ell(x,y,z,0,1.462,.092,.112,.058,.056);d=smin(d,cone(ab(x),y,z,[.082,1.480,.045],[.062,1.452,-.052],.024,.016),.03);d=smax(d,-ell(x,y,z,0,1.520,.070,.074,.050,.042),.016);return d-.004*ridge(no(x*16,y*30,z*16))};
const scarf=(x,y,z)=>{const c=hy(x/1.04,(z-.002)),n=.0045*Math.sin((y+x*.25)*150+no(x*20,y*20,z*20)*2);let d=smin(hy(c-.0800,(y-1.478-.016*x/.08)/1.25)-.0230,hy(c-.0760,(y-1.518+.018*x/.08)/1.1)-.0190,.008);const tz=.158-.066*ss(1.375,1.475,y);d=smin(d,rbox(x-.045-(1.45-y)*.03,y-1.340,z+tz,.038,.140,.0160,.013),.026);return d+n*.45*ss(1.42,1.45,y)};
// ---- limbs: joints in, sleeves and hands out
const seg3=(P,A,B)=>{const b=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],p=[P[0]-A[0],P[1]-A[1],P[2]-A[2]];return cl((p[0]*b[0]+p[1]*b[1]+p[2]*b[2])/(b[0]**2+b[1]**2+b[2]**2))};
const sleeve=(S,E,W,fat=1)=>{const L1=hy(E[0]-S[0],E[1]-S[1],E[2]-S[2]),L2=hy(W[0]-E[0],W[1]-E[1],W[2]-E[2]),m=[0,1,2].map(i=>(S[i]+W[i])/2-E[i]),ml=hy(...m)||1,bd=1-cl((hy(W[0]-S[0],W[1]-S[1],W[2]-S[2]))/(L1+L2)),D=[0,1,2].map(i=>(W[i]-E[i])/L2);
  const u=(x,y,z)=>{const P=[x,y,z],a=cone(x,y,z,S,E,.05,.05),b=cone(x,y,z,E,W,.05,.05);return a<b?seg3(P,S,E)*.5:.5+.5*seg3(P,E,W)};
  const f=(x,y,z)=>{let d=smin(cone(x,y,z,S,E,.0600*fat,.0480*fat),cone(x,y,z,E,W,.0475*fat,.0405*fat),.022);const t=u(x,y,z),q=no(x*13,y*13,z*13),inn=((x-E[0])*m[0]+(y-E[1])*m[1]+(z-E[2])*m[2])/ml/.05,w=Math.exp(-(((t-.5)/.17)**2))*(.35+bd*1.5)*(.5+.5*cl(inn,-1,1))+.45*Math.exp(-(((t-.90)/.09)**2))+.30*Math.exp(-(((t-.10)/.12)**2))+.14;
    d-=.0052*w*(ridge(Math.sin(t*36+q*2.4+(x+z)*16)*.55)-.40);const e=(x-W[0])*D[0]+(y-W[1])*D[1]+(z-W[2])*D[2];d+=.0035*ss(-.040,-.036,e)*ss(-.020,-.030,e);return smax(d,e-.006,.010)};f.u=u;return f};
const nrm=v=>{const l=hy(...v);return v.map(q=>q/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// a hand at the wrist W, fingers along Y, palm facing Z. thumb = +1 or -1 side of X. curls per joint
const handAt=(W,Y,Z,th,c1,c2,c3,spread=.05,tc=0)=>{Y=nrm(Y);const X=nrm(cr(Y,Z));Z=nrm(cr(X,Y));const F=[];for(let i=0;i<4;i++){const bx=[.0290,.0098,-.0098,-.0275][i],by=[.0830,.0890,.0850,.0740][i],L=[.074,.083,.077,.060][i],r=[.0088,.0091,.0087,.0076][i],s=spread*(1.5-i)*.8,k=1+i*.05;let p=[bx,by,0],a=0;const P=[p];for(const[l,c]of[[.46,c1],[.30,c2],[.24,c3]]){a+=c*k;p=[p[0]+Math.sin(s)*L*l*Math.cos(a*.5),p[1]+Math.cos(a)*L*l,p[2]+Math.sin(a)*L*l];P.push(p)}F.push([P,r])}
  const T0=[.0260,.0200,.0060],T1=[.0500,.0480,.0170+tc*.012],T2=[.0540-tc*.018,.0720,.0270+tc*.022],T3=[.0500-tc*.034,.0900-tc*.004,.0330+tc*.024];
  return(x,y,z)=>{const p=[x-W[0],y-W[1],z-W[2]],u=(p[0]*X[0]+p[1]*X[1]+p[2]*X[2])*th,v=p[0]*Y[0]+p[1]*Y[1]+p[2]*Y[2],w=p[0]*Z[0]+p[1]*Z[1]+p[2]*Z[2];
    let d=ell(u,v,w,0,.0480,0,.0400,.0480,.0145);d=smin(d,ell(u,v,w,.0150,.0360,.0065,.0190,.0290,.0125),.012);d=smin(d,ell(u,v,w,-.0200,.0400,.0040,.0160,.0330,.0110),.012);const q=[u,v,w*1.25];d=smin(d,cone(...q,[0,-.050,0],[0,.022,0],.0275,.0275),.020);
    let f=9;for(const[P,r]of F){let e=smin(cone(u,v,w,P[0],P[1],r*1.06,r),cone(u,v,w,P[1],P[2],r,r*.92),.003);e=smin(e,cone(u,v,w,P[2],P[3],r*.92,r*.78),.003);f=smin(f,e,.0022)}d=smin(d,f,.011);
    let t=smin(cone(u,v,w,T0,T1,.0150,.0108),cone(u,v,w,T1,T2,.0104,.0096),.005);t=smin(t,cone(u,v,w,T2,T3,.0096,.0078),.004);return smin(d,t,.012)}};
const pants=(H,K,A,sit)=>{const one=(x,y,z)=>{const L=[x,y,z],a=cone(x,y,z,H,K,.0870,.0640),b=cone(x,y,z,K,A,.0620,.0530);let d=smin(a,b,.025);const t=a<b?seg3(L,H,K)*.5:.5+.5*seg3(L,K,A),q=no(x*12,y*12,z*12),back=sit?ss(-.02,.04,z-K[2]):.55+.45*ss(-.03,.03,z),w=.75*Math.exp(-(((t-.5)/.10)**2))*back+.62*Math.exp(-(((t-.91)/.07)**2))*ss(1.0,.97,t)+.45*Math.exp(-(((t-.06)/.11)**2))+.10;
    d-=.0066*w*(ridge(Math.sin(t*40+q*2.6+x*16+z*14)*.55)-.40)+.0022*Math.exp(-(((t-.47)/.09)**2));d-=.0055*ss(.90,1,t);return d};return one};
const legS=(()=>{const L=pants([.088,.900,.006],[.094,.500,-.012],[.095,.070,.014],false);return(x,y,z)=>{let d=smin(L(ab(x)+1e-4,y,z),ell(x,y,z,0,.945,.010,.155,.100,.112),.030);d=smin(d,ell(ab(x),y,z,.066,.875,.062,.072,.080,.056),.035);return smax(smax(d,y-1.02,.01),.050-y+.01*z,.008)}})();
const legSit=(()=>{const L=pants([.092,.500,.030],[.104,.492,-.420],[.102,.070,-.452],true);return(x,y,z)=>{let d=smin(L(ab(x)+1e-4,y,z),ell(x,y,z,0,.520,.020,.165,.095,.120),.040);d=smax(d,.408-y+(z<-.33?9:0)*-1,.012);return smax(smax(d,y-.62,.01),.056-y,.008)}})();
const footAt=(X,Z0,y0=0)=>{const c=Math.cos(.13),s=Math.sin(.13);const loc=(x,y,z)=>{const sx=x<0?-1:1,a=ab(x)-X,f=-(z-Z0);return[a*c-f*s,y-y0,f*c+a*s]};return{up:(x,y,z)=>{const[u,v,f]=loc(x,y,z);let d=ell(u,v,f,0,.052,-.030,.0365,.060,.046);d=smin(d,ell(u,v,f,.001,.040,.060,.0405,.043,.085),.03);d=smin(d,ell(u,v,f,.003,.034,.125,.0420,.0310,.050),.02);d=smin(d,cone(u,v,f,[0,.070,-.012],[0,.115,-.018],.040,.036),.015);d-=.0022*Math.sin(f*230)*ss(.035,.05,f)*ss(.115,.095,f)*ss(.045,.060,v)*ss(.018,.010,ab(u));return smax(d,.016-v,.006)},
  sole:(x,y,z)=>{const[u,v,f]=loc(x,y,z),p=smin(cone(u,0,f,[0,0,-.036],[0,0,.040],.0400,.0385),cone(u,0,f,[0,0,.040],[.004,0,.130],.0385,.0465),.02);return smax(p,ab(v-.0155)-.0150,.007)}}};
// ---- bags
const pack=(x,y,z)=>{const n=.005*ridge(no(x*12,y*12,z*12));let d=rbox(x,y-1.225,z-.205-.02*Math.cos((y-1.2)*6),.148,.205-.015,.078,.060);d=smin(d,rbox(x,y-1.135,z-.292,.108,.085,.030,.026),.008);d=smin(d,rbox(x,y-1.315,z-.283,.100,.035,.018,.016),.008);d+=.004*Math.exp(-(((hy(x*.9,y-1.20)-.165)/.004)**2));return smin(d-n,hy(hy(x,(y-1.445)*1.0)-.030,z-.165)-.0070,.004)};
const strapP=[[.100,1.07,.140],[.150,1.055,.075],[.1880,1.10,.006],[.158,1.17,-.106],[.128,1.28,-.148],[.112,1.40,-.126],[.106,1.482,-.030],[.100,1.485,.060],[.092,1.40,.135]];
const straps=(x,y,z)=>{const a=ab(x);let d=9;for(let i=0;i<strapP.length-1;i++)d=Math.min(d,cone(a,y,z,strapP[i],strapP[i+1],.0,.0));const s=torso(x,y,z)-.047;return smax(d-.0190,ab(s)-.0085,.004)};
const tote=(x,y,z)=>{const h=(y-.52)/.33,w=mix(.030,.050,ss(1,0,h)),b=rbox(x-.300,y-.680,z+.010,w,.165,.170,.022)-.006*no(x*9,y*9,z*9);let d=b;for(const e of[-.085,.065])for(const s of[-1,1])d=Math.min(d,Math.max(cone(x,y,z,[.300+s*.03,.835,e],[.226,.955,-.030+e*.25],.0085,.0085),0-.02));return d};
// ---- mesh a distance function on a grid whose lines can be closer together where it matters
const lines=(a,b,step,fine=[])=>{const L=[a];let v=a;while(v<b){let s=step;for(const[p,q,h]of fine){const e=v<p?p-v:v>q?v-q:0;s=Math.min(s,h+e*.35)}v+=s;L.push(v)}return L};
function net(f,X,Y,Z){const nx=X.length,ny=Y.length,nz=Z.length,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>(i*ny+j)*nz+k;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)V[id(i,j,k)]=f(X[i],Y[j],Z[k]);
  const at=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[4,5],[4,6],[3,7],[5,7],[6,7]];for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++)for(let k=0;k<nz-1;k++){const v=[];let s=0;for(let c=0;c<8;c++){const q=V[id(i+(c>>2&1),j+(c>>1&1),k+(c&1))];v.push(q);if(q<0)s++}if(!s||s==8)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of E){if(v[a]<0==v[b]<0)continue;const t=v[a]/(v[a]-v[b]);x+=mix(a>>2&1,b>>2&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a&1,b&1,t);n++}
    let p=[mix(X[i],X[i+1],x/n),mix(Y[j],Y[j+1],y/n),mix(Z[k],Z[k+1],z/n)];const lo=[X[i],Y[j],Z[k]],hi=[X[i+1],Y[j+1],Z[k+1]];for(let r=0;r<2;r++){const d=f(...p),g=grad(f,...p,.0008),l=hy(...g);if(l<.2)break;p=p.map((w,e)=>cl(w-g[e]/l*d*.8,lo[e],hi[e]))}at[id(i,j,k)]=P.length/3;P.push(...p)}
  const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)};for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++)for(let k=1;k<nz-1;k++){const o=V[id(i,j,k)]<0;if(o!=V[id(i+1,j,k)]<0)q(at[id(i,j-1,k-1)],at[id(i,j,k-1)],at[id(i,j,k)],at[id(i,j-1,k)],!o);if(o!=V[id(i,j+1,k)]<0)q(at[id(i-1,j,k-1)],at[id(i-1,j,k)],at[id(i,j,k)],at[id(i,j,k-1)],!o);if(o!=V[id(i,j,k+1)]<0)q(at[id(i-1,j-1,k)],at[id(i,j-1,k)],at[id(i,j,k)],at[id(i-1,j,k)],!o)}
  return{P,I}}
const grad=(f,x,y,z,h)=>[(f(x+h,y,z)-f(x-h,y,z))/2/h,(f(x,y+h,z)-f(x,y-h,z))/2/h,(f(x,y,z+h)-f(x,y,z-h))/2/h];
// ---- putting it together. Regions: 0 skin 1 coat 2 trousers 3 hair 4 black 5 accent 6 pale 7 screen 8 own colour 9 iris 10 shirt 11 sole 12 shoe
export const PART={pack:1,beanie:2,long:3,coat:4,scarf:5,armR:6,phone:7,hood:8,crop:9,cap:10,tote:11,shoot:12,armL:13,camera:14,selfie:15,pole:16,jacket:17,puffer:18,open:19,shirt:20,swept:21,tail:22,curls:23,beard:24,glasses:25,shades:26,phones:27};
const TINY=new Set([0,1,3,4,6,9,10,2,13,16,17,18,19,20,23]);
// lv 0 finest, 1 close by, 2 across a platform, 3 across a street, 4 a plain body with a proper face: riders melted into a trolley, and phones
function build(sit,lv){const lod=lv==4?1:lv;FAR=lod>1;const out=[],S=[1.25,2.3,4.4,6.6,4.0][lv],S1=[1,1.5,3.0,5.2,2.0][lv],dy=sit?-.42:0;
  const H=f=>(x,y,z)=>f(x,y-EY,-z),head=H(face);
  // everything that throws shade on everything else
  const occ=(x,y,z)=>Math.min(y>1.40?head(x,y,z):9,torso(x,y,z)-.016,sit?9:legS(x,y,z),sit?9:cone(ab(x),y,z,[.178,1.40,.004],[.222,1.15,.012],.05,.045),sit?9:cone(ab(x),y,z,[.222,1.15,.012],[.216,.92,-.03],.045,.04));
  const occS=(x,y,z)=>Math.min(occ(x,y-dy,z),legSit(x,y,z));
  const put=(name,reg,part,f,box,step,o={})=>{const Q=o.S||S,fi=(o.fine||[[],[],[]]).map(l=>l.map(([p,q,h])=>[p,q,h*Q])),st=step*Q;if(lod==3&&!TINY.has(part))return;box=box.map((v,i)=>v+(i%2?1:-1)*(Q-1)*step*1.1);const {P,I}=net(f,lines(box[0],box[1],st,fi[0]),lines(box[2],box[3],st,fi[1]),lines(box[4],box[5],st,fi[2]));const n=P.length/3,N=[],T=[],h=o.h||.0012*Math.min(2,Q);
    const oc=o.occ||(o.leg&&sit?occS:o.leg?occ:sit?(x,y,z)=>occS(x,y+dy,z):occ);for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],g=grad(f,x,y,z,h),l=hy(...g)||1,u=g.map(v=>v/l);N.push(...u);let a=0,w=1;for(const d of[.012,.028,.06]){const q=Math.min(f(x+u[0]*d,y+u[1]*d,z+u[2]*d),oc(x+u[0]*d,y+u[1]*d,z+u[2]*d));a+=w*cl((d-q)/d);w*=.62}const ao=1-(o.ao??.62)*cl(a/2.0);const c=o.tint?o.tint(x,y,z):[1,1,1,0];T.push(c[0]*ao,c[1]*ao,c[2]*ao,c[3])}
    if(!o.leg&&dy)for(let i=1;i<P.length;i+=3)P[i]+=dy;out.push({name,reg,part,P,N,T,I,limb:o.limb||0,piv:o.piv||0})};
  const FX=[[-.030,.030,.0030],[-.050,.050,.0036]],hb=[-.094,.094,EY-.215,EY+.122,-.122,.112];
  put('head',0,0,head,hb,.0095,{S:S1,fine:lod<2?[[[-.026,.026,.0028],[-.048,-.015,.0022],[.015,.048,.0022],[-.088,-.070,.0042],[.070,.088,.0042]],[[EY-.082,EY-.062,.0019],[EY-.095,EY-.030,.0030],[EY-.009,EY+.009,.0017],[EY-.012,EY+.028,.0026]],[[-.120,-.068,.0032]]]:[[[-.050,.050,.0050]],[[EY-.095,EY+.03,.0046]],[[-.12,-.07,.0040]]],h:.0009,ao:.70,occ:(x,y,z)=>Math.min(head(x,y,z),torso(x,y,z)-.018),tint:lod>1?(x,y,z)=>farTint(x,y-EY,-z):(x,y,z)=>faceTint(x,y-EY,-z)});
  if(lod<2)for(const s of[-1,1])eye(out,s,dy,lod);
  // drawn on: the line between the lips, the lashes (from afar the whole eye)
  if(lod<3){const far=lod==2,skin=(x,y)=>{let z=-.14;while(z<-.03&&head(x,y,z)>0)z+=.0004;return z},L=(pts,rad,t)=>pipe(out,0,0,pts.map(([x,y])=>[x,y+dy,skin(x,y)+(far?-.0022:rad*.55)]),rad,lod?4:6,t),N=lod==2?4:8,mo=[];for(let i=0;i<=N;i++){const u=i/N*2-1;mo.push([u*.0225,EY-.0722-.0012*u*u+.0010*Math.exp(-((u/.18)**2)*4)*-1])}L(mo,far?.0016:.0009,[.34,.20,.20,0]);
    for(const s of[-1,1]){const e=[];for(let i=0;i<=N;i++){const w=i/N*2-1,ex=w*.0140,up=.0043*(1-w*w*.92)+ex*.07;e.push([s*(.0310+ex),EY-.0005+(far?up*.4:up+.0006)])}if(far)L(e,.0030,[.14,.11,.11,0]);else{const rr=.0136;pipe(out,0,0,e.map(([x,y],i)=>{const ex=Math.abs(x)-.031,ey=y-EY+.0005,q=Math.sqrt(Math.max(1e-6,rr*rr-ex*ex-ey*ey));return[x,y+dy,-(.0735+q)-.0002]}),.0009,lod?3:5,[.12,.09,.09,0])}}}
  const hairB=[-.135,.135,EY-.13,EY+.185,-.150,.185],hairO={S:lv==1?1.9:lv==4?2.9:S,h:.0014,ao:.5,occ:(x,y,z)=>skull(ab(x),y-EY,-z),tint:(x,y,z)=>{const n=no(x*150,(y-EY)*22,z*70);const k=1+.22*n;return[k,k,k,0]}};
  for(const[k,b]of[['crop',[-.10,.10,EY-.125,EY+.145,-.125,.130]],['swept',[-.115,.115,EY-.125,EY+.165,-.140,.135]],['tail',[-.10,.10,EY-.125,EY+.145,-.120,.175]],['curls',[-.140,.140,EY-.140,EY+.185,-.155,.165]],['long',[-.125,.125,EY-.285,EY+.150,-.120,.160]]])put(k,3,PART[k],H(HAIR[k]),b,k=='curls'?.0085:.0075,hairO);
  put('beard',3,PART.beard,H(beard),[-.085,.085,EY-.135,EY-.004,-.112,.030],.0052,hairO);
  put('beanie',5,PART.beanie,H(beanie),[-.115,.115,EY-.045,EY+.175,-.130,.140],.0080,{S:hairO.S,ao:.4});put('cap',5,PART.cap,H(capD),[-.105,.105,EY-.005,EY+.155,-.175,.125],.0065,{S:hairO.S,ao:.4,fine:[[],[[EY+.03,EY+.06,.0030]],[]]});
  if(lod<2){put('phones',4,PART.phones,H(phones),[-.120,.120,EY-.055,EY+.155,-.045,.045],.0060,{ao:.3});for(const[p,sh]of[['glasses',0],['shades',1]])specs(out,PART[p],sh,dy,lod)}
  const tb=[-.262,.262,.80,1.58,-.215,.225],cut=f=>sit?(x,y,z)=>smax(f(x,y,z),.862-y,.012):f;
  put('jacket',1,PART.jacket,cut(jacket),tb,.0130,{fine:[[],[],[]]});put('puffer',1,PART.puffer,cut(puffer),tb,.0125);put('open',1,PART.open,cut(openJ),tb,.0118);put('coat',1,PART.coat,cut(coat),[-.29,.29,.52,1.56,-.235,.245],.0125);
  put('shirt',10,PART.shirt,cut(shirt),[-.23,.23,.85,1.53,-.20,.20],.0150,{occ:(x,y,z)=>Math.min(occ(x,y,z),openJ(x,y,z)),ao:.8});
  put('hood',1,PART.hood,hoodDown,[-.155,.155,1.37,1.56,-.09,.175],.0110);put('scarf',5,PART.scarf,scarf,[-.125,.125,1.17,1.57,-.200,.125],.0085,{fine:[[],[],[[-.185,-.09,.005]]]});
  if(!sit){put('pack',5,PART.pack,pack,[-.17,.17,.99,1.49,.08,.345],.0125);put('straps',4,PART.pack,straps,[-.23,.23,1.02,1.54,-.19,.20],.0080);put('tote',6,PART.tote,tote,[.205,.375,.49,1.0,-.20,.18],.0090)}
  // arms
  const X=([x,y,z],s)=>[x*s,y,z],SH=[.163,1.396,.006],arm=(name,part,s,E,W,Y,Z,cu,limb,sp,tc)=>{const f=sleeve(X(SH,s),X(E,s),X(W,s)),b=[SH,E,W].map(p=>X(p,s)),lo=[0,1,2].map(i=>Math.min(...b.map(p=>p[i]))-.085),hi=[0,1,2].map(i=>Math.max(...b.map(p=>p[i]))+.085);
      const oc=(x,y,z)=>Math.min(torso(x,y,z)-.016,sit?legSit(x,y+dy,z):9);put(name,1,part,f,[lo[0],hi[0],lo[1],hi[1],lo[2],hi[2]],.0115,{S:lod==3?4.6:S,limb:limb?-s:0,piv:1.39,occ:oc,tint:(x,y,z)=>[1,1,1,f.u(x,y,z)]});
      const w=X(W,s),h=handAt(w,X(Y,s),X(Z,s),s*(cu[3]||1),cu[0],cu[1],cu[2],sp,tc);put(name+'H',0,part,(x,y,z)=>h(x,y,z)-(lod>1?.003+.004*(lod-2):0),[w[0]-.15,w[0]+.15,w[1]-.16,w[1]+.16,w[2]-.17,w[2]+.15],lod>1?.0040:.0062,{S:lv==1?1.8:lv==4?2.7:S,limb:limb?-s:0,piv:1.39,ao:.75,occ:()=>9,h:.0009,tint:(x,y,z)=>{const n=1+.05*no(x*60,y*60,z*60);return[1.03*n,.95*n,.93*n,0]}})};
  if(!sit){for(const[s,p]of[[1,'armR'],[-1,'armL']])arm(p,PART[p],s,[.222,1.150,.014],[.218,.915,-.030],[-.05,-1,-.10],[-1,0,.10],[.34,.46,.34],1,.05,.35);
    arm('phone',PART.phone,1,[.224,1.150,-.030],[.112,1.232,-.236],[-.22,.86,-.36],[-.12,.34,.92],[.30,.62,.42],0,.03,.9);
    arm('pole',PART.pole,1,[.285,1.215,-.130],[.255,1.405,-.315],[-.30,.12,-.94],[-.94,0,.30],[1.02,1.25,.85,1],0,.02,1);
    if(lod<2)for(const s of[1,-1])arm('shoot'+s,PART.shoot,s,[.236,1.275,-.110],[.122,1.545,-.150],[-.62,.52,-.58],[-.30,0,.95],[.9,1.0,.6],0,.02,.8);
    device(out,PART,lod)}
  else{arm('lapR',PART.armR,1,[.236,1.175,-.020],[.132,.985,-.222],[-.52,-.16,-.84],[-.20,-.97,.05],[.16,.30,.24],0,.05,.2);arm('lapL',PART.armL,-1,[.236,1.175,-.020],[.132,.985,-.222],[-.42,-.10,-.90],[-.20,-.97,.05],[.16,.30,.24],0,.05,.2);
    arm('phone',PART.phone,1,[.232,1.160,-.040],[.098,1.135,-.262],[-.24,.84,-.40],[-.12,.36,.92],[.30,.62,.42],0,.03,.9);device(out,PART,lod,dy)}
  if(lod<2)for(const[x,y]of[[.046,1.085],[.046,.975],[.046,.865],[-.050,1.085],[-.050,.975],[-.050,.865]]){let z=-.30;for(let i=0;i<60&&coat(x,y,z)>0;i++)z+=.004;if(!sit||y>.9)pipe(out,4,PART.coat,[[x,y+dy,z-.004],[x,y+dy,z+.006]],.0085,8);const c=out[out.length-1];if(c.name=='pipe'&&c.part==PART.coat){const n=c.P.length/3;c.P.push(x,y+dy,z-.0045);c.N.push(0,0,-1);c.T.push(1,1,1,0);for(let k=0;k<8;k++)c.I.push(n,(k+1)%8,k)}}
  // below the waist
  const LB=sit?[-.23,.23,.04,.63,-.53,.16]:[-.19,.19,.04,1.03,-.14,.15],FT=sit?footAt(.102,-.462):footAt(.095,.020);
  put('legs',2,0,sit?legSit:legS,LB,.0130,{leg:1,limb:sit?0:2,piv:.90});put('shoe',12,0,FT.up,[-.17,.17,.004,.150,(sit?-.68:-.205),(sit?-.37:.110)],.0078,{leg:1,limb:sit?0:2,piv:.90,occ:()=>9});put('sole',11,0,FT.sole,[-.17,.17,-.006,.042,(sit?-.68:-.205),(sit?-.37:.110)],.0085,{leg:1,limb:sit?0:2,piv:.90,occ:()=>9,fine:[[],[[0,.035,.0042]],[]]});
  return out}
// an eyeball with a round iris, a black pupil and one glint
function eye(out,s,dy,lod){const P=[],N=[],T=[],I=[],R=.0122,cx=.0310*s,cy=EY-.0005+dy,cz=-.0735,ring=[[0,.17,8,[.004,.004,.005]],[.17,.42,9,[1,1,1]],[.42,.47,8,[.02,.018,.016]],[.47,1.5,8,[.70,.66,.62]]],n=lod?10:18;
  for(const[a,b,reg,c]of ring){const P=[],N=[],T=[],I=[],m=reg==8&&a>.4&&b>1?3:1;for(let i=0;i<=m;i++)for(let k=0;k<n;k++){const t=mix(a,b,i/m),w=k/n*6.2832,d=[Math.sin(t)*Math.cos(w),Math.sin(t)*Math.sin(w),-Math.cos(t)];P.push(cx+d[0]*R,cy+d[1]*R,cz+d[2]*R);N.push(...d);const sh=mix(1,.55,ss(.001,.0065,d[1]*R))*(reg==9?mix(.8,1.25,ss(.003,-.004,d[1]*R)):1);T.push(...c.map(v=>v*sh),0)}for(let i=0;i<m;i++)for(let k=0;k<n;k++){const u=i*n+k,v=i*n+(k+1)%n;I.push(u,v,u+n,v,v+n,u+n)}out.push({name:'eye',reg,part:0,P,N,T,I,limb:0,piv:0})}
  if(!lod){const P=[],N=[],T=[],I=[0,2,1,0,3,2];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(cx-.0016+a*.0009,cy+.0021+b*.0009,cz-R-.0002);N.push(0,.3,-.95);T.push(1,1,1,0)}out.push({name:'glint',reg:8,part:0,P,N,T,I,limb:0,piv:0})}}
// a tube along a line
function pipe(out,reg,part,L,r,n,tint=[1,1,1,0],closed=false){const P=[],N=[],T=[],I=[],m=L.length;L.forEach((p,i)=>{const a=L[closed?(i+m-1)%m:Math.max(0,i-1)],b=L[closed?(i+1)%m:Math.min(m-1,i+1)],t=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=nrm(cr(t,ab(t[1])>.9?[1,0,0]:[0,1,0])),v=cr(t,u);for(let k=0;k<n;k++){const w=k/n*6.2832,d=u.map((q,e)=>q*Math.cos(w)+v[e]*Math.sin(w));P.push(...p.map((q,e)=>q+d[e]*r));N.push(...d);T.push(...tint)}});for(let i=0;i<(closed?m:m-1);i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=(i+1)%m*n+k,d=(i+1)%m*n+(k+1)%n;I.push(a,b,c,b,d,c)}out.push({name:'pipe',reg,part,P,N,T,I,limb:0,piv:0})}
function specs(out,part,dark,dy,lod){const z=x=>-.0985+x*x*4.6,c=dark?[.012,.012,.014,0]:[.03,.022,.018,0],n=lod?10:20;for(const s of[-1,1]){const L=[],w=dark?.0265:.0235,h=dark?.0205:.0175,cx=.0325;for(let i=0;i<n;i++){const t=i/n*6.2832,q=Math.cos(t),r=Math.sin(t),x=cx+Math.sign(q)*Math.pow(ab(q),.72)*w,y=EY-.003+Math.sign(r)*Math.pow(ab(r),.72)*h;L.push([s*x,y+dy,z(x)])}pipe(out,8,part,L,dark?.0019:.0014,lod?4:6,c,true);
    if(dark){const P=[s*cx,EY-.003+dy,z(cx)],N=[0,0,-1],T=[.010,.011,.014,0],I=[];for(const p of L){P.push(...p);N.push(s*.25,0,-.97);T.push(.010,.011,.014,0)}for(let i=0;i<n;i++){const a=1+i,b=1+(i+1)%n;s>0?I.push(0,b,a):I.push(0,a,b)}for(const k of[...I])I.push();out.push({name:'lens',reg:8,part,P,N,T,I,limb:0,piv:0})}
    pipe(out,8,part,[[s*(cx+w),EY+.002+dy,z(cx+w)],[s*.0745,EY+.003+dy,-.062],[s*.0800,EY+.002+dy,-.010],[s*.0800,EY-.012+dy,.012]],.0016,4,c)}pipe(out,8,part,[[-.0095,EY+.001+dy,z(.009)],[0,EY+.004+dy,z(0)-.004],[.0095,EY+.001+dy,z(.009)]],.0015,5,c)}
// phones and the camera: hard-edged things
function boxy(out,reg,part,w,h,d,at,rot,tint=[1,1,1,0]){const P=[],N=[],T=[],I=[],[a,b,c]=rot,R=v=>{let[x,y,z]=v;[y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];[x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];[x,y]=[x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c)];return[x,y,z]},F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const n of F){if(d==0&&n[2]!=1)continue;const u=[n[1],n[2],n[0]],v=cr(n,u),o=P.length/3;for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const e=[0,1,2].map(i=>(n[i]+u[i]*p+v[i]*q)*[w,h,d][i]/2);P.push(...R(e).map((g,i)=>g+at[i]));N.push(...R(n));T.push(...tint)}I.push(o,o+1,o+2,o,o+2,o+3)}out.push({name:'box',reg,part,P,N,T,I,limb:0,piv:0})}
function device(out,PART,lod,dy=null){const sit=dy!=null,p=sit?[.056,1.236+dy,-.306]:[.071,1.333,-.281],r=[-.50,.12,0],n=[-Math.sin(.12)*-1*Math.cos(.5),Math.sin(.5),Math.cos(.5)];boxy(out,4,PART.phone,.072,.148,.009,p,r);boxy(out,7,PART.phone,.065,.136,0,[p[0]+n[0]*.0052,p[1]+n[1]*.0052,p[2]+n[2]*.0052],r);if(sit||lod>1)return;
  boxy(out,4,PART.camera,.135,.092,.055,[0,1.655,-.165],[0,0,0]);boxy(out,4,PART.camera,.055,.03,.045,[0,1.713,-.165],[0,0,0]);const c=[];for(const z of[-.19,-.29])c.push([0,1.652,z]);pipe(out,4,PART.camera,c,.038,16);pipe(out,4,PART.camera,[[0,1.652,-.275],[0,1.652,-.298]],.043,16);boxy(out,8,PART.camera,.05,.05,.002,[0,1.652,-.291],[0,0,.785],[.03,.04,.07,0]);
  boxy(out,4,PART.selfie,.160,.078,.010,[0,1.655,-.225],[0,0,0]);boxy(out,7,PART.selfie,.150,.068,0,[0,1.655,-.2195],[0,0,0])}
// ---- packed: position in 16 bits, direction, tint and hair share in 8, how much it swings, region, part. One set of numbers per level of detail and pose
export function pack_(parts){let n=0,m=0;for(const p of parts){n+=p.P.length/3;m+=p.I.length}const pos=new Int16Array(n*3),nor=new Int8Array(n*3),tin=new Uint8Array(n*4),inf=new Uint8Array(n*2),sw=new Int8Array(n*2),idx=new Uint16Array(m),idx32=n>65535?new Uint32Array(m):null;let o=0,k=0;
  for(const p of parts){const c=p.P.length/3;for(let i=0;i<c;i++){const x=p.P[i*3],y=p.P[i*3+1],z=p.P[i*3+2];pos.set([x,y,z].map(v=>Math.round(v*16000)),(o+i)*3);nor.set([0,1,2].map(e=>Math.round(cl(p.N[i*3+e],-1,1)*127)),(o+i)*3);tin.set([0,1,2,3].map(e=>Math.round(cl(p.T[i*4+e]*(e<3?160:255),0,255))),(o+i)*4);inf.set([p.reg,p.part],(o+i)*2);
      sw[(o+i)*2]=Math.round(127*(p.limb==2?Math.tanh(x/.028)*ss(.98,.80,y):p.limb?p.limb*ss(1.44,1.30,y):0));sw[(o+i)*2+1]=(p.limb==2?2:p.limb?1:0)}for(let i=0;i<p.I.length;i++)(idx32||idx)[k+i]=o+p.I[i];o+=c;k+=p.I.length}
  return{n,m,big:!!idx32,arr:[pos,nor,tin,inf,sw,idx32||idx]}}
// index runs per part, so a mesh can be made of only what somebody wears. The finest set sits in its own file: only Max graphics fetches it
export async function run(save=true){const t=performance.now(),info=[];for(const[file,which]of[['people',[[0,1],[0,2],[0,3],[0,4],[1,1],[1,2],[1,3],[1,4]]],['people0',[[0,0],[1,0]]]]){const sets=which.map(([s,l])=>{const q=build(!!s,l).sort((a,b)=>a.part-b.part);return{s,l,q,...pack_(q)}}),head=[],bin=[];let at=0;for(const e of sets){const off=[],runs=[];let k=0;for(const p of e.q){const z=runs[runs.length-1];if(z&&z[0]==p.part)z[2]+=p.I.length;else runs.push([p.part,k,p.I.length]);k+=p.I.length}for(const a of e.arr){const b=new Uint8Array(a.buffer);at=at+3&~3;off.push(at);bin.push([at,b]);at+=b.length}head.push({s:e.s,l:e.l,n:e.n,m:e.m,big:e.big,off,runs});info.push([e.s,e.l,e.n,e.m/3,Object.fromEntries(runs.map(z=>[z[0],z[2]/3]))])}
  const J=new TextEncoder().encode(JSON.stringify(head)),h=(J.length+4+3)&~3,U=new Uint8Array(h+at);new DataView(U.buffer).setUint32(0,J.length,true);U.set(J,4);for(const[o,b]of bin)U.set(b,h+o);
  if(save)await fetch('/shot/'+file,{method:'POST',body:'data:application/octet-stream;base64,'+b64(U)});info.push(file+' '+Math.round(U.length/1024)+' kB')}return JSON.stringify([Math.round(performance.now()-t),info])}
const b64=U=>{let s='';for(let i=0;i<U.length;i+=32768)s+=String.fromCharCode(...U.subarray(i,i+32768));return btoa(s)};
export{build};
