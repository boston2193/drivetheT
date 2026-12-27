// The measurements of the Type 10: seven sections, five doors a side, 34.4 m. The shapes are in ten.js, the cab in tencab.js.
const lerp=(a,b,t)=>a+(b-a)*t;export const pl=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0])return lerp(t[i-1][1],t[i][1],(x-t[i-1][0])/(t[i][0]-t[i-1][0]));return t[t.length-1][1]};
const W=(a,b,y0,y1,r=.15)=>({a,b,y0,y1,r}),DR=(a,b,n)=>({a,b,n,y0:.40,y1:2.44}),one=[[0,1]];export const leaf=[[1.10,2.24],[.54,.94]];
export const GAP=.3,FL=.38,BACK=1.95;
export const TEN={L:6.3,mid:0,total:34.4,k:[[.64,.909],[1.06,.975],[1.7,1]],plan:[[1.2,.64],[1.175,.44],[1.10,.26],[.94,.13],[.66,.045],[.34,.008],[0,0]],lean:[[.70,0],[1.18,.04],[2.52,.44],[2.78,.56],[2.95,.68],[3.15,1.02],[3.40,1.72]],high:.50,leaf,bog:[4.81],notch:[3.5,5.7,.42],led:[1.34,.19,2.73,-.03],signs:[],Rd:[DR(2.18,3.14,1)],Ld:[DR(2.18,3.14,1)],
  a:{L:6.3,k:null,W:[W(1.08,1.84,1.30,2.30,.13),W(3.52,5.86,1.24,2.28,.17)],D:[DR(2.18,3.14,1)],bog:[4.81]},s:{L:4.6,k:one,W:[W(.46,1.30,.96,2.28,.17),W(3.30,4.14,.96,2.28,.17)],D:[DR(1.65,2.95,2)],leaf,whole:true,bog:[]},m:{L:3.1,k:one,W:[W(.42,2.68,1.24,2.28,.17)],D:[],leaf,bog:[1.55]}};
TEN.a.k=TEN.k;TEN.s.Rd=TEN.s.Ld=TEN.s.D;
export const CHAIN=['a','s','m','s','m','s','z'];
// width of the body by height, and how far behind the tip the front is
export const PS=[[.32,1.24],[.55,1.30],[.80,1.32],[2.66,1.32],[2.78,1.29],[3.40,1.00]];
export const front10=(x,y)=>{const p=TEN.plan;x=Math.min(1.2,Math.abs(x));let d=p[0][1];for(let i=p.length-1;i>0;i--)if(x>=p[i][0]&&x<=p[i-1][0]){d=lerp(p[i][1],p[i-1][1],(x-p[i][0])/(p[i-1][0]-p[i][0]));break}return d+pl(TEN.lean,y)*(1-.45*(x/1.2)**2)};
// a point d metres behind the nose: which section it is on, and how far into it (from its own front end)
export const partAt=d=>{let a=0;for(const n of CHAIN){const L=TEN[n=='z'?'a':n].L;if(d<a+L+GAP/2||n=='z')return{n,d:n=='z'?L-(d-a):d-a,L};a+=L+GAP}};
// how far off the middle you can step there: into a doorway, around the open door sections, or just the aisle between the benches
export const reachTen=(g,d)=>{const q=partAt(d);if(q.n=='s')return q.d<.25||q.d>q.L-.25?.52:.86;if(q.n=='m')return .30;return q.d<3.35&&q.d>2.1?.90:.30};
