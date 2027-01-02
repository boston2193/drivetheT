import{house,oakGrove,beside}from'./houses.js';import*as T from'three';import{M}from'../geo.js';import{materials,kit,F}from'../ash/kit.js';import{plate,signTexture,posterStrip}from'../signs.js';import{PLAT,EDGE}from'../orange/otrack.js';import{TO}from'../orange/oway.js';import{lampRows,roofs}from'./deck.js';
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
  if(oak){oakGrove(p,q,o,bp);beside(q,o,-3401,-3276,-25.6,-17.6,[-3355,-3277])}
  else{// Malden Center stands on two concrete shelves over the streets, with the platform of the commuter rail beside it
    const A=-2169,B=-1978,n=11;for(let j=0;j<=n;j++){const s=A+(B-A)*j/n,h=track.height(s);if(j==0||j==n)continue;for(const l of[1.6,-sep(s)-1.6])con.box(1.1,h-1.6-3,1.4,abs(s,l,(h-1.6+3)/2),[.82,.78,.70]);con.box(sep(s)+6,.9,1.6,at(s,-sep(s)/2,-1.75),[.80,.76,.68])}
    strip(con,A,B,mid,(s,c)=>{con.box(sep(s)+5.6,.7,3.02,at(s,c,-.95),[.78,.74,.66]);for(const e of[-1,1]){con.box(.35,1.5,3.02,at(s,c+e*(sep(s)/2+2.65),-.3),[.84,.80,.72]);iron.box(.04,.9,.04,at(s,c+e*(sep(s)/2+2.65),.85),[1,1,1])}for(const e of[-1,1])iron.box(.05,.05,3.02,at(s,c+e*(sep(s)/2+2.65),1.25),[1,1,1])});
    const s=p.s-6,h=track.height(s),l=6.5;con.box(6,h-1,24,abs(s,l,(h+3)/2+.2),[.80,.76,.68]);gl.box(6.1,2.4,12,abs(s,l,4.5),[1,1,1]);con.box(8,.6,26,abs(s,l,h+1.4),[.9,.86,.78]);q.put(bp,7,1.0,abs(s,l+3.12,6.4,Math.PI/2));q.lamp(s,l+5,6-h,.9);
    for(let u=A+42;u<B-18;u+=3){const l1=-sep(u)-7.4;con.box(3.6,.45,3.02,at(u,l1-8.4,.45),[.82,.79,.72])}for(let u=A+48;u<B-20;u+=9)con.box(.6,track.height(u)-3,.6,abs(u,-sep(u)-15.8,(track.height(u)+3)/2),[.8,.76,.68])}
  yield*q.done()}
// ---------------- the six in the Southwest Corridor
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
  if(rz<z-4){if(p.name=='Roxbury Crossing'){ribs(Math.max(ra+1,10812),rz-.5,5)}else ribs(rz+2,z-1,5.5);for(let s=rz+8;s<z-2;s+=12){const c=mid(s);k.rod('dark',[s,c,F],[s,c,F+3.9],.07,[.7,.7,.7]);for(const e of[-1,1]){k.b('dark').box(1.3,.12,.3,at(s,c+e*.8,F+3.9),[1,1,1]);k.lamp(s,c+e*1.1,F+3.8,.8)}k.hang(s+.15,c,F+2.4,2.2,.33,bp,bp)}}
  yield*finish(k,inn);
  // ---- the hall on top
  const q=kit({track,at,abs,m,U:o.U,lamps:o.lamps}),gl=q.b('glass'),G=(s,l)=>{const P=track.point(s,l);return Z.ground(P[0],P[2],[s,l])},_=house(p.name,p,q,o,bp,ORG);if(p.name=='Forest Hills')beside(q,o,14161,14344,s=>track.nec(s,0)-5.9,s=>track.nec(s,0)-1.65,null,track.drop(14250));
  yield*q.done()}
