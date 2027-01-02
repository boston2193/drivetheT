# Drive the T

A 3D game about driving Boston's subway, right in the browser. Part relaxed sightseeing, part satire. No schedule, no score.

**[Play it here](https://boston2193.github.io/drivetheT/)**

![The cab of a Red Line train crossing the Longfellow Bridge at sunset](docs/red-line.jpg)

## What you can drive

| Line | Route | Trains |
| --- | --- | --- |
| **Red Line** | Alewife to Ashmont or Braintree, over the Longfellow Bridge | 1500s, 1700s, 1800s, 1900s |
| **Orange Line** | Oak Grove to Forest Hills, the whole line | 1200s, 1400s |
| **Blue Line** | Bowdoin to Wonderland, the whole line, under the harbor and out to the beach | 0700s |
| **Green Line C** | Government Center to Cleveland Circle, down the middle of Beacon Street | Type 7, 8, 9 and 10 |
| **Green Line B** | Government Center to Boston College, all sixteen street stops of Commonwealth Avenue and round the yard at the end | Type 7, 8, 9 and 10 |
| **Green Line E** | Medford/Tufts to Heath Street: the trench through Somerville, the viaduct, the whole subway, down Huntington Avenue and then out into traffic with the cars | Type 7, 8, 9 and 10 |
| **Green Line D** | Union Square to Riverside, over the Charles on the Lechmere Viaduct | Type 7, 8, 9 and 10 |

Both directions work, on every line. Go at midday, sunset or night, in clear weather, rain or snow. If you would rather not work, ride as a passenger: wait on a platform, get on, and get off wherever you like.

![The cab of a Green Line trolley at Summit Avenue on Beacon Street](docs/green-line.jpg)

## Controls

Almost everything works by pressing the buttons in the cab. On a phone, tap them.

| Key | What it does |
| --- | --- |
| W / S | go / slow down |
| A | let the train drive itself |
| C | change the view |
| L | lean out of the window |
| V | door panel view, at a stop |
| T | P.A.: announce the stop |
| H | horn |
| K | silence the overspeed alarm |
| X | sand, when the wheels slip |
| F | defogger |
| Arrows | walk around, as a passenger |
| P | pause |

Want it harder? Turn on realism mode or full manual under **Driving help**. Take a tight curve or a switch far too fast there and you come off the rails. In realism mode a bad one closes that stretch for a while; one press opens it again. Slow computer? Turn **Graphics** down. The lowest step, Potato, keeps the cab and drops most of the scenery and the outside view.

## The loading screen

It has 184 drawings. They are all in the loading gallery, in the main menu.

| | |
| --- | --- |
| ![Someone with a suitcase in an endless corridor](loadart/speedway-1.webp) | ![The same walk, much later](loadart/speedway-2.webp) |
| Walking the Speedway at State to get to the other platform... | Still walking the Speedway at State... |

## Running it yourself

There is nothing to install or build. Download the files, then start any small web server in the folder:

```
python3 -m http.server 8000
```

Open `http://localhost:8000` in a browser. Opening `index.html` directly from the folder will not work, because browsers block that.

## How it is made

- [three.js](https://threejs.org) draws the 3D, and the rest is plain JavaScript.
- Tracks, streets and buildings are based on map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Station data is from the MBTA.
- Many of the sounds were recorded on the T. Some are stand-ins until better recordings replace them.
- The game was built with Claude.

The trains, signs and stations are drawn from scratch and are not exact. Some details are wrong on purpose.

---

This is an unofficial fan project. It is not made or endorsed by the MBTA.
