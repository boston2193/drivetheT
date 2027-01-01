// Test helper for the B: along(name,[[metre (survey), side metres, height above the rail, metres ahead it looks at, sideways there, its height],…]) from anywhere by street; look(name,[[metre,yaw,pitch],…]) from the cab
import{at,cab}from'./eview.js?b2';
export const along=(name,list,cols=2,w=800,h=450)=>at(name,list.map(([m,a,u,f=40,b=0,v=1])=>{const s=m-3779,R=B.R,p=R.at(s,a,R.yT(s)+u),q=R.at(s+f,b,R.yT(s+f)+v);return[m+' '+a,...p,...q]}),cols,w,h);
export const look=(name,list,cols=2,w=800,h=450)=>cab(name,list.map(([m,y=0,p=0])=>[m+'',m-3779,[y,p]]),cols,w,h);
