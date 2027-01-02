// The eleven stops of the C branch, each platform with its own place, length and width.
// Rebuilt stops follow the MBTA's 2026 construction drawings; St. Mary's, Coolidge Corner, Washington Square and Cleveland Circle were measured on satellite pictures.
// Most rebuilt stops had no shelter yet in December 2026 and the real ones may differ, so theirs wait under `later` (places from the drawings): rename to `sh` to put one up.
// s = metres along the outbound track. wa..wb whole platform with its sloped ends, a..b the raised part, W width. o = outbound side (right), i = inbound side (left).
import{COMM}from'./bstops.js';import{W,C,B}from'./way.js';import{clamp}from './core.js';
export const CC0=W.cc0; // from here on the tracks run in the pavement of Cleveland Circle
const z=(wa,a,b,wb,W,o={})=>({wa,a,b,wb,W,sh:[],...o}),path=(wa,wb,W)=>({wa,a:wa,b:wa,wb,W,flat:true,sh:[]}),N=2.29;
const BEACON=[
  {k:'St. Mary',old:1,floor:'plat',lamp:'lantern',x:[533.8],o:[z(464,466,530,532,5.6,{sh:[['seam',517,5.2]],eink:509,bench:[476,484,500]})],i:[z(464,466,530,532,3.8,{sh:[['seam',471,8.6]],eink:478,bench:[482,488,506]})]},
  {k:'Hawes',lamp:'led',x:[818,884.5],o:[z(819.5,835,877.5,883,N,{eink:861,bench:[848,868]})],i:[z(819.5,827,870,883,N,{eink:851,bench:[840,860]})]},
  {k:'Saint Paul',lamp:'led',x:[1279.3,1336],o:[z(1280.8,1284.5,1327,1334.6,N,{later:[['new',1305,5.4]],eink:1311,bench:[1294,1318]})],i:[z(1280.8,1288,1330,1334.6,N,{later:[['new',1300,3.6],['new',1311,3.6]],eink:1305.6,bench:[1320]})]},
  {k:'Coolidge',old:1,floor:'concrete',tint:[.56,.56,.58],lamp:'lantern',x:[1622.4,1697.2,1730],o:[z(1624,1626,1692,1695.4,4.3,{sh:[['house',1656,13.4]],eink:1667,bench:[1676,1683]})],i:[z(1731.8,1734,1798,1800,4.1,{sh:[['house',1752,13.4]],eink:1763,bench:[1772,1780,1788]})]},
  {k:'Summit',lamp:'led',x:[2098.4,2181.6],o:[z(2100,2130,2173,2180,N,{later:[['new',2146,3.6]],eink:2151,bench:[2160]})],i:[z(2100,2120.6,2163,2180,N,{later:[['new',2136,5.4]],eink:2142,bench:[2152]})]},
  {k:'Brandon',lamp:'led',x:[2360.5,2416.8,2563],o:[z(2362,2368,2411,2415.2,N,{later:[['new',2384,5.4]],eink:2390,bench:[2376,2399]}),path(2418.4,2561.4,1.5)],i:[z(2362,2368.5,2411,2415.2,N,{later:[['new',2394,5.4]],eink:2387.5,bench:[2378,2403]}),path(2418.4,2561.4,1.5)]},
  {k:'Washington',old:1,floor:'plat',lamp:'lantern',x:[2913.4],o:[z(2850,2852,2909,2911.6,3.4,{sh:[['seam',2885,8]],eink:2892,bench:[2866,2874,2899]})],i:[z(2860,2862,2909,2911.6,3.4,{sh:[['seam',2877,8]],eink:2884,bench:[2892,2900]})]},
  {k:'Tappan',lamp:'led',x:[3168.6,3229],o:[z(3170.2,3173.5,3216,3227.4,N,{later:[['new',3184,3.6],['new',3203,3.6]],eink:3193,bench:[3190,3210]})],i:[z(3170.2,3173.5,3216,3227.4,N,{later:[['new',3181,3.6],['new',3194,3.6],['new',3207,3.6]],eink:3187.5,bench:[3200]})]},
  {k:'Dean',lamp:'led',x:[3511,3576],o:[z(3512.6,3521,3564,3574.4,N,{later:[['new',3544,3.6]],eink:3548.5,bench:[3534,3556]})],i:[z(3512.6,3526,3568.6,3574.4,N,{later:[['new',3541,5.4]],eink:3547,bench:[3558]})]},
  {k:'Englewood',lamp:'led',x:[3692.5,3751],o:[z(3783,3792,3835,3846,N,{later:[['new',3807,3.6]],eink:3811.5,bench:[3820]})],i:[z(3694.1,3699.5,3742,3749.4,N,{later:[['new',3718,5.4]],eink:3724,bench:[3732]})]},
  {k:'Cleveland',old:1,floor:'concrete',lamp:'globe',jersey:1,x:[4072.4,4128],o:[z(4074,4075.5,4125.5,4126.6,2.7,{eink:4095,bench:[4083,4108]})],i:[z(4074,4075.5,4125.5,4126.6,2.5,{sh:[['seam',4099,7]],eink:4106,bench:[4088,4115]})]}];
