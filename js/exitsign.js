import{bakedMat}from'./light.js';import{cv,ctex}from'./train.js';import*as T from'three';
// The white signs on the tunnel walls, as the player described them: three high, two wide. Two black arrows with the feet to go written in them,
// each with its own way out over it (EMERGENCY EXIT or a station), and at the bottom which track this is. Letters, arrow, rounded corners and
// chipped edges after the player's photo of an old enamel T sign.
// d = {l:['EMERGENCY EXIT',500], r:['COPLEY STATION',1400], way:'WESTBOUND'} · look: 1 plain, 2 with the T on top · wear 0..1
export const LOOKS={1:{},2:{t:1}};
const INK='#17171a',PALE='#efeee9',F='Helvetica,Arial,sans-serif';
export function exitSign(g,x,y,w,d,k=1,wear=.6,seed=1){const o=LOOKS[k],h=w*1.5,u=w/200;let n=seed*9301+7;const r=()=>(n=(n*16807)%2147483647)/2147483647;
  // plain Helvetica, thickened by a hair: the weight on the old signs, and the same on every computer
  const fit=(t,cx,cy,max,px,col=INK)=>{g.fillStyle=g.strokeStyle=col;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';let s=px*u;g.font=`400 ${s}px ${F}`;const m=g.measureText(t).width;if(m>max*u){s*=max*u/m;g.font=`400 ${s}px ${F}`}g.lineWidth=s*.035;const Y=y+cy*u+s*.358;g.strokeText(t,x+cx*u,Y);g.fillText(t,x+cx*u,Y)};
  g.save();g.beginPath();g.roundRect(x,y,w,h,15*u);g.clip();g.fillStyle=PALE;g.fillRect(x,y,w,h);
  const top=o.t?34:0,q=o.t?.86:1;if(o.t){const X=x+100*u,Y=y+27*u;g.strokeStyle=g.fillStyle=INK;g.lineWidth=2.6*u;g.beginPath();g.arc(X,Y,17*u,0,7);g.stroke();g.fillRect(X-10.5*u,Y-8.5*u,21*u,5.6*u);g.fillRect(X-2.9*u,Y-8.5*u,5.8*u,19*u)}
  // the arrow: a thick bar and a plain triangle, flat at the back (the player's pick)
  const arrow=(s,cy,ft)=>{const b=19*q,c=33*q,L=82,P=[[-L,-b],[L-c*1.18,-b],[L-c*1.18,-c],[L,0],[L-c*1.18,c],[L-c*1.18,b],[-L,b]];g.fillStyle=INK;g.beginPath();P.forEach(([p,e],i)=>g[i?'lineTo':'moveTo'](x+(100+s*p)*u,y+(cy+e)*u));g.fill();if(ft!=null)fit(ft+' FT',100-s*12,cy,112,29*q,PALE)};
  const Y0=o.t?52+8:32,st=o.t?88:106;[[d.l,-1],[d.r,1]].forEach(([[name,ft],s],i)=>{fit(name,100,Y0+i*st,176,25*(o.t?.94:1));arrow(s,Y0+i*st+(o.t?39:47),ft)});
  const b0=o.t?247:246;fit('THIS IS A',100,b0,176,21*(o.t?.95:1));fit(d.way+' TRACK',100,b0+25*(o.t?.95:1),176,21.5);
  // enamel gone at the edges and round the screws, brown where the steel shows, with a tan rim
  const chip=(cx,cy,R)=>{const N=11,p=[...Array(N)].map((_,i)=>{const a=i/N*6.283,m=R*(.55+r()*.75);return[cx+Math.cos(a)*m,cy+Math.sin(a)*m]}),go=(c,m)=>{g.fillStyle=c;g.beginPath();p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](cx+(a-cx)*m,cy+(b-cy)*m));g.fill()};go('rgba(196,150,88,.75)',1.35);go('#6d4526',1);go('#3f281a',.55)};
  const E=t=>{const p=t*(2*w+2*h);return p<w?[x+p,y]:p<w+h?[x+w,y+p-w]:p<2*w+h?[x+2*w+h-p,y+h]:[x,y+2*w+2*h-p]};for(let i=0;i<46*wear;i++){const[a,b]=E(r());chip(a,b,(1.4+r()*r()*7*wear)*u)}for(let i=0;i<4*wear;i++)chip(x+(18+r()*164)*u,y+(r()<.5?8+r()*8:284+r()*10)*u,(1+r()*2)*u);
  for(const b of[7,293]){if(wear>.3)chip(x+w/2,y+b*u,3.6*u);g.fillStyle='#7d7b75';g.beginPath();g.arc(x+w/2,y+b*u,2.3*u,0,7);g.fill()}
  const v=g.createLinearGradient(x,y,x,y+h);v.addColorStop(0,'rgba(120,96,60,'+.10*wear+')');v.addColorStop(.3,'rgba(120,96,60,0)');v.addColorStop(1,'rgba(90,70,45,'+.16*wear+')');g.fillStyle=v;g.fillRect(x,y,w,h);g.restore()}

