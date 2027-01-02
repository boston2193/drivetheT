// The screen both Green Line pages share: laid out exactly like the Red Line's (index.html), with its pause card holding the stops, the trolleys and the ways to get off and look around.
import{fill}from'../options.js';import{IN,setDir}from'../flip.js';
const walk=document.body.dataset.walk!=null,mine=document.body.dataset.branch,h=document.getElementById('hud');
h.innerHTML=`<div id="trip" class="panel"><div id="nextLab">Next stop</div><div id="next"></div><span id="dist"></span></div>
<div id="speed" class="panel"><div><div id="mph">0</div><small>mph</small></div><div id="limBox"><div id="lim">25</div><small>limit</small></div></div><div id="ahead"></div>
<div id="sky" role="group" aria-label="Weather"><button data-time="morning" aria-pressed="false">Morning</button><button data-time="day" aria-pressed="true">Midday</button><button data-time="sunset" aria-pressed="false">Sunset</button><button data-time="night" aria-pressed="false">Night</button><select data-wxs aria-label="Weather"></select></div>
<div id="btns"><button id="doorBtn" data-act="both">Doors</button><button data-act="cam">Camera</button><button data-act="wide">Door view</button><button data-act="gong">Gong</button><button data-act="horn">Horn</button><button id="autoBtn" data-act="auto" aria-pressed="false">Drive for me</button><button data-act="eb">Emergency brake</button><button data-act="pause">Pause</button></div>
<div id="lever" class="panel"><button data-act="down" aria-label="More brake">Brake</button><div id="ticks" aria-hidden="true">${[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(n=>`<i data-n="${n}"></i>`).join('')}</div><button data-act="up" aria-label="More power">Power</button><span id="notch"></span></div>
<div id="tip" hidden></div><p id="cap" role="status"></p><p id="msg" role="status"></p>`;
h.insertAdjacentHTML('afterend',`<section id="pause" class="card" hidden><h2>Paused</h2><div class="row"><button class="big" id="resume">Keep driving</button><button id="restart">Start over</button><button id="swap" aria-expanded="false" aria-controls="swapTo">Switch branch</button><button id="toMenu">Main menu</button></div>
<div id="swapTo" class="row" role="group" aria-label="Switch branch" hidden>${[['B','Boston College','bline'],['C','Cleveland Circle','beacon'],['D','Riverside','dline'],['E','Heath Street','eline']].map(([b,to,f])=>b==mine?`<button disabled aria-current="true"><b>${b}</b> You are here</button>`:`<a class="link" href="${f}.html?go=1"><b>${b}</b> ${to}</a>`).join('')}</div><p data-closed class="shutp" hidden><span></span><button data-reopen>Reset the line</button></p>
<div data-options="help"></div><div data-options="doors"></div><div data-options="pa"></div><div data-options="marks"></div><div><h3>Direction</h3><div class="seg" role="group" aria-label="Direction"><button data-way="out" aria-pressed="${!IN}">Outbound</button><button data-way="in" aria-pressed="${IN}">Inbound</button></div><small>Changing it starts a new ride.</small></div>
<div><h3>Your trolley</h3><div class="row" id="kinds" role="group" aria-label="Your trolley"></div></div>
<div class="around"><h3>Get off and look around</h3><div class="row"><button data-view="ride" aria-pressed="true">Stay on the trolley</button>${walk?'<button data-view="walk" aria-pressed="false">Walk the street</button>':''}<button data-view="fly" aria-pressed="false">Fly over the line</button></div></div>
<nav aria-label="Jump to a stop"><h3>Jump to a stop</h3><div id="stops"></div></nav>
<details><summary>Controls</summary><dl class="keys">${[['W / S','go / slow down'],['A','let the trolley drive itself'],['K','ACK: silence the overspeed alarm (full manual)'],['T','P.A.: announce the stop'],['C','cab, passenger seat<span class="around">, outside</span>'],['Arrows','walk around, in the passenger view'],['L','lean out of the window'],['V','door view on or off, at a stop'],['G','gong'],['H','horn'],['Mouse','drag to look, drag the controller, press the cab buttons'],['F','defroster'],['R','rain on or off'],['N','snow on or off'],['M','sound on or off'],['P','pause']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></details>
<details class="keysec"><summary>Your own keys</summary><div data-options="keys"></div></details></section><p id="nope" role="status" hidden></p>`);

if(!document.querySelector('link[href="options.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='options.css';document.head.append(l)}
fill();

document.getElementById('pause').addEventListener('click',e=>{const w=e.target.closest('[data-way]')?.dataset.way;if(w)setDir(w)});
// the ride's own place in the browser's history is taken over by the menu, so Back cannot start it again
document.getElementById('swap').onclick=e=>{const o=document.getElementById('swapTo');o.hidden=!o.hidden;e.currentTarget.setAttribute('aria-expanded',!o.hidden);if(!o.hidden)o.querySelector('a').focus()};
document.getElementById('toMenu').onclick=()=>location.replace('./#green');
