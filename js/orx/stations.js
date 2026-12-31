import*as T from'three';import{M}from'../geo.js';import{materials,kit,F}from'../ash/kit.js';import{plate,signTexture,posterStrip}from'../signs.js';import{PLAT,EDGE}from'../orange/otrack.js';import{TO}from'../orange/oway.js';import{lampRows,roofs}from'./deck.js';
// The eight stations of the two ends of the Orange Line, all of them an island between the tracks. The two in the north are siblings from 1975 to 1977: heavy concrete roofs on pairs of
// square columns. The six in the south opened on one day in 1987: brown brick underfoot, black ceilings, white lines of light and orange names on black pipes. Looks after photos, nothing copied from them.
const ORG='#de6b0c',OC=[.80,.17,.008],WHO=[['Oak Grove'],['Malden Center'],[],['Ruggles','Roxbury Crossing'],['Jackson Square'],['Stony Brook','Green Street'],['Forest Hills']];
export function*stations(i,o){const m=yield*materials(o.mats,o.U,o.H);for(const n of WHO[i]){const p=PLAT.find(p=>p.name==n);yield*(p.s<0?north:south)(p,o,m)}}
const nm=p=>p.name.toUpperCase(),dirs=p=>plate(nm(p),'ORANGE LINE - '+TO,ORG),band=p=>signTexture(nm(p),ORG);
const strip=(k,a,z,mid,f)=>{for(let s=a;s<z-.1;s+=3)f(s+1.5,mid(s+1.5))};
function base(p,o,m,floor,col){const{track,at,abs,U,sep}=o,k=kit({track,at,abs,m,U,lamps:o.lamps}),a=p.s-62.5,z=p.s+62.5,mid=s=>-sep(s)/2,L=s=>-sep(s)+EDGE;
  k.deck(a,z,()=>-EDGE,mid,floor,col);k.deck(a,z,L,mid,floor,col);for(const[s,g]of[[a+.4,1],[z-.4,-1]])k.gate(s,g,-EDGE-.1,L(s)+.1);
  for(const[s,l,y,c,n,plat]of lampRows(track))if(plat&&s>a&&s<z)k.em.box(.16,.09,n,at(s,l,y),[8.6,8.3,7.6]);
  for(const[s,l]of[[p.s-31,-.8],[p.s+27,.8]])k.callbox(s,mid(s)+l);k.litter(o.r,a+2,z-2,s=>mid(s)+(o.r()-.5)*(sep(s)-5));
  return{k,a,z,mid,L,W:s=>sep(s)-3,roof:roofs(p)[0]}}
