"""The B branch from the tunnel mouth at Blandford Street to Boston College: what tools/build_street.py needs to know about it.
Metres are those of the outbound track. LOOK: side (1 right, -1 left, looking outbound), from, to, what stands there."""
FILE='boston-college.json';ROAD='boston-college-road.json';HOUSES='houses_boston-college.csv';OUTFILE='bline.json'
OUT='11359933';CHAIN=-325.32;OFF=3779;LEN=7120;PORTAL=4131;AXIS=10585;ON='Commonwealth Avenue';ST=(1e9,1e9);STEEP=9;TUNNEL=3779;TUNNEL_END=4199;NEAR=54;WIDE=45
DEEP=[[3779,-6],[3920,-6],[3950,-7.2],[3985,-9.9],[4000,-10.1],[4020,-9.2],[4110,-2.3],[4136,-.75]]
LAMPS={'Standard Fixture Style':5,'Pendant Jr':6};AFTER=None;KERB=[]
LANES=lambda s:(2,2)
STOPS=[['Blandford Street',4298,4246],['Boston University East',4660,4595],['Boston University Central',4898,4839],['Amory Street',5517,5462],['Babcock Street',5953,5899],['Packards Corner',6426,6362],['Harvard Avenue',6887,6939],['Griggs Street',7231,7250],['Allston Street',7508,7548],['Warren Street',7746,7799],['Washington Street',8334,8274],['Sutherland Road',8773,8722],['Chiswick Road',9178,9125],['Chestnut Hill Avenue',9479,9408],['South Street',9894,9838]]
# crossings of the tracks: middle, length, name, no traffic light
GAPS=[[4314,20,'Blandford Mall',0],[4572,14,'Granby Street',0],[4686,13,'the U-turn',0],[4814,13,'Saint Mary’s Street',0],[5060,20,'University Road',0],[5178,36,'the BU Bridge',0],[5418,6,'Amory Street',0],[5582,15,'Saint Paul Street',0],[5800,34,'Harry Agganis Way',0],[6041,14,'Babcock Street',0],[6329,34,'Packards Corner',0],[6658,5,'the walkway',0],[6807,12,'Linden Street',1],[6913,30,'Harvard Avenue',0],[7089,5,'the walkway',0],[7240.5,4.5,'Griggs Street',0],[7528,20,'Allston Street',0],[7773,34,'Warren Street',0],[8087,14,'Summit Avenue',0],[8357,24,'Washington Street',0],[8704,11,'Colborne Road',0],[8783,4.5,'Sutherland Road',0],[8929,12,'Leamington Road',0],[9102,16,'Wallingford Road',0],[9192,10,'Chiswick Road',0],[9385,12,'Strathmore Road',1],[9502,24,'Chestnut Hill Avenue',0],[9653,10,'Chestnut Hill Driveway',1],[9914,14,'South Street',0],[10189,5,'the cemetery gate',0]]
MAIN=('Commonwealth Avenue','Commonwealth Avenue Frontage Road Westbound','Commonwealth Avenue Frontage Road Eastbound','Commonwealth Avenue Service Road')
MOUTHS=[];NOMOUTH=[]
SIGNS={'no turn on red':0,'no left turn':1,'walkers crossing':2,'bikes may use the whole lane':3,'no U-turn':4,'no left or U-turn':4,'do not block the crossing':5,'left lane must turn left':6,'yield':7,'one way, right':8,'one way, left':9,'do not enter':11,'stop':14,'bus stop, no parking':15,'tow zone, no stopping':16,'parking rule':17,'residents only':17,'warning':18,'route number':19}
PAINT={'bike':0,'ONLY':1,'BUS':2,'BIKE':3,'arrow right':4,'arrow left':5,'arrow straight':6,'arrow straight and right':7}
# the kerbs as they lie, read off the painted cross-sections: metre, offset. A survey kerb within 1.6 m of these wins
KERBS=dict(
 nI='4140 4.7, 4260 5.7, 4300 5.8, 4340 4.4, 4500 4.3, 4540 5.3, 4580 6.4, 4700 6.4, 4740 3.9, 4780 4.1, 4820 6.6, 4900 6.7, 4940 5.9, 5020 5, 5060 4, 5100 3, 5140 3.8, 5180 5, 5220 4, 5260 3.9, 6260 3.9, 6300 3.3, 6340 3.2, 6460 2.3, 6540 2, 6620 3.3, 6740 3, 6820 4.2, 6860 4.4, 6900 4.1, 7020 2.9, 7140 2.8, 7200 3.6, 7260 3.2, 7340 2.8, 7460 3.9, 7500 3.8, 7580 3, 7660 2.6, 7700 4.1, 7740 4, 7820 3.6, 7860 4, 7900 2.8, 8020 2, 8100 2.8, 8180 4.2, 8260 5.9, 8300 4.2, 8340 4, 8380 8.2, 8420 8.9, 8500 9.5, 8680 9.6, 8740 7.3, 8780 4.7, 8820 3.9, 8860 5.8, 8900 7.4, 8940 7.9, 9020 8.2, 9060 7.1, 9100 4, 9140 3.1, 9220 2.9, 9260 3.6, 9420 2.5, 9460 3.2, 9500 3, 9540 2.2, 9580 3.4, 10300 3.1, 10380 3.5, 10420 4.3, 10460 5.3, 10500 5.3, 10540 2.5, 10620 2.8',
 nO='4100 15.7, 4220 16.9, 4260 17.2, 4340 15.5, 4460 15.5, 4540 16.5, 4620 17.3, 4700 17.6, 4780 17.3, 4900 17, 5020 17, 5060 17.9, 5100 22.2, 5140 24.9, 5180 25.5, 5220 26.8, 5260 28.2, 5300 21.5, 5340 17.6, 5420 16.8, 6260 17.3, 6300 17.2, 6330 14, 6348 11, 6400 10.2, 6500 10.3, 6580 10.5, 6820 12.3, 6900 11.4, 6980 10.6, 7660 10, 7700 11, 7740 12, 7800 17.5, 7830 16, 7860 12, 7900 10.5, 7940 9.9, 7980 10.1, 8020 9.5, 8100 10.2, 8140 10.9, 8180 11.9, 8220 12.5, 8260 13.2, 8300 14.4, 8340 12.5, 8380 15.8, 8460 16.5, 8500 17.1, 8660 17.2, 8740 15, 8780 12.4, 8820 11.4, 8860 13.3, 8900 15.2, 8940 15.9, 9020 16.4, 9060 15.8, 9100 13.5, 9140 12.6, 9220 12.7, 9300 13.6, 9420 12.3, 9460 14.5, 9500 16, 9540 17.8, 9580 13.9, 9700 13.2, 10100 13.4, 10300 13.7, 10420 14.8, 10460 15.4, 10580 15.2, 10620 12.9',
 sI='4140 8.4, 4260 8.2, 4300 8.7, 4340 10.2, 4380 10.4, 4460 10.1, 4540 9.2, 4700 9, 4740 8, 4780 8.9, 4900 8.6, 5020 8.8, 5060 8, 5100 6.9, 5140 7, 5180 6, 5220 5.9, 5260 5.7, 5300 6.4, 5340 7.2, 6100 7.6, 6180 7.1, 6260 7, 6300 5.4, 6340 7.5, 6380 7.7, 6460 6.6, 6580 6.9, 6660 7.4, 6700 6.4, 6740 6, 6820 6.1, 6900 6.9, 7000 7.2, 7060 6.2, 7180 6.3, 7260 7.1, 7340 6.2, 7460 5.9, 7540 7.2, 7620 6.7, 7700 5.8, 7740 5.7, 7820 7.8, 7860 7, 7900 6.3, 8220 6.4, 8260 7.4, 8340 7.4, 8420 6.3, 8500 5.9, 8580 6.4, 8660 5.8, 8740 6.8, 8780 7.2, 8860 5.1, 8940 6.1, 9060 5.8, 9180 5.9, 9260 5.1, 9340 5.3, 9420 5.1, 9500 6, 9540 6.9, 9620 5.9, 9780 6.5, 10620 7.4',
 sO='4100 19.2, 4260 19.3, 4300 17.4, 4340 21.3, 4380 19.5, 4420 21.3, 4460 20.5, 4540 17.9, 4620 17.4, 4740 20.6, 4780 20.1, 4820 18, 4860 20, 4940 17.6, 5020 19.4, 5060 19, 5100 17.7, 5140 16.8, 5180 17, 5220 20.8, 5260 20.5, 5300 17.2, 5600 17.5, 6220 17.5, 6260 17.3, 6300 20, 6345 23.5, 6380 23.8, 7740 23, 7820 22, 7860 24, 7900 24.6, 7940 24.6, 7980 22.3, 8060 22.3, 8220 23.1, 8260 22.8, 8300 21.3, 8380 22, 8460 21.8, 8700 22, 8740 22.6, 8780 23.1, 8860 20.2, 8940 21.2, 9060 21.1, 9300 20.5, 9380 21.2, 9460 21.7, 9500 20, 9540 19.4, 9580 16, 9700 16.2, 10180 16.3, 10580 15.9, 10620 18.5',
 # the narrow roads beside the avenue: inner edge, outer edge
 rA='7836 14.6, 7860 16.6, 7900 17.2, 7940 21.9, 7980 24.1, 8020 24.3, 8060 24.9, 8100 25.4, 8140 25.5, 8180 24.6, 8220 24, 8290 24.2, 8460 24.2, 8500 25, 8620 24.8, 8700 25, 8740 24.5, 8780 24.2, 8820 25.2, 8860 26.7, 8900 26.5, 8940 24, 8980 24.8, 9020 24.6, 9060 22.4, 9085 21',
 mA='6344 30.5, 6640 30.5, 6664 24.5, 7226 24.5, 7246 30.5, 7744 30.5',
 mB='6344 38.3, 6640 38.3, 6660 41.2, 6880 41.2, 6900 38.5, 7744 38.5')
