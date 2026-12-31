// The announcement, as you actually hear it: somebody talking fast into a bad microphone. No words, only the right number of syllables.
// The operators of the 1700s and 1500s have no recorded voice, so this is theirs. Next = "next stop" and the name, here = the name and "this is a Red Line train to Ashmont" (or Alewife), shut = "the doors are closing, please stand clear". A capital is a stressed syllable, the letter is the shape of the mouth, and a dot is a tiny breath.
const NAME={Davis:'A.i',Alewife:'E.aI',Porter:'Oa.Ea',Harvard:'Aa',Central:'Eo',Kendall:'Ea.eAI',Charles:'A.eIE',Park:'AI',Downtown:'Au.OI',South:'UEa',Broadway:'Oe',Andrew:'A.U',JFK:'Ae.E.UA',Savin:'A.i.I',Fields:'I.O.e',Shawmut:'O.u',Ashmont:'A.O',NorthQ:'O.I.i',Wollaston:'U.a.e',QuincyC:'I.i.E.e',QuincyA:'I.i.A.e',Braintree:'Eu.I',/* the Orange Line's 1200s */Wellington:'E.iA',Assembly:'aE.i',Sullivan:'A.iA.Ea',Community:'oUii.A.e',North:'O.Eo',Haymarket:'E.a.e',State:'E',Chinatown:'Ai.au',Tufts:'A.E.ioE.e',Back:'A.E',Massachusetts:'aaUe.Aeu'},END={Ashmont:'Ao',Braintree:'Eu.I',Alewife:'Aa.I','Forest Hills':'O.e.I'};
const line=(k,what,to)=>what=='shut'?'aOa.Oi.IaE':what=='remind'?['IE.aou.Ea.oIi.aE','eO.iOi.o.aAi','OAe.a.oUIa.iE.oA'][Math.random()*3|0]:!NAME[k]?'':what=='here'?NAME[k]+'...iIa.EIa.u'+(END[to]||''):'eO.'+NAME[k];
const MOUTH={a:[690,1180],e:[540,1720],i:[330,2150],o:[560,900],u:[370,1020]};
export function mumbled(rate,k,what='next',to='',rnd=Math.random){
  const w=line(k,what,to);if(!w)return null;const S=[],pace=.93+rnd()*.14,base=112+rnd()*14;let t=.03;
  for(let i=0;i<w.length;i++){const ch=w[i];if(ch=='.'){t+=.035*pace;continue}const big=ch<'a',v=MOUTH[ch.toLowerCase()],last=i==w.length-1,d=((big?.142:.104)+rnd()*.016+(last?.05:0))*pace;
    S.push({t,d,big,f1:v[0]*(.95+rnd()*.1),f2:v[1]*(.95+rnd()*.1),hiss:rnd()<.55?.10+rnd()*.12:0});t+=d}
  const n=Math.ceil((t+.12)*rate),out=new Float32Array(n),r=[[0,0],[0,0],[0,0]],span=t;let ph=0,f1=400,f2=1300,amp=0,air=0,s=0,wob=0;
  for(let i=0;i<n;i++){const x=i/rate;while(s<S.length-1&&x>=S[s+1].t)s++;const y=S[s],u=(x-y.t)/y.d,on=u>=.16&&u<.90&&x>=y.t;
    // the mouth closes between syllables, which is most of what makes a noise sound like talking
    const shut=u<.2||u>.86,k1=1-Math.exp(-1/(rate*.012)),k2=1-Math.exp(-1/(rate*(on?.010:.007)));f1+=((shut?250:y.f1)-f1)*k1;f2+=((shut?(y.f2+1300)/2:y.f2)-f2)*k1;amp+=((on?(y.big?1:.74):0)-amp)*k2;air+=((u>=0&&u<.15?y.hiss:0)-air)*k2;
    if(i%64==0)wob+=((rnd()-.5)*9-wob)*.12;const hz=(base*(1.13-.30*x/span)+(y.big?15*Math.sin(Math.PI*Math.min(1,Math.max(0,u))):0)+wob);ph=(ph+hz/rate)%1;
    // vocal cords: open slowly, snap shut
    const g=ph<.58?Math.sin(Math.PI*ph/.58)*.5:ph<.64?-(1-(ph-.58)/.06)*1.6:0;let e=g*amp+(rnd()*2-1)*(air+.03*amp);
    const F=[f1,f2,2500],B=[80,120,190];let o=0;for(let j=0;j<3;j++){const R=Math.exp(-Math.PI*B[j]/rate),c=2*R*Math.cos(2*Math.PI*F[j]/rate),q=e*(1-R)*2+c*r[j][0]-R*R*r[j][1];r[j][1]=r[j][0];r[j][0]=q;o+=q*[1,.75,.3][j]}
    out[i]=o}
  // every syllable gets its say: an open "ah" would otherwise drown the short ones beside it
  const lift=S.map((q,j)=>{const a=q.t*rate|0,b=Math.min(n,a+q.d*rate|0);let m=1e-6;for(let i=a;i<b;i++)m=Math.max(m,Math.abs(out[i]));return(q.big?.85:.62)/m});let gn=lift[0];s=0;for(let i=0;i<n;i++){while(s<S.length-1&&i/rate>=S[s+1].t)s++;gn+=(lift[s]-gn)*(1-Math.exp(-1/(rate*.004)));out[i]=Math.max(-.95,Math.min(.95,out[i]*gn))}
  return{data:out,len:n/rate,at:S.map(q=>q.t),talk:span}}
