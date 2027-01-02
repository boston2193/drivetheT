// The paint on the planes. Airlines that do not exist, though anybody who has waited at Logan will think of one: the names and the signs on the tails are our own.
// n: the name, ink: its color, c1/c2: the two house colors, base/belly: the body, tip: wingtips, eng: engines, f: how the name is set [weight, size, where (0 spine, 1 belly), how far back, font], body(g,W,Y): more paint on the body,
// tail(g,w,h): the fin, drawn in meters, x to the back and y up, w long and h high
const SANS='"Helvetica Neue",Arial,sans-serif',SERIF='Georgia,"Times New Roman",serif',ROUND='"Arial Rounded MT Bold","Trebuchet MS",sans-serif';
const fill=(g,c,p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>q.length==2?g[i?'lineTo':'moveTo'](...q):g.quadraticCurveTo(...q));g.closePath();g.fill()},all=(g,c,w,h)=>{g.fillStyle=c;g.fillRect(-1,-1,w+2,h+2)},disc=(g,c,x,y,a,b=a,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const wave=(g,c,w,y0,y1,a,k=0)=>{const p=[];for(let i=0;i<=24;i++)p.push([w*i/24,y0+a*Math.sin(i/24*5+k)]);for(let i=24;i>=0;i--)p.push([w*i/24,y1+a*Math.sin(i/24*5+k)]);fill(g,c,p)};
const back=(g,c,W,Y,a,b,s=0)=>fill(g,c,[[W*a,Y(0)],[W*(a+b)/2+s,Y(.5),W*b,Y(1)],[W,Y(1)],[W,Y(0)]]);
export const JETS=[
{n:'jetblah',ink:'#12357a',c1:'#12357a',c2:'#5fa8e0',base:'#f6f7f8',belly:'#f0f2f4',eng:'#12357a',f:[700,36,.335,0,ROUND],body:(g,W,Y)=>back(g,'#12357a',W,Y,.86,.80),
 tail(g,w,h){all(g,'#12357a',w,h);const C=['#1f55ad','#5fa8e0','#2f74c8','#0d2860','#9ccbf0'];for(let i=0;i<9;i++)for(let j=0;j<8;j++){const k=(i*7+j*5+i*j)%9;if(k>6)continue;g.fillStyle=C[k%5];g.beginPath();g.roundRect(i*w/9+.1,j*h/8+.08,w/9-.22,h/8-.18,.22);g.fill()}}},
{n:'DALTA',ink:'#14284f',c1:'#14284f',c2:'#c31f33',base:'#f7f7f8',belly:'#14284f',at:.80,eng:'#f2f3f4',f:[800,36,.34,0,SANS],
 tail(g,w,h){all(g,'#14284f',w,h);fill(g,'#c31f33',[[0,h*.12],[w*.52,h*.72],[w,h*.40],[w,-1],[0,-1]]);fill(g,'#8e1526',[[w*.52,h*.72],[w,h*.40],[w,-1],[w*.62,-1]]);/* three wedges, pointing the wrong way */fill(g,'#f4f4f5',[[w*.44,h*.60],[w*.66,h*.60],[w*.55,h*.30]]);fill(g,'#14284f',[[w*.51,h*.55],[w*.59,h*.55],[w*.55,h*.43]])}},
{n:"AMERICAN'T",ink:'#3b4a5a',c1:'#23497e',c2:'#b3262e',base:'#cfd4d8',belly:'#b4babf',eng:'#c3c9ce',f:[500,33,.335,0,SANS],
 tail(g,w,h){all(g,'#e9ecee',w,h);for(let i=0;i<11;i++)wave(g,i%2?'#e9ecee':i<6?'#b3262e':'#23497e',w,h*(i/11),h*((i+1)/11)+.02,.34,.6);fill(g,'#8fa3b5',[[w*.30,-1],[w*.62,h*.30],[w*.52,h*.02]])}},
{n:'UNTIED',ink:'#16335f',c1:'#16457f',c2:'#4c9bd8',base:'#f4f5f6',belly:'#8d969e',stripe:'#16457f',eng:'#16457f',f:[600,34,.335,0,SANS],body:(g,W,Y)=>{g.strokeStyle='#16457f';g.lineWidth=5;g.beginPath();g.moveTo(W*.08,Y(.72));g.quadraticCurveTo(W*.55,Y(.80),W*.82,Y(.30));g.stroke();back(g,'#16457f',W,Y,.88,.80)},
 tail(g,w,h){all(g,'#16457f',w,h);g.strokeStyle='#6fb1e6';g.lineWidth=.17;const x=w*.62,y=h*.36,r=h*.52;/* a ball of string that is coming undone */for(const k of[1,.66,.28]){g.beginPath();g.ellipse(x,y,r*k,r,.35,0,5.6);g.stroke()}for(const k of[-.5,0,.5]){g.beginPath();g.ellipse(x,y+r*k,r*Math.sqrt(1-k*k),r*.16,.35,.3,6.1);g.stroke()}g.beginPath();g.moveTo(x-r*.9,y-r*.3);g.bezierCurveTo(x-r*1.7,y-r*.9,x-r*1.2,y+r*.5,x-r*1.9,y+r*.2);g.stroke()}},
{n:'Southish',ink:'#ffffff',c1:'#2b4aa8',c2:'#f5b324',base:'#2b4aa8',belly:'#c8323a',at:.80,stripe:'#f5b324',eng:'#2b4aa8',tip:'#f5b324',f:[800,64,.56,.17,SANS],body:(g,W,Y)=>{back(g,'#f5b324',W,Y,.80,.70);back(g,'#d8412f',W,Y,.835,.735);back(g,'#2b4aa8',W,Y,.87,.77)},
 tail(g,w,h){all(g,'#2b4aa8',w,h);['#f5b324','#ee7a2b','#d8412f'].forEach((c,i)=>{const a=w*(.10+i*.13);fill(g,c,[[a,-1],[a+w*.50,h+1],[a+w*.63,h+1],[a+w*.13,-1]])})}},
{n:'spirited',ink:'#17181a',c1:'#f6dc1f',c2:'#17181a',base:'#f6dc1f',belly:'#f6dc1f',eng:'#f6dc1f',f:[800,74,.60,.20,'"Chalkboard SE","Comic Sans MS",sans-serif'],
 tail(g,w,h){all(g,'#f6dc1f',w,h);g.strokeStyle='#17181a';g.lineWidth=.13;for(let i=0;i<9;i++){g.beginPath();g.moveTo(w*(.12+i*.10),-.2);g.lineTo(w*(.12+i*.10)+w*.30,h*.55);g.stroke()}fill(g,'#17181a',[[w*.60,h*.60],[w*.72,h*.90],[w*.84,h*.60],[w*.70,h*.66]])}},
{n:'Almost Alaska',ink:'#0c3050',c1:'#0c3050',c2:'#2fa08f',base:'#f7f8f8',belly:'#f1f3f4',eng:'#0c3050',f:[700,35,.335,0,'"Trebuchet MS",sans-serif'],body:(g,W,Y)=>{back(g,'#8fd0c0',W,Y,.76,.60,-20);back(g,'#2fa08f',W,Y,.80,.66,-14);back(g,'#0c3050',W,Y,.84,.72,-8)},
 tail(g,w,h){all(g,'#0c3050',w,h);/* a puffin with its hood up */const x=w*.70,y=h*.42;disc(g,'#dfe9ec',x,y,h*.40,h*.44);disc(g,'#0c3050',x,y,h*.32,h*.36);disc(g,'#f3f6f7',x-.15,y-.1,h*.23,h*.25);disc(g,'#0c3050',x-.45,y+.25,.17);fill(g,'#ef7f2e',[[x-.55,y+.05],[x-h*.46,y-.35],[x-.45,y-.75]]);disc(g,'#2fa08f',x+.1,y-h*.50,h*.36,h*.10)}}];
export const WIDES=[
{n:'BRITISH AIRWAITS',ink:'#173468',c1:'#173468',c2:'#c22a34',base:'#f5f6f7',belly:'#173468',at:.62,stripe:'#173468',eng:'#173468',f:[500,30,.34,0,SERIF],
 tail(g,w,h){all(g,'#f4f5f6',w,h);wave(g,'#173468',w,-1,h*.26,.9,.2);wave(g,'#c22a34',w,h*.36,h*.52,.9,.2);wave(g,'#c22a34',w,h*.80,h*.90,.7,2.2);fill(g,'#173468',[[w*.20,h*.55],[w*.75,h*.62,w,h*.95],[w,h*.60],[w*.7,h*.48,w*.20,h*.55]])}},
{n:'Lufthonka',ink:'#14234a',c1:'#14234a',c2:'#e8a820',base:'#f6f7f7',belly:'#eef0f1',eng:'#e6e9eb',f:[700,33,.335,0,SANS],body:(g,W,Y)=>back(g,'#14234a',W,Y,.84,.78),
 tail(g,w,h){all(g,'#14234a',w,h);const x=w*.70,y=h*.42;g.strokeStyle='#f1f3f5';g.lineWidth=.16;g.beginPath();g.arc(x,y,h*.34,0,7);g.stroke();/* a goose, mid-honk */fill(g,'#f1f3f5',[[x-h*.25,y+h*.20],[x-h*.20,y+h*.25],[x-h*.13,y+h*.20],[x-h*.10,y-h*.02],[x+h*.02,y-h*.04,x+h*.27,y+h*.06],[x+h*.20,y-h*.18],[x-h*.02,y-h*.22],[x-h*.20,y-h*.20,x-h*.19,y+h*.15]])}},
{n:'Air Lingers',ink:'#0a5f5c',c1:'#0d6e64',c2:'#79b93c',base:'#f7f8f7',belly:'#f1f3f2',eng:'#f1f3f2',tip:'#0d6e64',f:[600,38,.34,0,SERIF],body:(g,W,Y)=>back(g,'#0d6e64',W,Y,.88,.80),
 tail(g,w,h){all(g,'#0d6e64',w,h);const x=w*.68,y=h*.44,q=h*.15;/* four leaves: luckier, and no help at all */for(let i=0;i<4;i++){const a=.785+i*1.571;for(const e of[-.42,.42])disc(g,'#8ccf47',x+Math.cos(a+e)*q*1.25,y+Math.sin(a+e)*q*1.25,q*.72)}g.strokeStyle='#8ccf47';g.lineWidth=.22;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.3,y-h*.22,x+.9,y-h*.36);g.stroke()}},
{n:'EMIRATISH',ink:'#b08a3c',c1:'#c8272d',c2:'#b08a3c',base:'#f8f7f4',belly:'#f3f1ec',eng:'#f3f1ec',f:[600,38,.335,0,SERIF],
 tail(g,w,h){all(g,'#f8f7f4',w,h);wave(g,'#c8272d',w,-1,h*.20,.7,1);wave(g,'#1d1f20',w,h*.25,h*.44,.8,1.1);wave(g,'#0e7a48',w,h*.66,h*.90,.8,1.3)}}];
