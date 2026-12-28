// Dev helper: lists every tunnel sign and door of a line. On either page: (await import('/tools/waytest.js')).list(which)
import{wayOuts,redWays}from'../js/exitsign.js';import{PLAT}from'../js/tunnel.js';import{DEEP}from'../js/green/gtrack.js';
export const list=(red,end=4690)=>{const W=red?redWays(PLAT):wayOuts(DEEP.map(([n,s,,h])=>[n,s-h,s+h]),['WESTBOUND','EASTBOUND'],{end,only:/Copley|Hynes/});return JSON.stringify({exits:W.E.map(e=>e.n+' '+Math.round(e.a)),right:W.spots(0,1e5,1).map(Math.round),left:W.spots(0,1e5,-1).map(Math.round)})};