// The E: measured on the city's survey and on pictures (game metres less 3360). From Brigham Circle on there are no platforms: you board from the road, if the cars let you.
const HUNT=[
  {k:'Northeastern',old:1,floor:'concrete',lamp:'led',x:[505,644],o:[z(506,509,638,641,3.3,{sh:[['seam',584.5,9],['seam',606,8]],eink:596,bench:[530,548,566,621]})],i:[z(503,506,636,639,4.3,{sh:[['seam',533,8],['seam',556.5,9]],eink:545,bench:[517,574,592,610]})]},
  {k:'Museum',old:1,floor:'concrete',lamp:'led',x:[1022,1113],o:[z(1033,1036,1108,1111,3.1,{sh:[['seam',1058,9],['seam',1080.5,9]],eink:1069,bench:[1044,1094]})],i:[z(1024,1027,1098,1101,3.2,{sh:[['seam',1051.5,9],['seam',1073.5,9]],eink:1062.5,bench:[1036,1088]})]},
  {k:'Longwood',old:1,floor:'concrete',lamp:'led',x:[1446.4,1537.6],o:[z(1448,1451,1533,1536,2.7,{sh:[['seam',1481,9],['seam',1502,5.4]],eink:1492,bench:[1462,1516]})],i:[z(1448,1451,1533,1536,3.2,{sh:[['seam',1485.5,9],['seam',1510,8.4]],eink:1497,bench:[1464,1523]})]},
  {k:'Brigham',old:1,floor:'concrete',lamp:'led',x:[1794.4,1875],o:[z(1878,1881,1958,1961,2.4,{sh:[['seam',1929.5,9]],eink:1917,bench:[1892,1904,1944]})],i:[z(1796,1799,1869,1872,2.0,{sh:[['seam',1825.5,9],['seam',1848,8.4]],eink:1837,bench:[1810,1861]})]}];
export const STOPS=C?BEACON:B?COMM:HUNT;
export const E0=g=>g>0?1.56:4.66;
// the platform or paved walkway at s on side g, if there is one
export const platAt=(s,g,pad=0)=>{for(const q of STOPS)for(const p of g>0?q.o:q.i)if(s>p.wa-pad&&s<p.wb+pad)return p;return null};
// THE stop point of each trolley: so far back that the FIRST CAR STOP HERE post (12 m on, js/green/stops.js) still stands beside the platform and the front door opens onto its level part.
// stops = [name, outbound, inbound], put right in place (players drove past South Street and Chestnut Hill Avenue, 1 Jan 2027)
export const settleStops=stops=>{for(const q of stops){const o=platAt(q[1]-4,1)||platAt(q[1]-14,1),i=platAt(q[2]+4,-1)||platAt(q[2]+14,-1);if(o&&!o.flat)q[1]=Math.min(q[1],Math.min(o.wb-2.5,o.b+1)-12);if(i&&!i.flat)q[2]=Math.max(q[2],Math.max(i.wa+2.5,i.a-1)+12)}return stops};
export const backOf=(p,g,kerb)=>clamp(kerb-.22,E0(g)+1.35,E0(g)+p.W);
// height above the track bed: sloping ends, level middle
export const rise=(p,s)=>p.flat?.13:p.bare?.13+.07*clamp(Math.min(s-p.wa,p.wb-s),0,1):.13+.21*clamp(Math.min((s-p.wa)/Math.max(.1,p.a-p.wa),(p.wb-s)/Math.max(.1,p.wb-p.b)),0,1);
