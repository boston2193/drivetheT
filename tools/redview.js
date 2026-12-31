// the same helpers as tools/onb.js, for the Red Line page: C = cab, S = seat, X = outside, E(n) = the gap behind car n from beside the track
{const p=(view,m,look=[0,0],v=0)=>()=>{const G=window.G,D=window.D;G.mode='run';G.hold=true;G.view=view;D.at=null;D.want=D.door=0;D.v=v;D.s=K.wo(m);G.leanSet=true;G.lean=G.wide=false;G.ln=G.vw=G.gp=G.win=0;G.look=look;G.spot=null;for(let i=0;i<(window.STEPS||6);i++){G.wk=G.turn=0;K.draw(.05)}return ''};
Object.assign(window,{C:(...a)=>p('cab',...a),S:(...a)=>p('seat',...a),X:(...a)=>p('chase',...a)});
window.E=(n,m=8250)=>()=>{p('chase',m)();const G=window.G,D=window.D,L=(K.me.len||130)/6,c=D.s-n*L;G.view='free';G.p=K.track.point(c-6,5.2,3.1);G.q=K.track.point(c+1.2,0,2.3);G.fov=48;K.draw(.03);K.draw(.03);return ''}}