// ---- in the tunnels: on both walls, every 300 to 500 feet on the Green Line and about every 1000 on the Red (the player).
// Emergency exits only on the long stretches: before Copley and Hynes, and more of them on the Red Line. All of them share one picture: a sign for every pair of ways out, and the digits,
// which are set into the arrows as tiles of their own.
const CW=220,CH=330,COL=9,SIZE=2048,PX=1.1,DW=16.12,FTW=43.4,BAND=16,C1=79,C2=185,FTX=11*30;
const say=n=>/station$|crossing$|center$/i.test(n)?n.replace(/ Convention Center/,' Station').toUpperCase():n.toUpperCase()+' STATION';
// stops = [[name, first metre, last metre]] in order; bound = [our track, the other one]; end = where the tunnel opens, if that comes after the last stop
export function wayOuts(stops,bound,{end=null,far=600,open='',only=null,step=[92,150],both=false}={}){
  const E=stops.map(([n,a,b])=>({n:say(n),a,b}));for(let i=E.length-2;i>=0;i--){const g=E[i+1].a-E[i].b,k=stops[i][0]==open||only&&!only.test(stops[i+1][0])?0:Math.max(only?1:0,Math.ceil(g/far)-1);for(let j=k;j>0;j--){const s=E[i].b+g*j/(k+1);E.splice(i+1,0,{n:'EMERGENCY EXIT',a:s,b:s,door:1})}}
  if(end)E.push({n:'EMERGENCY EXIT',a:end,b:end});
  // evenly between one stop and the next, and never where they could be seen from a platform (the player)
  const AWAY=75;  const spotsAt={1:[],[-1]:[]};{const L=[...stops,...end?[['',end,end]]:[]];for(let i=0;i<L.length-1;i++){const a=L[i][2],g=L[i+1][1]-a,st=step[0]+(step[1]-step[0])*Math.min(1,Math.max(0,(g-300)/1100)),w=g-2*AWAY;if(w<0)continue;const k=Math.round(w/st)+1;for(let j=0;j<k;j++){let m=k<2?a+g/2:a+AWAY+w*j/(k-1);/* not right beside the exit it points to */const D=E.find(e=>e.door&&Math.abs(e.a-m)<32);if(D)m=D.a+(m<D.a?-32:32);const l=spotsAt[1];if(both&&l.length&&m-l[l.length-1]<44&&D)continue;l.push(m);spotsAt[-1].push(m+7)}}}
  const find=s=>{let i=E.findIndex(e=>e.a>s);if(i<1||E[i-1].b>s)return null;return[E[i-1],E[i]]},ft=m=>Math.max(10,Math.round(m*.3281)*10);
  // one picture cell for every pair of names
  const cells=new Map(),key=(l,r,w)=>l+'|'+r+'|'+w;let mat=null;
  const need=(l,r,w)=>{const k=key(l,r,w);if(!cells.has(k))cells.set(k,cells.size);return cells.get(k)};
  for(let i=0;i<E.length-1;i++){const p=E[i].n,q=E[i+1].n;need(q,p,bound[0]);need(p,q,bound[1]);need(p,q,bound[0]);if(both)need(q,p,bound[1])}
  // as tall as the signs need, and the digits below them
  const DY=Math.ceil(cells.size/COL)*(CH+6)+10,TALL=DY+BAND*2*PX+10;
  const material=()=>{if(mat)return mat;const[c,g]=cv(SIZE,TALL);for(const[k,i]of cells){const[l,r,way]=k.split('|');exitSign(g,i%COL*(CW+6)+3,Math.floor(i/COL)*(CH+6)+3,CW,{l:[l,null],r:[r,null],way},1,.25,i+3)}
    g.fillStyle='#17171a';g.fillRect(0,DY-6,SIZE,BAND*2*PX+12);g.fillStyle=g.strokeStyle='#efeee9';g.lineJoin='round';const s=29*PX;g.font=`400 ${s}px Helvetica,Arial,sans-serif`;g.lineWidth=s*.035;g.textAlign='center';const y=DY+BAND*PX+s*.358;for(let i=0;i<10;i++){g.strokeText(i,i*30+15,y);g.fillText(i,i*30+15,y)}g.textAlign='right';const x=FTX+FTW*PX;g.strokeText('FT',x,y);g.fillText('FT',x,y);
    const t=ctex(c);return mat=bakedMat(new T.MeshStandardMaterial({map:t,roughness:.38,alphaTest:.5,envMapIntensity:.4}))};
  const taken=(L,s,d)=>L.some(q=>Math.abs(q-s)<d);
  return{E,material,doors:(a,z)=>E.filter(e=>e.door&&e.a>=a&&e.a<z).map(e=>e.a),
    // where they go between a and z on side g; skip = what is on the wall already
    spots(a,z,g,skip=[]){const o=[],D=this.doors(a-3,z+3);for(const s of spotsAt[g])if(s>=a&&s<z)for(const d of[0,1.6,-1.6,3.2,-3.2,4.8,-4.8,6.4,-6.4])if(s+d>a+1&&s+d<z-1&&!taken(skip,s+d,1.15)&&!taken(D,s+d,1.9)){if(find(s+d))o.push(s+d);break}return o},
    // hang one: b = the shared builder, dark = for its brackets, own = 1 when both walls belong to our track, 2 when they belong to the other one
    hang(b,dark,track,at,edge,s,g,own){const f=find(s);if(!f)return;const[p,q]=f,A=[q.n,ft(q.a-s)],R=[p.n,ft(s-p.b)],[l,r]=g>0?[A,R]:[R,A],i=cells.get(key(l[0],r[0],bound[own?own-1:g>0?0:1])),X=i%COL*(CW+6)+3,Y=Math.floor(i/COL)*(CH+6)+3,W=.56,H=.84,y0=1.38,L=t=>edge(t,g)-g*.045;/* flat on the wall, below the cables (the player) */
      const quad=(x0,x1,a,c,u0,u1,v0,v1)=>{const S=x=>s+g*W*(.5-x/200),P=(x,y)=>track.point(S(x),L(S(x)),y0+H*(.5-y/300));b.quad(P(x0,c),P(x1,c),P(x1,a),P(x0,a),[u0/SIZE,1-v1/TALL,u1/SIZE,1-v1/TALL,u1/SIZE,1-v0/TALL,u0/SIZE,1-v0/TALL])},cell=(x0,x1,a,c)=>quad(x0,x1,a,c,X+x0*PX,X+x1*PX,Y+a*PX,Y+c*PX);
      cell(0,200,0,C1-BAND);cell(0,200,C1+BAND,C2-BAND);cell(0,200,C2+BAND,300);
      for(const[[,n],c,m]of[[l,C1,112],[r,C2,88]]){const t=String(n),w=t.length*DW+FTW;let x=m-w/2;cell(0,x,c-BAND,c+BAND);for(const k of t){const u=+k*30+15;quad(x,x+DW,c-BAND,c+BAND,u-DW*PX/2,u+DW*PX/2,DY,DY+BAND*2*PX);x+=DW}quad(x,x+FTW,c-BAND,c+BAND,FTX,FTX+FTW*PX,DY,DY+BAND*2*PX);cell(x+FTW,200,c-BAND,c+BAND)}
      dark.box(.03,H-.04,W-.04,at(s,edge(s,g)-g*.022,y0),[.5,.5,.5])},
    // the way out itself (the player): a plain steel push-door, and beside it a tall light whose cover says EMERGENCY EXIT, thin letters one under the other
    door(b,lit,dark,track,at,edge,s,g,y=0){const e=edge(s,g),B=(o,d,w,h,l,q,c)=>dark.box(w,h,l,at(s+d,e-g*o,y+q),c),F=[2.6,2.55,2.4],D=[4.9,5.1,5.2];
      for(const d of[-.53,.53])B(.05,d,.14,2.14,.09,1.07,F);B(.05,0,.14,.10,1.15,2.10,F);B(.06,0,.05,2.04,.97,1.03,D);B(.092,0,.012,.24,.90,.16,[7,7,7]);B(.13,0,.045,.055,.74,1.02,[10,10,10]);for(const d of[-.35,.35])B(.105,d,.05,.12,.07,1.02,[6,6,6]);for(const q of[.3,1.03,1.8])B(.095,g*.47,.02,.11,.03,q,[7,7,7]);
      const c=s-g*.86,o=.17,h=1.52,y0=y+1.42;dark.box(.13,h+.08,.22,at(c,edge(c,g)-g*(o-.07),y0),[2.2,2.2,2.2]);const P=(x,v)=>track.point(c+g*x,edge(c,g)-g*(o+.012),y0+v);lit.quad(P(.09,-h/2),P(-.09,-h/2),P(-.09,h/2),P(.09,h/2),[0,0,1,0,1,1,0,1]);
      // it shines along the tunnel as well, so that you see it coming
      for(const d of[-1,1]){const x=.0665,Q=(q,v)=>track.point(c+d*x,edge(c+d*x,g)-g*q,y0+v),n=-.02,f=.176,[u,w]=d*g>0?[f,n]:[n,f];lit.quad(Q(u,-h/2),Q(w,-h/2),Q(w,h/2),Q(u,h/2),[0,0,1,0,1,1,0,1])}},
    // what those lights add to the tunnel. off = from the track to the wall
    glow(lamps,track,own=()=>0,off=2.1,pick=()=>true,sides=[1,-1]){for(const e of E)if(e.door&&pick(e.a))for(const g of sides)lamps.add(track.point(e.a-g*.86,g>0?off-.42:own(e.a)?-off+.42:-track.sep(e.a)-off+.42,1.45),[1.15,1.35,1.15])},
    cover(){if(this.cv)return this.cv;const[c,g]=cv(128,1080);g.fillStyle='#eef3ea';g.fillRect(0,0,128,1080);const v=g.createLinearGradient(0,0,128,0);v.addColorStop(0,'rgba(60,80,60,.35)');v.addColorStop(.25,'rgba(60,80,60,0)');v.addColorStop(.75,'rgba(60,80,60,0)');v.addColorStop(1,'rgba(60,80,60,.35)');g.fillStyle=v;g.fillRect(0,0,128,1080);
      g.fillStyle='#04301a';g.textAlign='center';g.textBaseline='middle';g.font='300 84px "Helvetica Neue",Helvetica,Arial,sans-serif';[...'EMERGENCY EXIT'].forEach((l,i)=>g.fillText(l,64,58+i*74.5));return this.cv=new T.MeshBasicMaterial({map:ctex(c),color:new T.Color(.80,.82,.77)})}}}

let red=null;export const redWays=(PLAT,H=68)=>red??=wayOuts(PLAT.map(p=>[p.name,p.s-H,p.s+H]).sort((a,b)=>a[1]-b[1]),['SOUTHBOUND','NORTHBOUND'],{step:[290,320],open:'Kendall/MIT'});
// for the northbound track's own tube, counted the way you drive there
let back=null;export const backWays=(STOPS,H=68)=>back??=wayOuts(STOPS.map(p=>[p.name,p.s-H,p.s+H]),['NORTHBOUND','SOUTHBOUND'],{step:[290,320],open:'Charles/MGH'});
