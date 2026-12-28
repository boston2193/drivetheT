// The 1900s' doors: the user's own platform recording (CRRC door chime.m4a), cut by tools/cut1900doors.js into sounds/doors1900.wav.
// open = everything the recording has of the doors opening: the slide and both ding dongs (the user asked for all of it, 28 Dec) · shut = the whole closing: paired beeps, whir, thud
// one = the single beep the train repeats while its doors stand open, every 2 s in the recording
// warn = only the beeps at the start of the closing, for the chime button in the cab
// DELAY = seconds of warning between the closing chime and the doors moving, per fleet
export const DELAY={1900:2.2,1800:1.6,1700:1.4,1500:1.45},OLD={shut:[0,3.91],open:[4.11,1.35]},DOOR={one:[2.98,.46],open:[0,2.93],shut:[3.488,4.035],warn:[3.488,2.1]};
