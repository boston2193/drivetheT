# The whole way to Heath Street in the voice of the older trolleys, for the E branch page only, out of the user's E branch recording (python3 -I tools/cutheath.py e.wav anngreen.wav out.wav; 24000 Hz, one channel, 16 bit).
# The stops downtown that anngreen.m4a has already are taken over from there, so this page loads one file and the C and D none of it. Prints the table for js/annc.js.
import sys,re,runpy
sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2],sys.argv[3]];src=open(__file__.replace('cutheath','cutunder')).read().split("out=[s/32768")[0];exec(src)
import array,struct
OLD={k:(float(a),float(l)) for k,a,l in re.findall(r'(\w+):\[([\d.]+),([\d.]+)\]',open(__file__.replace('tools/cutheath.py','js/annc.js')).read().split('GREEN={')[1].split('};')[0].split('},\n')[0])}
KEEP=['ArlingtonNear','CopleyNear','GovernmentNext','GovernmentNear','GovernmentIn','Government','ParkNext','ParkNear','ParkIn','Park','BoylstonNext','BoylstonNear','BoylstonIn','Boylston','ArlingtonNext','CopleyNext','Copley']
NEW={'PrudentialNext':(129.05,131.55),'PrudentialNear':(131.6,136.42),'Prudential':(136.62,138.2),'ToHeath':(138.3,142.7),'NortheasternNext':(156.42,159),'NortheasternNear':(159.82,166.64),'Northeastern':(166.9,169.36),'MuseumNext':(174.5,177.12),'MuseumNear':(177.5,183.28),'Museum':(183.44,185.6),
'LongwoodNext':(190.88,193.54),'LongwoodNear':(193.72,199.34),'Longwood':(199.52,202.04),'BrighamNext':(207.98,210.22),'BrighamNear':(210.36,215.34),'Brigham':(217.24,219.38),'FenwoodNext':(224.5,226.66),'FenwoodNear':(228.24,233),'Fenwood':(233.28,235.3),'MissionNext':(240.34,242.32),'MissionNear':(242.5,247.5),'Mission':(247.82,249.68),
'RiverwayNext':(255.2,257.02),'RiverwayNear':(258.08,263.38),'Riverway':(263.9,265.8),'BackNext':(271.16,273.26),'BackNear':(275.3,280.62),'Back':(280.7,282.66),'HeathNext':(287.7,291.04),'HeathNear':(291.2,297.54),'HeathIn':(291.2,295.66),'Heath':(298.46,302.08),'Last':(302.3,307)}
out=[];T=[]
def put(k,x):
    n=len(x);x=[s*min(1,i/(.05*SR))*min(1,(n-1-i)/(.09*SR)) for i,s in enumerate(x)];T.append('%s:[%g,%g]'%(k,round(len(out)/SR,3),round(n/SR,3)));out.extend(x);out.extend([0.0]*int(.2*SR))
for k in KEEP:a,l=OLD[k];put(k,[s/32768 for s in G[int(a*SR):int((a+l)*SR)]])
for k,(a,b) in NEW.items():put(k,even(high([s/32768 for s in E[int(a*SR):int(b*SR)]])))
p=array.array('h',[int(max(-1,min(1,s))*32000) for s in out]).tobytes();open(sys.argv[3],'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p);print(','.join(T))
