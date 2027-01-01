// The stops in the middle of Commonwealth Avenue, in metres along the outbound track counted from Government Center (like the survey); the street counts from 3779 less.
// Where a platform ends, how wide it is and where its shelters stand: OpenStreetMap, checked against the city's 2025 picture from the air.
const M=3779,z=(wa,wb,W,o={})=>{const r=o.ramp??3;return{wa:wa-M,a:wa+r-M,b:wb-r-M,wb:wb-M,W,...o,sh:(o.sh||[]).map(q=>[q[0],q[1]-M,q[2]]),bench:(o.bench||[]).map(s=>s-M),eink:o.eink?o.eink-M:undefined}},
  bare=(wa,wb,W,o={})=>z(wa,wb,W,{bare:1,ramp:1.2,...o}),x=(...a)=>a.map(s=>s-M);
export const COMM=[
  {k:'Blandford',old:1,tint:[.50,.50,.51],lamp:'led',x:x(4306),o:[bare(4238,4304.5,2.5,{sh:[['bronze',4265,4.4],['bronze',4288,4.4]],bench:[4276,4297]})],i:[bare(4239,4302,2.5,{sh:[['bronze',4254.5,4.6],['bronze',4277.5,4.6]],bench:[4266,4290]})]},
  {k:'BU East',old:1,floor:'plat',tint:[.50,.49,.50],lamp:'globe',wall:1,x:x(4582,4676),o:[z(4588,4667,2.9,{sh:[['wave',4617,7.6],['wave',4637.5,8.4]],bench:[4600,4628,4652]})],i:[z(4588,4667,2.9,{sh:[['wave',4617,7.6],['wave',4637.5,8.4]],bench:[4603,4627,4655]})]},
  {k:'BU Central',old:1,floor:'plat',tint:[.50,.49,.50],lamp:'globe',wall:1,x:x(4826,4908),o:[z(4832,4905,2.9,{sh:[['wave',4859.5,7],['wave',4882.5,7]],bench:[4846,4871,4895]})],i:[z(4832,4905,2.9,{sh:[['wave',4859.5,7],['wave',4882.5,7]],bench:[4843,4871,4896]})]},
  {k:'Amory',old:1,floor:'concrete',tint:[.98,.96,.91],lamp:'led',new:1,x:x(5421,5570),o:[z(5456,5524,3.2,{sh:[['shark',5488.5,46]],bench:[5460.5],eink:5516})],i:[z(5455,5524,3.2,{sh:[['shark',5488.5,46]],bench:[5519],eink:5461})]},
  {k:'Babcock',old:1,floor:'concrete',tint:[.98,.96,.91],lamp:'led',new:1,x:x(5823,6029),o:[z(5891,5960,3.2,{sh:[['shark',5922,46]],bench:[5895.5],eink:5951})],i:[z(5892,5961,3.2,{sh:[['shark',5922,46]],bench:[5953],eink:5956})]},
  {k:'Packards',old:1,tint:[.46,.46,.47],lamp:'led',x:x(6350),o:[bare(6356,6433,2.3)],i:[bare(6355,6433,2.4,{barrier:1,sh:[['bus',6387,7.4]]})]},
  {k:'Harvard',old:1,floor:'plat',tint:[.56,.55,.55],lamp:'globe',wall:1,x:x(6898),o:[z(6822,6893,2.7,{sh:[['wave',6868.5,7]],bench:[6836,6852,6880]})],i:[z(6932,7002,2.2,{bench:[6946,6964,6984]})]},
  {k:'Griggs',old:1,tint:[.46,.46,.47],lamp:'led',x:x(7240.5),o:[bare(7170,7237.5,2.3)],i:[bare(7243.5,7311,2.3,{barrier:1,sh:[['bus',7266,7.2]],bench:[7288]})]},
  {k:'Allston',old:1,tint:[.46,.46,.47],lamp:'led',x:x(7519),o:[bare(7448,7515,2.3,{pipe:1,bench:[7488]})],i:[bare(7541,7608,2.3,{barrier:1,sh:[['bus',7562,7.4]]})]},
  {k:'Warren',old:1,tint:[.46,.46,.47],lamp:'led',x:x(7755.5),o:[bare(7684,7752.5,2.1)],i:[bare(7792,7869,2.2,{barrier:1,sh:[['bubble',7811,7.6]],bench:[7836]})]},
  {k:'Washington',old:1,floor:'plat',tint:[.50,.49,.50],lamp:'globe',wall:1,x:x(8344),o:[z(8267,8341,2.9,{sh:[['wave',8316,7.6]],bench:[8284,8300,8329]})],i:[z(8267,8341,2.9,{sh:[['wave',8311,7.6]],bench:[8282,8296,8326]})]},
  {k:'Sutherland',old:1,tint:[.56,.54,.50],lamp:'led',x:x(8713,8783),o:[bare(8715.5,8780,2.5)],i:[bare(8715.5,8780,2.2)]},
  {k:'Chiswick',old:1,tint:[.36,.36,.37],lamp:'led',x:x(9114,9187.5),o:[bare(9118,9185,1.9)],i:[bare(9118,9185,1.9)]},
  {k:'Chestnut Hill',old:1,tint:[.46,.46,.47],lamp:'led',x:x(9489),o:[bare(9433,9486,2.0)],i:[bare(9401,9467,2.2,{bench:[9440]})]},
  {k:'South',old:1,tint:[.38,.38,.39],lamp:'led',x:x(9905),o:[bare(9836,9901,1.7)],i:[bare(9831,9901,1.7)]}];
