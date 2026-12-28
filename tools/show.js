// Dev helper: pictures of the tunnel signs, the emergency exits, the curb and the platform gates, for showing people. On beacon.html: (await import('/tools/show.js')).green()
import{setup}from'./look.js';
export const green=async()=>{B.kit.snd.on=false;setup();const O=4437.87,V=[[2010-2.3,-.1,2.0,2.3,1.95,2.0,46],[2062-3.6,-.6,1.7,3.2,2.0,1.15,56],[2640,.2,1.25,5,2.0,.1,56],[2336+37,2.4,1.9,6,2.3,1.0,58]].map(q=>[q[0]-O,...q.slice(1)]);return look(V,'show_green',2,1000,680)};