KERBS={k:[[float(x) for x in p.split()] for p in v.split(',')] for k,v in KERBS.items()};KERBS['rB']=[[s,a+7.4] for s,a in KERBS['rA']]
SERVICE=[(1,7836,8345),(1,8370,9085),(-1,6346,7744)]
# paved from kerb to kerb: the bridge over the Turnpike
PAVED=[[5046,5260]];BRIDGE=[5128,5244]
# the lanes for through traffic, as chains: (way, [(from, to, offset near the start of a survey lane)])
CHAINS=[(1,[(4100,5040,10.2),(5044,6300,10.7),(6344,7744,-8.5),(7828,9080,10.2),(9120,9484,9.3),(9512,10592,11.9)]),(1,[(4116,5040,6.8),(5044,6308,7.4),(6340,7744,-11.4),(7828,9080,6.7),(9120,9484,5.7),(9512,10632,8.6)]),
 (-1,[(10084,10656,-12),(7744,9612,-12.8),(6936,7744,-21.1),(6356,6884,-21.1),(5052,6240,-14.9),(4104,5048,-13.6)]),(-1,[(9520,10656,-8.6),(7744,9520,-9),(6352,7744,-17.5),(5052,6240,-11.4),(4112,5048,-10.2)])]
R,L=1,-1
def q(side,a,b,st,c,**o):o.update(st=st,c=c);return(side,a,b,o)
LOOK=[
 # ---- left, the university, 4100 to 5450
 q(L,4104,4139,'shop','#cbc3b0',l=2,base='#d8d0bc',sg=['EXACT CHANGE BANK|#1f6b45|#f2f1ec|0']),q(L,4143,4194,'towerp','#85766a',l=13),q(L,4181,4226,'bow','#7d4a38',l=5,rd=0,**{'from':40},to=60),q(L,4200,4241,'bow','#77503d',l=11,rd=1,base='#cbbfa8',cor='#cbbfa8'),
 q(L,4250,4280,'inst','#8f5a45',l=5,win='strip',gl='#2b3238',to=75),q(L,4323,4346,'inst','#8f8b80',l=1,win='slit',gl='#3a3026'),q(L,4358,4418,'inst','#c9c0b0',l=9,win='fin',gl='#4f6a72'),q(L,4425,4460,'inst','#b5aea0',l=4,win='strip',gl='#39424a',to=70),
 q(L,4512,4678,'inst','#a89d8b',l=18,win='slot',gl='#2c3a4c'),q(L,4690,4707,'bow','#5f3b31',l=5,rd=0,cor='#6fa08a',base='#4a3f38'),q(L,4708,4715,'bow','#7a4636',l=3,rd=0,flat=1,gs=['BELOW GRADE RECORDS|#17181a|#e8e2d0|3']),q(L,4716,4737,'bow','#84503d',l=4,rd=0,cor='#cfc8b6'),
 q(L,4737,4752,'bow','#cbc7bc',l=5,rd=1,cor='#cbc7bc',base='#b9b5aa'),q(L,4752,4787,'bow','#bdbab1',l=6,rd=1,cor='#d5d2c8',base='#a9a69d'),q(L,4788,4806,'bow','#b0946c',l=5,rd=0,cor='#d5cdbb'),
 q(L,4823,4856,'shop','#d8d0bc',l=4,sg=['REQUEST STOP RAMEN|#1b1c1e|#efe9d6|3']),q(L,4855,4914,'shop','#dedad0',l=2,aw='#8f2320',sg=['SICK PASSENGER CHEMIST|#6d2420|#f2f1ec|0','SNOOZE BUTTON COFFEE|#5a2a1c|#f0dfb6|4']),q(L,4898,4949,'glass','#6a8a92',l=2,frame='#e2e4e2',top='#e6e8e6'),
 q(L,5194,5245,'inst','#d2c19b',l=5,win='wide',gl='#2f363a',base='#b5ac9a',trim=1,cor='#ddd2b6'),q(L,5246,5311,'glass','#5b7f8a',l=4,frame='#dcdfdd',top='#dcdfdd',to=60),q(L,5316,5375,'shop','#d8cfb8',l=2,base='#e4dcc8',sg=['LAST MILE FURNITURE|#22262a|#efe9d6|3']),
 q(L,5374,5400,'shop','#dcd6c4',l=1,to=44,sg=['FUEL FOR THE BUS|#f2f1ec|#1f4f9a|0']),q(L,5374,5406,'inst','#9a7454',l=3,win='sq',**{'from':44},to=60),q(L,5423,5467,'inst','#a9a497',l=2,win='big',gl='#2b3238',trim=1,cor='#d6d0c2'),
 # ---- left, Automobile Row, 5450 to 6340
 q(L,5468,5501,'inst','#a9a497',l=1,win='big',gl='#2b3238',trim=1,cor='#d6d0c2'),q(L,5513,5542,'inst','#a0968a',l=3,win='arch',gl='#23282c'),q(L,5543,5573,'inst','#d6ccb4',l=2,win='big',gl='#1f2528',trim=1,cor='#ddd2b6'),q(L,5590,5625,'shop','#6d3a30',l=3,base='#d8cdb6',sg=['SICK PASSENGER CHEMIST|#6d2420|#f2f1ec|0']),
 q(L,5627,5651,'inst','#43372f',l=3,win='fin',gl='#2b2f31'),q(L,5655,5697,'inst','#8a4a38',l=3,win='wide',gl='#2f363a',bandc='#d8cdb6'),q(L,5709,5727,'inst','#d8cdb0',l=4,win='strip',gl='#3f6a8a',accent='#9a4a38'),q(L,5728,5755,'shop','#c9b894',l=2,aw='#1f3566',sg=['OUT OF SERVICE GYM|#1f3f7a|#f2f1ec|5']),
 q(L,5756,5779,'shop','#cdbb98',l=3,base='#ddd2b6',sg=['THE LAST SEAT BARBERS|#e9e6de|#3b2e4d|4']),q(L,5798,5845,'shop','#33493c',l=1,sg=['FLAT WHEEL TIRES|#e8c53a|#1f4a2c|5']),q(L,5855,5883,'shop','#cfcabd',l=1,sg=['LAYOVER LIQUORS|#4b1d2b|#f0dfb6|1']),q(L,5894,5948,'shop','#9a6450',l=2,base='#d8cbb0',sg=['SQUEAL BRAKES & TIRES|#d8cbb0|#b3201f|4']),
 q(L,5973,5985,'inst','#4f4b46',l=1,win='big',gl='#39424a'),q(L,5991,6032,'inst','#8a4d3a',l=2,win='big',gl='#20262b',trim=1),q(L,6050,6068,'shop','#d8d0bc',l=2,sg=['STANDBY SUSHI|#1b1c1e|#f2efe6|3']),q(L,6069,6084,'shop','#d2cab6',l=2,aw='#26282c',sg=['SNOOZE BUTTON COFFEE|#5a2a1c|#f0dfb6|4']),
 q(L,6085,6100,'shop','#a9a79f',l=2,aw='#26282c',sg=['STANDBY SUSHI|#1b1c1e|#f2efe6|3']),q(L,6101,6115,'bow','#8a5a44',l=3,rd=0,cor='#d5cdbb'),q(L,6116,6125,'bow','#7d4a3a',l=3,rd=1,cor='#d5cdbb'),q(L,6137,6170,'bow','#5f3d34',l=5,rd=0,cor='#4a3a2f',base='#b9ae9c'),
 q(L,6170,6209,'bow','#6b4034',l=5,rd=0,base='#cdbfa2',cor='#6fa08a'),q(L,6225,6264,'bow','#704538',l=5,rd=0,base='#cdbfa2',cor='#6fa08a'),q(L,6264,6354,'shop','#b09a80',l=1,to=36,aw='#3a2030',sg=['THE PINCH CRAB|#7d2420|#f4e6c0|1','RAIL POLISH SPA|#efeae0|#6e2244|4']),
 q(L,6265,6278,'inst','#8a4d3a',l=1,win='sq',**{'from':36},to=50),
 # ---- left, over six lanes, 6340 to 7780
 q(L,6345,6375,'inst','#b5aa98',l=6,win='sq',gl='#3a4248',base='#dedbd2',to=70),q(L,6405,6480,'bow','#a98a63',l=3,rd=0,cor='#4a3629',base='#d8cdb6',to=70),q(L,6480,6528,'bow','#a4845e',l=3,rd=0,cor='#4a3629',base='#d8cdb6',to=70),q(L,6543,6575,'bow','#6a4338',l=5,rd=0,cor='#4a3a2f',base='#b9ae9c',to=70),
 q(L,6576,6612,'bow','#5f3b32',l=5,rd=1,cor='#cfc4ae',base='#b9ae9c',to=70),q(L,6613,6649,'bow','#70483a',l=5,rd=0,cor='#4a3a2f',base='#b9ae9c',to=70),q(L,6655,6688,'glass','#54707a',l=2,frame='#26292c',top='#26292c',to=55),q(L,6682,6710,'glass','#5f7a82',l=2,frame='#c9ccce',**{'from':55},to=75),
 q(L,6710,6787,'glass','#587884',l=3,frame='#b9bec2',top='#b4b9bd',to=70),q(L,6791,6815,'patch','#b9b5ac',l=7,cols=['#b9b5ac','#8a5a48','#d5d2c8','#6a6f73'],base='#5a5f63',to=70),q(L,6816,6846,'bow','#7a4a3a',l=4,rd=0,base='#8a3a30',cor='#4a3a2f',to=70),q(L,6847,6909,'bow','#b9b7b2',l=4,rd=0,base='#c9c7c0',cor='#525a62',to=70),
 q(L,6932,6947,'bow','#85513f',l=4,rd=0,flat=1,base='#cdbb98',to=70,gs=['STORED VALUE BANK|#2f8a3c|#f4f4ee|0']),q(L,6948,6985,'bow','#5c3c33',l=4,rd=0,cor='#6fa08a',to=70),q(L,6986,7020,'bow','#64443a',l=4,rd=0,cor='#4a3a2f',to=70),q(L,7035,7075,'bow','#7a4a3a',l=5,rd=0,cor='#cfc4ae',to=70),
 q(L,7133,7162,'bow','#8f4a38',l=3,rd=0,base='#d8cdb6',cor='#d8cdb6',to=70),q(L,7163,7178,'bow','#93503c',l=3,rd=0,flat=1,base='#d8cdb6',cor='#d8cdb6',to=70),q(L,7179,7224,'bow','#a0634a',l=5,rd=0,base='#ddd5c2',cor='#8a9aa2',to=70),
 q(L,7235,7264,'bow','#8f4a36',l=3,rd=0,flat=1,to=70,gs=['GROUNDS FOR DELAY|#1f5a3f|#f2f1ec|2']),q(L,7245,7272,'patch','#9a5a46',l=5,cols=['#9a5a46','#c9bfa8','#8a9aa2','#9a5a46'],base='#8d8a84',**{'from':70},to=85),q(L,7264,7281,'shop','#dcdad4',l=1,to=70,sg=['NO SIGNAL WIRELESS|#f2f1ec|#5a2a7a|0']),
 q(L,7281,7300,'bow','#c2a08c',l=4,rd=1,cor='#e0d8cc',to=70),q(L,7283,7300,'patch','#9a5a46',l=5,cols=['#9a5a46','#c9bfa8','#8a9aa2','#9a5a46'],base='#8d8a84',**{'from':70},to=85),q(L,7301,7316,'bow','#cdb5a6',l=3,rd=0,flat=1,cor='#e0d8cc',to=70),q(L,7323,7374,'bow','#5f3f35',l=5,rd=0,cor='#cfc4ae',to=70),
 q(L,7378,7406,'bow','#4f382f',l=4,rd=1,base='#dcd7c9',cor='#dcd7c9',to=70),q(L,7416,7434,'bow','#8a5a44',l=3,rd=0,to=70),q(L,7440,7522,'bow','#a08d75',l=5,rd=0,base='#c4bba8',cor='#cfc6b2',to=70),q(L,7535,7545,'bow','#8f5240',l=3,rd=0,**{'from':55},to=70),
 q(L,7546,7610,'bow','#8a4e3a',l=4,rd=0,base='#d8cdb4',cor='#7d8f80',to=55),q(L,7611,7643,'bow','#84503e',l=4,rd=1,base='#d8cdb4',cor='#7d8f80',to=55),q(L,7637,7674,'shop','#a8583a',l=1,to=55,sg=['THIRD RAIL BARBECUE|#1b1a19|#e8862e|2']),q(L,7675,7707,'wood','#7a2f2a',l=2,**{'from':55},to=72),
 q(L,7675,7741,'bow','#8a4a3a',l=3,rd=0,cor='#cfc4ae',to=55),
 # ---- right, the university, 4100 to 5450
 q(R,4099,4133,'glass','#6a8f98',l=1,frame='#c9ccce',base='#7a4a3c'),q(R,4133,4203,'inst','#dcd9d0',l=8,win='deep',gl='#2b3238'),q(R,4202,4303,'inst','#9a5640',l=9,win='sq',gl='#4f6a78',base='#cbbfa8',bandc='#d8ccb6'),q(R,4326,4366,'inst','#a85a3c',l=9,win='sq',trim=1,cor='#e8e4da'),
 q(R,4366,4382,'bow','#8f4a38',l=4,rd=0,cor='#6fa08a'),q(R,4382,4397,'bow','#6f4d3b',l=4,rd=1,cor='#4a3a2f'),q(R,4397,4403,'bow','#93503c',l=4,rd=0,cor='#6fa08a'),q(R,4404,4410,'bow','#a89a86',l=4,rd=0,flat=1,gs=['NOODLE ON THE LINE|#8d1c1a|#f3cf57|4']),q(R,4411,4418,'bow','#b0a592',l=4,rd=0,cor='#cfc8b6'),
 q(R,4418,4463,'inst','#7d5240',l=6,win='strip',gl='#2b3238',bandc='#cfc6b4'),q(R,4463,4468,'inst','#8f8b85',l=2,win='slit'),q(R,4471,4558,'inst','#8a4a36',l=19,win='fin',gl='#7f9fa9'),q(R,4583,4622,'inst','#cbc3b0',l=4,win='arch',gl='#46544e',trim=1),
 q(R,4623,4696,'inst','#cbc3b0',l=5,win='arch',gl='#46544e',trim=1),q(R,4697,4779,'inst','#c9c1ae',l=7,win='arch',gl='#4a5a66',trim=1),q(R,4780,4849,'inst','#c9c2b2',l=1,win='arch',gl='#3a3f48',trim=1,to=65),q(R,4862,4896,'inst','#c9c1ae',l=5,win='arch',gl='#4a5046',trim=1),
 q(R,4870,4890,'inst','#b3a896',l=18,win='slot',gl='#39424a',accent='#a5553c',**{'from':80},to=100),q(R,4885,4905,'inst','#b9ae9c',l=7,win='strip',gl='#39424a',**{'from':55},to=80),q(R,4924,4978,'inst','#b5b1a8',l=8,win='deep',gl='#2b3238'),q(R,4985,5060,'inst','#b9b3a6',l=4,win='deep',gl='#39424a',accent='#8f4a36'),
 q(R,5083,5150,'inst','#a9a79f',l=2,win='wide',gl='#39424a',to=50),q(R,5394,5440,'inst','#c4b89e',l=5,win='wide',gl='#3a3028',cor='#cfc4ae'),q(R,5441,5473,'inst','#a8836a',l=3,win='sq',**{'from':50},to=65),
 # ---- right, Automobile Row, 5450 to 6340
 q(R,5474,5508,'inst','#7a5a48',l=4,win='strip',gl='#2b3238',accent='#a5553c'),q(R,5520,5571,'inst','#b5b1a8',l=6,win='wide',gl='#2b3035',accent='#3b3a38'),q(R,5592,5708,'inst','#9a5a44',l=3,win='big',gl='#4a5f6a',base='#cfc4ae',bandc='#cfc4ae'),q(R,5717,5803,'glass','#64838c',l=3,frame='#d6d0c2',top='#d6d0c2'),
 q(R,5826,5844,'shop','#d8cfb8',l=2,sg=['LOST TOKEN LAUNDRY|#e8e4d8|#1f4f86|4']),q(R,5845,5859,'shop','#d2c8b2',l=1,sg=['LOST TOKEN LAUNDRY|#e8e4d8|#1f4f86|4']),q(R,5860,5875,'shop','#e2e0da',l=1,sg=['LOST & FOUND THRIFT|#43295e|#f2f1ec|3']),q(R,5876,5905,'shop','#4a4c55',l=1,sg=['THE SIGNAL DELAY|#2c3440|#8fd0cc|2']),
 q(R,5906,5928,'shop','#c9c9c4',l=3,aw='#e4e2da',sg=['ARRIVING PIZZA|#a3261f|#f2f1ec|0']),q(R,5920,5950,'towerp','#8c4a36',l=14,**{'from':80},to=95),q(R,5946,5978,'inst','#93483a',l=2,win='sq',trim=1,bandc='#e4e0d4'),q(R,5960,5980,'towerp','#b59a68',l=14,A=400,**{'from':80},to=95),
 q(R,5981,6010,'inst','#a9a9a6',l=2,win='wide',gl='#2b3238',accent='#8fb9ca'),q(R,5990,6012,'towerp','#8c4a36',l=15,**{'from':95},to=120),q(R,6013,6032,'inst','#93483a',l=3,win='wide',gl='#39505c',base='#cdb98f'),q(R,6050,6069,'inst','#8f4636',l=6,win='sq',base='#8a2f28',bandc='#cfc4ae'),q(R,6070,6095,'towerp','#a8895c',l=22,**{'from':75},to=95),
 q(R,6070,6099,'shop','#c99a88',l=2,aw='#264b36',sg=['PLATFORM PANCAKES|#5a3f2c|#f0dfb6|1','TRACK WORK SPORTS|#6d1f22|#efe6cf|5']),q(R,6100,6118,'glass','#5f7d86',l=1,frame='#3b3f43',top='#3b3f43'),q(R,6119,6150,'shop','#b5b1a6',l=1,sg=['TWO-FARE STORE|#ecebe4|#2f7f3c|0']),
 q(R,6151,6167,'shop','#c4c2ba',l=2,sg=['THE SLOW DRIP|#1f4a38|#f2f1ec|0']),q(R,6173,6196,'inst','#b5b1a8',l=2,win='wide',gl='#39424a'),q(R,6208,6275,'shop','#cdc6b6',l=2,base='#ddd6c4',sg=['STANDING ROOM GROCERY|#26282c|#f2f1ec|3','THE SLOW DRIP|#1f4a38|#f2f1ec|0']),
 q(R,6278,6339,'inst','#b7a68a',l=6,win='big',gl='#2f3538',base='#7a5a4a'),
 # ---- right, Packards Corner to Harvard Avenue, 6340 to 6911
 q(R,6340,6361,'shop','#b0946c',l=1,aw='#1f6b45',sg=['NOODLE ON THE LINE|#8d1c1a|#f3cf57|4']),q(R,6373,6426,'shop','#b8794f',l=2,base='#d5d2c8',sg=['BOBA FORGET IT|#f2f1ec|#2f7f4a|2','CASH 4 TOKENS|#17181a|#f2cf2a|5']),q(R,6404,6483,'glass','#6a8288',l=2,frame='#d5d7d6',**{'from':50},to=60),
 q(R,6426,6450,'shop','#dedbd2',l=2,sg=['WAVY RAIL RUGS|#5a3f2c|#f0e6d0|1']),q(R,6455,6503,'bow','#c9c5ba',l=5,rd=1,base='#b9b5aa',cor='#d8d4c8'),q(R,6502,6524,'bow','#7a4a3a',l=5,rd=0,base='#cdc4b0',cor='#cfc4ae'),q(R,6525,6547,'bow','#744436',l=5,rd=0,base='#cdc4b0',cor='#cfc4ae'),q(R,6548,6574,'bow','#d2cab8',l=5,rd=0,base='#b9ae9c',cor='#4a6a5a'),
 q(R,6571,6600,'bow','#8a5a48',l=3,rd=0,**{'from':30},to=52),q(R,6583,6627,'shop','#6d4034',l=1,to=30,sg=['FALAFEL TRANSFER|#a3422f|#f2f1ec|3','THE LAST SEAT BARBERS|#e9e6de|#3b2e4d|4']),q(R,6621,6652,'bow','#6a2f33',l=4,to=30,rd=0,base='#d8cba0',cor='#dcd8cc'),q(R,6661,6726,'bow','#7a3a31',l=3,rd=1,cor='#e4e0d6'),
 q(R,6738,6798,'bow','#6f382f',l=4,to=30,rd=0,base='#8d7a68',cor='#cfc6b2'),q(R,6837,6860,'inst','#c9b48c',l=1,win='none'),q(R,6861,6868,'bow','#5f352c',l=5,rd=1,cor='#4a3a2f'),
 q(R,6869,6898,'shop','#b5653f',l=2,to=30,sg=['PICKLE & PICKUP|#1f5a3a|#f2efe6|4','BORSCHT CIRCUIT|#8f1f22|#f4e6c0|1','SLAB TRACK BURGERS|#1b1c1e|#f2f1ec|3']),q(R,6869,6898,'inst','#a8603f',l=2,win='sq',**{'from':30},to=40),
 # ---- right, Harvard Avenue to Warren Street, 6911 to 7780
 q(R,6914,6969,'shop','#b5835f',l=1,aw='#1f4f38',sg=['QUARTER PAST MART|#1f5a3a|#f2f1ec|0','UNION TOKEN BANK|#efeee9|#1f3f86|0','RAIL & NAILS|#1f4f9a|#f2f1ec|4']),q(R,6970,6988,'shop','#8f5240',l=1,aw='#23262b',sg=['DWELL TIME DUMPLINGS|#5b1518|#f0dfb6|1']),q(R,6989,6998,'inst','#8d9499',l=3,win='wide',gl='#2b3238'),
 q(R,7000,7006,'shop','#d8d4ca',l=1,sg=['DWELL TIME DUMPLINGS|#5b1518|#f0dfb6|1']),q(R,7007,7037,'bow','#8a6a52',l=4,rd=0,cor='#cfc4ae'),q(R,7038,7067,'bow','#8f6f58',l=4,rd=0,cor='#cfc4ae'),q(R,7068,7090,'bow','#6f4a3a',l=5,rd=1,cor='#cfc4ae'),
 q(R,7104,7124,'inst','#cdc0a4',l=4,win='sq',trim=1,bandc='#ddd2b6',cor='#a5482f'),q(R,7126,7134,'bow','#8a5240',l=3,rd=0,flat=1,cor='#e8e6de'),q(R,7135,7166,'bow','#84463a',l=4,rd=1,base='#a29e94',cor='#e4e2da'),
 q(R,7166,7196,'bow','#b5462f',l=4,rd=0,base='#ddd2ba',cor='#34513f'),q(R,7197,7233,'bow','#b04a33',l=4,rd=0,base='#ddd2ba',cor='#34513f'),q(R,7234,7287,'bow','#b5462f',l=4,rd=0,base='#ddd2ba',cor='#34513f'),q(R,7288,7314,'bow','#cdb27a',l=5,to=30,rd=1,base='#d8cfba',cor='#d8cfba'),
 q(R,7330,7351,'bow','#c2a676',l=5,rd=1,base='#d8cfba',cor='#d8cfba'),q(R,7352,7365,'bow','#b08a5a',l=4,rd=1,base='#d8cdb0',cor='#5a636a'),q(R,7366,7378,'bow','#a9855a',l=3,rd=0,flat=1,cor='#5a636a'),q(R,7379,7420,'bow','#b08a5a',l=3,rd=1,base='#d8cdb0',cor='#5a636a'),
 q(R,7420,7449,'bow','#93432f',l=3,rd=0,base='#d2bd92',cor='#d2bd92'),q(R,7450,7483,'bow','#7a382e',l=3,rd=1,base='#c9b894',cor='#cfc4ae'),q(R,7484,7491,'bow','#8a5a48',l=4,rd=0,cor='#cfc4ae'),q(R,7492,7507,'bow','#7a382e',l=3,rd=1,base='#c9b894',cor='#cfc4ae'),q(R,7508,7523,'bow','#8f4636',l=3,rd=0,cor='#cfc4ae'),
 q(R,7535,7551,'bow','#c4b79c',l=4,rd=0,flat=1,base='#d2c8b2',cor='#d2c8b2'),q(R,7552,7582,'bow','#cba890',l=5,rd=0,base='#d8c8b4',cor='#d8c8b4'),q(R,7583,7624,'bow','#c9a68c',l=4,rd=0,base='#d8c8b4',cor='#d8c8b4'),
 q(R,7625,7702,'bow','#e0d8c2',l=4,rd=1,base='#d5d2c6',cor='#34513f'),q(R,7713,7740,'bow','#d8cc9e',l=4,rd=0,base='#cfc6a8',cor='#3a3029'),q(R,7741,7764,'shop','#5a3a2c',l=1,to=30,aw='#7a2448',sg=['WARREN PEACE MARKET|#e2b93a|#3a2420|5','SPOT CHECK CLEANERS|#cfe0c4|#2f5a3f|4']),
 # ---- left, Warren Street up the hill to Washington Street
 q(L,7783,7824,'shop','#7f4f3c',l=1,cor='#cfc6b2',aw='#5fa3c9',sg=['THE INCLINE GRILL|#a32a20|#f6e7c0|1','UPHILL UPHOLSTERY|#4a4a80|#efe9d6|3']),
 q(L,7826,7842,'bow','#6d3f35',l=5,rd=1,base='#a8a29a',cor='#d2c6ae'),q(L,7856,7878,'bow','#6d3f35',l=5,rd=1,base='#98a1a8',cor='#dcd6c8'),q(L,7884,7896,'bow','#7a4232',l=3,rd=0,to=42),
 q(L,7886,7962,'wood','#5f5248',**{'from':44},to=62),q(L,7930,7948,'bow','#5c3838',l=3,rd=1,base='#ddd2ba',cor='#ddd2ba',to=42),
 q(L,7984,8004,'inst','#a4553a',l=4,win='wide',gl='#39424a',trim=1,cor='#e0d6bf'),q(L,8026,8084,'inst','#93462f',l=4,win='sq',trim=1,base='#dedcd3',cor='#e4e1d8',to=42),
 q(L,8066,8076,'bow','#8f5440',l=3,rd=0,**{'from':60},to=70),q(L,8098,8148,'bow','#7a3f30',l=2,flat=1,base='#c9c2b2',cor='#dedad0',to=34),q(L,8105,8250,'bow','#9c5138',l=3,rd=0,**{'from':50},to=64),
 q(L,8166,8180,'inst','#b8b0a0',l=3,win='sq',cor='#1f1e1d',to=42),q(L,8189,8202,'inst','#cbcac4',l=3,win='sq',cor='#8f8d86',to=42),q(L,8207,8220,'bow','#c9ad74',l=3,flat=1,base='#d8cdb8',cor='#d8cdb8',to=42),
 q(L,8236,8246,'gone','#000000',to=42),q(L,8252,8270,'shop','#d2cab6',l=1,cor='#8a8d90',sg=['PATCH & PRAY AUTO|#e9e6dc|#1f3f7a|0','PILL ROAD PHARMACY|#16307a|#ffffff|0'],to=42),
 q(L,8278,8354,'bow','#8a4536',l=4,rd=0,base='#dcd8cc',cor='#d8d2c4',to=42),q(L,8348,8362,'bow','#8f5440',l=3,rd=0,**{'from':55},to=66),
 # ---- left, over the top to Chiswick Road
 q(L,8380,8402,'shop','#8a5a44',l=1,cor='#cfc6b2',aw='#2f5f9a',sg=['SHORT TURN DINER|#1c2f4a|#f2efe6|4','WASHED-OUT LAUNDRY|#e8e4d8|#1f4f86|0']),
 q(L,8420,8432,'inst','#bb9f7a',l=5,win='wide',trim=1,cor='#e6e2d6',gl='#39424a'),q(L,8438,8492,'inst','#b89a74',l=4,win='wide',trim=1,cor='#e6e2d6',gl='#39424a',to=42),q(L,8500,8518,'inst','#8b7a63',l=2,win='sq',cor='#e0ddd2',to=48),
 q(L,8568,8586,'inst','#dcc9a6',l=6,win='wide',bandc='#c98a5a',base='#b5aca0',gl='#4f8580'),q(L,8612,8634,'inst','#b8986c',l=6,win='slot',bandc='#d9c39a',base='#ddd0b4',gl='#2b2f33'),
 q(L,8652,8668,'shop','#d2bd94',l=1,cor='#e0d3b4',sg=['SPEED 10 COURIERS|#26503a|#f2efe6|0','BALLAST & CO. FLOORS|#e8e0cc|#4a3a2b|1'],to=34),q(L,8656,8704,'bow','#8f5a42',l=3,rd=0,**{'from':38},to=68),q(L,8672,8692,'bow','#c2a162',l=4,rd=0,base='#d8cdb4',cor='#d8cdb4',to=34),
 q(L,8704,8730,'shop','#8c4a38',l=2,cor='#d8cfbc',aw='#a8302a',sg=['USED TO BE CARS|#f0ede4|#a8302a|3','GRAVEL PLATFORM GYM|#2a2c2e|#e8e2d0|5']),q(L,8752,8766,'wood','#d6d4cb',l=3,**{'from':42},to=64),
 q(L,8762,8800,'shop','#e0d6bc',l=1,cor='#23211f',aw='#a8302a',sg=['DOSE & DELAY DRUGS|#f0ede4|#1f4f86|0','SUPER-ISH MARKET|#f0e8d2|#a8231e|3','BEER WINE PATIENCE|#1c1b1a|#d9b65a|1']),q(L,8804,8858,'bow','#8a5040',l=3,rd=0,**{'from':42},to=66),q(L,8814,8848,'bow','#94452f',l=3,rd=0,base='#cfc8b8',cor='#cfc8b8',to=34),
 q(L,8854,9003,'inst','#e0d0ac',l=3,win='wide',trim=1,cor='#4a3138',gl='#3a3f42',to=34),q(L,9010,9088,'bow','#94462f',l=3,flat=1,base='#d2cabb',cor='#d2cabb'),q(L,9116,9184,'inst','#8a4636',l=2,win='sq',trim=1,cor='#e4e1d8'),
 # ---- left, Chiswick Road to Chestnut Hill Avenue
 q(L,9206,9224,'bow','#96503c',l=6,rd=0,base='#d2cabb',cor='#d2cabb'),q(L,9228,9240,'bow','#c2b294',l=6,rd=0,cor='#a8a49a',to=54),q(L,9246,9262,'bow','#84463a',l=6,rd=1,base='#d2cabb',cor='#d2cabb'),q(L,9268,9330,'bow','#844636',l=3,rd=1,base='#d2cabb',cor='#d2cabb'),
 q(L,9345,9360,'bow','#6d4a38',l=3,rd=0,**{'from':46},to=56),q(L,9360,9400,'bow','#98452f',l=5,rd=0,base='#d2cabb',cor='#e4e1d8',to=42),q(L,9406,9417,'inst','#e6dfc8',l=2,win='sq',cor='#4f8a72'),
 q(L,9424,9492,'bow','#d6c8a0',l=4,rd=0,base='#d9d2c0',cor='#2a2019',to=42),q(L,9424,9492,'bow','#d2c6a4',l=3,rd=0,**{'from':55},to=68),
 # ---- left, the reservoir to the end
 q(L,9704,9724,'inst','#b08a66',l=5,win='arch',trim=1,base='#d2cabb',cor='#d9d2c0',gl='#39424a'),q(L,9734,9750,'inst','#e6dcc2',l=2,win='sq',trim=1,cor='#efe9da'),q(L,9772,9864,'inst','#5f3629',l=5,win='wide',bandc='#a58a70',gl='#4a565c',to=42),
 q(L,9878,9940,'bow','#9a5a44',l=3,rd=0,base='#d8cfbc',cor='#d8cfbc',to=54),q(L,9966,9986,'towerp','#b5573a',l=16,bandc='#d8c8b4',gl='#4a3a30'),q(L,10024,10040,'inst','#a8653f',l=3,win='wide',trim=1,cor='#e0dbce'),q(L,10052,10072,'bow','#74392c',l=3,flat=1,base='#3f302a',cor='#dedad0',to=42),
 q(L,10064,10135,'wood','#c9c5b6',l=2,**{'from':40},to=68),q(L,10088,10098,'gone','#000000',to=30),q(L,10106,10120,'shop','#c9c9c4',l=1,cor='#a33a2e',sg=['GAS, AIR, DELAYS|#f0ede4|#a8302a|0'],to=34),
 q(L,10206,10221,'inst','#8f8a80',l=1,win='sq',cor='#3a3d42'),q(L,10525,10565,'inst','#c0a582',l=6,win='sq',trim=1,base='#8f8675',bandc='#d6cab0',gl='#39424a'),q(L,10648,10700,'inst','#8f8e89',l=1,win='arch',cor='#a8a79f',gl='#2f3a4a',to=62,A=900),
 q(L,10676,10698,'inst','#c9ced2',l=1,win='big',bandc='#3f6e96',to=70),q(L,10735,10752,'inst','#8a4a38',l=1,win='none',cor='#b9b7ae',A=400),
 q(L,10690,10722,'inst','#8f8e89',l=2,win='arch',cor='#a8a79f',gl='#2f3a4a',to=62,A=700),
 # ---- right, Warren Street up the hill to Washington Street
 q(R,7785,7806,'inst','#d6d3cb',l=5,win='wide',gl='#2b3238',cor='#b9b5aa'),q(R,7836,7858,'patch','#8f9296',l=6,cols=['#75665a','#8f9296','#5f5048','#a5a6a6'],base='#6b4a38',gl='#4a5860',top='#3a3d42',to=34),q(R,7860,7875,'inst','#6b4a38',l=2,win='slit',**{'from':34}),
 q(R,7905,7928,'inst','#8a3f2e',l=6,win='sq',trim=1,base='#d6cdb8',cor='#d6cdb8',to=34),q(R,7928,7945,'inst','#c2c0ba',l=2,win='strip',gl='#39424a',**{'from':34}),q(R,7954,7972,'patch','#d8d8d4',l=7,cols=['#e2e2de','#d8d8d4','#a03a30','#a03a30'],base='#8d9196'),
 q(R,8040,8066,'patch','#9a4a36',l=6,cols=['#9a4a36','#9a4a36','#dedcd5','#3d4146'],base='#8a4433',top='#dedcd5'),q(R,8162,8182,'inst','#a85a3e',l=3,win='sq',trim=1,cor='#e4e1d8'),q(R,8234,8256,'inst','#a85a3e',l=5,win='sq',trim=1,cor='#e4e1d8',to=78),
 q(R,8296,8306,'inst','#dedcd6',l=2,win='wide',trim=1,bandc='#9a4a36',gl='#39424a'),q(R,8300,8320,'inst','#b39a78',l=7,win='sq',**{'from':70},to=82),q(R,8314,8332,'shop','#7a5044',l=1,cor='#cfc6b2',aw='#c87a34',sg=['HERO OF THE HILL|#2aa09a|#ffffff|4','CROSSOVER CUTS|#1c2f5a|#ffffff|0','TOP OF THE GRADE CAFE|#e8dcc0|#5a2a1c|1']),
 # ---- right, over the top to Chiswick Road
 q(R,8366,8422,'bow','#6d3528',l=5,rd=0,base='#d2c6ae',cor='#ddd2ba'),q(R,8448,8548,'inst','#6b4636',l=4,win='wide',trim=1,cor='#d8cfbc',gl='#39424a'),q(R,8556,8616,'bow','#b0916a',l=4,rd=0,base='#d2c6ae',cor='#c9bb9c'),q(R,8620,8690,'bow','#96745a',l=3,rd=1,base='#cfc4ae',cor='#c9bb9c',to=66),
 q(R,8716,8732,'bow','#6d3328',l=3,rd=0,cor='#cfc4ae',to=63),q(R,8738,8754,'bow','#743529',l=8,rd=0,base='#cfc4ae',cor='#cfc4ae'),q(R,8760,8776,'bow','#6d3328',l=7,rd=0,base='#cfc4ae',cor='#cfc4ae'),q(R,8778,8794,'bow','#6a4636',l=3,rd=0,base='#d2c8b4',cor='#d2c8b4'),
 q(R,8825,8896,'bow','#84422f',l=4,rd=0,base='#d4cab4',cor='#d4cab4'),q(R,8912,8928,'bow','#84422f',l=3,flat=1,base='#bdb5a4'),q(R,8926,8937,'wood','#a3b4bd',l=3,**{'from':55},to=68),
 q(R,8948,9092,'bow','#b4532f',l=2,flat=1,base='#cfc8b8',cor='#e8e5dc',A=60),q(R,9092,9105,'bow','#b4532f',l=2,flat=1,base='#cfc8b8',cor='#e8e5dc',to=64),
 q(R,9124,9136,'wood','#c6cac9',l=3,to=34),q(R,9128,9136,'wood','#d6d4cb',l=2,**{'from':44},to=54),q(R,9140,9150,'wood','#c9b68c',l=2),q(R,9160,9170,'wood','#aeb5b4',l=2),
 # ---- right, Chiswick Road to Chestnut Hill Avenue
 q(R,9186,9206,'shop','#d9c88e',l=1,cor='#26282a',aw='#2f6f4a',sg=['PHO ONE MORE STOP|#4f9cc9|#ffffff|3','PAINTED LINE NAILS|#1c1b1a|#e8c04a|2']),q(R,9208,9224,'inst','#b0aba0',l=5,win='big',gl='#39424a',**{'from':55},to=66),q(R,9268,9282,'bow','#8f5440',l=3,rd=0,**{'from':52},to=62),
 q(R,9286,9298,'inst','#c9c1b0',l=3,win='sq',cor='#d6cebb',**{'from':44},to=54),q(R,9300,9316,'inst','#d6cebb',l=1,win='slot',cor='#e0d9c8',gl='#2b2f36',to=42),
 q(R,9333,9343,'wood','#a3a8a6',l=3,to=42),q(R,9350,9360,'wood','#c4b189',l=3,to=42),q(R,9368,9378,'wood','#7a5c46',l=2,to=42),q(R,9402,9410,'inst','#a08466',l=1,win='none',cor='#c8763c',to=24),q(R,9409,9418,'inst','#a08466',l=2,win='sq',trim=1,cor='#e4e1d8',to=42),q(R,9435,9447,'bow','#8a5a48',l=2,flat=1,cor='#8f9296',to=42),
 q(R,9464,9484,'bow','#c9a866',l=4,rd=1,base='#d8cdb4',cor='#d8cdb4',to=34),q(R,9474,9494,'bow','#8f5a44',l=5,rd=0,**{'from':48},to=60),
 # ---- right, the tower to the end
 q(R,9640,9664,'inst','#a39a8b',l=15,win='fin',gl='#39424a'),q(R,9700,9720,'bow','#94503a',l=4,rd=0,cor='#cfc4ae',**{'from':50},to=66,A=100),q(R,9750,9770,'bow','#93462f',l=5,rd=0,base='#d2cabb',cor='#d2cabb',to=34),q(R,9780,9822,'bow','#8a6a50',l=5,rd=1,base='#d5ccb8',cor='#ded5c0',to=34),
 q(R,9812,9845,'wood','#c4c0b2',l=3,**{'from':44},to=63),q(R,9836,9888,'bow','#6d4636',l=3,rd=1,base='#d9ceb4',cor='#e6e2d8',to=24),q(R,9880,9912,'bow','#a85f4c',l=4,rd=0,cor='#d8cfbc',**{'from':34},to=58),q(R,9912,9926,'bow','#b0604c',l=4,rd=0,cor='#d8cfbc',to=34),q(R,9926,9935,'bow','#b0604c',l=3,rd=0,cor='#d8cfbc',to=34),
 q(R,9942,9988,'bow','#8f5f50',l=6,rd=0,base='#d5ccba',cor='#d5ccba',to=42),q(R,9996,10066,'bow','#7a503c',l=3,rd=0,base='#e0d6bc',cor='#e0d6bc',to=34),q(R,10040,10056,'wood','#dedcd3',l=2,**{'from':54},to=64),q(R,10086,10096,'wood','#d4bd74',l=2,**{'from':54},to=64),
 q(R,10092,10135,'bow','#74332a',l=4,flat=1,base='#e0d9c8',cor='#e8e5dc',to=34),q(R,10120,10156,'wood','#c9c5b6',l=2,**{'from':54},to=62),q(R,10162,10182,'bow','#6d4a38',l=4,flat=1,base='#b99a72',cor='#b99a72',to=34),q(R,10186,10202,'wood','#b7b9b4',l=2,**{'from':36},to=58),q(R,10198,10210,'bow','#5f3127',l=3,flat=1,cor='#3a2a24',to=34),
 q(R,10300,10356,'inst','#94563f',l=1,win='strip',cor='#cfcdc6',to=45),q(R,10312,10334,'inst','#a06a50',l=3,win='wide',gl='#39424a',cor='#cfc8b8',**{'from':50},to=62,A=300),q(R,10448,10470,'inst','#c9c7c0',l=2,win='strip',gl='#39424a'),
 q(R,10628,10664,'shop','#8a4a38',l=1,cor='#ddd2ba',aw='#1f4a35',sg=['WRONG CAMPUS CAFE|#6d1f2a|#e8cf8a|1','LOOP JUICE|#d98a2e|#ffffff|3','LAKE STREET SUBS|#1f4a35|#f2efe6|0'],A=300),q(R,10650,10690,'inst','#c4c0b6',l=3,win='strip',base='#dedcd3',gl='#39424a',to=40),q(R,10670,10682,'wood','#c9c5b6',l=3,**{'from':44},to=54),
 q(R,10695,10712,'inst','#8a4a38',l=1,win='none',cor='#b9b7ae',**{'from':55},to=75,A=400),q(R,10706,10748,'inst','#c9ced2',l=1,win='big',bandc='#3f6e96',to=30)
]
def extra(G):
  """painted lines, traffic lanes, the yard"""
  RD,sh,OFF=G['RD'],G['shift'],G['OFF'];live={};lines=[]
  for q in RD['strips']:
    s=q[0];new={}
    if s>=PORTAL-60:
      for a,t in q[1:]:
        if t in('K','B','R'):continue
        a-=sh(s);k=min((k for k in live if k[1]==t and abs(live[k][-1]-a)<.5),key=lambda k:abs(live[k][-1]-a),default=None)
        if k is not None and k not in new:new[k]=live[k]+[round(a,2)]
        else:new[(s,t,round(a,2))]=[round(a,2)]
    for k,v in live.items():
      if k not in new and len(v)>1:lines.append([k[1],k[0]-OFF,v])
    live=new
  lanes=[]
  for way,C in CHAINS:
    o=[]
    for a,b,w in C:
      best=min((l for l in RD['carLanes'] if l['way']==way and l['from']<=b-20 and l['to']>=a+20),key=lambda l:abs(l['offsets'][min(len(l['offsets'])-1,max(0,(a-l['from'])//4))]-w))
      o+=[[l_s-OFF,round(best['offsets'][(l_s-best['from'])//4]-sh(l_s),2)] for l_s in range(max(a,best['from']),min(b,best['to'])+1,12)]
    lanes.append([way,sorted(o)])
  import math
  cars=[]
  for v in RD['vehiclesSeen']:
    s=v[0]
    if not PORTAL+110<s<AXIS:continue
    a=G['track'](s);b=G['track'](s+4);f=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]));rel=(v[4]-f+90)%180-90;w=v[1]-sh(s);moving=False
    for way,o in lanes:
      j=min(range(len(o)),key=lambda j:abs(o[j][0]+OFF-s))
      if abs(o[j][1]-w)<1.9 and abs(rel)<22:moving=True
    if moving or any(abs(s-g[0])<g[1]/2+4 for g in GAPS) or -7.5<w<3 or v[5]>8 or abs(w)>43:continue
    if any(math.hypot(c[0]-(s-OFF),c[1]-w)<2.1 for c in cars):continue
    cars.append([round(s-OFF,1),round(w,1),round(-math.radians(rel),2),1 if v[7]>1.68 else 0])
  raw=G['raw'];inb=G['pairs'](G['J']['inbound']);r=lambda a:[round(a[0],2),round(a[1],2)]
  rails=[[q[0]]+[round(v,2) for v in q[1:]] for q in G['J']['rails'] if q[1]<-3560 or q[-3]<-3560]
  out=[r(G['track'](s)) for s in range(AXIS,10688,2)];k=min(range(len(inb)),key=lambda i:G['dist'](inb[i],G['track'](AXIS)));back=[r(a) for a in inb[k-3:]]
  return dict(lines=lines,lanes=lanes,cars=cars,paved=[[a-OFF,b-OFF] for a,b in PAVED],bridge=[a-OFF for a in BRIDGE],park=[[q['from']-OFF,q['to']-OFF,q['offset']] for q in RD['parkingRows']],loop=out,back=back,yard=rails,**{k:[round(v,2) for v in G['service'][k]] for k in G['service']})

# heights the survey gives wrong: it counts the towers on top, and the roofs
for g,a,l,h in((-1,4512,4,15),(1,4471,5,22),(1,4202,9,36),(-1,6345,8,27),(-1,10525,5,17)):
  r=[q for q in LOOK if q[0]==g and q[1]==a][0];r[3].update(l=l,h=h)