function*finish(k,inn){for(const G of k.done())if(G?.isObject3D)inn.push(G);yield}
// ---------------- Oak Grove and Malden Center
function*north(p,o,m){const{at,abs,sep,con,iron,pnt,wal,r,Z,track,inn,asp}=o,oak=p.name=='Oak Grove',{k,a,z,mid,L,roof:[ra,rz]}=base(p,o,m,'con',[.86,.83,.77]),b=k.b('con'),cc=[.80,.76,.68],H=4.7,tp=dirs(p),bp=band(p);yield;
  // a thick slab, stepped at both ends, on pairs of light square columns
  for(const[u,v,w,y,h]of[[ra,rz,0,H,.55],[ra+3,rz-3,-.9,H+.55,.4]])strip(b,u,v,mid,(s,c)=>b.box(sep(s)-1.4+w*2+(w?0:.4),h,3.02,at(s,c,y+h/2),cc));
  strip(b,ra+1,rz-1,mid,(s,c)=>{for(const e of[-1,1])k.b('paint').box(.05,.34,3.02,at(s,c+e*(sep(s)/2-.48),H+.26),oak?[.72,.69,.62]:OC)});
  for(let s=ra+4;s<rz-2;s+=8){const c=mid(s);for(const e of[-.62,.62])b.box(.46,H-F,.46,at(s,c+e,(H+F)/2),[.92,.89,.82]);b.box(sep(s)-2.4,.32,.6,at(s,c,H-.16),cc.map(v=>v*.9));for(const e of[-1,1])k.put(bp,2.2,.33,at(s+4,c+e*.9,3.2,e*Math.PI/2));b.box(.2,.5,2.4,at(s+4,c,3.2),[.3,.3,.3])}yield;
  for(let s=ra+10;s<rz-4;s+=22)k.hang(s,mid(s),3.55,2.5,.57,tp,tp,H);for(let s=ra+7;s<rz-4;s+=16){k.bench(s,mid(s)+1.15,1);k.bench(s,mid(s)-1.15,-1)}k.bin(p.s+3,mid(p.s));k.bin(p.s+34,mid(p.s+34));
  // the open end: tall lamps with two arms, and a small shelter with an orange roof
  for(const[u,v]of[[a+5,ra-3],[rz+5,z-3]])for(let s=u;s<v;s+=11){const c=mid(s);k.rod('steel',[s,c,F],[s,c,F+5.2],.07,[.5,.5,.52]);b.box(.5,.5,.5,at(s,c,F+.25),cc);for(const e of[-1,1]){k.b('dark').box(1.5,.09,.12,at(s,c+e*.75,F+5.2),[1,1,1]);k.b('dark').box(.7,.13,.34,at(s,c+e*1.5,F+5.2),[1,1,1]);k.lamp(s,c+e*1.5,F+5.1,.8)}if((s-u)%22<1)k.hang(s+.2,c,F+2.6,2.3,.34,bp,bp)}
  const sh=(s)=>{const c=mid(s),D=k.b('dark');for(const u of[-2.6,0,2.6])for(const e of[-1,1])D.box(.08,2.5,.08,at(s+u,c+e*.85,F+1.25),[.8,.8,.8]);k.b('pane').box(.02,2.0,5.2,at(s,c-.86,F+1.2));k.b('pane').box(.02,2.0,5.2,at(s,c+.86,F+1.2));k.b('paint').box(2.3,.22,5.9,at(s,c,F+2.62),OC);D.box(2.4,.06,6,at(s,c,F+2.49),[.8,.8,.8]);for(const e of[-1,1])k.put(bp,2.0,.18,at(s,c+e*1.16,F+2.62,e*Math.PI/2));k.bench(s,c,1)};if(ra-a>20){sh(a+18);sh(a+34)}
  // stairs up to the lobby, or down to the street
  const S=oak?p.s+38:p.s+4,g=oak?1:-1;{const st=k.b('con');for(let i=0;i<20;i++)st.box(2.3,.18,.34,at(S+i*.32,mid(S)-1.6,F+(g>0?.09+i*.175:-.02)),[.8,.77,.7]);for(const e of[-2.85,-.35])k.b('steel').box(.05,1.0,6.6,at(S+3.1,mid(S)+e,F+(g>0?2.2:.5)).multiply(M(0,0,0,0,g>0?.50:0)),[.8,.8,.8]);if(g>0)b.box(2.4,H-F,3,at(S+9.5,mid(S)+1,(H+F)/2),[.62,.24,.10])}yield;
  yield*finish(k,inn);
  // ---- outside
  const q=kit({track,at,abs,m,U:o.U,lamps:o.lamps}),gl=q.b('glass'),glaze=[.80,.23,.07];
  if(oak){// the lobby lies across the tracks on a bridge, of glazed brick as orange as the line
    const s=p.s+84,y=6.2,w=34,c=-7;con.box(w,.7,16,at(s,c,y),[.86,.82,.74]);for(const e of[-1,1]){q.b('brick').box(w,3.6,.4,at(s+e*7.6,c,y+2.1),glaze.map(v=>v*2.6));gl.box(w-6,1.5,.46,at(s+e*7.6,c,y+2.4),[1,1,1])}for(const e of[-1,1])q.b('brick').box(.4,3.6,15.2,at(s,c+e*w/2,y+2.1),glaze.map(v=>v*2.6));con.box(w+2.4,.75,18,at(s,c,y+4.2),[.90,.86,.78]);con.box(w-4,.5,13,at(s,c,y+4.8),[.86,.82,.74]);
    for(const l of[3.4,-sep(s)-16.5,-sep(s)/2-.6])for(const e of[-5,5])con.box(.9,y+.6,1.2,at(s+e,l,y/2-.5),[.80,.76,.68]);for(const e of[-1,1])q.put(bp,8,1.15,at(s+e*7.9,c,y+3.5,e>0?Math.PI:0));
    // it reaches the ground on the side of the car park
    const l=-sep(s)-24,P=track.point(s,l),gy=Z.ground(P[0],P[2]);q.b('brick').box(9,y+track.height(s)+4-gy,15,abs(s,l,(y+track.height(s)+4+gy)/2),glaze.map(v=>v*2.6));con.box(11,.7,17,abs(s,l,y+track.height(s)+4.3),[.9,.86,.78]);gl.box(9.1,2.6,8,abs(s,l,gy+1.5),[1,1,1]);q.put(bp,6,.86,abs(s,l-4.62,gy+3.6,-Math.PI/2));q.lamp(s,l-6,gy-track.height(s)+3.4,.9)}
  else{// Malden Center stands on two concrete shelves over the streets, with the platform of the commuter rail beside it
    const A=-2169,B=-1978,n=11;for(let j=0;j<=n;j++){const s=A+(B-A)*j/n,h=track.height(s);if(j==0||j==n)continue;for(const l of[1.6,-sep(s)-1.6])con.box(1.1,h-1.6-3,1.4,abs(s,l,(h-1.6+3)/2),[.82,.78,.70]);con.box(sep(s)+6,.9,1.6,at(s,-sep(s)/2,-1.75),[.80,.76,.68])}
    strip(con,A,B,mid,(s,c)=>{con.box(sep(s)+5.6,.7,3.02,at(s,c,-.95),[.78,.74,.66]);for(const e of[-1,1]){con.box(.35,1.5,3.02,at(s,c+e*(sep(s)/2+2.65),-.3),[.84,.80,.72]);iron.box(.04,.9,.04,at(s,c+e*(sep(s)/2+2.65),.85),[1,1,1])}for(const e of[-1,1])iron.box(.05,.05,3.02,at(s,c+e*(sep(s)/2+2.65),1.25),[1,1,1])});
    const s=p.s-6,h=track.height(s),l=6.5;con.box(6,h-1,24,abs(s,l,(h+3)/2+.2),[.80,.76,.68]);gl.box(6.1,2.4,12,abs(s,l,4.5),[1,1,1]);con.box(8,.6,26,abs(s,l,h+1.4),[.9,.86,.78]);q.put(bp,7,1.0,abs(s,l+3.12,6.4,Math.PI/2));q.lamp(s,l+5,6-h,.9);
    for(let u=A+42;u<B-18;u+=3){const l1=-sep(u)-7.4;con.box(3.6,.45,3.02,at(u,l1-8.4,.45),[.82,.79,.72])}for(let u=A+48;u<B-20;u+=9)con.box(.6,track.height(u)-3,.6,abs(u,-sep(u)-15.8,(track.height(u)+3)/2),[.8,.76,.68])}
  yield*q.done()}
