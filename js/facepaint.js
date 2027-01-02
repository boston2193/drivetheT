// Faces seen from across a platform: eyes, brows and a mouth painted per pixel on a smooth head, so nobody turns into a mask further off.
// k = a point on the head measured from between the eyes (-z is forward), w = how wide one pixel is, both in metres, iris = the colour of the eyes
export const FACE=`vec3 facePaint(vec3 c,vec3 k,float w,vec3 iris){if(k.z>-.030||k.y<-.12||k.y>.05)return c;float a=abs(k.x),y=k.y,ex=a-.031,q=ex/.0145,o=1.-q*q,up=.0031*o+ex*.05,lo=-.0029*o+ex*.05,v=(y-.002)/.011,u=(y+.0475)/.0042,g=dot(c,vec3(.3,.6,.1)),s=.0024/(.0024+w*.5);w=w*.6+.0004;
 vec3 c0=c;c*=1.-.14*exp(-(q*q*.8+v*v));
 float in_=smoothstep(-w,w,up-y)*smoothstep(-w,w,y-lo)*smoothstep(1.+w*60.,1.-w*60.,abs(q));
 c=mix(c,vec3(.44,.41,.38)*(.42+.85*smoothstep(.02,.4,g)),in_*.80);float r=length(vec2(ex,y+.0002));vec3 ir=mix(vec3(.004),mix(iris*1.25,iris*.45,smoothstep(.0038,.0054,r)),smoothstep(.0021-w*.3,.0024+w*.3,r));c=mix(c,ir,in_*smoothstep(.0054+w,.0054-w,r));c*=1.-.45*in_*smoothstep(.0028,0.,up-y);c+=in_*.30*min(1.,.0008/w)*smoothstep(.0009+w,.0004,length(vec2(k.x-sign(k.x)*.031+.0016,y-.0022)));
 c=mix(c,c0*.22,.85*s*smoothstep(.0012+w,0.,abs(y-up))*smoothstep(1.15,.95,abs(q)));
 float t=clamp((a-.0135)/.0345,0.,1.),yy=mix(.0184,.0212,smoothstep(0.,.62,t))-.0060*smoothstep(.62,1.,t),h=mix(.0030,.0016,t);
 c=mix(c,c0*.26,.72*smoothstep(h+w,h-w,abs(y-yy))*min(1.,1.9*h/w)*smoothstep(.0105,.0145,a)*smoothstep(.0500,.0450,a));
 float m=a/.0225,ly=-.0722+.0042*m*m,tp=ly+.0062*(1.-m*m),bt=ly-.0076*(1.-m*m);
 c=mix(c,c0*vec3(.86,.60,.58),.74*smoothstep(-w,w,tp-y)*smoothstep(-w,w,y-bt)*smoothstep(1.05,.9,m));
 c=mix(c,c0*vec3(.36,.24,.23),.8*s*smoothstep(.0011+w,0.,abs(y-ly))*smoothstep(1.02,.86,m));
 {vec2 n=vec2(a-.0060,(y+.0488)*1.5);c=mix(c,c0*vec3(.34,.26,.25),.65*min(1.,.0028/w)*smoothstep(.0030+w,.0018,length(n)));}
 return c*(1.-.26*exp(-(a*a/.000144+u*u)));}
// close by the face is sculpted: this only puts some life into it. Color in the cheeks, lips and nose, fuller brows, a shade under the lower lip
vec3 makeUp(vec3 c,vec3 k){if(k.z>-.030||k.y<-.12||k.y>.05)return c;float a=abs(k.x),y=k.y;vec2 q=vec2((a-.040)/.019,(y+.036)/.015),n=vec2(a/.013,(y+.040)/.012);c*=mix(vec3(1.),vec3(1.16,.90,.88),.75*exp(-dot(q,q))+.45*exp(-dot(n,n)));
 float m=a/.0235,ly=-.0722+.0036*m*m,tp=ly+.0066*(1.-m*m),bt=ly-.0082*(1.-m*m);c*=mix(vec3(1.),vec3(1.02,.66,.66),.62*smoothstep(-.0012,.0012,tp-y)*smoothstep(-.0012,.0012,y-bt)*smoothstep(1.04,.9,m));c*=1.-.45*smoothstep(.0016,.0004,abs(y-ly))*smoothstep(1.16,.95,m);
 float t=clamp((a-.0135)/.0345,0.,1.),yy=mix(.0184,.0212,smoothstep(0.,.62,t))-.0060*smoothstep(.62,1.,t);c*=1.-.50*smoothstep(mix(.0040,.0022,t),mix(.0016,.0006,t),abs(y-yy))*smoothstep(.0105,.0145,a)*smoothstep(.0500,.0450,a);return c;}`;
