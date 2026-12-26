import{fbm,surface}from './textures.js';
// Old Boston brick, shared by Beacon Hill and Beacon Street. One tile is 12 bricks by 32 courses, about 2.4 m square.
// It is neutral (about .57 bright) so that each house can be tinted. Every sixth course shows the brick ends.
const h=(a,b)=>((Math.sin(a*91.7+b*37.3)*43758.5)%1+1)%1,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
let made=null;
export function brickSurface(){if(made)return made;const f=fbm(16,4,42),g=fbm(96,2,43),b=fbm(5,3,47);
  made=surface((x,y)=>{const R=32,r=Math.floor(y*R),ends=r%6==5,n=ends?24:12,fx=x*n+(r%2)*.5+h(r,3)*.04,c=((Math.floor(fx)%n)+n)%n,u=fx-Math.floor(fx),w=y*R-r,id=h(r,c),i2=h(c+7,r+5),i3=h(r+11,c+2),wob=(g(x,y)-.5)*3.2,
      ex=Math.min(u,1-u)*(ends?100:200),ey=Math.min(w,1-w)*75,e=Math.min(ex,ey)+wob,k=sm(3.6,6.6,e),n1=f(x,y),n2=g(x,y),
      chip=i3>.90?sm(.56,.66,n2)*.6:0,v=(.47+.22*id)*(.76+.34*n1+.14*(n2-.5)*2)*(i2>.90?.58:i2<.07?1.24:1)*(1-chip*.4),hue=i3-.5,burnt=i2>.90?1:0;
      const m=.86+.24*(b(x,y)-.5),cr=v*(1+.10*hue),cg=v*(1-.22*hue+.10*burnt),cb=v*(1-.30*hue+.34*burnt);
      return[k*(.62+.16*i3-chip*.5)+n2*.12+n1*.10,mix(.52*m,cr,k),mix(.90*m,cg,k),mix(.94*m,cb,k),mix(.98,.86+.08*n2,k)]},{size:1024,bump:1.15});return made}
