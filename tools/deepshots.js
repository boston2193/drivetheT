// Test helper for dline.html?dev: pictures from anywhere underground, and of single trolleys. shots(name,[[label,s,lateral,height,yaw,pitch,fov],...],cols,w,h)
export const wait=async()=>{for(let i=0;i<900&&!(window.B&&B.kit);i++)await new Promise(r=>setTimeout(r,100))};
export async function shots(name,list,cols=2,w=880,h=540){await wait();const{G}=B,c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(list.length/cols)*h;const g=c.getContext('2d'),o=[];let i=0;G.hold3=true;
  B.R3.setPixelRatio(1);B.R3.setSize(w*1.5,h*1.5,false);B.post.size(w*1.5,h*1.5,1);B.cam.aspect=w/h;
  for(const[t,s,l,y,yaw=0,pit=0,fov=62]of list){G.mode='ride';G.s=s;G.v=0;G.look=[yaw,pit+.15];G.off=l==null?null:[l,y,fov];B.deep.flush(s);B.deep.step(.03,s);B.draw(1);B.draw(.016);await new Promise(r=>setTimeout(r));B.draw(.016);const I=B.R3.info;I.autoReset=false;I.reset();B.draw(.016);o.push([t,I.render.calls,+(I.render.triangles/1e6).toFixed(2)]);I.autoReset=true;
    g.drawImage(B.R3.domElement,i%cols*w,Math.floor(i/cols)*h,w,h);g.fillStyle='#ff0';g.font='700 20px Arial';g.fillText(t,i%cols*w+8,Math.floor(i/cols)*h+24);i++}
  G.off=null;await fetch('/shot/'+name,{method:'POST',body:c.toDataURL('image/png')});return o}
export const PARK=[['cab view in',770,null],['our platform, looking on',800,-3.4,2.0,.12],['our wall from the platform',838,-5,2.0,-1.1],['our platform, back',880,-4,2.0,2.95],['middle tracks',812,-13,2.0,.05],['second platform',830,-20,2.0,.1],['inbound track, both sides',884,-22,2.0,3.0],['far platform',850,-26,2.0,.4]];
// Haymarket and North Station: [label, s, side, height, yaw, pitch, fov]
export const HN=[['Hay cab',-92,null],['Hay platform',-76,-3.0,2.0,.06],['Hay across',-44,-2.3,2,1.0],['Hay south end, back',-4,-3,2.0,3.0],['Nor cab',-500,null],['Nor lower platform',-470,-4,2.0,.1],['Nor Orange side',-455,-12,2.0,.6],['Nor upper',-470,-11.5,7.9,.0]];
export const HN2=[['like the photo',-72,-7.4,2.0,.30,.05],['cab',-94,null],['our wall',-60,-3.2,2.0,-.5,.05],['end, north',-76,-5,2.0,3.0],['end, south',-16,-3.2,2,.1],['Nor upper floor',-470,-9.5,7.9,-.35,-.25],['Nor upper, back',-400,-9.5,7.9,2.9],['Nor lower, back',-385,-4,2,3.1]];
