// a free camera for the Red Line page, and the user's spot on the Cambridge side of the Longfellow: F(from,to,fov), CV
window.F=(p,q,fov=45)=>()=>{const G=window.G,D=window.D;G.mode='run';G.hold=true;D.v=0;D.at=null;if(window.MS)D.s=K.wo(window.MS);G.view='free';G.p=p;G.q=q;G.fov=fov;for(let i=0;i<30;i++)K.draw(.05);return ''};
window.dr=()=>K.draw(.001);window.MS=8330;window.CV=[-60,9,-330];
