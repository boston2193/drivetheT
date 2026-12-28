// Dev helper: the tunnel sign, big. (await import('/tools/exitsigns.js')).sheet() saves shots/exitsigns.png
import{exitSign}from'../js/exitsign.js';
export async function sheet(){const c=document.createElement('canvas'),g=c.getContext('2d'),W=430,P=50,L=[[1,.25],[1,.8],[2,.5]];c.width=(W+P)*3+P;c.height=W*1.5+130;g.fillStyle='#4a4742';g.fillRect(0,0,c.width,c.height);
  L.forEach(([k,wear],i)=>{const x=P+i*(W+P);exitSign(g,x,84,W,{l:['EMERGENCY EXIT',500],r:['COPLEY STATION',1400],way:'WESTBOUND'},k,wear,i+3);g.fillStyle='#fff';g.font='700 48px Helvetica,Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('ABC'[i],x+W/2,60)});
  await fetch('/shot/exitsigns2',{method:'POST',body:c.toDataURL('image/png')});return c.width+'x'+c.height}
