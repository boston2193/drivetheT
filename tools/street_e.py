"""The E branch from the tunnel mouth at Northeastern to Heath Street: what tools/build_street.py needs to know about it.
Metres are those of the outbound track. LOOK: side (1 right, -1 left, looking outbound), from, to, what stands there."""
FILE='heath-street.json';ROAD='heath-street-road.json';HOUSES='houses_heath-street.csv';OUTFILE='eline.json'
OUT='2887653';CHAIN=7467.24;OFF=3360;LEN=3264;PORTAL=3712;AXIS=6350;ON='South Huntington Avenue';ST=(5340,6960);STEEP=7;TUNNEL=2380
DEEP=[[3360,-6.6],[3560,-6.4],[3620,-5.2],[3668,-3.35],[3716,-1.25]]
AFTER=dict(nO=[[6420,6.3],[6500,6.6]],sO=[[6410,10.2],[6500,10.0]])
KERB=[]
LANES=lambda s:(2,2) if s>=5340 else (1,2 if 4736<s<4790 or 4500<s<4560 else 1)
STOPS=[['Northeastern',3958,3900],['Museum of Fine Arts',4435,4420],['Longwood Medical Area',4854,4850],['Brigham Circle',5286,5192],['Fenwood Road',5444,5452],['Mission Park',5716,5786],['Riverway',6052,6044],['Back of the Hill',6298,6316]]
# crossings of the tracks: middle, length, name, no traffic light
GAPS=[[3857,9,'Opera Place',0],[4018,27,'Forsyth Street',0],[4197,25,'Parker Street',0],[4490,32,'Louis Prang Street',0],[4546,15,'Fire Station',0],[4719,24,'Evans Way',0],[4916.5,33,'Longwood Avenue',0],[5149.5,11,'Smith Street',0],[5346,49,'Brigham Circle',0],[5419,13,'Fenwood Road',0],[5553,14,'Mission Street',0],[5750,16,'Parker Hill Avenue',0],[6003,32,'South Huntington Avenue',0],[6323,7,'Back of the Hill',0],[6376,18,'Heath Street',1]]
MAIN=('Huntington Avenue','South Huntington Avenue','Tremont Street')
MOUTHS=[[6004,1,26,'Huntington Avenue'],[5356,-1,20,'Tremont Street'],[6373,-1,26,'Heath Street'],[6433,-1,20,'']]
NOMOUTH=[(5975,6030,1),(5310,5372,-1),(6355,6395,-1)]
SIGNS={'no turn on red':0,'no left turn':1,'walkers crossing':2,'bikes may use the whole lane':3,'no U-turn':4,'do not block the crossing':5,'left lane must turn left':6,'yield':7,'one way, right':8,'one way, left':9,'school':10,'do not enter':11,'direction board':12,'trolley only lane':13,'stop':14,'bus stop, no parking':15,'tow zone, no stopping':16,'parking rule':17,'residents only':17,'warning':18,'route number':19}
PAINT={'bike':0,'ONLY':1,'BUS':2,'BIKE':3,'arrow right':4,'arrow left':5,'arrow straight':6,'arrow straight and right':7}
R,L=1,-1
def q(side,a,b,st,c,**o):o.update(st=st,c=c);return(side,a,b,o)
LOOK=[
 # ---- left, the reservation
 q(L,3660,3757,'inst','#6f6457',l=7,base='#c9c2b2',win='arch',iron=1),q(L,3762,3797,'inst','#d9d9d4',l=5,win='strip',gl='#2d5358'),q(L,3853,3898,'inst','#b9b7b0',l=5,win='strip',pipes=1),
 q(L,3937,3998,'inst','#d4d2cb',l=2,win='lean',to=60),q(L,4036,4078,'inst','#8f8b85',l=5,win='slot',to=60),q(L,4090,4114,'inst','#96918a',l=5,win='slot',to=60),q(L,4116,4143,'inst','#3b3f45',l=1,win='slit'),
 q(L,4144,4192,'glass','#5b87a3',l=16,frame='#dfe3e4',to=75),q(L,4216,4243,'shop','#9a9184',l=1,sg=['UNIVERSITY SLICES|#7d1f1b|#f4e6c0|0','BUS 39 CAFE|#e8e4d8|#26384a|3','COPY & PASTE|#1d3f6b|#ffffff|5']),q(L,4243,4306,'bow','#9a7454',l=5,rd=0),
 q(L,4535,4556,'fire','#a5553c',l=3),q(L,4566,4610,'bow','#5d3d2e',l=5,rd=0,base='#b9b0a0'),q(L,4612,4668,'tree','#b98a3a',l=20,to=75),q(L,4698,4707,'inst','#a5553c',l=1,win='sq',cone='#6fa08a',to=70),
 q(L,4728,4792,'inst','#5f4031',l=5,win='wide',gl='#2c3a44',accent='#3f6e96'),q(L,4848,4898,'inst','#c3c0b6',l=5,win='sq',accent='#a8553c',blue=1),q(L,4925,5010,'towerp','#a35f45',l=24,to=95),
 q(L,5011,5053,'bow','#6b3a2c',l=5,rd=0,base='#c9c2b2'),q(L,5056,5117,'glass','#4f8d92',l=7,frame='#b5563a',sg='COLLEGE OF PHARMACY'),q(L,5117,5139,'bow','#82442f',l=4,rd=1,cone='#7fae98',gs=['PIZZA SUBS SALADS|#6d1f1c|#f3e6c8|1']),q(L,5126,5155,'bow','#a04a30',l=3,rd=1,to=70),
 q(L,5196,5236,'bow','#553138',l=3,rd=0,cone='#4a4d55'),q(L,5238,5272,'bow','#a8553c',l=5,rd=0,base='#d8cdbb',quoin='#d8cdbb'),q(L,5272,5283,'shop','#b9b5a9',l=1,aw='#6e2230',sg=['Q-TIP NAILS & SPA|#f1eee6|#6e2230|2']),
 # ---- left, in the street
 q(L,5283,5347,'shop','#7a5140',l=2,base='#cfc6b2',sg=['7-TWENTYONE|#f4f2ec|#1f7a3c|0','CIRCLE CLEANERS|#26384a|#f2efe6|1','THE WAITING ROOM|#2a2c2e|#e8e2d0|3'],gable=1),
 q(L,5365,5418,'shop','#2b2a29',l=1,slate='#9a9a98',sg=['THE MISSION BAR|#15161a|#efe6cf|1','BRIGHAM DUMPLINGS|#c8641c|#fff4dc|3','MISSION HILL LIQUORS|#1d5f66|#f4f1e6|0','SPICE OF THE LINE|#6d1f1c|#f5d98a|4','PIZZERIA SPOSTATA|#f2efe6|#a3201d|2','SOLID GROUND CAFE|#33383b|#efe9d6|5']),
 q(L,5418,5429,'shop','#5a3f2c',l=1,sg=['JERK CIRCLE|#4a2f1e|#f0c14a|0','BURRITO DETOUR|#1f3f8a|#e8c04a|3'],aw='#6e2230'),q(L,5429,5441,'bow','#7d3f33',l=3,rd=0,flat=1,gs=['BEER WINE SIGNAL|#efe6cc|#5b1518|1'],cor='#d5cdbb'),
 q(L,5441,5453,'bow','#b8934f',l=3,rd=1,iron=1),q(L,5453,5467,'bow','#6f3529',l=3,rd=1,iron=1),q(L,5467,5484,'bow','#9c5138',l=3,rd=0,bay='#d8d5c6',base='#b9b5aa',board=1),q(L,5486,5547,'bow','#9a7658',l=3,rd=1,bands=1,cor='#1c1b1a'),
 q(L,5556,5618,'glass','#4f8f98',l=5,frame='#c4633c',top='#c4633c',num='800'),q(L,5620,5686,'gone','#000000'),q(L,5686,5696,'wood','#b9b5a6',l=2),q(L,5696,5715,'bow','#b5b0a6',l=3,rd=0,bay='#43302a',gs=['SOFIA’S STITCHES|#f2efe6|#3b2e4d|4']),
 q(L,5716,5756,'bow','#8f7a55',l=3,rd=1,cor='#4a3a2c'),q(L,5766,5793,'bow','#8d7f72',l=3,rd=1,lint='#aeb6bd'),q(L,5804,5823,'bow','#93462f',l=3,rd=0),q(L,5825,5834,'bow','#6b3a2f',l=3,rd=0),q(L,5834,5844,'wood','#b9bcbb',l=3,bay='#d8d9d6'),
 q(L,5845,5907,'bow','#9d5137',l=3,rd=1,crown=1),q(L,5915,5946,'bow','#9d5137',l=3,rd=1,cor='#4a5a52'),q(L,5946,5990,'bow','#a9abae',l=3,rd=0,flat=1,aw='#7c2430',shut=1),
 q(L,5990,6036,'bow','#b39c86',l=3,rd=0,flat=1,gs=['SUB WHEY|#1b6b3a|#f4d54a|5','STAR TREK LAUNDRY|#f2f1ec|#1f4f86|0','KEYS & SHOES|#2a2c2e|#e8e2d0|3'],arch=1,board=1),q(L,6035,6049,'bow','#b39c86',l=3,rd=0,flat=1,gs=['BARBER OF S. HUNTINGTON|#e8dcc0|#7d1f1b|4','NEON LIGHTS REPAIR|#1f2f45|#ef6a5a|0']),
 q(L,6048,6092,'bow','#c39d58',l=3,rd=1,cor='#5a4032'),q(L,6092,6135,'bow','#75402f',l=3,rd=1,cor='#5a4032'),q(L,6150,6202,'bow','#75402f',l=3,rd=0,cor='#4a3629'),q(L,6200,6279,'bow','#a2492f',l=3,rd=0,cor='#6fa08a'),
 q(L,6303,6363,'patch','#cfd0cd',l=11,to=90,cols=['#e9e9e5','#c9cac8','#8a7f7a','#d9b25c'],base='#93462f'),
 # ---- right, the reservation
 q(R,3660,3741,'bow','#a8553c',l=5,rd=0,bay='#d8cdbb',gs=['TACO TRACKS|#a3201d|#ffffff|0','POKE THE DRIVER|#1f3f8a|#ffffff|3','HOUSE OF PIZZA|#a3201d|#ffffff|1','SHAWARMA NORTH|#22262a|#e8b94a|5'],aw='#1f4f86'),
 q(R,3738,3761,'bow','#8f5a42',l=5,rd=0,flat=1,gs=['WINGS DELAYED|#d0501f|#ffffff|0']),q(R,3761,3782,'bow','#5f3527',l=5,rd=1,gs=['MAMMA MIA CANTINA|#2aa79c|#ffffff|2']),q(R,3782,3813,'bow','#4d3f36',l=5,rd=0,cor='#7a4a38',iron=1),q(R,3813,3849,'bow','#6f4d3b',l=6,rd=0,base='#c9c2b2',cor='#d8cdbb'),
 q(R,3862,3937,'inst','#9a7454',l=5,win='wide',gl='#39424a',trim=1,to=75),q(R,3937,4003,'inst','#b9774f',l=4,win='big',gs=['ANNA’S TACO STOP|#8f1f1c|#ffffff|3','TART BAKERY|#1b1c1e|#efe9d6|1']),q(R,4068,4101,'bow','#b99a72',l=5,rd=0,cor='#e0d6c0',wavy=1,aw='#b5442a'),
 q(R,4186,4384,'mfa','#a8a79f',l=2,to=130,A=400),q(R,4412,4452,'bow','#8a4431',l=6,rd=0,base='#c9c7bf',bay='#d8cdbb',cor='#d8cdbb'),q(R,4452,4492,'bow','#c29a56',l=6,rd=0,base='#c9c7bf',cor='#d8cdbb'),
 q(R,4506,4578,'inst','#bf7f4f',l=7,win='wide',gl='#1f2b38',accent='#2f9a96'),q(R,4576,4601,'bow','#93462f',l=3,rd=0,flat=1,gs=['YES, OUI CAN|#2aa79c|#ffffff|2'],to=60),q(R,4596,4674,'inst','#c8a96a',l=7,win='wide',gl='#3c4a50',glassbays=1),
 q(R,4724,4768,'inst','#8d8a84',l=13,win='big',gl='#3a3026',to=60),q(R,4766,4801,'glass','#9db4b6',l=3,frame='#d8dad8',to=60),q(R,4799,4842,'inst','#93462f',l=4,win='sq',trim=1,bandc='#e4ddcb',to=60),q(R,4842,4912,'inst','#cfc4ab',l=6,win='strip',gl='#39424a',to=62),
 q(R,4930,4951,'shop','#b9ae9c',l=2,sg=['LONGWOOD LATTE|#3b3f45|#efe9d6|3','158 SCRUBS & CO.|#1f4f86|#ffffff|0']),q(R,4949,4980,'bow','#5f4031',l=4,rd=0,bay='#dcdad2'),q(R,4978,5003,'bow','#b0502f',l=4,rd=0,flat=1,bay='#d8cdbb'),
 q(R,5008,5127,'inst','#d9d1bd',l=6,win='deep',gl='#2b3238',to=75),q(R,5160,5233,'inst','#cbc3b2',l=4,win='fin',gl='#3a3b3a',to=70),q(R,5246,5280,'inst','#54392d',l=2,win='none',aw='#1f8a78'),
 # ---- right, in the street
 q(R,5352,5383,'shop','#e4e3de',l=1,sg=['SANTA’S BANK|#c8201e|#ffffff|0','HANLON SQUARE|#c8201e|#ffffff|0']),q(R,5380,5417,'bow','#9d4a33',l=4,rd=1,bay='#9dbb93',cor='#9dbb93',gs=['PENGUIN PIZZERIA|#141517|#ffffff|3','THE LAUGHING CONDUCTOR|#b3201f|#f6d98a|2','MINT CONDITION|#5a3f2c|#e9dfc6|1']),
 q(R,5424,5479,'inst','#6d4a45',l=3,win='sq',trim=1,bandc='#d8cdbb',joints=1),q(R,5506,5547,'bow','#cdb07a',l=4,rd=0,cor='#c9a75c'),q(R,5598,5680,'towerp','#8c4a36',l=8,to=70),q(R,5674,5724,'towerp','#a8603f',l=27,to=85),q(R,5740,5777,'towerp','#8c4a36',l=13,to=75),
 q(R,5871,5914,'bow','#6e4335',l=4,rd=0,bands=1,cor='#d5cdbb'),q(R,5913,5941,'bow','#d3c6a4',l=3,rd=0,cor='#d3c6a4'),q(R,5940,5983,'bow','#c98a4b',l=3,rd=0,cor='#1c1b1a'),q(R,5981,6016,'bow','#6b4a3a',l=5,rd=0,bands=1,cor='#d8cdbb',gs=['HAIR OF THE LINE|#33b7bd|#ffffff|2']),
 q(R,6016,6033,'gone','#000000'),q(R,6033,6053,'shop','#e9e9e6',l=1,stripe='#c8442a',sg=['TRANSMISSIONS|#f2f1ec|#1f3f8a|5','GARAGE|#f2f1ec|#1f3f8a|0']),q(R,6052,6061,'shop','#8f4a34',l=2,aw='#1f6b3a',sg=['WOK THIS WAY|#1f6b3a|#ffffff|2']),
 q(R,6074,6122,'patch','#c9ced3',l=5,cols=['#c9ced3','#46505a','#a34a3a','#dfe2e4'],base='#20262b',gs=['DOUBLE DOUBLE|#f2f1ec|#c8442a|3']),q(R,6124,6157,'bow','#93462f',l=3,rd=0,iron=1,base='#c9c7bf'),q(R,6157,6227,'bow','#84402c',l=3,rd=0,cor='#1c1b1a'),q(R,6230,6249,'bow','#d8cda8',l=3,rd=0,flat=1,to=60),
 q(R,6250,6280,'patch','#a5553c',l=5,cols=['#a5553c','#a5553c','#e9e9e5','#a5553c'],base='#5a5f63',gs=['CAFE LA PAUSE|#e8dcc0|#5a2a1c|1']),q(R,6276,6324,'patch','#e4e6e6',l=14,cols=['#e9ebeb','#dfe2e4','#c9ced3','#e9ebeb'],base='#8d9aa5',sgn='SERENITY NOW'),q(R,6324,6346,'bow','#6d3f35',l=3,rd=0,flat=1,cor='#e4e2da'),
 q(R,6398,6440,'inst','#6f4d3b',l=5,win='slot',gl='#20262b',bandc='#9a9a96'),
]
def extra(G):
  """the loop at Heath Street, out and back, as its own line"""
  raw=G['raw'];g0=G['g0'];step=G['J']['step'];inb=G['pairs'](G['J']['inbound']);f=lambda s:G['axis'](s) if s<AXIS-10 else None
  out=[[round(a[0],2),round(a[1],2)] for a in(G['track'](s) for s in range(6350,6483,2))]
  e=out[-1];k=min(range(len(inb)),key=lambda i:G['dist'](inb[i],e));back=[[round(a[0],2),round(a[1],2)] for a in inb if a[1]>1395][::1]
  rh=G['RD']['railHeights'];i0=(6350-rh['from'])//4
  return dict(loop=out,back=back,loopY=rh['outbound'][i0:],backY=rh['inbound'][i0:])
