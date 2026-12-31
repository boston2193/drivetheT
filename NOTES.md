# Red Line game: where it stands (25 Dec 2026)

Kendall/MIT to Park Street over the Longfellow is drivable in four fleets (1900, 1800, 1700, 1500), in sunset or midday.
Relaxed by design: the train keeps to the limit and stops itself at the marker; no score, no clock.

## Files
- js/drive.js: movement. `cruise` is the automatic system (smooth, one brake application per stop).
- js/interior.js: passenger car interiors for every fleet. js/cab.js: driver's cabs. js/train.js, js/fleets.js: car bodies.
- js/bridge.js: Longfellow, lookout bays (BAYS), Charles/MGH. js/life.js: walkers, cyclists, photographers, boats.
- js/tunnel.js: tunnels, stations, crossovers before Park (JOINTS), speed signs (SIGNS). js/city.js: skyline and land.
- js/audio.js: sound. Tables ACC/FAST/BRK (1800) and ACC19 + MOT (1900) say which second of the recording matches which speed.

## Sounds made from the user's recordings (sounds/originals)
- GLt7 horn -> horn.wav (tools/clean_horn.py); one horn for all, Red Line slightly deeper and louder.
- Recording 10 (1800 motors, pickup) -> motor1800.m4a. Recording 11 (1900 motors, Davis-Alewife) -> motor1900.m4a.
- Recording 12 (platform) -> chime1800.wav; its pull-away is the brightness reference for the 1800.
- tools/clean_motor.js does the motors (`clean`) and chime (`chime`). 1900 speed scale (2.6 Hz per mph) is an estimate.
- CRRC door chime -> doors1900.wav (tools/cut1900doors.js; js/doorsound.js): the user's real clip, opening / waiting beep / whole closing sequence; doors wait 2.2 s (DELAY).
- js/oldtrain.js: 1700/1500 play ONLY the user's Recording 13 (user: "actual sounds, not mockups"): whole pull-in timed to the stop, whole pull-out, door chime, dump, rolling loop, single wheel thumps and squeaks, standing sound. EQ at the top takes out the phone's boxiness. 1500 = same clip, lower, louder, rougher.
- js/buzzsaw.js: 1800 braking buzz, still generated. F was rejected ("dryer cycle end"). G (in the game), H (more hiss), I (deeper) follow the regenerative-braking pulse pattern measured in Recording 10, 66-84 s: it steps through patterns as the train slows, cuts out near 3 mph. Set by BUZZ in js/audio.js.
- Recording 13 (1700 pulling in, doors, pulling out) -> real1700.wav, cut by tools/cut1700.js; cut points in js/real1700.js.
- Master controller: drum in js/cab.js for 1500/1700, after a Boston Globe photo of car 01632.
- Resolution scaling in game.js: never below 1 dot per pixel, recovers after 6 smooth seconds.
- Rails and air on the newer trains, the 1800 buzz, passing trains and ear pressure are still synthesised.

- js/passing.js: meeting another train (roar, slam, wheels car by car) and, on 1700/1500 in tunnels, ears plugging and popping. game.js `rendezvous` times one meeting mid-tunnel after Charles.

## Waiting for / later
- SOUND IS ON HOLD: the user calls all current recordings placeholders (they sound like induction recordings) and will record properly on the T from 4 Jan 2027. Do not fine-tune before then; swap the new files in.
- Rain mode is in (see below). Next: leaks in tunnels and stations, some you drive through; grimy tunnels (dirt on some lights, stalactites, water damage, stains). Go all out on Green Line tunnels later.
- When the new recordings come: motors for every fleet, 1800 braking buzz, a real 1500, passing trains.
- Broadway; then the Green Line C branch with Beacon St running.

Test page: tools/serve.py, http://localhost:8123/index.html (?dev adds test hooks, tools/check.js makes contact sheets).

## 24 Dec, later: cabs and interiors from the user's photos
- 1500/1600/1700 cab (all identical, per the user): desk in js/cab.js, `pale` branch, after their photo of car 01632. Drum controller R0 .135 m in the middle, button box at the left, red mushroom = emergency brake.
- js/interior.js `style`: 0 = 1500/1700 (gray, purple speckled seats, steel armrests, wear via `WORN` in js/fleets.js), 1 = 1800 (cream, confetti fabric, wide light panels), 2 = 1900 (white, red seats, yellow poles, screens). Signs share one picture (`TILE`).
- Tests: tools/inside.js (stills), tools/ride.js (all fleets, no drawing, 1-2 minutes). D.dist() counts to the front of the stop mark, about 64 m past stops[k].s.
- tools/mix.js renders the game's real sound for any trip to a file (from the page /tools/); tools/stoplive.js runs one full live stop per fleet.

## 24 Dec, night: rain mode
- On/off: Rainstorm button on the menu, Rain button or R during the ride (`setRain` in game.js), ?rain in the address. Works with sunset and midday (`stormsunset`, `stormday` in js/env.js, own sky `DOME`).
- js/rain.js: falling rain (two layers, two far curtains), splashes, drips off the Charles canopy and tunnel mouths, lightning, drops on windows (`GlassPass` copies the picture and bends it), wiper clearing (`ages`), wet ground (`wet()` on the shared materials), river (`stormWater`). Shared settings in `W`. Rain only falls between the portals, not in your car or under the canopies.
- js/storm.js: rain, wind and thunder sound, all made up (no recording yet). js/life.js `weather`: umbrellas, fewer people, boats go home.
- Loading screen jokes: JOKES / LINES at the top of game.js. The user's three always show; ?dev skips the waiting.
- Tests: tools/rainshots.js (stills), tools/stormsound.js (levels), tools/stoplive.js takes (fleet, true) for a stop in the rain.

