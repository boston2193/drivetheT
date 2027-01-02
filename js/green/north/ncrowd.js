import{Crowd,Nearby}from'../../people.js';import{IN}from'../../flip.js';import{NSTOPS,NP}from'./ntrack.js';
// Whoever is waiting between Union Square and Haymarket, on the side you come in on.
const DEEPS=[3,5.2,2.05,5,4];
export function ncrowd({scene,mat,tk,nin,lamps,stops=NSTOPS,deeps=DEEPS}){
  const t=IN?nin:tk,sci=stops.length-3,PL=stops.map((q,k)=>({name:q.name,s:(q.p[0]+q.p[1])/2,h:(q.p[1]-q.p[0])/2,lat:1.5*(IN?-q.is:q.os),depth:deeps[k]})),light={at:(x,y,z,o)=>y>3?(o.fill(0),o):lamps.at(x,y,z,o),sky:()=>0};
  const c=new Crowd(t,light,mat,PL);c.o=[0,0,0,0,1,0];c.p.forEach((p,i)=>{const q=PL[p.k];light.sky=()=>q.s<NP?1:0;p.y=.30;p.s=q.s+(p.s-q.s)/60*(q.h-3);if(p.far||IN&&!p.k&&i%3||p.k==sci&&i%2)p.on=false;c.put(p,i)});c.gather();
  const see=new Nearby(c.m,false,24,190);scene.add(c.m,...see.two);
  return{crowd:c,see,draw(cam,on){see.two.forEach(m=>m.visible=on);if(on)see.update(cam.position)}}}
