import{loft}from'../geo.js';import{pipe}from'../stationlooks.js';
// Shawmut, the only station of the branch under the ground, after photographs: walls of big cream yellow tiles over a black base, a red band with the name and a white one below it, a line of tubes above;
// a low ceiling of dull metal planks over each platform with a bright edge towards the track; black ribs over the tracks; and square grey pillars on a dark parapet between them.
export const EDGE=2.30,LOW=3.98;
export function*shawmut({a,z,d,b,sg,board,wall,at,L,far,track,r,sep,XO}){
  const H=d.H,N='SHAWMUT',busy=(g,s,w=1.4)=>XO.some(e=>e.g==g&&Math.abs(s-e.s)<e.w/2+w);
  for(const g of[1,-1]){const e=s=>g>0?d.R:L(s),X=(s,o)=>g>0?o:far(s)-o;
    wall(g,1.1,LOW,'sq',{uv:.44,col:[1.16,1.0,.58]});wall(g,1.1,1.42,'dark',{off:.02,col:[.55,.55,.55]});wall(g,2.96,3.34,'red',{off:.03});wall(g,2.66,2.96,'prop',{off:.028,col:[.80,.79,.74]});wall(g,3.34,3.42,'prop',{off:.05,col:[.62,.62,.60]});yield;
    // the planks, a gap between every two, and the box at the edge with its light
    const low=s=>{const q=[];for(let i=0;i<=5;i++)q.push([X(s,EDGE+(d.R-EDGE)*i/5),LOW]);return g>0?q.reverse():q};loft(b('ceil'),track,low,a,z,1.7,{uv:.3,col:[.60,.53,.44]});let n=0;for(let s=a+.4;s<z;s+=.40){b('dark').box(d.R-EDGE,.012,.035,at(s,X(s,(d.R+EDGE)/2),LOW-.003),[.35,.32,.28]);if(++n%40==0)yield}
    loft(b('prop'),track,s=>{const q=[[X(s,EDGE),H-.02],[X(s,EDGE),LOW-.10],[X(s,EDGE+.30),LOW-.10],[X(s,EDGE+.30),LOW+.01]];return g>0?q.reverse():q},a,z,2,{col:[.52,.50,.46]});yield;
    for(let s=a+7,i=0;s<z-5;s+=9.2,i++){if(busy(g,s,1.5))continue;board(N,s,e(s)-g*.05,3.15,2.3,.33,g)}
    for(let s=a+11.6,i=0;s<z-6;s+=9.2,i++){if(busy(g,s,1.3))continue;if(i%4==1)board('panel|Shawmut|'+(g>0?'OUTBOUND  TO ASHMONT':'INBOUND  TO ALEWIFE'),s,e(s)-g*.05,2.02,1.62,1.19,g);else{const q=(i+(g>0?0:1))%6/6;for(const w of[-.58,.58])board('poster',s+w,e(s)-g*.04,2.02,.9,.92,g,q,q+1/6)}}
    for(const s of[a+19,z-24,a+52])if(!busy(g,s,0)){const l=X(s,3.45),Y=3.52,w=1.9,h=.43,key='plate|SHAWMUT|'+(g>0?'OUTBOUND - ASHMONT':'INBOUND - ALEWIFE');b('dark').box(w+.07,h+.07,.09,at(s,l,Y),[.5,.5,.5]);for(const f of[1,-1]){const q=at(s-f*.05,l,Y,f>0?0:Math.PI),e=q.elements,P=(x,y)=>[e[0]*x+e[4]*y+e[12],e[1]*x+e[5]*y+e[13],e[2]*x+e[6]*y+e[14]];sg(key).quad(P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2),[0,0,1,0,1,1,0,1])}}yield;
    for(let s=a+9.5,i=0;s<z-8;s+=18.4,i++){if(busy(g,s,1.4))continue;const l=e(s)-g*.42;for(let k=0;k<5;k++)b('steel').box(.07,.03,2.3,at(s,l-.17+k*.085,1.165+.46));for(let k=0;k<4;k++)b('steel').box(.03,.07,2.3,at(s,l+g*.24,1.165+.56+k*.10));for(const u of[-1,0,1])b('steel').box(.40,.44,.05,at(s+u,l,1.165+.22),[.7,.7,.72])}
    for(const s of[a+27,z-33])if(!busy(g,s,.5)){b('steel').box(.24,1.5,.30,at(s,e(s)-g*.16,1.165+.95),[.75,.76,.78]);b('prop').box(.012,.20,.20,at(s,e(s)-g*.29,1.165+1.35),[.10,.25,.9])}
    // a darker row of tiles across the floor every few metres
    for(let s=a+3;s<z;s+=5.44)b('quarry').box(d.R-2.3,.008,.16,at(s,X(s,(d.R+2.3)/2),1.166),[.55,.5,.5],.85)}
  // over the tracks nothing but black ribs and a few pipes
  for(let s=a+.8,n=0;s<z;s+=1.6){const w=sep(s)+2*EDGE-.1;b('ceil').box(w,.36,.24,at(s,far(s)/2,H-.17),[.17,.16,.145]);if(++n%16==0)yield}
  for(const[o,y,q,t]of[[1.1,H-.42,.06,[.34,.32,.29]],[-1.0,H-.40,.045,[.42,.20,.13]],[.35,H-.40,.03,[.2,.19,.18]]])pipe(b('prop'),track,s=>far(s)/2+o,y,q,a,z,t);yield;
  // the parapet between the tracks, open every few pillars, and the pillars
  for(let s=a+1.6,i=0;s+3.2<z;s+=3.2,i++){const c=s+1.6;if(i%5!=3)b('wall').box(.42,1.72,3.2,at(c,far(c)/2,.32),[.24,.24,.25],.3);b('ceil').box(.46,H+.5,.46,at(s,far(s)/2,(H-.5)/2),[1.32,1.32,1.30],.4);if(i%3==0)for(const g of[1,-1])board('DANGER THIRD RAIL',c,far(c)/2+g*.225,.86,1.1,.17,-g);if(i%8==7)yield}yield}