## 24 Dec, later still: clearer old trains, grime and leaks, mishaps, test mode
- 1700/1500: tools/cut1700.js `clear` evens out the user's Recording 13 (still the only source); horn skips the compressor (js/audio.js `hd`). All of it is waiting for the user's recordings from 4 Jan 2027.
- js/grime.js: `LEAKS` (places in track metres; `pour` = across your track at 7716, 9106, 9372), dirt shader on every underground material, stalactites, buckets. The user says Park is NOT that bad in real life: `nt` keeps 9590-9730 clean. Kendall and the tunnels stay grimy.
- js/gags.js `Gags`: the rider in the red jacket who won't hold on (45% of rides, `RIDE.fall`) and the surprise red signal (15%, `RIDE.red`, places in `SPOTS`), complaints in `GRIPES`/`CONTROL`/`COOL`/`WITNESS`. Never counts against the driver. Pulling the emergency brake yourself also throws people.
- Test mode (menu button or ?test): both promised once per ride, warnings from `notice()`, split screen drawn by `paint` in js/game.js (cab and seat drawn in turn into #split). Camera button leaves and re-enters the split.
- Tests: tools/gagtest.js `gagRide` (stills at chosen moments). The self-driving train closes doors only after the lean-out, which runs with drawing, so a whole fast-forwarded ride must also call K.paint.
- Speed: people are drawn through `Nearby` (js/people.js): fine models within 24 m of the camera, plain ones to 300 m, nobody beyond. The original crowd meshes are only the data. tools/speed.js counts triangles (bridge cab 9.9 M, was 19.8 M). In split view both halves share the cab's shadows (`env.hold`).
- 24 Dec fixes after the user's first test: seat view turns to the aisle by the shorter way from wherever you look and dragging takes over (`seatAim`, `grab`), leaning out recentres first, chase view drags the right way; glass dries in about 6-9 s with the wiper (js/rain.js `wiping`); cab controls work in split view (`ccam`, `cabW`). Test: tools/fixtest.js.

## 24 Dec, last: Beacon Street (Green Line C), scenery only
- beacon.html, code in js/beacon/: core (route `Route`, mesh collector `Buf`, 110 m `Blocks`), street, houses, trees, herd (near/far versions), things (stops, wires, lamps, signals, gardens, cars, walkers), trolley, main (views, controls, light). Map data from tools/build_beacon.py -> data/beacon.json. s = metres along the outbound track, w = metres to its right (north).
- Views: Trolley (W/S, Space), Walk, Fly; stops along the bottom; Midday / Sunset (`beaconday`, `beaconsunset` in js/env.js; `cap` keeps the sky from blinding); H hides the buttons.
- From the user: the bank on the right between Brandon Hall and Washington Sq is tall and full of tall trees (raised 3 m in `Route`, trees in `buildTrees`). Houses added on side streets where the map has holes (`tris.filled`).
- js/bricks.js: one old-brick texture for Beacon Street and for Beacon Hill (js/city.js facades).
- Big tunnel waterfalls only in rain. New 1800 desk in js/cab.js from the user's photo of 01815.
- Tests: beacon.html?dev and tools/beaconshots.js. Next: drive a real trolley here, rain, Green Line tunnels.

## 24 Dec, after the user's second test
- Doors like real life: the train stops, the operator leans out (`lookout` in js/game.js), a gloved hand works a raised flat panel under the side window (js/cab.js `doorBtn`, `reach`). Park (`parkStreet`, `parkStep`): right open, look, walk, left open, walk back, check, right shut, walk, left shut. Chime only just before closing. Pilot light DOORS SHUT.
- On-screen buttons are hidden with a mouse, shown on touch. Buttons that switch something stay lit (`LIT` in js/cab.js, fed by `c.on` in `hud`); blue AUTO lamp above the gauges.
- V = wide view, platform and door panel together (`WIDE` in js/game.js).
- Graphics slider on the menu: js/gfx.js `LEVELS` (textures and light only, nothing removed; also used by beacon.html).
- Sound: real1700.wav re-cut without the frequency gating that sounded underwater (tools/cut1700.js); crossover in js/clatter.js, level `xg` in js/audio.js. Only measured, never heard by Claude.
- Random places for falls, red signals and waterfalls; train ads `PRAISE` in js/interior.js; js/cvs.js; clear windows at Charles/MGH in js/bridge.js; 1500-1800 seats neutral gray.
- Beacon Street: every stop has its own look (`LOOK` in js/beacon/things.js) and its place comes from `STOPS` (platform middles; only Coolidge Corner and Englewood are staggered). Heights corrected by `FIX` in tools/build_beacon.py. More trees, Washington Square block in things.js.
- Tests: tools/redshots.js (`run`, `sheet`). A fast-forwarded ride still waits 2.2 real seconds before the end screen.

## 25 Dec: whole Red Line Porter to Broadway, Green Line tunnel, C and D branches
- Red Line: js/line.js builds the tunnel piece by piece as the train moves; stations in `PLAT` (js/tunnel.js): Porter, Harvard, Central, Kendall, Charles, Park, Downtown Crossing, South Station, Broadway (left doors). "Start at" on the menu (`setFrom`, stored as redline.from). Track spacing `SEP` in js/track.js. Harvard was moved about 120 m to fit the map. Porter is simplified (level platforms).
- Doors only from the panel under the side window; "Automatic doors" on the menu is separate from AUTO. 1900 beeps every 2 s while the doors are open (`waiting` in js/audio.js, runs on the sound clock, so it is silent in a tab that was never clicked). Pilot light DOORS OPEN is off when shut. Signals: js/signals.js `BLOCKS`. Control messages: js/control.js.
- Green tunnel: js/green/gtrack.js (track, `DEEP` stations, `DEPTH`), tube.js (tunnel and stations, built piece by piece), deep.js (people, passing trolleys; used by both branches). Beacon s = tunnel s - 4437.87. data/green.json. Tunnel depths, station colours and some layouts are estimates.
- C branch: beacon.html, starts at Government Center. js/beacon/stops.js holds platforms, signs, shelters (`later` = rebuilt stops whose shelters are not up yet). The old `LOOK` text above is out of date.
- D branch: dline.html, js/green/dmain.js (views, controls), dscene.js (tracks, bridges, stops, houses, ponds, woods). Data: tools/build_dline.py <folder with elevD.txt, bldD.json, roadD.json, route.json, pond.json> -> data/dline.json. Real curves, ground heights, bridges, building outlines; house colours, shelters and trees are invented. Yards at Reservoir and Riverside are simplified.
- Green pages: no automatic station stops.
- Checked 25 Dec: hand-door rides on 1700 (Porter to Broadway), 1500 (Central to Broadway), 1800 (Porter to Park) and 1900 (Charles to Broadway), all sped up; both Green rides end to end; all stop buttons; phone layout. Not done: a whole Red Line ride at real speed, listening to any sound.
- Tests: tools/doortest.js `handRide`, tools/liveride.js, tools/beaconshots.js (works on both Green pages).

## 25 Dec, evening: satire first, real sounds, Green Line stations and trolleys
The user's direction now: satire over strict simulation, relatable jokes, special events RARE.
- Jokes: js/satire.js (all lines: rider talk, PA asides, countdown boards `COUNT`/`COUNT_G`, report card, `NOPE` = Type 10 answers, `DESK` = Green cab buttons). js/critters.js (goose on the bridge, tree/couch/squirrel), js/clock.js (countdown signs), js/gags.js `RIDE` = odds per ride. Test mode promises them.
- The Red Comet: `cometStep` in js/game.js, 18% of rides (raised by request 2026-12-26), at Central, Kendall, Charles or Park: old train across the platform, the user's recording (sounds/comet1.wav, comet2.wav), it leaves while the operator talks. Claude cannot hear: which of the two clips has the exact words of the caption is unknown.
- Sounds: tools/realvid.js cuts sounds/originals/cuts/*.wav (from the user's videos "red line trains", "harvard sq 1700" and the Red Comet recording) into real1700.wav (cut table in js/real1700.js, incl. `roll15` = real 1500, `idle` = air whirl at 2:41, `many` = Park's door bells, `pa` = PA chime), buzz1800.wav, comet1/2.wav. tools/greenvid.js -> green.wav (Green Line, only stretches with one kind of trolley). Tools: tools/spec.js (sound pictures), tools/satiretest.js, tools/comettest.js.
- Green stations: js/green/gov.js (Government Center wedge), js/green/hall.js (`HALLS`: Park + four tracks + Boylston, and Kenmore; layout tables in metres along / beside our track). Kenmore: C/D outside, B ramp inside, ends in a black portal. Pleasant Street bricked up. Cutouts and paint from js/nooks.js. Column places, stairs, colours partly estimated.
- Ride speed under ground: `pace` in js/green/deep.js (25 m/s between stations, 6 through them; W/S scale it).
- Trolleys: js/beacon/trolley.js `SPEC` (Types 7, 8, 9). Cabs js/green/cab.js, picker/sound/talk shared by both pages in js/green/ride.js, sound js/green/sound.js. Choice stored as greenline.type; ?type=7|8|9. Menu part: js/menu.js. No Type 10 model on purpose.
- Checked: both Green rides sped up, stills of all stations and trolleys, all four Red fleets with tools/ride.js. Not checked: anything by ear, a whole ride at real speed.
- Left: real shelters at C stops, rain on the C branch, stopping a trolley at stations yourself, new recordings from 4 Jan 2027.
References only, never copied: estacions.albertguillaumes.cat, Wikimedia Commons photos, OpenStreetMap.

## Sounds, 2026-12-25 late evening (queue finished and tested in the game)
- Voices: `out` ends before "next Alewife train arrives in 14 minutes"; `roll15` is 5.8 s; comet2.wav is not played. A voice scan of real1700.wav finds nothing.
- Red Comet muffles from 5.2 s and is silent by 7.1 s ("next stop, Downtown Crossing" is at 7.3 s).
- P.A. and door chime buttons: audio.js paChime(loud,true) / bellButton.
- Brakes: oldtrain.js brakes(), cuts brk0-3 (Charles x2, JFK, Recording 13), all fleets, SQUEAL = loudness and pitch per fleet.
- Crossovers: clatter.js, all recorded now: hits x0-x5 and stretch xbed from the Red Comet recording at 11.4-13.0, 17.2 and 21.2 s (user: "one second later" than the first try at 10.6 s). NOT 42-53 s: that is another train arriving at Park with announcements over it. If the user says the crossovers are elsewhere, change x* in tools/realvid.js.
- 1900 doors: opening sound shortened to leave out a tone after the whir.
- Not-a-train check: every file in sounds/ was scanned (voices, and Apple's sound labels). Scans can miss quiet things; the user's ears decide. Standing rule: scan every new recording before it goes in. Wanted exceptions: Red Comet operator, chimes.
Tools: tools/voicescan (v2 = voices, say = offline speech-to-text, tags = names every sound, sq = squeals, spg = picture of a sound); tools/mixcheck.js (offline loudness of a stop and of the crossovers).

## 25 Dec, night: stations from photos, detailed trolleys, new trolley cabs

- js/stationlooks.js: Downtown Crossing (dark and dank), Broadway, South Station, Central and the others, matched to photos.
- Red Line: weather buttons at the top (#sky), auto doors button in the cab, fewer door cycles at Park, 1800 buzz down to 5 mph, more curve squeal
  (CURVE in js/oldtrain.js), quieter when creeping past a standing train (js/passing.js).
- js/green/park.js: Park Street's Green Line level (zone flag pk in js/green/hall.js). Steel columns, herringbone pavers, dark ceiling, mosaic, shops.
  Arlington, Copley and Hynes have the green posts and white beam (mid / low in js/green/tube.js), from the user's Riverside to Government Center front-view video.
- js/beacon/trolley3d.js: the detailed trolleys (CAR table: windows, doors, nose per type). js/beacon/trolley.js keeps the plain ones for further than 75 m (T.LOD).
- js/green/cab.js: cabs from photos. The 8 working buttons are at BT; the click areas in js/green/ride.js hit() must match. The rocker switches (DUD) do nothing.
- Type 8 motors: sounds/motor8.m4a (MOT[8] in js/audio.js). Recorded by Ebara Express, @VVVF_tokyu2000, not by the user: ask or credit before the game is made public.
  The front-view video (Kevin HLD) was only looked at; nothing from it is in the game.
- Switches: FROGS in js/green/ride.js; a Type 8 is hit and shaken hardest. Boylston curve: SQ in js/green/sound.js sets how loud, it bypasses the limiter through its own soft clip.
- Tests: tools/deepshots.js (underground pictures), tools/trolleyshots.js (trolleys, cabs), tools/greenears.js (loudness), tools/greendrive.js (rides itself from stop to stop), tools/tunnelshots.js (free camera underground).

## 26 Dec: queue finished, Green interiors and stations redone from the user's drawing and photos

- Same layout, keys and cameras on Green as on Red: green.css, js/green/page.js, cams.js, run.js. D signals and traffic are connected. Gongs are varied real ones, door alarm is two-tone.
- Interiors of Types 7/8/9: js/green/saloon.js, fronts after the user's sketch (shots/draw-cab-above.png). Moving doors: js/green/doors.js (7 and 8 fold in two, 9 slides out).
- Government Center (js/green/gov.js): speckled terrazzo with long slanting joints, dark ceiling blades, riveted pale columns, triple ad screens, steel elevators, Blue Line signs. Arlington (`dk` in js/green/tube.js): dark ceiling, square lights, ARLINGTON band and lit adverts between the tracks. Copley: gates with glass flaps, round booth (js/exits.js, `flap`, `booth`). Park (js/green/park.js): walls, double lights across, ad boards, taken from the photo page the user opened.
- 1800 buzzsaw: holds 2.4-4.8 s with gaps of about half a second, unbroken from 12 mph down to 5 (js/buzzsaw.js). Bursts of 1-2 s with equal gaps were "too intermittent" (user).
- draw.html: drawing board; draw.html?set=park = Park Street sheets. Drawings are saved as shots/draw-*.png (the user's, keep).
- Checked: Type 9 on C (Government Center to Hawes St) and Type 7 on D (Boylston to Reservoir) sped up, no errors, stops within 0.3 m; all keys on C; manual W/S/Space; doors and farebox by eye; Red page loads to its menu. In ?dev the page looks blurry until B.G.hold3=false: that is only the warm-up picture.
- NOT checked: anything by ear, touch layout, drag lever, Red rides on four fleets through the rebuilt stations, wrong-side doors, end of line, Fly/Walk.

## 26 Dec, afternoon: Park Street from the user's drawing, dark bends, wall markings
- Park Street (js/green/hall.js tables, js/green/park.js building): follows shots/draw-park-above.png. Outer track D (north half) and E (south half), inner track B (north) and C (south), fence nobody may cross, loop track, inbound platform, track 4, side platform with shops, track crossing, passage to the Orange Line. Real stairwells in the floor: red tile = Red Line, green = passage under the tracks. `st` rows = [s, across, kind, direction, width, slant, half length].
- The C branch runs on the inner track at Park (`inner` in hall.js, used by js/green/deep.js), doors on the RIGHT, stops at 872; the D stays on the outer track, doors left, 824.
- js/green/works.js: the bends between Government Center and Park: `murk` = how dark, `WALLS` partitions (link, ply, block), `EQUIP`, `SIGNS`, two bays in the wall (`bayR`, `bayL`).
- Green walls have NO graffiti (user: they are markings of leaks): `markMat` and `oldTile` (crumbling white tile) in js/nooks.js. Same on the Red Line, without the old tile (user: it has no spray paint at all).
- Type 7: all you hear is the HVAC, loud and constant; motors almost silent (user). `hv` in js/green/sound.js, made from the stretch `roll7` of the user's video.
- tools/tunnelshots.js: setup(), then tun([...]) for a free camera underground, places([...]) for pictures.

2026-12-26, evening round (Red and Green)
- js/drive.js: `up()` is one push of W (says why nothing happens; at a platform with unopened doors the second push leaves). `slick`/`sand` = slippery rails in snow or rain above ground, X or the desk button held = sand; self-driving sands for itself and skips a platform it slid past. `free`/`wild` = Green only: one more W at Power 5 ignores the limit. `lock` = derailed.
- Center and front doors are separate (user): `R.w`, `R.k` {c,f} in js/green/run.js.
- js/green/stops.js: FIRST CAR STOP HERE at every Green stop (never on Red) and working door mirrors underground. No clear photo of the real mirror was found.
- Type 8 derails about 1 time in 8 when over the limit on a switch: `R.derail` in run.js, the chance in ride.js.
- js/fog.js: the windshield fogs in snow, defroster clears it. js/green/works.js `hvPipe`: the yellow 13,800V pipe by Kenmore. js/green/hall.js `PART`/`junction`: where the D leaves the C, S 4424 to 4488.
- Curve squeal on every tight curve (`squeal` in ride.js, up to .64, Boylston 1). Measured on Type 7: none .157, .42 .215, .64 .267, Boylston .351, horn .526.
- `rbox` in js/green/cab.js = boxes with rounded edges.

Snow plows (asked for 2026-12-26, "plows on roads"): js/plow.js builds the truck. In snow some of the moving cars turn into plows and back (`swapPlows`): every 8th on Beacon Street, every 7th on the side streets and the D line's roads, 4 on the Longfellow (js/bridge.js, where cars now also keep their distance). The blue of a plow's paint carries its speed to the powder shader.
A herd item with `off` set is not drawn: Beacon Street's moving cars used `off` for their sway and were invisible until this day; it is `sway` now.

2026-12-26, night (all asked for by the user)
- One tap of W is one power step on both lines; the display and the cab lever show the lever, not the motor effort (`D.notch`).
- Brookline Hills: `school()` in js/green/dlook.js, S 7364 to 7412 (`SCHOOL`), the platforms start right after it, so the stop sits at 7456 (moved in dscene.js). `roofed(s)` in dmain.js keeps snow and slippery rails out from under it.
- Slow zone S 8764 to 9300 at 10 mph, with `XOVER` crossovers and `LEADS` into the yard (dlook.js, drawn by `crawl()`); `YARDFROGS` makes the clatter. Takes a self-driven trolley about 2 min 15 s.
- Reservoir Yard: 8 tracks in `YARD`, vehicles in `yard()`: wire car, work train, tamper, rail truck. Trolleys stored there are in `park` (dscene.js). Extra trees from Beaconsfield to the yard are in dscene.js.
- Type 7 pull: `cv` (speed up to which full power holds) and `glide` (share of rolling drag) in LEGS, js/green/run.js. 0 to 38 mph on the level-ish test stretch at S 15960: Type 7 14.5 s, Type 9 26 s, Type 8 38 s.
- js/green/payers.js: `consist()` = which trolleys run together (7 with 8 always, a lone 8 now and then, 9s single or double, never a lone 7; own train too), `payers()` = people who board at the front door and sometimes pay, `walk`/`inCar` = walking in the passenger view with the arrow keys. The Red Line has its own `stroll` in js/game.js (one car, no doorways).
- The cab interior hangs on the operator's eyes and is about 1.4 m ahead of the outside model: anything seen from the cab must be placed in the cab's frame (see `rig.inside` in payers.js).

2026-12-26, later
- "Next stop Porter" was in the Harvard clip (h), 22.1 to 24.3 s, under the 1700's release. It is cut out of `out` (the `hole` in tools/realvid.js; `out` is now 14.9 s). thud0 to thud2 were its syllables and thud3 a beep: all four are real wheel hits now (a 90.83, 91.55, 91.78, b 137.21). The automatic voice scan does NOT catch a quiet voice like this: look at tools/voicescan/spg pictures too (stacked short bars around 400 to 2500 Hz that glide = a voice).
- The 1700s and 1500s howl on every bend (`CURVE`, js/oldtrain.js); tools/curvecheck.js measures it. Sharp bend: 1700 +3.3 dB over the rolling sound (was 1.2), 1500 +2.1 (was .6).
- Left-hand platforms (Broadway) with automatic doors: the operator finishes crossing the cab before pressing (`lookout` in js/game.js).

2026-12-26, evening (user: "ive pulled to the stop marker, sometimes short of it, and it says ive passed it. make the sign the stop marker")
- Green: FIRST CAR STOP HERE stands at p.s+12 (js/green/stops.js), beside the front corner of the cab when stopped at the stop point (p.s+9). It used to be 14.4, so the trolley always settled short of it.
- js/drive.js `skip`: a second W at an unopened platform lets the train roll, and the stop only counts as passed just after `past`, when the doors can no longer be opened. Stopping again sooner clears it. Same on Red.
- Door view (js/green/cams.js): keeps to the side of the stop you are at until you leave, and faces front before changing sides. It used to swing to the next stop's side as the doors shut (Kenmore, Park, Government Center).
- tools/stopcheck.js tries every Green stop by hand.
- Overshooting a little is fine (user: "its hard"): `past` in js/drive.js, `atMark()` everywhere a stop is judged. Doors open up to 12 m past the marker on Red, 18 m on Green (its platforms run on further). On Red nobody uses doors that are past the platform end (`doorsOn` in js/game.js). tools/overshoot.js checks every stop in seconds.

2026-12-26, late night (all asked for by the user)
- Rough track: js/rough.js scatters bad spots (hop, dip, kick, sway, chat) through the tunnels and the D branch, new every ride; the big hop just south of Harvard is always there, for northbound trains too. js/sway.js = springs per fleet. The user does not want constant lurching: calm rides, lurches at bad spots. Type 8s and 1500s suffer most. Riders comment (`gripe`).
- Scenes: js/scenes.js. A scene is an ORDINARY ride that starts just before the event: cab view, all controls, all views. The user rejected the film version (cameras, bars, slow motion); do not bring it back. A beat is [seconds or test, action].
- Holidays come with the snow: js/noel.js (makes things), js/festive.js (where). Only the holiday train itself wears lights: on Green one trolley coming the other way, and your own only in the holiday scene (`star`); on Red only the 1900 that runs late November to New Year. Never lights on other trains.
- Announcements: see the last section; js/mumble.js is back for the 1700s and 1500s (user, 29 Dec).
- Longfellow: a gutter strip closes the gap between the stones and the curb (js/bridge.js).
- clips/1500-harvard-hop.mp4: recorded from the game. The test tab drops to 1 picture a second in the background, so recordings run the loop by hand (G.hold=true, MessageChannel, captureStream(0) + requestFrame).

- 1500 loudness: LEVEL was 2.7 and ran into the limiter all the time (every bang squashed flat). Now 1.45 in js/oldtrain.js, with SQUEAL and CURVE raised to match, so the brakes keep their level; the 1500s still measure about 2.5 times the 1700s.
- Trailer: clips/drive-the-t-trailer.mp4 (44 s). tools/record.js records a shot from a ?dev page (motor and rolling sound included: `K.tick`), tools/film.swift checks and joins clips. The older clips/1500-harvard-hop.mp4 was recorded WITHOUT the running sound.

OPEN
1. Not judged by the user yet: Park Street after their drawing, the dark bends, Type 7 HVAC, everything in the evening and night rounds above.
2. The checks above.
Later: C shelters, the user's own recordings from 4 Jan 2027.

## Phones
- `js/phone.js` and `phone.css` hold everything that is different on a touch screen: smaller shapes and pictures, surfaces prepared in the background, Low graphics by default, the thin button row with More, hold Power/Brake, a wider view, upright only. Add `?phone` on a computer to try the memory side of it.
- Rain on the Green Line is `js/green/rainy.js`; add `?rain` to start in it.

2026-12-27 (all asked for by the user)
- Type 10: js/green/tenspec.js (measurements), js/green/ten.js (body, inside and its own picture sheet), js/green/tencab.js (cab). Seven sections, runs alone. The first pick answers with one random `NOPE` line, the second with `FINE`, and then it is unlocked (`TEN.ok`, stored as greenline.ten). Built from photos and the user's video of the pilot car; the plain wall at the back of that car is only there because the pilot was a few sections long, so it is left out.
- Sound of the 9 and 10: the 9's recorded rolling sound for both ("it is good and gives them a bit of character") and on top a made-up motor whine (`WHINE`, js/green/sound.js) until the user records the real ones. Real Type 10 motors are a different make from the 9's.
- Opening: js/montage.js, four shots behind the menu: Longfellow, the Orange Line 1200 burning on the Mystic River bridge, a tunnel, Longfellow close up. The 1200 is `SPEC[1200]` in js/fleets.js, outside only. With reduced motion only the first shot shows. The shots are prepared during loading (`warm`).
- Trackside view at an underground stop stands on the platform when the trolley is stopped there (Government Center used to show only wall).
- Loading on shaky connections (user: "failed to fetch", on some devices, sometimes): js/boot.js runs first on every page. Downloads from data/ and sounds/ get five tries. When a code file is missing or an older copy does not fit the others, the page reloads itself, from the second time on with fresh copies (GitHub lets devices keep files for 10 minutes, so right after an upload some hold a mix). After that it says what is wrong and shows Try again.

2026-12-28
- The Green Line C did not load on some devices because of ad blockers, not the connection: a common blocking list stops every address containing `/beacon.js`, and that also hits `data/beacon.json`. The file is now `data/cbranch.json`. Never name a file `beacon.js...` again, and check new names against the usual lists. When one file is blocked while others arrive, js/boot.js says so and names the file.
- Full manual (asked for by the user, OFF by default): js/manual.js holds the switch (menu, Green pane, pause cards, `?manual`), js/drive.js the rules (`D.raw`, `D.solid`, `D.ack`). No braking for limits, signals or stations. Over the limit an alarm sounds; ACK in the cab, K, or the phone button silences it and you may carry on. It sounds again after slowing and speeding again, or on a lower limit. The emergency brake comes by itself only for something you would hit, plus the rare surprise red signal. "Drive for me" still stops properly. Check: tools/manualcheck.js.
- Green desks: orange ACK button on all four (7: was STEP, 8 and 10: was LAMP TEST, 9: was TYPE 10?). The automatic doors button is turquoise on every train now, orange is ACK only.
- iPhone simulator: when even a bare beep page cannot start sound, Safari's graphics process crashes together with it and the game shows "taken out of service". That is the simulator, not the game.

2026-12-28, realism round (asked for by the user: "a watered down version of msfs but for mbta")
- Realism mode: js/realism.js, separate from Full manual, OFF by default. No jokes or surprise events, calm track, no driving help, no automatic doors, P.A. is yours (T), too fast for too long = emergency brake. `strict()` = no jokes now. The painted posters keep their jokes. The Green cab is rebuilt when the mode changes, so the notes on the desk go too.
- Orders from Control: js/holds.js (big popup), js/flagger.js (person with a lantern, underground only). At most two in a ride and well apart; about 12 seconds normally, about a minute in Realism. Test with `?hold` and `?flag`.
- Charlie: js/green/charlie.js, rare, at Government Center; `?charlie`.
- Nothing may pop: js/fade.js dissolves things in and out. Do not solve flashing by pushing detail further out, that halves the speed. At speed the things off to the sides get simpler (RUSH).
- In the cab only the cab is drawn in full: Red hides all its own cars, Green shows a plain passenger area past the curtain. In the passenger view the cab is not drawn.
- Tunnel light per pixel: js/tubes.js. Trolley cabs: js/green/cablit.js, passenger area: js/green/saloonlit.js, dirt on the bodies: js/beacon/wear.js. Look at photos before touching a Green cab; the curtain hangs where the user drew it, behind the operator.
- Computers start on Medium graphics (js/gfx.js FULL).
- Nothing may float: every sign and advert needs something that holds it (user, about Boylston). tools/look.js (Green) and tools/real.js (Red) make contact sheets of any place; tools/redride.js and tools/greenride.js drive whole runs by themselves in seconds.
- Cab switches move (user: "the switches in cabs should flip when they're on"): rockers tip over and stay, knobs turn, push buttons stay in while on, the rest spring back. Green: `bank()` in js/green/cablit.js, state in `stands` (js/green/deskwork.js). Red: `move()` in js/cab.js, state in `c.on` (js/game.js). tools/switches.js puts all off beside all on.
- Green tunnels rebuilt 28 Dec 2026 from the user's own photo of the C/D split: `js/green/bore.js` (blocks, rusty posts, cable shelf, lamp row, roof with lime, dirt bed, kerb, yellow distance boards, round corners and ribs), dirt kinds `bore`, `dirt`, `gleam` in js/grime.js. Lamps there are tubes (js/tubes.js), packed with s + 12000.
- Tab icons: `icons/red-*.png` (1700, index.html) and `icons/green-*.png` (Type 7, both Green pages), photographed from the game models with `tools/icon.js`; 32 and 192 see-through, 180 on a plain ground for phone home screens.

## 28 December 2026: tunnels toned down, Harvard, recordings, holiday train, the D's stones
- **Tunnels:** less grime (js/grime.js), about one stretch in six is decently kept. Lamps dimmer; 16% are dead and 10% flicker (`fate()` in js/line.js and js/tubes.js; a failing lamp is stored with a negative blue).
- **Harvard:** js/harvard.js builds the lower platform from photos; js/split.js calls it. People walk round the columns (`posts` in js/tunnel.js).
- **Signal trouble** is rare: js/holds.js, js/gags.js.
- **Realism mode:** riders complain only about how you drive (js/badride.js). A smooth ride is silent.
- **Green Line sounds, all recorded by the player:** wheels in curves (sounds/screech.wav, tools/cutscreech.js), doors closing (greendoor.wav; `SHUT` in js/green/run.js makes the doors meet on the thud) and the farebox (fare.wav: declined at 0 s, accepted at 1 s), both tools/cutgreen28.js; other trolleys dinging, the door beep and the P.A. chime (dings18, beep18, chime18.wav, tools/cut18.js). People talking in the last recording were left out.
- **1900s doors:** the whole opening of the recording plays, chimes and slide (js/doorsound.js). Door slides for the other trains wait for recordings.
- **Green view** never turns by itself at stops; V turns to the doors. Fares are quick (js/green/payers.js).
- **Holiday train switch:** js/holitrain.js, both lines: off, passes you, you drive it. Never on by itself (user). The Type 10 has no lights, so driving it switches to a Type 7.
- **D branch bed:** `berm()` and `sunk()` in js/green/dlook.js: tracks ride on a ridge of stone, level at stops, bridges, switches and yards. Anything new beside the rails should ask `land()` for its height.

## 28 December 2026, later: cabs, windshields, headroom
- **Red cabs:** js/cabroom.js builds everything behind the desk (back wall, door, ceiling, seat). The 1500s, 1700s and 1800s have a window each side of the cab door, covered on both sides with posters, bags and cardboard (js/junk.js, user). The 1900s do not.
- **Type 7 windshield:** two panes meeting at one thin, slightly angled beam. **Type 8:** stands upright, inside and outside (`CAR[8].lean`). Both from the user and photos; do not lean the 8 back again.
- **Standing passengers** see from about 1.5 m so nobody is on the ceiling.
- **Sounds:** the P.A. bell is the player's own recording, made crisp (sounds/chime18.wav, tools/chimes.js). The farebox is the recording with only the hiss removed.
- Check helpers: tools/cabround.js (whole cab, six views), tools/stand.js, tools/soundsheet.js (pictures of sounds).

## 28 December 2026, night: people, graphics, menu, interiors, ads, signs, trolley cabs
- **Announcements:** the Red Line's are the 1800s' own automatic voice, see Update 16; the 1900s ding by themselves; on the 1700s and 1500s an operator mumbles (js/mumble.js). The Green Line plays the real automatic ones at eight stops (sounds/anngreen.m4a, tools/cutann.js). tools/voicescan looks for voices in a recording.
- **People:** sculpted in tools/sculpt.js + tools/booth.js, stored in data/people.bin (and people0.bin for close up), dressed and posed by js/people.js. New faces and clothes every ride. The rider who does not hold on is never the same person.
- **Graphics:** js/gfx.js has the levels. Max is separate (js/maxgfx.js): off by default, asks twice, turns itself off after a crash or a long crawl. Reflections (js/shine.js) only on water, glass and polished metal: floors on the T do not shine (player).
- **Menu and options:** js/options.js + options.css, the same list in the menu and in every pause card.
- **Red interiors:** js/interior.js. The older the car, the more yellowed, scratched and patched. **Ads:** js/ads.js, some look real, the rest are jokes; no real businesses. On Green: inside the 9s and 10s, rarely an 8, never a 7; on the outside of about four trolleys in ten.
- **Station signs:** js/signs.js, after photos of real ones.
- **Trolley cabs:** js/green/cabfit.js adds everything that is not the desk (lamp, vent, speaker, hatch, vest, extinguisher, notices). The Type 10 has a real cab door with a window in js/green/tencab.js.

## 28 December 2026, late: Porter, station looks, trolley fronts, boarding, exteriors
- **Porter** (js/porter.js): southbound is the UPPER level and its platform is on the LEFT. Green stations repainted after photos (js/green/tube.js, hall.js).
- **Faces** are painted per pixel (js/facepaint.js) so they stay clean at every distance. Calm eyes: people should look friendly, never stare.
- **Fronts of the 7, 8 and 9** (js/green/curtain.js, user's photo): border, farebox, curtain, diagonal piece, big partition with the number. Same layout on all three, each in its own colors. Click the curtain to stow or hang it.
- **Boarding** (js/green/payers.js): people get on at every open door. On the street they tap by the door; underground nobody taps, they paid at the faregates (user). Careful: `world.under(s)` is 1 OUTDOORS and 0 under ground.
- **Trolleys are mirror-symmetrical:** on a left-hand platform the "front door" is the one at the back, by the other cab.
- **Door switches** on the desks are momentary: they flick the right way and spring back.
- **Bump clunk:** the double thud of the derail button is what a 7 or 8 does over a bump in the track (user), so rough spots play it.
- **Type 8 standing:** hums like the ventilation, quieter than a 7 (sounds/hum8.wav, tools/cuthum.js, from the user's own ride).
- **Closing doors:** the thunk before the beeps is cut from greendoor.wav (user); the leaves meet on the thud 2.1 s in.
- **Exteriors:** trolleys in js/beacon/shell.js and trolley3d.js, Red cars in js/fleets.js and js/train.js, dirt in js/beacon/wear.js. Pictures of any car from outside: tools/outside.js.
- **Announcements** cut again with a gentler cleaner (`ease` in tools/clean_events.js); the first one ate whole words.
- **Black flash on Max:** the drawing area was resized after the picture was drawn. Resize only before drawing.
- **tools/fuzz.js** opens every page with every train, start, weather and setting and lists the ones that fail. Run it before publishing. **tools/board.js**: boarding pictures.
- **Tunnel signs** (js/exitsign.js, the user's design): white, three high, two wide, a way out over each arrow, feet written in the arrow (plain triangle, flat back), then THIS IS A WESTBOUND TRACK. Every 300 to 500 ft on the Green Line, about every 1000 on the Red, never within 75 m of a platform. Emergency exits only on long stretches (before Copley and Hynes; more on the Red): a steel push-door with a tall lit cover beside it, EMERGENCY EXIT in thin letters one under the other.
- **Platform ends** (js/gate.js, after the user's photo): a yellow square-tube gate with the red and white DANGER / NO PASSING sign on its top bar; at some ends only the sign, on the wall. At Harvard and Charles the train stops short of the end (`at` in js/tunnel.js): gate, railing, end of the platform.
- **Curb** along the Green tunnel walls on stretches over 450 m: six inches high, narrow, filthy (js/green/bore.js, `curb`).
- **End walls** of stations are flat shapes drawn from both sides: use `flip` from js/geo.js for the back, mirroring and turning gives the same side twice.
- **Type 10 and the holiday train** do not go together: starting that way now gives a Type 7 (it used to stop the game with "reading 'map'").
- **Trail crossing on the D** (js/green/trail.js, asked for by a player in issue 6): 887 m past Chestnut Hill, place from OpenStreetMap, no gates or lights. 10 mph for our trolley and the other ones. Turkeys, a deer or a coyote on most rides (`?animal=turkey`).
- **Where the D turns off the C** the limit is 10, and 25 comes back only when the LAST trolley is past the switch (user): a third value on a speed code in js/drive.js waits for the whole train (`D.len`).
- **Drive for me rings the gong** (user): pulling into a stop, pulling out, and before every street crossing (`bells` in js/green/run.js, `cross` = the streets).
- js/green/sound.js: `step` must wait for `wo`, the last thing `wake` builds.
- The 10 mph where the D turns off is on **both** lines (user saw 25 on the C): `span(...,4410-JOIN.c,4470-JOIN.c,10,1)` in js/beacon/main.js, signs in js/green/deep.js.
- **Autodrive's gong is a run of dings, never one** (user): 12 pulling in, 6 pulling out, 10 before a street or the trail, at the pace of their Recording 18 (`PACE`, `gongs` in js/green/sound.js). The player's own press stays one ding.
- **Type 7 motors** (user: "a little motor sounds not too pronounced"): `WHINE[7]`, only gears, audible under power, close to nothing while coasting. A stand-in until there is a recording.
- **Green doors open without any ding or beep** (user: "only pa that is that"). beep18.wav is no longer played.
- **Crossings on the C without a traffic light** (user's rule: no light for the road, none for the train; checked on OpenStreetMap): Westbourne Terrace, Winthrop Road, Strathmore Road, Ayr Road. Fourth value on a gap in js/beacon/core.js; STOP signs in js/beacon/stray.js. Washington Street keeps its light.
- **Light over the Green doors** (user): tiny, reddish orange, under the box above each door, flashes with each of the three closing beeps. `blink`/`beeping` in js/green/doors.js, times measured in sounds/greendoor.wav; js/green/run.js sets it per closing door.
- **Trolley signals on Beacon Street are all white** (user): bar lying down = stop, triangle = caution, bar standing up = go. Never red, yellow or green.
- **The car on the tracks** (user): `Stray` in js/beacon/stray.js, at Westbourne Terrace and Winthrop Road only, about a third of the times you come by (`?stray` = always). It leaves after one to three gongs or horns, or by itself after 75 s. Drive for me honks by itself. Other trolleys and the street traffic wait for it, and afterwards it joins the traffic. In Realism mode it still happens, with plain messages instead of jokes.

## 28 December, evening: Type 7 nose, Red Line door lights, dead doors, CharlieCards
- Type 7 outside: js/beacon/nose7.js, after the side photo of car 3614. Nose is half an ellipse from above, two flat windshields under a sign box that swells out, roof rolls into it, lamps in a hollow in the green, ribbed black bumper. `front7(x,y)` says where the front is; js/noel.js, the sign and the numbers use it through `frontAt`.
- Red Line door lights are INSIDE only: a white plate with a red light at the top of the bench-side door post (js/interior.js `lampAt`). `me.flash(right,left)` lights them; js/game.js flashes them while the doors chime and shut. Nothing on the outside of the train.
- Older Red trains: 4 rides in 10 have one door out of service (`breakDoor` in js/game.js, `fault` in js/train.js). It stays shut, its light stays on, nobody uses it. `?dead` makes sure of one. Never on the 1900s.
- CharlieCards: js/green/charliecard.js draws the card, js/green/payers.js puts it in the right hand. At the front door they tap the farebox, at the others the reader on the post. js/green/charlie.js is something else (the sandwich event). Riders used to vanish while paying (height was NaN): fixed.
- The number of a rider's body stays the same from the first step to the last (`p.n`), so nobody changes clothes halfway.
- Dev helpers: tools/pic.js (trolley pictures), tools/reddoor.js, tools/tap.js, tools/doorlight.js.

## 28 December, late: passenger mode, stop stickers, dimmer lights

- **Passenger mode** (`js/passenger.js`, shared): you stand on a platform, the train drives itself in, you walk on through an open door, ride, sit or walk about, get off anywhere and wait for the next one. `js/game.js` (Red) and `js/green/rider.js` (C and D) tell it where platforms and doors are and how to send a train. It is the same train you would drive, put back up the line each time.
  - `G.pax` is set while it is on. `G.at` is where you stand when you are not aboard (null when you are): everything that follows the viewer uses `G.at ?? the train's position`, everything that belongs to the train does not.
  - `snd.far` (0 to 1) is how much of your own train you hear from the platform.
  - The menu question is `js/ridemenu.js` (`drivet.ride`, `redline.wait`, `greenline.wait` in the browser's storage). `?ride=Coolidge Corner` on a Green page goes straight to that platform. On the Green pause card there is a button to switch between riding and driving.
  - Testing: the doors are found from the train as last drawn, so draw at least once before boarding.
- **Stop sticker** on the Type 7 and 8 front doors (`stopLeaf` in `js/beacon/shell.js`), after the user's photo of 3626: all red, windows too, STATE / ST / OP / LAW in thin serif letters. 9 and 10 have none.
- The yellow bars across the front doors of the 7, 8 and 9 are gone (user).
- **Lights inside** are lower: `DIM` in `js/green/saloonlit.js` for the Green Line (most), the emissive factors in `js/train.js` and `js/fleets.js` for the Red.
- The trim strip on the 1900s stops at the doorways now.

## 28 December, night: night, both directions, a clearer menu

- **Night** (`js/night.js`, `?time=night`): the third time of day on every line, next to midday and sunset. Street lamps are pools of light on the ground (`Pools`), parked and moving cars have lamps (`CarLights`), windows glow.
- **Direction** (`js/flip.js`, `?dir=in|out`, stored as `redline.dir` and `greenline.dir`). The world is built once and keeps its own metres, `s`. The ride counts its own metres, `u`. `wo(u)` gives the place on the map.
  - Red Line: `u = SUM - s`, and `Flip` is the northbound track. Porter northbound is on the lower level, Harvard northbound on the upper one.
  - Green Line: `js/green/turn.js` measures the inbound rails themselves, because they swing far from ours at Park Street and Government Center. `window.B.U(s)` turns map metres into ride metres, `B.wo(u)` the other way.
  - A trolley on your own track has `dir == DR`. The one that comes toward you has `-DR`.
  - Changing direction opens the page again: signs, signals and stops are set up for one direction. From the menu that happens when you press the button (`turn` in `js/ridemenu.js`, `?go=1` starts by itself).
  - The big scenes are staged southbound and outbound only. Picking one while going the other way opens the page in that direction.
- **Menu** (user: the important things on top, the rest in the drop-downs): line, drive or ride, direction, station, train, time of day, then the button. Weather, help, holiday train, graphics, scenes, test and controls are the drop-downs. The station lists follow the direction (`FROM`, `LISTS` in `js/ridemenu.js`).
- Type 9 ads sit inside their housing, and the Red Line ads next to the cab no longer reach into it.

## 28 Dec, evening: loading pictures, gallery, busker, fare gates, 1200 front
- Loading screen: js/loading.js (one remark plus drawing, about 3 s each, bar under the words, never makes loading longer). Remarks in js/jokes.js; arrays belong together and play in order. Pictures loadart/*.webp are drawn by tools/sketches.js and tools/sketches2.js, matched by the start of the remark in js/sketches.js. The user loves the style: keep it simple, one gag, readable at a glance. A new remark needs a new drawing.
- js/gallery.js: loading gallery, button in the top right of the main menu (user).
- js/busker.js: a guitarist with the user's own Harvard recording (sounds/busker.m4a, only the parts without voices). About one underground station in six, never two in a row; ?busk forces it. Standing places were measured with tools/busktest.js `spots()`.
- js/gates.js: fare gate sounds in underground stations, from the user's recording.
- js/leanout.js: Red Line cab windows slide open to lean out; no power until the operator sits again. Charlie on the Green Line: the operator leans out of the left window.
- Waiting riders face the track (they used to face the wall).
- Type 9: upright curved windshield; roof lines are painted, not metal; crisper edges on all trolleys.
- 'End of the line' on the Green Line is said once (it was picked again every frame and flickered).
- Orange Line in the opening: 1200 front after the user's photo (js/fleets.js, k==1200; tools/look1200.js).
- README.md with docs/*.jpg (own screenshots).

## 28 December 2026, late: potato graphics
- **Potato** (user: "driving fun but not scenery fun", no outside or trackside view because that draws too much) is step -1 of the graphics slider, so saved numbers 0 to 3 keep their meaning. Everything asks `SPUD.on` (js/fade.js): fog instead of a sky and nothing drawn past 460 m (`haze` in js/gfx.js), short reach for trims, signs, hedges (`NEAR` in js/fade.js), plainest trees, cars and people, no shadows, no river mirror, no skyline or boats, a still picture behind the menu, C only switches between the cab and the seat, no walking the street or flying. The cab keeps all its parts.
- **Downtown tunnel in slices** (`slices` in js/geo.js): it used to be one giant shape that was always drawn whole. Now every graphics level only draws the stretches in sight. Not on phones, where shapes are packed differently.
- **Loading screen:** "Loading" with three dots coming and going under the bar (user). They are plain CSS, so they move while the page is busy. The message for a page that cannot load, and its Try again button, are visible again (they were hidden behind the drawings).
- Tools: `tools/potato.js` (cost and picture of a place per level), `tools/parts.js` (what every part of the scene costs), `tools/spudtest.js`.

## Update 15
- **Night light** (js/lamplight.js): one map of the light seen from above (lamps, shop windows, floodlights, ground height), read by every standard material. It replaced the flat discs of light on the ground, which were cut off wherever the ground was not level. `lampPower` sets how strong. Photos of the Longfellow and Coolidge Corner at night are bright: keep detail visible.
- **Ballast** (STONES in js/textures.js): two shifted readings of the stones plus large patches of dirt and rust, so nothing repeats.
- **Green cabs**: the wall behind the operator is flat across the car, only the curtain opening slants (js/green/curtain.js). The light over the doors is at the front edge of the front door, where the operator can see it.
- **Riders who are boarding** are lit by the trolley's own lamps once they are inside (GLOW in js/green/payers.js).
- **Potato graphics** has a painted skyline round the bridge (js/farcity.js), one drawing for all of it.
- **The opening** (js/montage.js) has ten shots: four are drawn live, six are filmed from the game (clips/intro-*.mp4, tools/introshots.js + introfilm.js + frames.swift). A clip that has not loaded in time is left out that round; potato, reduced motion and data saver play none. After changing how the trolleys look, film them again.

## Update 16
- **Trolley outsides** (js/beacon/trolley3d.js, js/beacon/shell.js, js/green/doors.js): windows, doors, wheel openings, colours and roofs measured from side-on photos of a Type 7, 8 and 9. Door leaves have slim windows with nearly round ends (`leafRim`, `leafEnd`), and the rubber bends with the skirt. Far models (js/beacon/trolley.js) follow. Look with `tools/faces.js`, `tools/outside.js`, `tools/noelshot.js` (holiday lights).
- **Wipers** (user): Type 7 has two, one hanging from the top of each pane; Type 8 one long one from the top middle; Type 9 from the bottom. The wiped glass in js/green/rainy.js uses the same pivots. Look with `tools/wipers.js`.
- **Card readers** (user): center doors and every door of a Type 10 have their own beep, sounds/tap.wav (tools/cuttap.py); the front farebox keeps its sound. A declined card at a reader still sounds like the farebox: no recording yet.
- **1800 announcements** (user): sounds/ann18.m4a, cut by tools/cutann18.py from the user's ride. Next stop / entering / with the doors open "Downtown Crossing. The destination of this train is Ashmont." The first two after the 1800s' P.A. ding (not the door chime); with the doors open there is NO ding (user). The train steps back while somebody talks (`dk` in js/audio.js) and the voice goes past the tunnel echo (`vo`): about 10 dB over the train at 30 mph, tools/annloud.js. The Alewife destination is put together from the same voice's words. Only on 1800s. Check with tools/anntest.js.
- **Who presses P.A. in realism mode** (user): only on the 1700s and 1500s (`byHand` in js/game.js), where it is an operator mumbling. 1800s, 1900s and all trolleys announce by themselves.
- **Never silent when parked** (user): `vent` in js/audio.js for the 1800s and 1900s, the Type 8 hum softer for the Type 9 and 10.
- **1800 doors and inside sound** (user: "they slam shut then rattle"): sounds/in1800.m4a, cut by tools/cutin18.py, played by js/in1800.js. The slam falls together with the leaves meeting, so an 1800's doors close in 0.7 s (`TRAVEL`), every other fleet's in 1.9. The car's own hum, standing and running, replaces the made-up one on the 1800s. The riders in the recording talk (the voice scan missed it, the user heard it), so the hum is rebuilt from the recording's colours only, and running it wanders between four pieces.
- **For the Orange and Blue Lines later** (user, 29 Dec): "announcement mix (Orange, Blue, Red, bus)" in sounds/originals (not online). Read off its pictures: new Orange train "This is W..." 1 s, "Next stop: Assembly" 5 s, "This is Chinatown" 13 s, "Next stop / Approaching Downtown Crossing" 15 to 40 s, "Approaching Malden Center" 53 to 65 s; 1800 "Downtown Crossing" about 30 s and "The destination of this train is Braintree" 73 to 76 s; Blue Line "Next stop, Bowdoin" 77 to 84 s; the rest are buses. Nothing in it was missing on the Red Line.

## Update 17
- **Loading does not freeze the page any more** (user: "chrome page unresponsive right before loading is done"). js/rest.js: `rest()` gives the browser a turn every 60 ms inside the long builders (tunnel, tube, street, houses, things, trees, D scene), `drained()` waits for the graphics chip without blocking, `unveil()` draws the first picture a few surfaces at a time. js/textures.js: `preheat()` before the materials are made, `cook()` paints them in pieces. Longest freeze with nothing cached: Red 3.3 -> 0.8 s, C 4.0 -> 0.6 s, D 4.7 -> 0.5 s; loading takes as long as before (Red +0.6 s).
- The builders are async now: await them. Do not use `compileAsync` on computers: it prepares surfaces that are never drawn and took over 20 s. No timers while loading: in a background tab each waits a whole second (`nap()` does not).
- Measure loading only with the test tab in front.

## Update 18
- **Doors on both sides** (user, Park Street going in): js/green/run.js keeps the doors per side (`R.on(1)` right, `R.on(-1)` left, `R.other`); a stop with a platform on each side has `both` (third value in INS, js/green/deep.js). V and L turn to one side, then the other, then back. The phone button and automatic doors work both sides together.
- **Past the last stop** (user: could not close the doors at Government Center): `D.onward` in js/drive.js lets a line go on at its last stop. Doors shut, power, and after some 35 m `turnRound` opens the same line the other way, at its first stop. Self-driving stays on.
- **Last stops** (user): nobody gets on, people only get off (`off` in js/green/payers.js, `last` in Crowd.open of js/people.js).

## Update 24
- **First visit** (surfaces the graphics chip has never seen): `brew` in js/rest.js hands all of them over at once during loading, shadows included, and waits without holding up the page; `learn(part)` does the same during the ride for whatever is built on the way (js/line.js, js/green/tube.js, js/rlx/open.js, js/green/north/nopen.js, js/orange/odeep.js), which stays hidden until it is known. Measured with tools/cold.py (test pages that defeat the browser's cache, never to be uploaded) and tools/coldride.js: Red Line 63 s of loading -> 25 s, longest pause 26 s -> 0.9 s.
- **Busker on the Orange Line**: `ORANGE_SPOTS` in js/busker.js, `?busk` always shows one. In front of the railing at the end of the platform, never behind it.

## Update 25
- **Switches from aerial photos** (js/switchwork.js): one table per line (`ORANGE_X`, `D_X`, `C_X`), start, end and slant of every crossover, drawn and heard from the same numbers. Tunnel ones cannot be seen from above and stay as they were.
- **Weather** (js/weather.js, skies in js/env.js): clear, cloudy, fog, light rain, rainstorm, snow; Orange has the first three. `?sky=cloud|fog`, `?rain`, `?rain&light`, `?snow`. Fog thins out below ground (js/gfx.js). A new line only needs `choices({...})` and `read(Q)`.
- **People** (user: too tall): `tall`, `sitting`, `lift` in js/people.js give 1.53 to 1.82 m everywhere. Do not type heights by hand.
- **1200 doors** (user): one leaf slams, the other drags itself shut (`WRECK` in js/train.js, sound in js/orange/in1200.js, the two must agree). No armrests in the 1200s.
- **Downtown Crossing** must be brighter than the tunnel next to it, grime or not.

## Update 28
- **Commuter rail** (js/orange/crail.js): real tracks beside Mass Ave and the Turnpike cut, one engine, five coaches and a cab coach, instanced. `bores()` builds the tunnels behind the mouths; `uSize` keeps each tunnel's darkness inside its own walls. A mouth with a fourth value 2 (js/orange/osouth.js) has a tunnel behind it. `O.rail.send(dir,s)` puts a train somewhere.
- **Massachusetts Avenue** (`humps` in osouth.js) rises over the railway; it used to cut through the tunnel at O 920 to 926.
- **Ten seconds back** (js/marks.js): keeps 70 s of the plain values of js/drive.js. A line passes `D`, `live` and `more` (what belongs to the moment but is not in D; Green: `moment()` in js/green/run.js).
- **Wind** (js/wind.js), **flag** (js/flag.js), **first visit** (js/welcome.js), **displays** (ui.css, js/dash.js): solid panels, no blur anywhere, it costs frames.
- In ?dev the Green pages do not run by themselves (`G.hold3`): call `B.step(.05)` and `B.draw(.02)`.

## Blue Line (update 28)
- **Pages and files:** blue.html, js/blue/. The track is one map from Bowdoin (0) to Wonderland (9593); `wo()` turns metres of the ride into metres of the map in both directions. Marker "B 384.2" = map metre 3842.
- **Announcements**, newest first (the user): the recorded trip Wonderland to Bowdoin, then the newer set and the mix, then the older set for what nobody else has (next Revere Beach, next and in Wonderland, in and at Bowdoin). Every stop has next, in and at. Cut by tools/cutblue.swift.
- **Train sounds** (js/blue/in700.js, tools/cut0700.py): several takes of each, drawn like cards from a bag so none comes twice in a row.
- **The 0700** (js/blue/t700.js): widest at the crease above the blue stripe, leaning in above and below (`PN`, `lean()`), doorways too. Walls are dirty on purpose (`scuffed()`); the ceiling is not. Nobody sits or stands forward of `F+3.1`: that is the cab.
- **Door buttons** (`plate07` in js/cab.js): a black plate with square caps on the grey counter, after the player's photo.
- **People:** plans of all Blue platforms in data/walk.json (`blueOut`, `blueIn`), measured with tools/walkmap.js. Measure again when a platform changes.
- **Cuts** (`CUTS` in js/blue/bland.js): the ground must stay at rail level up to the wall and jump up inside its thickness, or it lies across the rails.
- **Headlights** (js/headlamp.js), one kind for every line: narrow loss with distance, so the slant of the walls does the fading. Wall lamps in all tunnels a quarter dimmer (`pack(...)`).
- **Menu:** nothing is picked beforehand (`ch` in js/mainmenu.js); hovering a line outlines it, hovering a direction shows the ride.
That third file also has, not used yet: Orange (Approaching Downtown Crossing, Wellington, Oak Grove), Red (Entering South Station, to Ashmont, Next stop Andrew), Green (Blandford Street, Entering Kenmore), and platform calls for Orange, Red and Blue ("The next Red Line train to Ashmont is now arriving").
js/general.js: priority seats, watch your step, no smoking, belongings: at random on every line.

## Update 29: a cab of its own for every fleet
- `js/desk18.js`: the 1800, almost no desk; all switches in three aluminium strips at the left, two glass panels in the middle, a black cheek with dials at the right.
- `js/deskcr.js`: the 1400 (Orange) and the 1900 (Red), same maker, different console, switches, lamps and screen pages.
- `js/cabkit.js`: shared parts (rockers, knobs, lamps, dials, screens) and the door plate of each fleet (`doorPlate`). Only the 1500s and 1700s still share a cab. The 1200 has its door knobs on a small steel plate, a blue chair in a steel frame and its number stencilled on the walls.
- The rooms are smaller: `DEPTH` in `js/cabroom.js` is the distance from the windshield to the wall behind the seat.
- Type 7: the red stop button sits by itself at the right end of the desk.
- `tools/cabview.html?f=1800,1400` shows cabs without loading a line, `tools/cabcheck.js` points at every button like a mouse and checks what gets picked.
- The ladder (1500, 1700, 1800) and the 1200's fire extinguishers hang on the wall behind the operator, left of the window to the passengers, not over the side window. These cars have no tall locker in that corner.
- Morning is a fourth hour on every line (`morning`, `beaconmorning` in `js/env.js`; the grey ones are made from the day's).
- The menu fills in nothing: hour, weather and operator or passenger stay blank until pressed, the start button says what is still missing (`ch`, `ready` in `js/mainmenu.js`). Live weather only runs when chosen.

## Update 30: inside the Blue Line
- `js/blue/t700.js`: the walls, door surrounds and end walls are one smooth, shiny blue-gray plastic. Any interior part painted in such a blue (`PLAST`) gets no wear and no grain, and mirrors the rows of lights and the other side of the car (`GLOSS`). The ceiling is unchanged. Seats are dark, smooth navy vinyl.
- `js/blue/in700.js`: the motor sound is borrowed from the 1900s, so it is muffled and geared lower (`snd.gear`, used in `js/audio.js`) until there is a real one.
- The start menu begins with Operator picked. Everything else stays blank.

## Update 31: rain at dusk, the old viaduct, the gold dome
- `stormsunset` in js/env.js is blue-teal now, for every line. Haze .00165: at .0022 the skyline behind the Longfellow disappears.
- js/green/north/nviaduct.js: guard rails inside both tracks and a walk of wet slabs on the arches of 1912 (not on the drawbridge or in Science Park).
- js/city.js: tall glass towers without a coloured crown (r3 < .34) carry vertical lines of light after dark. The State House dome stands 19 m higher, clear of the roofs.
- js/blue/bmain.js: `O.hud` for filming the cab. Film first and join the pictures afterwards: doing both at once at Full detail made the graphics card drop out.

## Own keys, seasons and crowds, the Orange Line north
- `js/keys.js`: every key can be changed in the settings, on every line. The rest of the code still asks for the usual key, the table turns yours into it. Arrows and Escape are fixed. No key for the doors on purpose: those are on the door panel.
- `js/season.js`, `js/crowds.js`: the folded "More" in the last step of the menu (`?season=spring|summer|fall|winter`, `?crowd=empty|normal|rush|game`). Blank = the game as it was. The season colours leaves, grass and ground when they are built; the level shows or hides spare people who are always there, so changing it builds nothing. Phones get no spare people.
- `js/orange/oway.js`: which way you drive the Orange Line (`?dir=in` = north), same idea as `js/blue/bway.js`: everything on the map in s, everything of the ride in u = 10000 - s. `North` is the northbound track with heights of its own.
- State and Downtown Crossing: the northbound track runs in its own tube below the southbound one, from `LOW[0]` to `LOW[1]` (js/orange/otrack.js); at State the platform for the trains south lies on top of the track north. Before, both were at the same height and the northbound track ran through walls at 6245 and 6369. The depth is an estimate: about 4 m at State, back level before Chinatown, at most 4.5 %.
- In `js/orange/odeep.js` every stretch of tunnel says which track it is built along (`use(low)`).
- Between State and Tufts the tracks lie at least 3.98 m apart, a little more than on the map, so that a wall fits between two trains.
- The outside view goes low over the track at the open stations on the way north: the usual spot is inside the station houses.
- Floors for the crowd: `orangeIn` in data/walk.json.

## Off the rails (Update 32 work, piece 4)
- `js/derail.js` is the event, `js/closed.js` the closed stretch, `js/offtrack.js` puts both on a line. Each page makes one `wreck=offtrack({...})` and calls `begin` (before a ride), `gate` (the signal in front of a closed stretch), `tick`, `show`, `pose`, `shake`, `rows`.
- **When:** in Full manual and Realism, never with the autopilot. A curve throws the train from .30 to .42 g under 60 m radius and from .38 to .45 g above, and never within 8 mph of the posted limit. A switch rolls once (`chance`); the numbers are estimates, all at the top of `js/derail.js`.
- **How bad:** speed against what that very spot can take. Boylston: 27 mph minor, 35 serious, 52 catastrophic. The curve before Fenway at 52: minor. The C on Beacon Street at 50 stays on.
- **Where the cars end up:** the real triangles beside the track are measured in small steps while it slides (`survey`), so nothing goes through a wall, a platform or a railing. Anything that moves must be in `skip`. The way it slides is worked out from `D.slam`: nobody else may reset that during a wreck (the jokes on the Red Line did).
- **After it:** Full manual: a crew or a new train. Realism: minor = the long way with the P.A. and the brake (`#rerail`, about 3 minutes); serious = the stretch is closed for 20 minutes; catastrophic = until 5 in the morning, at least 6 hours. Kept in `drivet.closed` in the browser, by station names, one line key per colour. Reset is always one press: note, pause card, map, front screen, Settings. Other modes ignore it. If nothing can be saved, nothing is closed.
- `trips.on` ("Trains can derail", Settings) switches it off outside Realism.
- The Type 8's own joke still works and is always a minor one.
- Test without a window: `O.wreck.go(1..3, side)` on Orange and Blue, `K.wreck` on Red, `B.kit.wreck` on Green.


## The Red Line to Ashmont (Update 32 work, piece 5)
- Four new stops after JFK/UMass: Savin Hill (island), Fields Corner, Shawmut (tunnel) and Ashmont, both ways. The ride north starts at Ashmont, so in the northbound count the first metres are below zero.
- **The line:** `data/ashway.json` joins the old track in `js/track.js` (`join`). The tunnel under Dorchester runs from `PORTAL_F` to `ASH_E`. Heights come from the state's laser survey, sideways places from the aerial photos of 2025, both through `tools/build_branch.py`.
- **The region:** `js/ash/` is loaded and built behind the ride, like `js/rlx/`: `Outdoors` in `js/rlx/open.js` takes a description of a region (`JFK`, `ASHMONT`) and steps it a few milliseconds per picture. `ground.js` = how high the land is, `build.js` = streets, houses, trees, fences, bridges, `kit.js` = parts, `stations.js` = the three stations in the open, `shawmut.js`, `sights.js` = the things you would know from the window (gas tank, wind turbine, substation, the community centre's red roofs).
- `K.ash.settle()` on a test page builds it at once. In a browser without a graphics card the warm-up of all materials takes minutes; that is the browser, not the game.
- The crossover south of Fields Corner (`ASH_X` in `js/switchwork.js`) is on the aerial photo. There is no other one before Ashmont on it.
- Ways with `bus` in `js/ash/build.js` are bus lanes: paved, nobody parks there. All house outlines in `data/ashmont.json` run the same way round as in `data/rlx.json`; the window sills need that.
- Floors for the crowd: `redIn` in data/walk.json starts at Ashmont now, so every number moved by four.

## The Red Line to Alewife (Update 32 work, piece 5)
- Alewife (87 m) and Davis (1648 m), both ways, in `js/north/ends.js`; hooked into `js/line.js` like Broadway: `ISLE` in `js/stationlooks.js` = stations with one platform between the tracks. Doors on the left at both.
- Places, distance between the tracks and crossovers come from OpenStreetMap; nobody can see them from above. `RED_X` in `js/switchwork.js`: an X outside Alewife, two single ones before Davis. The heights between the stations are an estimate: only Porter's depth is known.
- Behind Alewife the track goes on dead straight into the dark (`xz` in `js/track.js`); the real tail tracks are longer.
- This tunnel is from the 1980s: `newTo(2700)` in `js/grime.js` keeps the walls up to Porter gray and whole. The posts are concrete, not riveted steel.
- `js/tubes.js`: the table of tunnel lamps is folded into rows now, because the Red Line got too long for one row. The tunnel to Ashmont has the finer light now, too.
- The speed boards in the square tunnels stood 10 cm inside the side of a passing train. They are on the wall now.
- Floors for the crowd: `redOut` in data/walk.json starts at Alewife now, so every number moved by two.

## The Red Line to Braintree (Update 32 work, piece 5)
- Six new stops: the other platform of JFK/UMass, North Quincy, Wollaston, Quincy Center, Quincy Adams and Braintree, both ways. North of Columbia Junction it is the same line as before.
- **One end at a time:** `js/branch.js`. `BRT` = this page was built for Braintree. It comes from `?branch=braintree|ashmont`, from the station in `?from=`, or from the last choice. The menu opens the page again when the other end is picked; northbound from a station both share it does not matter and the page stays. The distance `s` is the length of the track, so the same number is another place on each of the two branches.
- **The line:** `data/brtway.json`, joined on in `js/track.js` and `js/brt/way.js`. The two tracks do not lie at the same height everywhere: `up(s)` = how much higher the northbound one is. Heights from the state's laser survey, sideways places from the aerial photos, both through `tools/build_braintree.py`, which also writes the eight map pieces `data/brt/0..7.json` and the far land.
- **The region:** `js/brt/`. `open.js` = the eight pieces, loaded and built behind the ride one after the other and taken away again when they are far; `build.js` builds one piece; `ground.js` = the land, with `low` where the commuter tracks dive under ours; `stations.js` = the five stations; `river.js` = the Neponset; `sights.js` = the things you would know from the window; `scenes.js` = what is special about each piece; `flyover.js` = the steel over the commuter rail south of JFK; `boards.js` = the speed boards. Parts shared with Ashmont are in `js/ash/parts.js`.
- Crossovers: `BRT_X` in `js/switchwork.js`, all placed on the aerial photos: near the river, north of North Quincy, north of Quincy Center, north of Quincy Adams and on the last mile.
- `kit.js`: points of a `run` or `loft` listed from left to right face up, from bottom to top face left.
- In data/walk.json `brtOut` and `brtIn` hold only the six stops of this side; the rest comes from `redOut` and `redIn` (js/game.js).
- No recording says these names yet, so only the captions do; the old operators mumble them (`js/mumble.js`).
- `ROOFS` in `js/rain.js` = the roofs it does not rain or snow through, on both branches. Weeds are under the snow now (`js/weeds.js`).
- A street beside the line is moved aside by `aside` in the tool where the map draws it too near; a street bridge with `span` (`js/outdoor.js`) has no column where it would need a beam low over the track. Nothing hangs lower than 4.3 m over the rails.

## Update 32, checked on a real graphics card (31 Dec 2026)
- How bad a derailing is counts every curve the train would slide into (`far` in js/derail.js). Before, 60 mph at Boylston was only a minor one, because a small bend in front of the real curve threw the train off first.
- js/closed.js: the note's middle line has its own class, it had caught the green button's look.
- `tools/timed.js` rides the Red Line by itself, times every picture and takes some along the way. JFK to Braintree: 20 to 35 ms a picture, one stutter of 0.3 s at the first stop of a visit.
- Testing by hand: give every step its own picture (`step`, then `draw`). Many steps for one picture throw the cars about and look like a fault. Jumping along the line shows holes, because the track is built ahead of the train.

## Update 33 (31 Dec 2026)
- Same features on every line: js/skies.js gives Orange and Blue rain, snow, the wiper's trace, fogged glass, the defogger (F) and sand (X), with the Green Line's drops (js/green/rainy.js, sweep `std` for the cabs of js/cab.js; two side sheets for the passenger seat). R and N switch rain and snow, the menus offer them.
- Blue: pantographs are switched over by hand at Airport (covered switch on the cab wall, U), no power until it is done. Junction walls where one kind of tunnel ends and the next begins, solid platform ends, calmer light in the underground stations, a sign about the Red Line at Bowdoin.
- js/light.js: the headlights add little where the lamps already light a place.
- Car ends (js/ends.js): every car shows a cab end; curtains on the cab's windows and door, on the older Red Line cars junk and half a curtain. Seen from the cab: js/cabroom.js.
- js/latch.js: a click when self-driving is switched on. Motor sounds redone for every fleet.
- js/grime.js SIMPLE: the lower graphics settings have real dirt now, about 5 ms a picture in a tunnel.
- js/green/deep.js: `last` is the end of the tunnel, not of the last piece in the list (since Union Square was added that was Haymarket, passing trolleys piled up there and held the signal at 112 red for good).
- Waiting people stay behind the yellow strip, spread out, and none at the ends of a platform.
- Looking at things: tools/onb.js (Orange, Blue), tools/redview.js (Red).
- Not done: the passenger seat to start in, holds, gags and the holiday train on Orange and Blue.

## Update 34 (31 Dec 2026)
- js/green/ride.js: `words` was used without being imported, so every tooltip and the hand cursor on the Green Line cab died quietly. A test must move a mouse over the real picture (pointermove), not only call `hit`.
- Ashmont and Braintree scenery: js/woods.js (forest and belts of trees from the land that is really empty, `bigOnes` turns houses that are too big into flat-roofed buildings), sheds (facade kind 7), treetops on the far land, softer noise walls.
- Type 9/10 announcer: one voice the whole ride. js/annc.js NEW has whole lines and pieces (Enter, NextStop, Dest, Right, Left, Last and `n_<stop>`), put together by `piece9`. The older trolleys keep their old voice.
- Red: recorded names for the outer stops where there are any (Shawmut, Fields Corner, Savin Hill, Wollaston, North Quincy, Davis, Alewife). Quincy Center, Quincy Adams and Braintree have captions only.
- Blue: State and Aquarium from the newest recording.
- Tests: tools/side.js (look out of both sides at many markers), tools/ann9test.js (every sentence of the Type 9 has all its pieces).
