// The 1900s' doors: the user's own platform recording (CRRC door chime.m4a), cut by tools/cut1900doors.js into sounds/doors1900.wav.
// open = the whir alone (the beep before it and the half-second tone after it, from 1.92 s, are left out) · shut = the whole closing: paired beeps, whir, thud
// one = the single beep the train repeats while its doors stand open, every 2 s in the recording
// warn = only the beeps at the start of the closing, for the chime button in the cab
// DELAY = seconds of warning between the closing chime and the doors moving, per fleet
export const DELAY={1900:2.2,1800:1.6,1700:1.2,1500:1.2},DOOR={one:[2.98,.46],open:[1.2,.71],shut:[3.488,4.035],warn:[3.488,2.1]};