export const PROPS=[
{n:'Cape Err',ink:'#1f4f93',c1:'#1f4f93',c2:'#5aa9dc',base:'#f7f8f8',belly:'#f0f2f3',stripe:'#1f4f93',eng:'#f0f2f3',f:[700,40,.335,0,SANS],tail(g,w,h){all(g,'#1f4f93',w,h);wave(g,'#5aa9dc',w,h*.18,h*.34,.12,1);wave(g,'#f4f6f7',w,h*.44,h*.54,.12,1)}},
{n:'CAPE, WEATHER PERMITTING',ink:'#1d4e89',c1:'#1d4e89',c2:'#f0b429',base:'#f6f6f4',belly:'#a9afb5',stripe:'#f0b429',eng:'#1d4e89',f:[800,30,.33,0,SANS],tail(g,w,h){all(g,'#1d4e89',w,h);fill(g,'#f0b429',[[0,h*.8],[w,h*.8],[w,h+1],[0,h+1]])}}];
// the ones with four engines: once in a while, and always worth looking up for
export const JUMBOS=[WIDES[0],WIDES[1],
{n:'CARGOLOOSE',ink:'#c0202c',c1:'#c0202c',c2:'#4a5156',base:'#eceeef',belly:'#d9dcde',eng:'#e4e7e9',tip:'#c0202c',f:[900,44,.36,.02,SANS],
 tail(g,w,h){all(g,'#eceeef',w,h);/* three boxes, one of them already on its way */g.lineWidth=.30;g.strokeStyle='#c0202c';const q=h*.17;for(const[x,y,a]of[[w*.58,h*.24,0],[w*.74,h*.46,.1],[w*.90,h*.80,.55]]){g.save();g.translate(x,y);g.rotate(a);g.strokeRect(-q/2,-q/2,q,q);g.restore()}}}];
