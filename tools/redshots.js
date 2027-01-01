// Stills of the Red Line (index.html?dev): await shots('name',[[label,view,mapMetre,[yaw,pitch]],…],cols,w,h). view: cab, seat, chase, or an object {p:[along,across,up],q:[along,across,up],fov}
export async function shots(name,list,cols=2,w=800,h=500){const{G,D,K}=window,c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(list.length/cols)*h;const g=c.getContext('2d'),R=K.R;let i=0;G.mode='run';G.hold=true;
  for(const[t,v,m,look=[0,0]]of list){D.at=null;D.want=D.door=0;D.v=0;D.s=K.wo(m);G.leanSet=true;G.lean=G.wide=false;G.ln=G.vw=G.gp=G.win=0;G.spot=null;G.look=look;
    if(typeof v=='object'){G.view='free';const P=q=>K.track.point(K.wo(m)+q[0],q[1],q[2]);G.p=P(v.p);G.q=P(v.q);G.fov=v.fov||60}else G.view=v;
    for(const n of["rlx","ash"]){const o=K[n];if(o?.begin&&m>12700&&(!o.done||o.P)){K.draw(.05);await o.settle()}}await K.line?.settle?.(m);for(let k=0;k<7;k++){G.wk=G.turn=0;K.draw(.05)}
    const e=R.domElement,a=e.width/e.height,b=w/h,sw=a>b?e.height*b:e.width,sh=a>b?e.height:e.width/b;g.drawImage(e,(e.width-sw)/2,(e.height-sh)/2,sw,sh,i%cols*w,Math.floor(i/cols)*h,w,h);g.fillStyle='#ff0';g.font='700 22px Arial';g.fillText(t,i%cols*w+8,Math.floor(i/cols)*h+26);i++}
  await fetch('/shot/'+name,{method:'POST',body:c.toDataURL('image/png')});return name}