// ---------------- the six in the Southwest Corridor
const HOUSE={Ruggles:null,'Roxbury Crossing':{s:-52,w:30,d:24,h:7},'Jackson Square':{s:-26,w:26,d:30,h:7.5,round:1},'Stony Brook':{s:-8,w:22,d:20,h:6.5},'Green Street':{s:-50,w:22,d:20,h:6.5},'Forest Hills':{s:20,w:38,d:52,h:9}};
function*south(p,o,m){const{at,abs,sep,con,iron,Z,track,inn,r}=o,{k,a,z,mid,L,roof:[ra,rz]}=base(p,o,m,'quarry',[1.42,1.05,.72]),D=k.b('dark'),st=k.b('steel'),H=4.42,tp=dirs(p),bp=band(p);yield;
  // a black ceiling like an egg crate, round steel coffers in it
  strip(D,ra,rz,mid,(s,c)=>D.box(sep(s)-1.5,.1,3.02,at(s,c,H+.16),[.35,.35,.35]));for(let s=ra+.6;s<rz;s+=1.2)D.box(sep(s)-1.5,.16,.05,at(s,mid(s),H+.05),[.6,.6,.6]);for(let x=-5;x<=5;x+=1.25)k.both('dark',s=>[[mid(s)+x*(sep(s)-3)/11,H-.03],[mid(s)+x*(sep(s)-3)/11+.05,H-.03]],ra,rz,{col:[.6,.6,.6]});
  for(let s=ra+5;s<rz-3;s+=7){const c=mid(s);st.add(new T.CylinderGeometry(.62,.72,.34,24,1,true),at(s,c,H-.08),[.95,.95,.97]);k.em.add(new T.CylinderGeometry(.5,.5,.04,20),at(s,c,H),[4.6,4.4,4.0])}yield;
  // black pipes in the shape of a gate, an orange name on each; columns where the frames are not
  for(let s=ra+9,i=0;s<rz-3;s+=14,i++){const c=mid(s),w=Math.min(2.2,sep(s)/2-2.5);for(const e of[-1,1])k.rod('dark',[s,c+e*w,F],[s,c+e*w,3.7],.055,[.7,.7,.7]);k.rod('dark',[s,c-w,3.7],[s,c+w,3.7],.055,[.7,.7,.7]);k.hang(s,c,3.3,Math.min(3,w*1.8),.44,i%2?bp:tp,i%2?bp:tp,3.7);if(i%2)k.hang(s,c,3.3,.1,.1)}
  const cols=ra<rz?[...Array(Math.floor((rz-ra-6)/9.6)+1)].map((_,i)=>ra+4+i*9.6):[];for(const s of cols){k.b('con').add(new T.CylinderGeometry(.36,.36,H+.9-F,18),at(s,mid(s),(H+.9+F)/2),[.62,.58,.52]);k.put(bp,1.6,.24,at(s-.40,mid(s),2.9));k.put(bp,1.6,.24,at(s+.40,mid(s),2.9,Math.PI))}
  for(let s=ra+13;s<rz-5;s+=19.2){k.bench(s,mid(s)+.75,1);k.bench(s,mid(s)-.75,-1)}for(const s of[p.s-22,p.s+14,p.s+46])k.bin(s,mid(s)+1.2);yield;
  // stairs and an escalator behind walls of brown brick
  for(const S of p.name=='Forest Hills'||p.name=='Ruggles'?[p.s-34,p.s+18]:[p.s-38]){const c=mid(S),n=19,w=Math.min(4.4,sep(S)-6.6);for(let i=0;i<n;i++)for(const e of[-1,1])k.b(e>0?'con':'steel').box(w/2-.12,.18,.34,at(S+i*.32,c+e*w/4,F+.09+i*.175),e>0?[.7,.67,.6]:[.5,.5,.52]);for(const e of[-1,0,1])st.box(.05,1.0,6.8,at(S+3,c+e*w/2,F+2.1).multiply(M(0,0,0,0,.50)),[.7,.7,.72]);for(const e of[-1,1])k.b('brick').box(.24,H-F,5,at(S+8.6,c+e*w/2,(H+F)/2),[.62,.46,.38]);k.b('brick').box(w,H-F,.24,at(S+11,c,(H+F)/2),[.62,.46,.38]);k.hang(S-.6,c,3.75,1.5,.26,signTexture('EXIT',ORG),null,H)}
  // posters on the far side of our track, in black frames
  for(let s=a+8;s<z-6;s+=24){D.box(.05,1.9,7.2,at(s,3.42,2.05),[.9,.9,.9]);k.put(posterStrip(Math.round(s)%2),6.9,1.7,at(s,3.38,2.05,-Math.PI/2))}yield;
  // where the roof stops, white ribs curve on over the tracks
  const ribs=(u,v,d)=>{for(let s=u;s<v;s+=d)for(const g of[1,-1]){const e=g>0?-EDGE-.6:L(s)+.6,x=g>0?3.45:-sep(s)-3.3;let P=null;for(let i=0;i<=8;i++){const t=i/8*Math.PI/2,q=[s,e+(x-e)*Math.sin(t),1.9+3.2*Math.cos(t)];if(P)k.rod('paint',P,q,.075,[.88,.88,.85],8);P=q}k.rod('paint',[s,e,F],[s,e,5.1],.07,[.88,.88,.85],8)}};
  if(rz<z-4){ribs(rz+2,z-1,p.name=='Roxbury Crossing'?2.75:5.5);for(let s=rz+8;s<z-2;s+=12){const c=mid(s);k.rod('dark',[s,c,F],[s,c,F+3.9],.07,[.7,.7,.7]);for(const e of[-1,1]){k.b('dark').box(1.3,.12,.3,at(s,c+e*.8,F+3.9),[1,1,1]);k.lamp(s,c+e*1.1,F+3.8,.8)}k.hang(s+.15,c,F+2.4,2.2,.33,bp,bp)}}
  yield*finish(k,inn);
  // ---- the hall on top
  const q=kit({track,at,abs,m,U:o.U,lamps:o.lamps}),gl=q.b('glass'),G=(s,l)=>{const P=track.point(s,l);return Z.ground(P[0],P[2],[s,l])},h=HOUSE[p.name],br=[.78,.56,.46];
  if(h){const s=p.s+h.s,c=mid(s)-1,y=Math.max(G(s,c),track.height(s)+6.1);q.b('brick').box(h.w,h.h,h.d,abs(s,c,y+h.h/2-.4),br);for(const e of[-1,1]){gl.box(h.w-5,h.h-2.6,.3,abs(s+e*h.d/2,c,y+h.h/2-.5),[1,1,1]);gl.box(.3,h.h-3.4,h.d-8,abs(s,c+e*h.w/2,y+h.h/2-.4),[1,1,1]);for(let x=-h.w/2+3.6;x<h.w/2-3;x+=2.4)q.b('dark').box(.12,h.h-2.6,.36,abs(s+e*h.d/2,c+x,y+h.h/2-.5),[1,1,1]);q.put(bp,8,1.15,abs(s+e*(h.d/2+.2),c,y+h.h-1.0,e>0?Math.PI:0));q.put(bp,8,1.15,abs(s,c+e*(h.w/2+.2),y+h.h-1.0,e*Math.PI/2));q.b('steel').box(h.w+2,.16,2.2,abs(s+e*(h.d/2+1),c,y+3.1),[.8,.8,.82]);for(const x of[-6,6])q.lamp(s+e*(h.d/2+1.6),c+x,y-track.height(s)+3,.9)}
    con.box(h.w+1.4,.5,h.d+1.4,abs(s,c,y+h.h-.2),[.88,.84,.76]);
    // a roof of glass runs along the top
    for(let i=0;i<2;i++)for(const e of[-1,1])gl.box(3.4,.1,h.d-4,abs(s,c+e*1.45,y+h.h+1.15).multiply(M(0,0,0,0,0,-e*.6)),[1,1,1]);if(h.round){q.b('steel').add(new T.CylinderGeometry(6.4,6.4,.3,40),abs(s+h.d/2+2,c,y+4.2),[.8,.8,.82])}
    if(p.name=='Forest Hills'){// the clock over the bus yard, 35 metres of it
      const t=s+34,l=c-20,Y=G(t,l),B=q.b('brick');B.box(4.2,29,4.2,abs(t,l,Y+14.5),[.80,.58,.48]);for(const v of[9,18,27])con.box(4.6,.5,4.6,abs(t,l,Y+v),[.9,.86,.78]);con.box(4.9,.7,4.9,abs(t,l,Y+33.4),[.9,.86,.78]);for(const x of[-1.7,1.7])for(const v of[-1.7,1.7])B.box(.7,4.4,.7,abs(t+v,l+x,Y+31.2),[.80,.58,.48]);q.b('steel').add(new T.ConeGeometry(3.4,3.6,4).rotateY(Math.PI/4),abs(t,l,Y+35.5),[.42,.52,.48]);for(const[e,u,ry]of[[0,2.16,Math.PI/2],[0,-2.16,-Math.PI/2],[2.16,0,Math.PI],[-2.16,0,0]]){q.em.add(new T.CircleGeometry(1.45,32),abs(t+e,l+u,Y+24.3,ry),[1.5,1.45,1.25]);q.b('dark').box(.12,1.1,.03,abs(t+e*1.02,l+u*1.02,Y+24.8,ry),[.3,.3,.3]);q.b('dark').box(.8,.1,.03,abs(t+e*1.02,l+u*1.02,Y+24.3,ry).multiply(M(.35,0,0)),[.3,.3,.3])}
      // shelters of the buses on both sides
      for(const e of[-1,1])for(let u=-38;u<52;u+=9){const x=c+e*(h.w/2+13),Y=G(s+u,x);q.rod('dark',[s+u,x,Y-track.height(s+u)],[s+u,x,Y-track.height(s+u)+3.7],.09,[1,1,1]);q.b('steel').box(5.6,.14,8.6,abs(s+u+4.5,x,Y+3.8).multiply(M(0,0,0,0,0,e*.08)),[.8,.8,.82]);q.lamp(s+u+4.5,x,Y-track.height(s+u)+3.6,.6)}}}
  else{// Ruggles: a tunnel of glass right across the corridor, from the bus ramps to the university
    const s=9994,c=-16,R=9,y=Math.max(G(s,c),track.height(s)+6.1);con.box(84,.8,24,abs(s,c,y+.1),[.82,.78,.70]);for(const e of[-1,1]){q.b('brick').box(80,5.6,.5,abs(s+e*10,c,y+3.2),br);for(let x=-36;x<=36;x+=6)gl.box(3.6,3.0,.6,abs(s+e*10,c+x,y+3.6),[1,1,1])}
    const v=new T.CylinderGeometry(R+.9,R+.9,80,36,1,true,0,Math.PI);v.rotateZ(Math.PI/2);v.rotateX(-Math.PI/2);gl.add(v,abs(s,c,y+6),[1,1,1]);for(let x=-40;x<=40;x+=5)q.b('steel').add(new T.TorusGeometry(R+1,.13,6,30,Math.PI).rotateY(Math.PI/2),abs(s,c+x,y+6),[.9,.9,.92]);for(const e of[-1,1]){gl.add(new T.CircleGeometry(R+.7,30,0,Math.PI).rotateY(e*Math.PI/2),abs(s,c+e*40,y+6),[1,1,1]);gl.box(.2,5,18,abs(s,c+e*40,y+3.2),[1,1,1]);q.put(bp,9,1.3,abs(s,c+e*40.25,y+6.2,e*Math.PI/2));for(const u of[-7,7])q.lamp(s+u,c+e*43,y-track.height(s)+4,1)}}
  yield*q.done()}
