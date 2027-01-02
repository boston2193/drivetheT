// "Entering X" belongs to the last stretch before the platform: it starts when the station comes into view and is over when the front of the train gets there (the user, 2 Jan 2027).
// dist: metres to the stop marker · plat: metres from the near end of the platform to that marker · v: m/s · len: seconds the whole call takes, ding included · rest: seconds somebody is still talking
export const due=({dist,plat,v,len,rest=0})=>dist-plat<=Math.max(18,v*(len+rest+1.3));
// too late for it: the nose is at the platform already
export const late=(dist,plat)=>dist<plat+4;
