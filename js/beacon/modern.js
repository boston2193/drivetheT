import{hex,wallC}from'./way.js';
// The newer and larger buildings along the E: colleges, hospitals, towers and the museum. One front at a time, from a few words in the building's own entry (tools/street_e.py):
// st the kind, c the wall, win the windows, gl the glass, frame the bars between the panes, base the ground floor, bandc stone bands, accent coloured panels.
const KIND={strip:[3.3,1,.34,.84,.14],wide:[4.6,.74,.26,.86,.16],sq:[3.3,.50,.30,.80,.18],slot:[2.5,.36,.20,.88,.22],big:[5.2,.84,.12,.92,.16],deep:[3.7,.56,.18,.86,.45],fin:[1.9,.72,.14,.92,.20],arch:[3.5,.46,.20,.84,.28],lean:[4.2,.86,.10,.94,.12],slit:[5,.6,.66,.82,.14],pier:[2.9,.44,.06,.97,.34],grid:[3.1,.33,.24,.84,.2],none:null};
const pick=(a,r)=>a[Math.floor(r()*a.length)%a.length];
// is this entry drawn here?
export const isModern=b=>!!b.o&&/^(inst|glass|towerp|patch|tree|mfa|fire|block|wood)$/.test(b.o.st);
export function modernFront({b,B,f,L,Yb,y0,top,det,front,r,X,mul,panel,mould,CELL}){
  const o=b.o,t=o.st,nf=Math.max(1,b.l),T0=top-Yb,C=mul(wallC(o.c||pick(['#8c5340','#7d5a45','#a08468','#8b8780','#b5aa95','#6f4337'],r)),X),red=C[0]>C[2]*1.55,wall=t=='wood'?'siding':red?'brick':'stone',trim=mul(hex(o.bandc||o.cor||'#cfc8b8'),.9);
  const WC=t=='wood'&&!o.c?mul(hex(pick(['#c9c5b6','#9aa7ab','#b7a98a','#7f8f86','#a88878','#d4d0c6'],r)),X):C,gl=hex(o.gl||(t=='glass'||t=='patch'?'#5d7f88':'#3a474d')),pane=(u0,u1,a,z,d,k=1)=>{/* some rooms can be looked into, and are lit at night; the rest mirror the sky */if(r()<(t=='glass'?.34:.5))f.pane(u0,u1,a,z,d,CELL(Math.floor(r()*4),3),.95);else f.q('curt',u0,a,u1,z,d,mul(gl,k*(.8+.4*r())),.2)};
  const fh=(T0-(nf>1?.9:.5))/nf;if(L<1.6){f.q(wall,0,y0,L,top,0,WC);return}
  if(t=='glass'||t=='patch'||t=='tree'){
    // a skin of panes and panels hung in front of the floors
    const fr=mul(hex(o.frame||(t=='tree'?'#8a6a30':'#c9ccc9')),.9),m=Math.max(1,Math.round(L/(det?1.65:3.3))),w=L/m,cols=(o.cols||(t=='tree'?['#b98a3a','#8f6a2c','#d0a450','#a77a30']:['#9fb0b4'])).map(wallC),g1=Yb+Math.min(4.6,fh*1.2);
    f.q(wall,0,y0,L,Yb+.35,0,mul(hex(o.base||'#8a8c8a'),X*.8));const rows=[];for(let j=0;j<nf;j++)rows.push([Yb+j*fh+(j?.0:.35),j==nf-1?Math.max(top-.68,Yb+nf*fh):Yb+(j+1)*fh]);/* no slot left open under the cornice or over the ground floor: you could see straight through the house */
    rows.forEach(([a,z],j)=>{const solid=t!='glass'&&j==0&&o.base;for(let k=0;k<m;k++){const u0=k*w,u1=u0+w,sill=t=='glass'?a+.85:a+.9;
        if(t=='glass'){if(!j&&front)pane(u0,u1,a,z-.2,0);else{f.q('curt',u0,a,u1,sill,0,mul(gl,.55),.2);pane(u0,u1,sill,z,0)}}
        else{const c=mul(pick(cols,r),X*.9*(.92+.16*r())),win=r()<(t=='tree'?.52:.5)||solid&&front;f.q('detail',u0,a,u1,z,0,solid?mul(hex(o.base),X*.8):c);if(win&&z-a>1.6)pane(u0+w*.12,u1-w*.12,a+(j?.75:.5),z-.35,.03)}}
      if(det){if(t!='patch')f.slab('trim',0,L,z-.22,z,0,.10,o.num||t=='tree'?fr:mul(fr,.9));else f.slab('trim',0,L,z-.05,z+.03,0,.05,[.10,.11,.12])}});
    if(det&&t=='glass')for(let k=0;k<=m;k++){const u=Math.min(L-.05,Math.max(.05,k*w));f.slab('trim',u-.035,u+.035,Yb+.35,top-.5,0,.14,fr)}
    f.slab('trim',0,L,top-.7,top,0,.16,mul(hex(o.top||(t=='tree'?'#8a6a30':'#b9bdbb')),.9));return}
  if(t=='mfa'){ // the museum: pale granite, a high base, tall windows between flat pillars, a deep cornice
    const m=Math.max(1,Math.round(L/5.4)),w=L/m,G=mul(hex(o.c||'#b5b3aa'),X),h1=Yb+1.7;f.q('stone',0,y0,L,h1,0,mul(G,.82));const cols=[];for(let k=0;k<m;k++)cols.push([(k+.5)*w-.95,(k+.5)*w+.95]);
    if(!det||L<4){f.q('stone',0,h1,L,top,0,G);if(L>4)for(const[u0,u1]of cols)f.pane(u0,u1,h1+1.4,h1+4.6,.03,CELL(2,1),.6)}
    else{panel(f,'stone',0,L,h1,top,cols,[[h1+1.3,h1+4.9]],G);cols.forEach(([u0,u1],k)=>{f.hole('stone',u0,u1,h1+1.3,h1+4.9,.4,G,CELL(2+k%2,1),.6);f.slab('stone',u0-.35,u1+.35,h1+5.0,h1+5.35,0,.32,mul(G,1.05));f.slab('stone',k*w,k*w+.75,h1,top-1.5,0,.22,mul(G,1.03))})}
    f.slab('stone',0,L,h1-.2,h1,0,.25,mul(G,1.05));mould(f,[[0,0],[L,0]],[[0,-1.5],[.12,-1.5],[.12,-1.1],[.5,-.9],[.62,-.6],[.62,-.45],[.2,-.4],[.2,0],[-.3,.02]],top,'stone',mul(G,1.06));return}
  // ---- walls with openings cut into them
  const K=t=='towerp'?[3.5,.58,.28,.82,.16]:t=='block'?KIND[pick(['sq','wide','sq','slot'],r)]:t=='wood'?[2.6,.36,.28,.80,.06]:t=='fire'?KIND.sq:KIND[o.win||'sq'],base=o.base&&mul(hex(o.base),X*.9),rows=[],cols=[];
  if(!K){f.q(wall,0,y0,L,top,0,WC);f.slab('trim',0,L,top-.3,top,0,.08,trim);return}
  const n=Math.max(1,Math.round(L/K[0])),w=L/n,z0=t=='towerp'&&front?1:0;for(let j=z0;j<nf;j++){const a=Yb+j*fh+(j?0:.3);rows.push([a+fh*K[2],a+fh*K[3]-(j?0:.3)])}for(let k=0;k<n;k++){const e=K[1]>=1?0:w*(1-K[1])/2;cols.push([k*w+Math.max(e,K[1]>=1?(k?.0:.35):0),(k+1)*w-Math.max(e,K[1]>=1?(k<n-1?0:.35):0)])}
  const accent=o.accent&&mul(hex(o.accent),X);
  if(!det){f.q(wall,0,y0,L,top,0,mul(WC,.88),.42,WC);for(const[a,z]of rows)for(const[u0,u1]of cols)if(r()<.93)pane(u0,u1,a,z,.03,.9)}
  else{panel(f,wall,0,L,base?Yb+fh:y0,top,cols,base?rows.slice(1-z0):rows,WC);if(base){f.q('stone',0,y0,L,Yb+fh,0,mul(base,.85),.42,base);if(!z0)for(const[u0,u1]of cols)pane(u0,u1,rows[0][0],rows[0][1],.03)}
    rows.forEach(([a,z],j)=>{if(base&&j==0&&!z0)return;for(let k=0;k<n;k++){const[u0,u1]=cols[k];f.hole(wall,u0,u1,a,z,K[4],WC,CELL(Math.floor(r()*4),3),.95);if(r()<.5)f.q('curt',u0,a,u1,z,-K[4]+.02,mul(gl,.8+.4*r()),.2);
        if(K[1]>.4&&u1-u0>1.3)for(let q=1,c=Math.max(2,Math.round((u1-u0)/1.25));q<c;q++){const u=u0+(u1-u0)*q/c;f.slab('trim',u-.03,u+.03,a,z,-K[4],-K[4]+.06,[.10,.11,.12])}
        if(K[1]<1){f.slab('stone',u0-.08,u1+.08,a-.12,a,0,.08,trim);if(o.trim||o.lint)f.slab('stone',u0-.1,u1+.1,z,z+.22,0,.05,trim);if(t=='inst'&&o.win=='arch')f.slab('stone',u0-.12,u1+.12,z,z+.34,0,.10,trim)}
        if(accent&&(k*7+j*3+b.A)%5==0)f.slab('detail',u0,u1,z+.02,z+.02+fh*(1-K[3]+K[2])*.8,0,.03,accent)}
      if(o.win=='strip'||o.bandc)f.slab('stone',0,L,a-.28,a-.10,0,.06,trim)});
    if(o.win=='fin')for(let k=0;k<=n;k++){const u=Math.min(L-.12,Math.max(.12,k*w));f.slab('stone',u-.12,u+.12,Yb+fh*.9,top-.2,0,.5,mul(WC,1.05))}
    if(t=='towerp')for(let j=2;j<nf;j++)for(let k=1;k<n;k+=4){const y=Yb+j*fh,[u0,u1]=cols[k];f.slab('stone',u0-.3,u1+.3,y,y+.16,0,1.3,mul(WC,.9));f.slab('trim',u0-.3,u1+.3,y+.16,y+1.1,1.24,1.3,[.16,.16,.17])}
    if(t=='wood'&&front&&nf>1&&L>6){ // three floors of porches, one above the other, like all the three-deckers on the hill
      const u=L*.5,pw=Math.min(3.6,L*.5),W=[.72,.71,.67];for(let j=0;j<nf;j++){const y=Yb+.4+j*fh;f.slab('detail',u-pw/2,u+pw/2,y-.15,y,0,1.7,W);for(const e of[-1,1])f.slab('detail',u+e*(pw/2-.08)-.08,u+e*(pw/2-.08)+.08,y,y+fh-.15,1.5,1.66,W);f.slab('detail',u-pw/2,u+pw/2,y+.85,y+.95,1.56,1.64,W)}f.slab('detail',u-pw/2-.1,u+pw/2+.1,top-.3,top-.1,0,1.85,W)}
    if(t=='fire'&&front&&L>10)for(let k=0;k<3;k++){const c=L*(k+.5)/3;f.slab('trim',c-2.1,c+2.1,Yb,Yb+4.0,0,.04,[.42,.03,.025]);for(let j=1;j<5;j++)f.slab('trim',c-2.1,c+2.1,Yb+j*.8,Yb+j*.8+.05,.04,.07,[.25,.02,.02]);for(const e of[-1.2,0,1.2])f.pane(c+e-.45,c+e+.45,Yb+2.45,Yb+3.1,.06,CELL(0,3))}}
  if(front&&det&&L>9&&!/wood|fire/.test(t)){const u=L/2;f.pane(u-1.7,u+1.7,Yb,Yb+2.7,.04,CELL(4,2,2));f.slab('trim',u-2.4,u+2.4,Yb+2.9,Yb+3.15,0,2.0,[.16,.17,.18])}
  if(o.sg&&typeof o.sg=='string'&&front)0;
  if(det&&(o.cor||t=='wood'||t=='block'||o.trim))mould(f,[[0,0],[L,0]],[[0,-.5],[.10,-.46],[.10,-.3],[.28,-.2],[.30,-.02],[-.3,.04]],top,'trim',mul(trim,.9));else f.slab('stone',0,L,top-.35,top,0,.10,mul(WC,1.1))}
