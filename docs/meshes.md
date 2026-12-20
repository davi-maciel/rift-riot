# Rendered stage inventory

See [the art checklist](../MODELS.md) for the individual subjects, their parts and how to inspect them. Regenerate this companion with `node tools/inventory.cjs`.

[Sunset Line](#sunset-line) · [Moonfall](#moonfall) · [Neon Ward](#neon-ward) · [Titan Falls](#titan-falls) · [Cloud Express](#cloud-express) · [Hadal Lift](#hadal-lift) · [Furnace Rush](#furnace-rush) · [Orbit Break](#orbit-break)

The audit saw **350 unique meshes** in 8 arenas. These include 347 opaque meshes, 2 transparent meshes and one shared light quad. It fails for duplicate names, coincident solid instances, unused registrations, untracked instances, missing cameras, unknown materials or non-finite transforms.

Each row groups instances by the innermost builder. Repeated buildings, individual windows and separate teeth all count. The last column lists each mesh and its materials. `light` lists analytical effects including mist and glow. The sky, post-processing, light sources without geometry and fighter sprites have no model instances.

Expand the individual mesh counts for each stage. Click any model name to see that component in the local comparison. Cyan marks visible surfaces. Stripes show what sits behind them. An asterisk identifies meshes that rebuild their vertices as they move. Other animation uses transforms, shaders or both. The 512 links include shared shapes each time they appear on a different stage.

Peaks are independent, measured before clipping and occlusion. The sample covers 78 seconds at quarter-second intervals, both walls, jumps, reduced motion, additional visitor and knockout poses, match events and all eight fighters on Ward TV. Chapter numbers record sightings in this sample.

## Sunset Line

1 · Last train  /  2 · Blue hour  /  3 · Harbor lights  /  4 · Harbor swing

46 meshes across 29 builders. Sampled peaks of 6767 instances and 261876 triangles.

[Visual mesh list](../demos/models.html#skyline/list) · [Part checklist](../MODELS.md#sunset-line) · [Open the stage comparison](../demos/models.html#skyline)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`coast.airship`](../src/coast.js#L698) | 1 2 3 4 | 172 | `bar` alloy, lamp, metal · `bead` lamp · `cut` gold, grate, metal, saloon · `drum` alloy, lacquer · `light` glow · `lozenge` lamp · `marquee` alloy, glass · `pod` lacquer · `skyCab` lacquer · `torus` gold |
| [`coast.boat`](../src/coast.js#L654) | 1 2 3 4 | 155 | `bar` gold · `box` gold · `cut` glass, lacquer · `drum` gold, lamp, metal · `hoop` metal · `light` glow · `packet` hull · `packetStack` alloy, lacquer |
| [`coast.bogie`](../src/coast.js#L257) | 1 2 3 4 | 300 | `bar` alloy, metal · `box` paint · `cut` alloy, metal · `drum` alloy, metal · `tread` alloy |
| [`coast.brassBand`](../src/coast.js#L573) | 4 | 128 | `bar` alloy, gold, lamp · `bead` lamp, paint · `brassBell` gold · `cornetSlide` gold · `cut` gold, lacquer, leather, metal, wood · `drum` metal · `light` glow · `loop` gold · `pod` leather · `tip` gold |
| [`coast.bridge`](../src/coast.js#L153) | 1 2 3 4 | 1344 | `bar` gold, metal, paint · `bead` lamp · `bell` metal · `box` lamp, metal, paint · `cut` alloy, glass, gold, lacquer, metal, paint · `light` glow |
| [`coast.cab`](../src/coast.js#L237) | 1 2 3 4 | 31 | `bar` alloy, gold · `cabLight` lamp, metal · `cut` gold, metal · `driverWindow` alloy, glass · `light` glow · `trainGlass` glass |
| [`coast.cabins`](../src/coast.js#L635) | 1 2 3 4 | 257 | `bar` gold, metal · `bead` lamp · `box` gold, lamp · `cut` cabin, gold, lacquer, metal |
| [`coast.fireworks`](../src/coast.js#L454) | 1 2 3 4 | 1816 | `light` glow |
| [`coast.pantograph`](../src/coast.js#L323) | 1 2 3 4 | 54 | `bar` alloy, gold, metal · `bead` alloy · `box` gold · `cut` alloy, grate · `drum` alloy |
| [`coast.piano`](../src/coast.js#L557) | 4 | 25 | `box` paint · `cut` gold, lacquer, metal |
| [`coast.plane`](../src/coast.js#L749) | 1 2 | 20 | `bead` lamp · `comet` lacquer · `cometWing` wing · `cut` grate · `drum` gold, lacquer · `hoop` gold · `light` glow · `orb` glass · `stabilizer` wing |
| [`coast.saloon`](../src/coast.js#L278) | 1 2 3 4 | 622 | `bar` gold, lamp, metal · `bead` paint · `box` gold, lamp, paint · `cut` alloy, grate, lacquer, metal, paint, saloon · `light` glow |
| [`coast.signal`](../src/coast.js#L369) | 1 2 3 4 | 86 | `bar` alloy, gold, lamp, metal · `bead` gold · `bell` metal · `cut` alloy, metal, stripe · `drum` alloy, gold, metal · `hoop` metal · `light` glow · `oval` lamp · `railSocket` alloy · `signalCase` alloy, metal |
| [`coast.skyline`](../src/coast.js#L82) | 1 2 3 4 | 371 | `bar` gold, metal, paint · `bead` gold, lamp · `bell` alloy, lamp · `box` cabin, lamp, metal · `cut` cabin, city, gold, lamp, metal, paint · `drum` gold, metal · `lanternRoof` alloy · `light` glow · `lozenge` gold · `tip` metal · `torus` gold, lamp |
| [`coast.topHat`](../src/coast.js#L567) | 4 | 4 | `drum` alloy, leather, metal · `loop` alloy |
| [`coast.tower`](../src/coast.js#L46) | 1 2 3 4 | 482 | `bead` lamp · `box` lamp, metal · `cut` city, grate, lamp, metal · `hoop` lamp · `lanternRoof` alloy · `light` glow · `taper` metal · `torus` lamp |
| [`coast.train`](../src/coast.js#L339) | 1 2 3 4 | 36 | `bar` metal · `carriage` stream · `cut` alloy, grate · `dayCoach` stream |
| [`coast.viaduct`](../src/coast.js#L405) | 1 2 3 4 | 326 | `bar` alloy, metal · `bead` alloy · `box` lamp, metal · `cut` alloy, metal, paint, wood · `drum` alloy · `light` glow |
| [`coast.wheel`](../src/coast.js#L526) | 4 | 72 | `bar` alloy, lacquer · `cut` metal, wood · `drum` gold, lacquer · `hoop` gold · `hub` metal · `light` glow · `lozenge` lamp · `torus` gold, lacquer · `wheelCover` alloy, lamp, metal |
| [`decks.buildDeck`](../src/decks.js#L423) | 1 2 3 4 | 1 | `box` metal |
| [`decks.skyline`](../src/decks.js#L11) | 1 2 3 4 | 746 | `bar` gold, metal · `bead` lamp, paint · `box` gold, grate, lamp, metal, paint, stripe, tile · `cut` alloy, grate, metal · `drum` gold, metal · `light` glow · `loop` gold, metal |
| [`express.gull`](../src/express.js#L378) | 1 2 3 4 | 42 | `bead` paint · `gullWing` paint · `oval` paint · `tip` paint · `wing` paint |
| [`props.airbag`](../src/props.js#L97) | 1 2 3 4 | 30 | `drum` gold · `envelope` silk · `orb` metal · `stabilizer` wing · `torus` alloy, gold, metal |
| [`props.cat`](../src/props.js#L167) | 1 2 3 4 | 148 | `bar` paint · `bead` gold, lamp, paint · `bell` paint · `cap` leather · `catEar` paint · `diamond` paint · `jewel` gold · `loop` gold, paint · `orb` leather, paint · `oval` leather |
| [`props.fan`](../src/props.js#L123) | 1 2 3 4 | 20 | `drum` metal · `impeller` alloy · `loop` metal · `rotor` vanes |
| [`props.flag`](../src/props.js#L79) | 1 2 3 4 | 15 | `bar` metal · `bead` gold · `cloth` pennant · `drum` gold |
| [`props.foam`](../src/props.js#L16) | 1 2 3 4 | 72 | `light` spray |
| [`props.smoke`](../src/props.js#L69) | 1 2 3 4 | 39 | `light` smoke |
| [`props.water`](../src/props.js#L9) | 1 2 3 4 | 1 | `box` sea |

<details><summary>Individual mesh counts for Sunset Line</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`bar`](../demos/models.html#blue/bar) | 1 2 3 4 | 1598 | 34 | 28 | background, foreground |
| [`bead`](../demos/models.html#band/bead) | 1 2 3 4 | 911 | 45 | 48 | background, foreground |
| [`bell`](../demos/models.html#comet/bell) | 1 2 3 4 | 37 | 70 | 64 | background |
| [`box`](../demos/models.html#platform/box) | 1 2 3 4 | 639 | 24 | 12 | background, foreground |
| [`brassBell`](../demos/models.html#band/brassBell) | 4 | 1 | 247 | 432 | background |
| [`cabLight`](../demos/models.html#blue/cabLight) | 1 2 3 4 | 4 | 50 | 26 | background |
| [`cap`](../demos/models.html#band/cap) | 1 2 3 4 | 3 | 85 | 128 | background |
| [`carriage`](../demos/models.html#blue/carriage) | 1 2 3 4 | 2 | 777 | 1440 | background |
| [`catEar`](../demos/models.html#band/catEar) | 1 2 3 4 | 16 | 18 | 8 | background |
| [`cloth`](../demos/models.html#harbor/cloth) | 1 2 3 4 | 3 | 85 | 128 | background |
| [`comet`](../demos/models.html#comet/comet) | 1 2 | 2 | 208 | 360 | background |
| [`cometWing`](../demos/models.html#comet/cometWing) | 1 2 | 4 | 99 | 160 | background |
| [`cornetSlide`](../demos/models.html#band/cornetSlide) | 4 | 1 | 104 | 168 | background |
| [`cut`](../demos/models.html#band/cut) | 1 2 3 4 | 1395 | 96 | 44 | background, foreground |
| [`dayCoach`](../demos/models.html#pantograph/dayCoach) | 1 2 3 4 | 4 | 102 | 160 | background |
| [`diamond`](../demos/models.html#band/diamond) | 1 2 3 4 | 4 | 24 | 12 | background |
| [`driverWindow`](../demos/models.html#blue/driverWindow) | 1 2 3 4 | 4 | 60 | 32 | background |
| [`drum`](../demos/models.html#harbor/drum) | 1 2 3 4 | 273 | 86 | 80 | background, foreground |
| [`envelope`](../demos/models.html#flight/envelope) | 1 2 3 4 | 2 | 2430 | 4480 | background |
| [`gullWing`](../demos/models.html#comet/gullWing) | 1 2 3 4 | 14 | 35 | 48 | background |
| [`hoop`](../demos/models.html#harbor/hoop) | 1 2 3 4 | 13 | 147 | 240 | background |
| [`hub`](../demos/models.html#harbor/hub) | 4 | 1 | 166 | 160 | background |
| [`impeller`](../demos/models.html#comet/impeller) | 1 2 3 4 | 3 | 90 | 140 | background |
| [`jewel`](../demos/models.html#band/jewel) | 1 2 3 4 | 3 | 126 | 42 | background |
| [`lanternRoof`](../demos/models.html#skyline/lanternRoof) | 1 2 3 4 | 8 | 120 | 196 | background |
| `light` | 1 2 3 4 | 2152 | 4 | 2 | foreground effects, transparent |
| [`loop`](../demos/models.html#band/loop) | 1 2 3 4 | 27 | 90 | 140 | background, foreground |
| [`lozenge`](../demos/models.html#harbor/lozenge) | 1 2 3 4 | 18 | 40 | 20 | background |
| [`marquee`](../demos/models.html#flight/marquee) | 1 2 3 4 | 4 | 80 | 44 | background |
| [`orb`](../demos/models.html#band/orb) | 1 2 3 4 | 10 | 228 | 360 | background |
| [`oval`](../demos/models.html#band/oval) | 1 2 3 4 | 14 | 104 | 144 | background |
| [`packet`](../demos/models.html#harbor/packet) | 1 2 3 4 | 2 | 525 | 960 | background |
| [`packetStack`](../demos/models.html#harbor/packetStack) | 1 2 3 4 | 3 | 190 | 324 | background |
| [`pod`](../demos/models.html#band/pod) | 1 2 3 4 | 9 | 247 | 396 | background |
| [`railSocket`](../demos/models.html#bridge/railSocket) | 1 2 3 4 | 4 | 119 | 192 | background |
| [`rotor`](../demos/models.html#comet/rotor) | 1 2 3 4 | 11 | 54 | 80 | background |
| [`signalCase`](../demos/models.html#bridge/signalCase) | 1 2 3 4 | 4 | 80 | 44 | background |
| [`skyCab`](../demos/models.html#flight/skyCab) | 1 2 3 4 | 2 | 154 | 260 | background |
| [`stabilizer`](../demos/models.html#comet/stabilizer) | 1 2 3 4 | 9 | 121 | 200 | background |
| [`taper`](../demos/models.html#comet/taper) | 1 2 3 4 | 12 | 42 | 36 | background |
| [`tip`](../demos/models.html#skyline/tip) | 1 2 3 4 | 10 | 50 | 44 | background |
| [`torus`](../demos/models.html#harbor/torus) | 1 2 3 4 | 22 | 405 | 704 | background |
| [`trainGlass`](../demos/models.html#blue/trainGlass) | 1 2 3 4 | 4 | 133 | 216 | background |
| [`tread`](../demos/models.html#blue/tread) | 1 2 3 4 | 48 | 231 | 400 | background |
| [`wheelCover`](../demos/models.html#harbor/wheelCover) | 4 | 3 | 261 | 448 | background |
| [`wing`](../demos/models.html#comet/wing) | 1 2 3 4 | 7 | 24 | 12 | background |

</details>

## Moonfall

1 · Moonrise  /  2 · Lantern festival  /  3 · Celestial procession  /  4 · Spirit tide

63 meshes across 22 builders. Sampled peaks of 6884 instances and 454454 triangles.

[Visual mesh list](../demos/models.html#halls/list) · [Part checklist](../MODELS.md#moonfall) · [Open the stage comparison](../demos/models.html#halls)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`decks.buildDeck`](../src/decks.js#L423) | 1 2 3 4 | 1 | `box` metal |
| [`decks.perch`](../src/decks.js#L63) | 1 2 3 4 | 33 | `bar` wood · `cut` wood · `diamond` gold · `perch` alloy, gold, wood |
| [`decks.shrine`](../src/decks.js#L75) | 1 2 3 4 | 718 | `bar` wood · `bead` gold, lamp · `box` grate, plank, wood · `cut` gold, metal, wood · `diamond` alloy · `drum` gold · `giboshi` alloy · `light` glow |
| [`props.foam`](../src/props.js#L16) | 1 2 3 4 | 228 | `light` glow, spray |
| [`props.lantern`](../src/props.js#L139) | 1 2 3 4 | 630 | `bead` gold, paint · `diamond` gold · `drum` gold, metal · `light` glow · `loop` gold, wood · `paper` paper · `taper` wood |
| [`props.water`](../src/props.js#L9) | 1 2 3 4 | 1 | `box` sea |
| [`props.waterfall`](../src/props.js#L41) | 1 2 3 4 | 114 | `fall` cascade · `light` mist, spray |
| [`shrine.blossom`](../src/shrine.js#L348) | 1 2 3 4 | 1718 | `bar` gold · `bead` gold, wood · `bush` bloom · `eastBough` wood · `hoop` gold · `loop` gold · `sakura` fur · `taper` wood · `westBough` wood |
| [`shrine.breach`](../src/shrine.js#L432) | 4 | 13 | `light` ring |
| [`shrine.crossing`](../src/shrine.js#L131) | 1 2 3 4 | 180 | `bar` paint, wood · `bead` lamp, paint · `drum` metal · `light` glow · `oval` leather · `paper` paper · `tip` wood |
| [`shrine.hall`](../src/shrine.js#L84) | 1 2 3 4 | 1648 | `bar` gold, metal · `bead` lamp · `box` wood · `cut` gold, lamp, wood · `drum` gold · `eave` slate · `light` glow · `ridge` alloy · `sorin` alloy · `tip` gold |
| [`shrine.pilgrimage`](../src/shrine.js#L163) | 1 2 3 4 | 764 | `bar` gold, wood · `bead` lamp · `box` paint · `bush` leaf · `cut` cascade, gold, rock, slate, wood · `light` glow, mist · `pebble` rock, slate · `rock` rock · `tip` leaf |
| [`shrine.scenes[1]`](../src/shrine.js#L477) | 1 2 3 4 | 108 | `light` glow · `petal` fur |
| [`shrine.shrine`](../src/shrine.js#L284) | 1 2 3 4 | 207 | `bar` gold, wood · `bead` gold, metal · `box` gold, metal, roof, wood · `braid0` wood · `braid1` wood · `braid2` wood · `cut` gold, paint, rock, wood · `diamond` alloy · `drum` gold, metal, wood · `fin` roof · `hoop` gold · `loop` wood · `shide` leather · `tip` gold · `torus` alloy |
| [`shrine.spirits`](../src/shrine.js#L445) | 4 | 191 | `bead` lamp · `light` glow |
| [`spirits.brushes`](../src/spirits.js#L21) | 1 2 3 4 | 6 | `light` glow · `spiritTail0` brush · `spiritTail1` brush · `spiritTail2` brush |
| [`spirits.dragonHead`](../src/spirits.js#L130) | 1 2 3 4 | 40 | `antler` alloy · `barbelLeft` alloy · `barbelRight` alloy · `bead` lamp · `dragonJaw` metal, paint · `dragonSkull` jade · `facialRidge` paint · `fang` enamel · `jewel` gem · `light` glow · `lipRidge` paint · `mane` nacre · `orb` gem · `oval` gem, paint · `tine` alloy · `torus` gold |
| [`spirits.koi`](../src/spirits.js#L215) | 4 | 138 | `bead` lamp · `carp` koi · `carpLip` paint · `carpWhisker` gold · `koiRuff` membrane · `koiVeil` membrane · `light` glow · `opercle` alloy · `oval` gem, paint · `silkFin` membrane |
| [`spirits.mask`](../src/spirits.js#L32) | 1 2 3 4 | 30 | `bead` gold, lamp, paint · `foxEar` fur, paint · `foxHead` fur · `foxSlash` paint · `furLock` fur · `hoop` paint · `oval` gem, paint |
| [`spirits.riverDragon`](../src/spirits.js#L167) | 1 2 3 4 | 79 | `dragonSpur` nacre · `mane` nacre · `oval` lamp · `riverWyrm` jade |
| [`spirits.shrineFox`](../src/spirits.js#L60) | 1 2 3 4 | 37 | `bar` fur · `bead` fur · `bell` fur · `foxBody` fur · `furLock` fur · `light` glow, shade · `oval` fur, paint |
| [`spirits.talons`](../src/spirits.js#L118) | 1 2 3 4 | 32 | `bell` jade · `goldTalons` gold · `mane` nacre · `oval` jade |

<details><summary>Individual mesh counts for Moonfall</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`antler`](../demos/models.html#whiskers/antler) | 1 2 3 4 | 2 | 273 | 480 | background |
| [`bar`](../demos/models.html#pilgrims/bar) | 1 2 3 4 | 1103 | 34 | 28 | background, foreground |
| [`barbelLeft`](../demos/models.html#whiskers/barbelLeft) * | 1 2 3 4 | 1 | 279 | 480 | background |
| [`barbelRight`](../demos/models.html#whiskers/barbelRight) * | 1 2 3 4 | 1 | 279 | 480 | background |
| [`bead`](../demos/models.html#pilgrims/bead) | 1 2 3 4 | 650 | 45 | 48 | background, foreground |
| [`bell`](../demos/models.html#whiskers/bell) | 1 2 3 4 | 16 | 70 | 64 | background, foreground |
| [`box`](../demos/models.html#terrace/box) | 1 2 3 4 | 604 | 24 | 12 | background, foreground |
| [`braid0`](../demos/models.html#torii/braid0) | 1 2 3 4 | 1 | 679 | 1152 | background |
| [`braid1`](../demos/models.html#torii/braid1) | 1 2 3 4 | 1 | 679 | 1152 | background |
| [`braid2`](../demos/models.html#torii/braid2) | 1 2 3 4 | 1 | 679 | 1152 | background |
| [`bush`](../demos/models.html#blossoms/bush) | 1 2 3 4 | 268 | 396 | 132 | background |
| [`carp`](../demos/models.html#koi/carp) | 4 | 6 | 1485 | 2816 | background |
| [`carpLip`](../demos/models.html#koi/carpLip) | 4 | 12 | 169 | 288 | background |
| [`carpWhisker`](../demos/models.html#koi/carpWhisker) | 4 | 12 | 273 | 480 | background |
| [`cut`](../demos/models.html#terrace/cut) | 1 2 3 4 | 582 | 96 | 44 | background, foreground |
| [`diamond`](../demos/models.html#terrace/diamond) | 1 2 3 4 | 322 | 24 | 12 | background, foreground |
| [`dragonJaw`](../demos/models.html#whiskers/dragonJaw) | 1 2 3 4 | 2 | 323 | 576 | background |
| [`dragonSkull`](../demos/models.html#whiskers/dragonSkull) | 1 2 3 4 | 1 | 588 | 1080 | background |
| [`dragonSpur`](../demos/models.html#whiskers/dragonSpur) | 1 2 3 4 | 25 | 130 | 216 | background |
| [`drum`](../demos/models.html#pilgrimage/drum) | 1 2 3 4 | 265 | 86 | 80 | background, foreground |
| [`eastBough`](../demos/models.html#blossoms/eastBough) * | 1 2 3 4 | 1 | 374 | 660 | background |
| [`eave`](../demos/models.html#halls/eave) | 1 2 3 4 | 48 | 234 | 400 | background |
| [`facialRidge`](../demos/models.html#whiskers/facialRidge) | 1 2 3 4 | 2 | 221 | 384 | background |
| [`fall`](../demos/models.html#fox/fall) | 1 2 3 4 | 14 | 575 | 1056 | background |
| [`fang`](../demos/models.html#whiskers/fang) | 1 2 3 4 | 2 | 135 | 224 | background |
| [`fin`](../demos/models.html#dragon/fin) | 1 2 3 4 | 2 | 24 | 12 | background |
| [`foxBody`](../demos/models.html#fox/foxBody) | 1 2 3 4 | 1 | 418 | 756 | foreground |
| [`foxEar`](../demos/models.html#fox/foxEar) | 1 2 3 4 | 4 | 195 | 336 | foreground |
| [`foxHead`](../demos/models.html#fox/foxHead) | 1 2 3 4 | 1 | 462 | 840 | foreground |
| [`foxSlash`](../demos/models.html#fox/foxSlash) | 1 2 3 4 | 2 | 90 | 144 | foreground |
| [`furLock`](../demos/models.html#fox/furLock) | 1 2 3 4 | 10 | 77 | 120 | foreground |
| [`giboshi`](../demos/models.html#fox/giboshi) | 1 2 3 4 | 17 | 150 | 252 | foreground |
| [`goldTalons`](../demos/models.html#whiskers/goldTalons) | 1 2 3 4 | 12 | 90 | 144 | background |
| [`hoop`](../demos/models.html#fox/hoop) | 1 2 3 4 | 4 | 147 | 240 | background, foreground |
| [`jewel`](../demos/models.html#whiskers/jewel) | 1 2 3 4 | 1 | 126 | 42 | background |
| [`koiRuff`](../demos/models.html#koi/koiRuff) | 4 | 6 | 275 | 480 | background |
| [`koiVeil`](../demos/models.html#koi/koiVeil) | 4 | 6 | 407 | 720 | background |
| `light` | 1 2 3 4 | 648 | 4 | 2 | foreground effects, transparent |
| [`lipRidge`](../demos/models.html#whiskers/lipRidge) | 1 2 3 4 | 2 | 221 | 384 | background |
| [`loop`](../demos/models.html#blossoms/loop) | 1 2 3 4 | 135 | 90 | 140 | background |
| [`mane`](../demos/models.html#whiskers/mane) | 1 2 3 4 | 16 | 221 | 384 | background |
| [`opercle`](../demos/models.html#koi/opercle) | 4 | 12 | 221 | 384 | background |
| [`orb`](../demos/models.html#whiskers/orb) | 1 2 3 4 | 1 | 228 | 360 | background |
| [`oval`](../demos/models.html#whiskers/oval) | 1 2 3 4 | 138 | 104 | 144 | background, foreground |
| [`paper`](../demos/models.html#blossoms/paper) | 1 2 3 4 | 54 | 247 | 432 | background |
| [`pebble`](../demos/models.html#fox/pebble) | 1 2 3 4 | 27 | 192 | 64 | background |
| [`perch`](../demos/models.html#fox/perch) | 1 2 3 4 | 9 | 80 | 44 | foreground |
| [`petal`](../demos/models.html#pilgrims/petal) | 1 2 3 4 | 86 | 25 | 32 | background |
| [`ridge`](../demos/models.html#halls/ridge) | 1 2 3 4 | 48 | 104 | 168 | background |
| [`riverWyrm`](../demos/models.html#whiskers/riverWyrm) * | 1 2 3 4 | 1 | 1786 | 3348 | background |
| [`rock`](../demos/models.html#leap/rock) | 1 2 3 4 | 51 | 546 | 182 | background |
| [`sakura`](../demos/models.html#blossoms/sakura) | 1 2 3 4 | 560 | 75 | 80 | background |
| [`shide`](../demos/models.html#torii/shide) | 1 2 3 4 | 7 | 28 | 14 | background |
| [`silkFin`](../demos/models.html#koi/silkFin) | 4 | 24 | 209 | 360 | background |
| [`sorin`](../demos/models.html#blossoms/sorin) | 1 2 3 4 | 4 | 117 | 192 | background |
| [`spiritTail0`](../demos/models.html#fox/spiritTail0) * | 1 2 3 4 | 1 | 325 | 576 | foreground |
| [`spiritTail1`](../demos/models.html#fox/spiritTail1) * | 1 2 3 4 | 1 | 325 | 576 | foreground |
| [`spiritTail2`](../demos/models.html#fox/spiritTail2) * | 1 2 3 4 | 1 | 325 | 576 | foreground |
| [`taper`](../demos/models.html#blossoms/taper) | 1 2 3 4 | 854 | 42 | 36 | background |
| [`tine`](../demos/models.html#whiskers/tine) | 1 2 3 4 | 2 | 169 | 288 | background |
| [`tip`](../demos/models.html#pilgrimage/tip) | 1 2 3 4 | 204 | 50 | 44 | background |
| [`torus`](../demos/models.html#torii/torus) | 1 2 3 4 | 13 | 405 | 704 | background |
| [`westBough`](../demos/models.html#torii/westBough) * | 1 2 3 4 | 1 | 374 | 660 | background |

</details>

## Neon Ward

1 · Night market  /  2 · Power cut  /  3 · Hot pursuit  /  4 · On the air

63 meshes across 32 builders. Sampled peaks of 7621 instances and 371230 triangles.

[Visual mesh list](../demos/models.html#city/list) · [Part checklist](../MODELS.md#neon-ward) · [Open the stage comparison](../demos/models.html#city)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`coast.bogie`](../src/coast.js#L257) | 1 2 3 4 | 130 | `bar` metal · `box` paint · `cut` alloy, metal · `drum` alloy, metal · `tread` alloy |
| [`coast.cab`](../src/coast.js#L237) | 1 2 3 4 | 31 | `bar` alloy, gold · `cabLight` lamp, metal · `cut` gold, metal · `driverWindow` alloy, glass · `light` glow · `trainGlass` glass |
| [`coast.pantograph`](../src/coast.js#L323) | 1 2 3 4 | 36 | `bar` alloy, gold, metal · `bead` alloy · `box` gold · `cut` alloy, grate · `drum` alloy |
| [`coast.saloon`](../src/coast.js#L278) | 1 2 3 4 | 277 | `bead` paint · `box` gold, lamp · `cut` alloy, grate, lacquer, metal, saloon |
| [`coast.train`](../src/coast.js#L339) | 1 2 3 4 | 29 | `bar` metal · `carriage` stream · `cut` alloy, grate · `dayCoach` stream |
| [`decks.buildDeck`](../src/decks.js#L423) | 1 2 3 4 | 1 | `box` metal |
| [`decks.street`](../src/decks.js#L112) | 1 2 3 4 | 540 | `bar` alloy, metal · `box` grate, metal, paint, tile · `cut` grate, lamp, metal, rock · `hub` grate · `light` glow · `lozenge` deck, grate · `torus` metal |
| [`props.cat`](../src/props.js#L167) | 1 2 3 4 | 34 | `bar` paint · `bead` gold, lamp, paint · `bell` paint · `catEar` paint · `diamond` paint · `loop` paint · `orb` leather, paint |
| [`props.fan`](../src/props.js#L123) | 1 2 3 4 | 274 | `drum` metal · `impeller` alloy · `loop` metal · `rotor` vanes |
| [`props.smoke`](../src/props.js#L69) | 1 2 3 4 | 56 | `light` smoke |
| [`traffic.basket`](../src/traffic.js#L245) | 1 2 3 4 | 11 | `cut` alloy, lacquer, lamp, leather · `loop` lacquer · `lozenge` lamp, metal · `pod` lacquer |
| [`traffic.bodywork`](../src/traffic.js#L75) | 1 2 3 4 | 159 | `bar` lamp, metal · `bumper` metal · `cut` alloy, grate, lacquer, lamp, metal · `drum` alloy, metal · `fastback` lacquer · `fender` lacquer · `interceptor` lacquer · `light` glow · `lozenge` gold, metal · `splitter` alloy, lacquer · `tailLight` alloy, lamp, metal · `taper` metal · `wheelWell` metal · `wing` lacquer |
| [`traffic.car`](../src/traffic.js#L145) | 1 2 3 4 | 30 | `light` glow |
| [`traffic.courier`](../src/traffic.js#L261) | 1 2 3 4 | 36 | `bar` alloy, metal · `cut` alloy, lamp, metal · `drum` alloy, gold, lamp, metal · `exhaust` metal · `fender` lacquer · `forkFairing` lacquer · `light` glow · `oval` lacquer, lamp · `pod` alloy, leather · `scoot` lacquer |
| [`traffic.glazing`](../src/traffic.js#L56) | 1 2 3 4 | 64 | `bar` alloy, lacquer, metal · `box` lamp · `coupeGlass` windscreen · `pod` lacquer · `saloonGlass` windscreen · `taxiGlass` windscreen |
| [`traffic.rider`](../src/traffic.js#L200) | 1 2 3 4 | 53 | `bar` leather, metal · `bead` leather, metal · `bell` leather · `courierJacket` leather · `cut` alloy, grate, metal · `drum` alloy, metal · `loop` lamp · `lozenge` lacquer, lamp, metal · `orb` metal · `oval` leather · `pod` lacquer, leather, metal · `scarf` leather · `sphere` lacquer · `visor` metal, windscreen · `wing` lacquer |
| [`traffic.taxi`](../src/traffic.js#L159) | 1 2 3 4 | 59 | `bar` alloy, lamp, metal · `bead` alloy · `box` metal · `cut` alloy, grate, lacquer, lamp, metal · `liftCab` lacquer · `light` cone, glow · `rimLip` metal · `torus` lacquer, lamp |
| [`traffic.wheel`](../src/traffic.js#L14) | 1 2 3 4 | 202 | `cut` alloy · `drum` grate, metal · `loop` lamp, metal · `lozenge` lamp · `radial` rubber · `rimLip` alloy · `spoke` alloy, metal |
| [`ward.blocks`](../src/ward.js#L23) | 1 2 3 4 | 1076 | `bar` metal, sign · `bead` sign · `box` city, grate, metal, sign · `cut` city, deck, grate, metal · `drum` metal · `light` glow · `taper` metal |
| [`ward.broadcast`](../src/ward.js#L617) | 4 | 130 | `bar` lamp, metal, screen · `bead` lamp · `box` lamp, paint, screen · `cut` alloy, grate, metal, paint, sign · `drum` alloy · `light` glow · `loop` sign · `oval` lamp |
| [`ward.coinRow`](../src/ward.js#L362) | 1 2 3 4 | 620 | `arcadeCRT` arcade · `arcadeCab` lacquer, metal · `bar` metal · `bead` lacquer · `box` paint · `candyShell` lacquer · `cut` grate, lacquer, metal, sign · `drum` metal, sign · `lozenge` sign |
| [`ward.gamer`](../src/ward.js#L315) | 1 2 3 4 | 48 | `bar` lacquer, metal, rubber, sign · `bead` lacquer, metal, sign · `box` sign · `cut` grate, lacquer, metal · `drum` lacquer, metal, sign · `hoop` lacquer · `loop` metal, sign · `oval` lamp · `pod` lacquer, rubber |
| [`ward.market`](../src/ward.js#L409) | 1 2 3 4 | 1659 | `bar` metal, sign · `bead` sign · `box` paint, sign · `cut` brick, city, deck, grate, leather, metal, paint, screen, sign, slate · `drum` alloy, grate · `hoop` metal · `light` glow · `oval` leather · `paper` paper · `torus` sign |
| [`ward.mascot`](../src/ward.js#L146) | 1 2 3 4 | 101 | `bar` sign · `bead` sign · `box` metal, sign · `cut` paint, sign · `drum` metal, sign · `hoop` sign · `light` glow · `loop` gold |
| [`ward.neonBack`](../src/ward.js#L134) | 1 2 3 4 | 60 | `bead` sign · `cut` metal · `hub` lacquer · `neonBack` lacquer · `torus` sign |
| [`ward.noodle`](../src/ward.js#L180) | 1 2 3 4 | 50 | `bar` sign · `box` sign · `cut` metal, sign · `light` glow · `prow` sign |
| [`ward.noodleChef`](../src/ward.js#L204) | 1 2 3 4 | 31 | `bar` lacquer · `bead` lacquer, lamp, paint · `chefCurl` lacquer · `cookLeft` lacquer · `cookRight` lacquer · `drum` lacquer, leather, paint · `loop` lacquer · `oval` lacquer · `pod` lacquer · `sobaLeft0` sign · `sobaLeft2` sign · `sobaRight0` sign · `sobaRight2` sign · `tip` silk |
| [`ward.puppet`](../src/ward.js#L542) | 4 | 90 | `bar` screen · `bead` lamp, screen · `bell` screen · `cut` lamp, screen · `diamond` screen · `light` star · `loop` lamp, screen, sign · `lozenge` screen · `oval` paint, screen · `pod` screen · `prow` screen · `tip` screen · `torus` screen · `wing` screen |
| [`ward.ramenBar`](../src/ward.js#L243) | 1 2 3 4 | 428 | `bar` metal, sign, wood · `bead` gold, paint · `box` paint · `cut` lacquer, metal, sign, wood · `drum` lacquer, metal, paper, wood · `hoop` metal · `lozenge` lacquer · `ramen` lacquer |
| [`ward.scenes[2]`](../src/ward.js#L722) | 1 2 3 4 | 746 | `box` grate, paint, sign, tile · `cut` metal, paint · `light` cone, glow, ring |
| [`ward.vertical`](../src/ward.js#L114) | 1 2 3 4 | 426 | `bar` sign · `bead` sign · `box` sign · `cut` metal, sign · `light` glow |
| [`ward.wires`](../src/ward.js#L516) | 1 2 3 4 | 153 | `bar` metal, paint · `bead` sign · `box` paint · `cut` metal · `drum` metal · `light` glow |

<details><summary>Individual mesh counts for Neon Ward</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`arcadeCRT`](../demos/models.html#regular/arcadeCRT) | 1 2 3 4 | 20 | 99 | 160 | background |
| [`arcadeCab`](../demos/models.html#regular/arcadeCab) | 1 2 3 4 | 40 | 60 | 32 | background |
| [`bar`](../demos/models.html#neon/bar) | 1 2 3 4 | 1182 | 34 | 28 | background, foreground |
| [`bead`](../demos/models.html#chef/bead) | 1 2 3 4 | 819 | 45 | 48 | background |
| [`bell`](../demos/models.html#delivery/bell) | 1 2 3 4 | 34 | 70 | 64 | background |
| [`box`](../demos/models.html#road/box) | 1 2 3 4 | 1339 | 24 | 12 | background, foreground |
| [`bumper`](../demos/models.html#chase/bumper) | 1 2 3 4 | 4 | 50 | 26 | background |
| [`cabLight`](../demos/models.html#road/cabLight) | 1 2 3 4 | 4 | 50 | 26 | background |
| [`candyShell`](../demos/models.html#regular/candyShell) | 1 2 3 4 | 20 | 206 | 332 | background |
| [`carriage`](../demos/models.html#road/carriage) | 1 2 3 4 | 2 | 777 | 1440 | background |
| [`catEar`](../demos/models.html#delivery/catEar) | 1 2 3 4 | 4 | 18 | 8 | background |
| [`chefCurl`](../demos/models.html#chef/chefCurl) | 1 2 3 4 | 6 | 190 | 324 | background |
| [`cookLeft`](../demos/models.html#chef/cookLeft) * | 1 2 3 4 | 1 | 190 | 324 | background |
| [`cookRight`](../demos/models.html#chef/cookRight) * | 1 2 3 4 | 1 | 190 | 324 | background |
| [`coupeGlass`](../demos/models.html#road/coupeGlass) | 1 2 3 4 | 1 | 247 | 432 | background |
| [`courierJacket`](../demos/models.html#delivery/courierJacket) | 1 2 3 4 | 1 | 165 | 280 | background |
| [`cut`](../demos/models.html#chef/cut) | 1 2 3 4 | 1900 | 96 | 44 | background, foreground |
| [`dayCoach`](../demos/models.html#road/dayCoach) | 1 2 3 4 | 3 | 102 | 160 | background |
| [`diamond`](../demos/models.html#delivery/diamond) | 1 2 3 4 | 3 | 24 | 12 | background |
| [`driverWindow`](../demos/models.html#road/driverWindow) | 1 2 3 4 | 4 | 60 | 32 | background |
| [`drum`](../demos/models.html#ramen/drum) | 1 2 3 4 | 447 | 86 | 80 | background |
| [`exhaust`](../demos/models.html#delivery/exhaust) | 1 2 3 4 | 1 | 63 | 96 | background |
| [`fastback`](../demos/models.html#road/fastback) | 1 2 3 4 | 1 | 361 | 648 | background |
| [`fender`](../demos/models.html#delivery/fender) | 1 2 3 4 | 10 | 225 | 384 | background |
| [`forkFairing`](../demos/models.html#delivery/forkFairing) | 1 2 3 4 | 1 | 187 | 320 | background |
| [`hoop`](../demos/models.html#neon/hoop) | 1 2 3 4 | 69 | 147 | 240 | background |
| [`hub`](../demos/models.html#neon/hub) | 1 2 3 4 | 9 | 166 | 160 | background, foreground |
| [`impeller`](../demos/models.html#neon/impeller) | 1 2 3 4 | 34 | 90 | 140 | background |
| [`interceptor`](../demos/models.html#chase/interceptor) | 2 3 4 | 1 | 323 | 576 | background |
| [`liftCab`](../demos/models.html#cab/liftCab) | 1 2 3 4 | 1 | 285 | 504 | background |
| `light` | 1 2 3 4 | 910 | 4 | 2 | foreground effects, transparent |
| [`loop`](../demos/models.html#delivery/loop) | 1 2 3 4 | 68 | 90 | 140 | background |
| [`lozenge`](../demos/models.html#chef/lozenge) | 1 2 3 4 | 60 | 40 | 20 | background, foreground |
| [`neonBack`](../demos/models.html#neon/neonBack) | 1 2 3 4 | 2 | 369 | 640 | background |
| [`orb`](../demos/models.html#delivery/orb) | 1 2 3 4 | 3 | 228 | 360 | background |
| [`oval`](../demos/models.html#chef/oval) | 1 2 3 4 | 115 | 104 | 144 | background |
| [`paper`](../demos/models.html#ramen/paper) | 1 2 3 4 | 8 | 247 | 432 | background |
| [`pod`](../demos/models.html#regular/pod) | 1 2 3 4 | 41 | 247 | 396 | background |
| [`prow`](../demos/models.html#broadcast/prow) | 1 2 3 4 | 2 | 36 | 20 | background |
| [`radial`](../demos/models.html#delivery/radial) | 1 2 3 4 | 10 | 297 | 520 | background |
| [`ramen`](../demos/models.html#chef/ramen) | 1 2 3 4 | 15 | 180 | 308 | background |
| [`rimLip`](../demos/models.html#cab/rimLip) | 1 2 3 4 | 12 | 184 | 308 | background |
| [`rotor`](../demos/models.html#cab/rotor) | 1 2 3 4 | 172 | 54 | 80 | background |
| [`saloonGlass`](../demos/models.html#chase/saloonGlass) | 2 3 4 | 1 | 209 | 360 | background |
| [`scarf`](../demos/models.html#delivery/scarf) | 1 2 3 4 | 1 | 160 | 270 | background |
| [`scoot`](../demos/models.html#delivery/scoot) | 1 2 3 4 | 1 | 165 | 280 | background |
| [`sobaLeft0`](../demos/models.html#road/sobaLeft0) * | 1 2 3 4 | 1 | 70 | 108 | background |
| [`sobaLeft2`](../demos/models.html#neon/sobaLeft2) * | 1 2 3 4 | 1 | 70 | 108 | background |
| [`sobaRight0`](../demos/models.html#chef/sobaRight0) * | 1 2 3 4 | 1 | 70 | 108 | background |
| [`sobaRight2`](../demos/models.html#chef/sobaRight2) * | 1 2 3 4 | 1 | 70 | 108 | background |
| [`sphere`](../demos/models.html#delivery/sphere) | 1 2 3 4 | 1 | 627 | 1088 | background |
| [`splitter`](../demos/models.html#road/splitter) | 1 2 3 4 | 3 | 90 | 144 | background |
| [`spoke`](../demos/models.html#chase/spoke) | 1 2 3 4 | 122 | 40 | 20 | background |
| [`tailLight`](../demos/models.html#road/tailLight) | 1 2 3 4 | 16 | 40 | 20 | background |
| [`taper`](../demos/models.html#chase/taper) | 1 2 3 4 | 34 | 42 | 36 | background |
| [`taxiGlass`](../demos/models.html#cab/taxiGlass) | 1 2 3 4 | 1 | 209 | 360 | background |
| [`tip`](../demos/models.html#chef/tip) | 1 2 3 4 | 7 | 50 | 44 | background |
| [`torus`](../demos/models.html#neon/torus) | 1 2 3 4 | 24 | 405 | 704 | background, foreground |
| [`trainGlass`](../demos/models.html#road/trainGlass) | 1 2 3 4 | 4 | 133 | 216 | background |
| [`tread`](../demos/models.html#road/tread) | 1 2 3 4 | 20 | 231 | 400 | background |
| [`visor`](../demos/models.html#delivery/visor) | 1 2 3 4 | 2 | 187 | 320 | background |
| [`wheelWell`](../demos/models.html#chase/wheelWell) | 1 2 3 4 | 8 | 200 | 336 | background |
| [`wing`](../demos/models.html#road/wing) | 1 2 3 4 | 9 | 24 | 12 | background |

</details>

## Titan Falls

1 · Emerald lagoon  /  2 · Awakening  /  3 · Guardian online  /  4 · The offering

49 meshes across 24 builders. Sampled peaks of 5054 instances and 347048 triangles.

[Visual mesh list](../demos/models.html#islands/list) · [Part checklist](../MODELS.md#titan-falls) · [Open the stage comparison](../demos/models.html#islands)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`decks.buildDeck`](../src/decks.js#L423) | 1 2 3 4 | 1 | `box` metal |
| [`decks.temple`](../src/decks.js#L156) | 1 2 3 4 | 939 | `box` rock · `bush` leaf · `cut` alloy, basalt, gold, metal, rock · `diamond` gold, inlay · `hub` basalt · `lozenge` gold, inlay · `tip` leaf · `torus` gold, metal |
| [`isles.brow`](../src/isles.js#L221) | 1 2 3 4 | 32 | `archStone` basalt · `cut` alloy, gold · `light` glow · `lozenge` inlay, prism · `orb` inlay · `pod` basalt · `stoneIris` lamp |
| [`isles.crown`](../src/isles.js#L248) | 1 2 3 4 | 49 | `bead` gold · `jewel` prism · `light` glow · `lozenge` alloy, basalt, gold, inlay · `rainCrown` basalt · `torus` gold |
| [`isles.drips`](../src/isles.js#L317) | 2 4 | 36 | `light` glow |
| [`isles.ear`](../src/isles.js#L194) | 1 2 3 4 | 90 | `cut` gold · `drum` basalt · `hoop` gold · `hub` metal · `jewel` prism · `light` glow · `loop` gold · `lozenge` gold, inlay · `noseStone` basalt · `sunFlange` basalt · `torus` alloy, gold |
| [`isles.face`](../src/isles.js#L272) | 1 2 3 4 | 42 | `archStone` basalt · `bush` leaf · `cheekStone` alloy, basalt, inlay · `cut` basalt · `jawStone` alloy, basalt · `labrum` basalt · `lozenge` gold, inlay · `noseStone` basalt · `pod` basalt |
| [`isles.finger`](../src/isles.js#L375) | 4 | 88 | `bracelet` basalt · `drum` alloy, gold, metal · `fingerBone` basalt · `handCuff` gold · `lozenge` gold, inlay · `orb` alloy · `stoneNail` basalt |
| [`isles.flower`](../src/isles.js#L41) | 1 2 3 4 | 56 | `heliconia` frond · `oval` gold |
| [`isles.giant`](../src/isles.js#L346) | 2 | 58 | `light` glow, mist |
| [`isles.island`](../src/isles.js#L84) | 1 2 3 4 | 124 | `bell` wood · `bush` leaf · `cut` alloy, basalt · `karst` rock · `lozenge` gold, prism · `orchidRoot` wood |
| [`isles.landscape`](../src/isles.js#L108) | 1 2 3 4 | 449 | `bush` leaf · `cut` cascade, rock · `karst` rock · `light` rainbow, spray · `orchidRoot` wood · `rock` rock · `taper` wood |
| [`isles.mechanic`](../src/isles.js#L632) | 1 2 3 4 | 20 | `bell` wood · `drum` cable · `frond` frond |
| [`isles.offering`](../src/isles.js#L448) | 4 | 116 | `cut` gold, inlay · `drum` inlay · `gemSocket` gold · `hoop` gold · `jewel` alloy, prism · `light` cone, glow, ring · `lozenge` gold · `torus` alloy, gold, inlay, lamp |
| [`isles.palm`](../src/isles.js#L48) | 1 2 3 4 | 765 | `frond` frond · `palmLeaf` frond |
| [`isles.parrot`](../src/isles.js#L520) | 1 2 3 4 | 246 | `bar` paint · `bead` gold, lamp, paint · `flightFeather` plume · `macaw` leather · `macawBill` enamel · `macawWing` leather · `oval` leather, paint · `taper` leather |
| [`isles.scenes[3]`](../src/isles.js#L650) | 1 2 3 4 | 43 | `light` ribbon |
| [`isles.shoulders`](../src/isles.js#L330) | 1 2 3 4 | 22 | `bush` leaf · `guardianNeck` basalt · `lozenge` gold, inlay · `pod` alloy, basalt · `torus` alloy, inlay |
| [`isles.technician`](../src/isles.js#L568) | 1 2 3 4 | 60 | `bar` alloy, leather · `bead` alloy, lamp, paint · `bell` alloy, leather · `bootSole` leather · `cut` alloy, gold, leather, metal · `drum` alloy, lamp, leather · `labrum` alloy · `light` glow · `loop` alloy · `oval` leather · `pithHelmet` alloy · `pod` alloy, glass, leather, metal · `torus` metal · `wrenchEnd` alloy |
| [`isles.vine`](../src/isles.js#L59) | 1 2 3 4 | 768 | `bar` wood · `bead` paint · `palmLeaf` frond |
| [`isles.wrist`](../src/isles.js#L402) | 4 | 56 | `bead` gold · `bracelet` basalt · `drum` metal · `handCuff` alloy, gold · `jewel` prism · `light` glow · `lozenge` alloy, gold, inlay · `oval` metal · `pod` alloy, basalt · `stoneForearm` basalt · `stoneNail` basalt · `sunFlange` alloy · `torus` gold, metal |
| [`props.foam`](../src/props.js#L16) | 1 2 3 4 | 688 | `light` glow, spray |
| [`props.water`](../src/props.js#L9) | 1 2 3 4 | 1 | `box` sea |
| [`props.waterfall`](../src/props.js#L41) | 1 2 3 4 | 371 | `fall` cascade · `light` mist, spray |

<details><summary>Individual mesh counts for Titan Falls</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`archStone`](../demos/models.html#eyes/archStone) | 1 2 3 4 | 5 | 70 | 38 | background |
| [`bar`](../demos/models.html#eyes/bar) | 1 2 3 4 | 331 | 34 | 28 | background |
| [`bead`](../demos/models.html#wings/bead) | 1 2 3 4 | 190 | 45 | 48 | background |
| [`bell`](../demos/models.html#technician/bell) | 1 2 3 4 | 18 | 70 | 64 | background |
| [`bootSole`](../demos/models.html#technician/bootSole) | 1 2 3 4 | 2 | 60 | 32 | background |
| [`box`](../demos/models.html#temple/box) | 1 2 3 4 | 3 | 24 | 12 | foreground |
| [`bracelet`](../demos/models.html#fingers/bracelet) | 4 | 5 | 80 | 44 | background |
| [`bush`](../demos/models.html#parrots/bush) | 1 2 3 4 | 366 | 396 | 132 | background, foreground |
| [`cheekStone`](../demos/models.html#eyes/cheekStone) | 1 2 3 4 | 6 | 60 | 32 | background |
| [`cut`](../demos/models.html#temple/cut) | 1 2 3 4 | 365 | 96 | 44 | background, foreground |
| [`diamond`](../demos/models.html#temple/diamond) | 1 2 3 4 | 202 | 24 | 12 | foreground |
| [`drum`](../demos/models.html#fingers/drum) | 1 2 3 4 | 49 | 86 | 80 | background |
| [`fall`](../demos/models.html#fingers/fall) | 1 2 3 4 | 41 | 575 | 1056 | background |
| [`fingerBone`](../demos/models.html#fingers/fingerBone) | 4 | 8 | 143 | 240 | background |
| [`flightFeather`](../demos/models.html#wings/flightFeather) | 1 2 3 4 | 162 | 81 | 128 | background |
| [`frond`](../demos/models.html#wings/frond) | 1 2 3 4 | 201 | 125 | 184 | background |
| [`gemSocket`](../demos/models.html#fingers/gemSocket) | 4 | 1 | 184 | 308 | background |
| [`guardianNeck`](../demos/models.html#offering/guardianNeck) | 1 2 3 4 | 1 | 175 | 288 | background |
| [`handCuff`](../demos/models.html#fingers/handCuff) | 4 | 10 | 189 | 320 | background |
| [`heliconia`](../demos/models.html#islands/heliconia) | 1 2 3 4 | 49 | 40 | 56 | background |
| [`hoop`](../demos/models.html#titan/hoop) | 1 2 3 4 | 4 | 147 | 240 | background |
| [`hub`](../demos/models.html#temple/hub) | 1 2 3 4 | 3 | 166 | 160 | background, foreground |
| [`jawStone`](../demos/models.html#titan/jawStone) | 1 2 3 4 | 3 | 70 | 38 | background |
| [`jewel`](../demos/models.html#eyes/jewel) | 1 2 3 4 | 24 | 126 | 42 | background |
| [`karst`](../demos/models.html#parrots/karst) | 1 2 3 4 | 43 | 780 | 260 | background |
| [`labrum`](../demos/models.html#technician/labrum) | 1 2 3 4 | 4 | 70 | 38 | background |
| `light` | 1 2 3 4 | 1170 | 4 | 2 | transparent |
| [`loop`](../demos/models.html#technician/loop) | 1 2 3 4 | 3 | 90 | 140 | background |
| [`lozenge`](../demos/models.html#eyes/lozenge) | 1 2 3 4 | 296 | 40 | 20 | background, foreground |
| [`macaw`](../demos/models.html#wings/macaw) | 1 2 3 4 | 3 | 195 | 336 | background |
| [`macawBill`](../demos/models.html#wings/macawBill) | 1 2 3 4 | 3 | 121 | 200 | background |
| [`macawWing`](../demos/models.html#wings/macawWing) | 1 2 3 4 | 6 | 99 | 160 | background |
| [`noseStone`](../demos/models.html#eyes/noseStone) | 1 2 3 4 | 5 | 60 | 32 | background |
| [`orb`](../demos/models.html#eyes/orb) | 1 2 3 4 | 14 | 228 | 360 | background |
| [`orchidRoot`](../demos/models.html#parrots/orchidRoot) | 1 2 3 4 | 59 | 77 | 120 | background |
| [`oval`](../demos/models.html#wings/oval) | 1 2 3 4 | 28 | 104 | 144 | background |
| [`palmLeaf`](../demos/models.html#eyes/palmLeaf) | 1 2 3 4 | 901 | 33 | 36 | background |
| [`pithHelmet`](../demos/models.html#technician/pithHelmet) | 1 2 3 4 | 1 | 255 | 448 | background |
| [`pod`](../demos/models.html#fingers/pod) | 1 2 3 4 | 22 | 247 | 396 | background |
| [`rainCrown`](../demos/models.html#eyes/rainCrown) | 1 2 3 4 | 1 | 588 | 1056 | background |
| [`rock`](../demos/models.html#basin/rock) | 1 2 3 4 | 118 | 546 | 182 | background |
| [`stoneForearm`](../demos/models.html#offering/stoneForearm) | 4 | 1 | 289 | 512 | background |
| [`stoneIris`](../demos/models.html#eyes/stoneIris) | 1 2 3 4 | 2 | 216 | 364 | background |
| [`stoneNail`](../demos/models.html#fingers/stoneNail) | 4 | 5 | 143 | 240 | background |
| [`sunFlange`](../demos/models.html#fingers/sunFlange) | 1 2 3 4 | 3 | 429 | 768 | background |
| [`taper`](../demos/models.html#parrots/taper) | 1 2 3 4 | 8 | 42 | 36 | background |
| [`tip`](../demos/models.html#temple/tip) | 1 2 3 4 | 273 | 50 | 44 | foreground |
| [`torus`](../demos/models.html#temple/torus) | 1 2 3 4 | 34 | 405 | 704 | background, foreground |
| [`wrenchEnd`](../demos/models.html#technician/wrenchEnd) | 1 2 3 4 | 2 | 50 | 26 | background |

</details>

## Cloud Express

1 · Island railway  /  2 · Through the clouds  /  3 · Solstice terminal  /  4 · Storm front

63 meshes across 26 builders. Sampled peaks of 4389 instances and 382344 triangles.

[Visual mesh list](../demos/models.html#mills/list) · [Part checklist](../MODELS.md#cloud-express) · [Open the stage comparison](../demos/models.html#mills)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`decks.express`](../src/decks.js#L202) | 1 2 3 4 | 391 | `bar` gold · `box` gold · `cut` gold, wood · `diamond` alloy, gem, gold, metal · `drum` gold, metal · `hoop` gold · `jewel` gem · `light` glow · `orb` alloy · `torus` gold |
| [`decks.traveling`](../src/decks.js#L334) | 1 2 3 4 | 364 | `bar` metal · `bead` metal · `box` deck, lamp, metal · `cut` grate, lamp, metal · `drum` gold · `light` glow |
| [`express.ace`](../src/express.js#L469) | 1 2 3 4 | 31 | `light` glow, smoke |
| [`express.airship`](../src/express.js#L353) | 1 2 3 4 | 156 | `bar` lamp, metal · `bead` lamp · `box` gold · `cut` cabin, gold · `drum` gold, metal, paint · `light` glow · `oval` lamp · `prow` wood · `torus` gold |
| [`express.aviator`](../src/express.js#L406) | 1 2 3 4 | 14 | `bar` gold, leather · `bead` lamp · `drum` alloy, leather · `loop` gold, leather · `oval` leather |
| [`express.biplane`](../src/express.js#L418) | 1 2 3 4 | 80 | `aceGlass` glass · `aceHull` gold, hull · `aceWing` wing · `bar` alloy, metal · `bead` lamp, metal · `coaming` leather · `drum` gold, metal, paint · `flyerSilk` sail · `glassRail` alloy · `loop` metal · `orb` metal · `oval` leather · `pod` leather · `stabilizer` wing · `torus` alloy |
| [`express.city`](../src/express.js#L296) | 1 2 3 4 | 121 | `bar` lamp, metal · `box` cascade · `cut` brick, cabin, gold, metal · `drum` glass, metal · `hoop` gold · `hub` gold · `light` glow · `torus` lamp |
| [`express.gull`](../src/express.js#L378) | 1 2 | 42 | `bead` paint · `gullWing` paint · `oval` paint · `tip` paint · `wing` paint |
| [`express.localTrain`](../src/express.js#L174) | 2 3 4 | 119 | `bar` gold · `bead` gold, paint · `box` gold, lamp, metal, paint · `cut` glass, gold, grate, lamp, metal · `drum` metal · `light` glow · `loop` gold · `skyRailCar` metal |
| [`express.mill`](../src/express.js#L69) | 1 2 3 4 | 168 | `axle` alloy · `bar` gold, metal, wood · `bead` gold · `box` gold, wood · `cut` alloy, lamp, leather, wood · `diamond` metal · `drum` glass, gold, lamp, wood · `hoop` gold · `spireCap` copper · `stoneMill` brick · `torus` alloy, gold |
| [`express.platform`](../src/express.js#L115) | 1 2 3 4 | 306 | `bar` metal · `bead` lamp · `bush` leaf · `cut` brick, gold · `drum` gold · `pebble` rock · `rock` rock · `torus` alloy, metal |
| [`express.scenes[4]`](../src/express.js#L627) | 1 2 3 4 | 134 | `cut` brick, roof · `light` glow, smoke |
| [`express.ship`](../src/express.js#L509) | 4 | 390 | `aerojet` metal · `bar` gold, metal, paint · `bead` lamp · `bell` gold · `clipper` hull · `clipperTrim` alloy · `cut` gold, lamp, wood · `drum` glass, gold, lamp · `jib` sail · `keel` alloy · `light` glow, jet · `loop` alloy · `prow` metal · `squareRig` sail · `torus` gold, lamp |
| [`express.spire`](../src/express.js#L143) | 1 2 3 4 | 702 | `bar` gold, metal · `bead` gold, lamp · `box` gold · `cut` brick, cabin · `diamond` alloy · `drum` city, gold · `hub` city, gold · `light` glow · `skyDome` copper · `spireCap` copper · `torus` gold, lamp |
| [`express.terminal`](../src/express.js#L240) | 2 3 4 | 190 | `bar` gold, lamp · `bead` gold, lamp · `cut` glass, gold · `diamond` gold, lamp · `hub` gold, metal · `light` glow · `tip` gold · `torus` gold, lamp |
| [`express.trestle`](../src/express.js#L573) | 1 2 3 4 | 416 | `bar` alloy, gold, metal · `box` gold · `cut` gold, metal, wood · `diamond` lamp · `loop` gold |
| [`express.viaduct`](../src/express.js#L218) | 1 2 3 4 | 312 | `bar` gold, metal · `bead` lamp · `bell` brick · `box` gold, lamp · `cut` gold · `diamond` lamp · `skyArch` brick |
| [`isles.vine`](../src/isles.js#L59) | 1 2 3 4 | 576 | `bar` wood · `bead` paint · `palmLeaf` frond |
| [`ocean.humpback`](../src/ocean.js#L56) | 2 3 4 | 219 | `bead` ice, lamp · `flipper` whale · `fluke` whale · `hump` whale · `light` spray · `oval` gem, paint · `pleat0` paint · `pleat1` paint · `pleat2` paint · `pleat3` paint · `pleat4` paint · `pleat5` paint · `pleat6` paint · `whale` whale · `whaleLip` paint · `whaleMouth` paint · `wingLeading` ice |
| [`ocean.swimmer`](../src/ocean.js#L180) | 2 3 4 | 52 | `light` star |
| [`props.airbag`](../src/props.js#L97) | 1 2 3 4 | 60 | `drum` gold · `envelope` silk · `orb` metal · `stabilizer` wing · `torus` alloy, gold, metal |
| [`props.cat`](../src/props.js#L167) | 1 2 3 4 | 34 | `bar` paint · `bead` gold, lamp, paint · `bell` paint · `catEar` paint · `diamond` paint · `loop` paint · `orb` leather, paint |
| [`props.fan`](../src/props.js#L123) | 1 2 3 4 | 90 | `drum` metal · `impeller` alloy · `loop` metal · `rotor` vanes |
| [`props.flag`](../src/props.js#L79) | 1 2 3 4 | 75 | `bar` metal · `bead` gold · `cloth` pennant · `drum` gold |
| [`props.foam`](../src/props.js#L16) | 1 2 3 4 | 72 | `light` spray |
| [`props.waterfall`](../src/props.js#L41) | 1 2 3 4 | 44 | `fall` cascade · `light` mist |

<details><summary>Individual mesh counts for Cloud Express</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`aceGlass`](../demos/models.html#bank/aceGlass) | 1 2 3 4 | 1 | 126 | 200 | background |
| [`aceHull`](../demos/models.html#bank/aceHull) | 1 2 3 4 | 2 | 399 | 720 | background |
| [`aceWing`](../demos/models.html#ace/aceWing) | 1 2 3 4 | 6 | 323 | 576 | background |
| [`aerojet`](../demos/models.html#fleet/aerojet) | 4 | 6 | 210 | 360 | background |
| [`axle`](../demos/models.html#city-sky/axle) | 1 2 3 4 | 2 | 102 | 160 | background |
| [`bar`](../demos/models.html#terminal/bar) | 1 2 3 4 | 1241 | 34 | 28 | background, foreground |
| [`bead`](../demos/models.html#bank/bead) | 1 2 3 4 | 400 | 45 | 48 | background, foreground |
| [`bell`](../demos/models.html#calf/bell) | 1 2 3 4 | 18 | 70 | 64 | background |
| [`box`](../demos/models.html#carriage/box) | 1 2 3 4 | 296 | 24 | 12 | background, foreground |
| [`bush`](../demos/models.html#airship/bush) | 1 2 3 4 | 82 | 396 | 132 | background |
| [`catEar`](../demos/models.html#bank/catEar) | 1 2 3 4 | 4 | 18 | 8 | background |
| [`clipper`](../demos/models.html#fleet/clipper) | 4 | 3 | 594 | 1092 | background |
| [`clipperTrim`](../demos/models.html#fleet/clipperTrim) | 4 | 3 | 190 | 324 | background |
| [`cloth`](../demos/models.html#fleet/cloth) | 1 2 3 4 | 15 | 85 | 128 | background |
| [`coaming`](../demos/models.html#bank/coaming) | 1 2 3 4 | 1 | 297 | 512 | background |
| [`cut`](../demos/models.html#carriage/cut) | 1 2 3 4 | 542 | 96 | 44 | background, foreground |
| [`diamond`](../demos/models.html#bank/diamond) | 1 2 3 4 | 181 | 24 | 12 | background, foreground |
| [`drum`](../demos/models.html#bank/drum) | 1 2 3 4 | 303 | 86 | 80 | background, foreground |
| [`envelope`](../demos/models.html#airship/envelope) | 1 2 3 4 | 4 | 2430 | 4480 | background |
| [`fall`](../demos/models.html#pleats/fall) | 1 2 3 4 | 4 | 575 | 1056 | background |
| [`flipper`](../demos/models.html#pleats/flipper) | 2 3 4 | 4 | 425 | 768 | background |
| [`fluke`](../demos/models.html#pleats/fluke) | 2 3 4 | 4 | 425 | 768 | background |
| [`flyerSilk`](../demos/models.html#bank/flyerSilk) | 1 2 3 4 | 1 | 99 | 160 | background |
| [`glassRail`](../demos/models.html#bank/glassRail) | 1 2 3 4 | 1 | 225 | 384 | background |
| [`gullWing`](../demos/models.html#city-sky/gullWing) | 1 2 | 14 | 35 | 48 | background |
| [`hoop`](../demos/models.html#bank/hoop) | 1 2 3 4 | 64 | 147 | 240 | background, foreground |
| [`hub`](../demos/models.html#ace/hub) | 1 2 3 4 | 154 | 166 | 160 | background |
| [`hump`](../demos/models.html#pleats/hump) | 2 3 4 | 2 | 272 | 480 | background |
| [`impeller`](../demos/models.html#bank/impeller) | 1 2 3 4 | 13 | 90 | 140 | background |
| [`jewel`](../demos/models.html#pleats/jewel) | 1 2 3 4 | 8 | 126 | 42 | foreground |
| [`jib`](../demos/models.html#fleet/jib) | 4 | 6 | 130 | 207 | background |
| [`keel`](../demos/models.html#fleet/keel) | 4 | 3 | 144 | 240 | background |
| `light` | 1 2 3 4 | 383 | 4 | 2 | foreground effects, transparent |
| [`loop`](../demos/models.html#bank/loop) | 1 2 3 4 | 98 | 90 | 140 | background |
| [`orb`](../demos/models.html#calf/orb) | 1 2 3 4 | 15 | 228 | 360 | background, foreground |
| [`oval`](../demos/models.html#bank/oval) | 1 2 3 4 | 20 | 104 | 144 | background |
| [`palmLeaf`](../demos/models.html#mills/palmLeaf) | 1 2 3 4 | 240 | 33 | 36 | background |
| [`pebble`](../demos/models.html#carriage/pebble) | 1 2 3 4 | 24 | 192 | 64 | background |
| [`pleat0`](../demos/models.html#calf/pleat0) | 2 3 4 | 4 | 189 | 312 | background |
| [`pleat1`](../demos/models.html#terminal/pleat1) | 2 3 4 | 2 | 189 | 312 | background |
| [`pleat2`](../demos/models.html#pleats/pleat2) | 2 3 4 | 4 | 189 | 312 | background |
| [`pleat3`](../demos/models.html#pleats/pleat3) | 2 3 4 | 2 | 189 | 312 | background |
| [`pleat4`](../demos/models.html#pleats/pleat4) | 2 3 4 | 4 | 189 | 312 | background |
| [`pleat5`](../demos/models.html#pleats/pleat5) | 2 3 4 | 2 | 189 | 312 | background |
| [`pleat6`](../demos/models.html#pleats/pleat6) | 2 3 4 | 4 | 189 | 312 | background |
| [`pod`](../demos/models.html#bank/pod) | 1 2 3 4 | 1 | 247 | 396 | background |
| [`prow`](../demos/models.html#airship/prow) | 1 2 3 4 | 6 | 36 | 20 | background |
| [`rock`](../demos/models.html#rail/rock) | 1 2 3 4 | 104 | 546 | 182 | background |
| [`rotor`](../demos/models.html#bank/rotor) | 1 2 3 4 | 51 | 54 | 80 | background |
| [`skyArch`](../demos/models.html#rail/skyArch) | 1 2 3 4 | 16 | 76 | 108 | background |
| [`skyDome`](../demos/models.html#city-sky/skyDome) | 1 2 3 4 | 27 | 300 | 528 | background |
| [`skyRailCar`](../demos/models.html#rail/skyRailCar) | 2 3 4 | 3 | 195 | 336 | background |
| [`spireCap`](../demos/models.html#city-sky/spireCap) | 1 2 3 4 | 16 | 136 | 224 | background |
| [`squareRig`](../demos/models.html#fleet/squareRig) | 4 | 18 | 170 | 288 | background |
| [`stabilizer`](../demos/models.html#bank/stabilizer) | 1 2 3 4 | 17 | 121 | 200 | background |
| [`stoneMill`](../demos/models.html#city-sky/stoneMill) | 1 2 3 4 | 2 | 126 | 200 | background |
| [`tip`](../demos/models.html#terminal/tip) | 1 2 3 4 | 31 | 50 | 44 | background |
| [`torus`](../demos/models.html#mills/torus) | 1 2 3 4 | 143 | 405 | 704 | background, foreground |
| [`whale`](../demos/models.html#pleats/whale) | 2 3 4 | 2 | 2565 | 4928 | background |
| [`whaleLip`](../demos/models.html#calf/whaleLip) | 2 3 4 | 4 | 319 | 560 | background |
| [`whaleMouth`](../demos/models.html#pleats/whaleMouth) | 2 3 4 | 4 | 319 | 560 | background |
| [`wing`](../demos/models.html#city-sky/wing) | 1 2 | 7 | 24 | 12 | background |
| [`wingLeading`](../demos/models.html#pleats/wingLeading) | 2 3 4 | 4 | 275 | 480 | background |

</details>

## Hadal Lift

1 · Marble shallows  /  2 · The thermocline  /  3 · Lost fleet  /  4 · Leviathan

107 meshes across 29 builders. Sampled peaks of 6018 instances and 471918 triangles.

[Visual mesh list](../demos/models.html#angler/list) · [Part checklist](../MODELS.md#hadal-lift) · [Open the stage comparison](../demos/models.html#angler)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`abyss.angler`](../src/abyss.js#L102) | 2 3 4 | 96 | `anglerBrow` nacre · `anglerChin` nacre · `anglerCrown` nacre · `anglerFan` membrane · `anglerPaddle` membrane · `anglerSail` membrane · `bead` gem · `gillFold` nacre · `gullet` paint · `jawFold` nacre · `oval` lamp, paint · `sphere` nacre, paint · `vent` paint |
| [`abyss.arm`](../src/abyss.js#L218) | 4 | 392 | `bead` lamp · `krakenArmL0` arm · `krakenArmL1` arm · `krakenArmL2` arm · `krakenArmL3` arm · `krakenArmR0` arm · `krakenArmR1` arm · `krakenArmR2` arm · `krakenArmR3` arm · `sucker` cup |
| [`abyss.crown`](../src/abyss.js#L265) | 4 | 34 | `blinkShell` mantle · `krakenBrow` mantle · `krakenCheek` mantle · `krakenFillet` metal · `krakenHorn` nacre · `krakenLid` mantle · `krakenRidge` nacre · `light` glow · `oval` gem · `sphere` paint |
| [`abyss.eye`](../src/abyss.js#L88) | 2 3 4 | 20 | `bead` lamp · `iris` iris · `oval` lamp · `sphere` paint |
| [`abyss.leviathan`](../src/abyss.js#L291) | 4 | 8 | `jewel` gem, lamp, metal · `krakenMantle` mantle · `krakenRidge` nacre · `light` glow · `skirt` mantle |
| [`abyss.lure`](../src/abyss.js#L146) | 2 3 4 | 14 | `light` glow · `loop` lamp · `lureStem` nacre · `oval` gem · `sphere` lamp, nacre |
| [`abyss.teeth`](../src/abyss.js#L59) | 2 3 4 | 29 | `fang` enamel · `mandible` nacre · `palatine` nacre |
| [`decks.pressureDeck`](../src/decks.js#L243) | 1 2 3 4 | 130 | `bar` alloy, gold · `box` lamp · `cut` grate, metal · `diamond` lamp, metal · `hub` deck, metal · `torus` lamp, metal |
| [`decks.traveling`](../src/decks.js#L334) | 1 2 3 4 | 714 | `bar` metal · `bead` alloy, metal · `box` deck, grate, lamp, metal · `cut` grate, lamp, metal · `drum` gold · `light` cone, glow · `oval` glass · `subBrace` metal |
| [`hadal.arch`](../src/hadal.js#L57) | 1 2 | 718 | `bead` gem · `box` gold, rock · `cut` rock · `diamond` alloy, gem · `drum` metal, rock · `flutedColumn` rock · `hoop` alloy · `keystone` alloy, rock · `torus` gold |
| [`hadal.cables`](../src/hadal.js#L495) | 1 2 3 4 | 383 | `bar` metal · `box` grate, lamp, stripe · `cut` grate, metal · `drum` cable, grate, metal · `guideRoller` metal · `light` bubble, cone, glow · `loop` alloy · `oval` lamp · `torus` alloy |
| [`hadal.jelly`](../src/hadal.js#L387) | 2 3 4 | 70 | `bellJelly` medusa · `fringe` medusa · `light` glow · `torus` lamp |
| [`hadal.ledges`](../src/hadal.js#L137) | 1 2 3 4 | 80 | `cut` rock · `drum` alloy · `flutedColumn` rock · `pebble` rock · `rock` rock · `torus` gold |
| [`hadal.liner`](../src/hadal.js#L226) | 2 3 4 | 465 | `bar` metal, paint, wood · `bead` lamp · `bell` wood · `box` glass, lamp, metal · `cut` metal, plank · `drum` paint, plank · `funnel` alloy · `hoop` alloy · `light` bubble, glow · `loop` alloy · `prow` deck · `rock` rock · `taper` wood · `tornSail` leather · `torus` metal · `wale0` metal · `wale1` metal · `wale2` metal · `wreckHull` plank |
| [`hadal.manta`](../src/hadal.js#L347) | 1 2 3 4 | 51 | `bead` gem, paint · `cephalicFin` ice · `fin` paint · `oval` paint · `ray` ray · `whip0` paint · `whip1` paint · `whip2` paint |
| [`hadal.reef`](../src/hadal.js#L93) | 1 2 3 4 | 2418 | `bar` leaf · `bead` gem · `bell` leaf · `kelp` leaf · `pebble` rock · `sponge` nacre |
| [`hadal.ruins`](../src/hadal.js#L120) | 1 2 | 4 | `rock` rock |
| [`hadal.scenes[5]`](../src/hadal.js#L545) | 1 2 | 11 | `light` shaft |
| [`hadal.school`](../src/hadal.js#L319) | 1 2 3 4 | 182 | `banner` membrane · `bead` lamp, paint · `butterflyFish` reef · `oval` paint · `tailFan` membrane · `wing` membrane |
| [`hadal.shelf`](../src/hadal.js#L167) | 2 3 4 | 629 | `bar` leaf · `bead` gem · `light` bubble, glow · `pebble` rock · `rock` rock · `taper` rock |
| [`hadal.sub`](../src/hadal.js#L404) | 1 2 3 4 | 91 | `bar` metal · `bathyscaphe` hull · `bead` glass, gold, lamp, metal · `box` metal · `cut` grate, hull, leather, metal · `drum` alloy, glass, gold, grate, metal · `fin` metal · `light` bubble, cone, glow · `loop` gold, metal · `orb` metal · `oval` lamp · `shaftGuard` metal · `subBrace` alloy · `subDome` glass · `subPipe` alloy · `taper` metal · `torus` alloy, gold, metal · `wing` metal |
| [`hadal.vent`](../src/hadal.js#L477) | 4 | 138 | `drum` lamp · `light` bubble, glow · `pebble` rock · `seabedVent` rock |
| [`hadal.wreck`](../src/hadal.js#L294) | 2 3 4 | 14 | `light` glow |
| [`isles.palm`](../src/isles.js#L48) | 1 2 | 40 | `palmLeaf` frond |
| [`ocean.swimmer`](../src/ocean.js#L180) | 1 2 | 26 | `light` bubble |
| [`ocean.whaleShark`](../src/ocean.js#L149) | 1 2 | 49 | `bead` lamp, paint · `crescent` shark · `dorsal` shark · `dorsalSmall` shark · `gillEdge0` paint · `gillEdge1` paint · `gillEdge2` paint · `gillEdge3` paint · `gillEdge4` paint · `gillSlot0` paint · `gillSlot1` paint · `gillSlot2` paint · `gillSlot3` paint · `gillSlot4` paint · `oval` gold, paint · `pectoral` shark · `sharkKeel0` ice · `sharkKeel1` ice · `sharkKeel2` ice · `sharkLip` paint · `sharkSmile` paint · `whaleShark` shark |
| [`props.cat`](../src/props.js#L167) | 1 2 3 4 | 38 | `bar` paint · `bead` gold, lamp, paint · `bell` paint · `cap` leather · `catEar` paint · `diamond` paint · `jewel` gold · `loop` gold, paint · `orb` leather, paint · `oval` leather |
| [`props.fan`](../src/props.js#L123) | 1 2 3 4 | 8 | `drum` metal · `impeller` alloy · `loop` metal · `rotor` vanes |
| [`props.smoke`](../src/props.js#L69) | 4 | 78 | `light` smoke |

<details><summary>Individual mesh counts for Hadal Lift</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`anglerBrow`](../demos/models.html#teeth/anglerBrow) | 2 3 4 | 2 | 357 | 640 | background |
| [`anglerChin`](../demos/models.html#teeth/anglerChin) | 2 3 4 | 1 | 1845 | 3520 | background |
| [`anglerCrown`](../demos/models.html#teeth/anglerCrown) | 2 3 4 | 1 | 2993 | 5760 | background |
| [`anglerFan`](../demos/models.html#angler/anglerFan) | 2 3 4 | 1 | 407 | 720 | background |
| [`anglerPaddle`](../demos/models.html#teeth/anglerPaddle) | 2 3 4 | 2 | 275 | 480 | background |
| [`anglerSail`](../demos/models.html#angler/anglerSail) | 2 3 4 | 1 | 341 | 600 | background |
| [`banner`](../demos/models.html#shoals/banner) | 1 2 3 4 | 26 | 35 | 48 | background |
| [`bar`](../demos/models.html#wrecks/bar) | 1 2 3 4 | 900 | 34 | 28 | background, foreground |
| [`bathyscaphe`](../demos/models.html#sub/bathyscaphe) | 1 2 3 4 | 1 | 868 | 1620 | background |
| [`bead`](../demos/models.html#sub/bead) | 1 2 3 4 | 836 | 45 | 48 | background, foreground |
| [`bell`](../demos/models.html#wrecks/bell) | 1 2 3 4 | 486 | 70 | 64 | background |
| [`bellJelly`](../demos/models.html#jellies/bellJelly) | 2 3 4 | 14 | 574 | 1000 | background |
| [`blinkShell`](../demos/models.html#crown/blinkShell) | 4 | 4 | 629 | 1152 | background |
| [`box`](../demos/models.html#lift/box) | 1 2 3 4 | 594 | 24 | 12 | background, foreground |
| [`butterflyFish`](../demos/models.html#shoals/butterflyFish) | 1 2 3 4 | 26 | 88 | 140 | background |
| [`cap`](../demos/models.html#sub/cap) | 1 2 3 4 | 1 | 85 | 128 | background |
| [`catEar`](../demos/models.html#sub/catEar) | 1 2 3 4 | 4 | 18 | 8 | background |
| [`cephalicFin`](../demos/models.html#mantas/cephalicFin) | 1 2 3 4 | 6 | 143 | 240 | background |
| [`crescent`](../demos/models.html#shark/crescent) | 1 2 | 2 | 374 | 672 | background |
| [`cut`](../demos/models.html#lift/cut) | 1 2 3 4 | 465 | 96 | 44 | background, foreground |
| [`diamond`](../demos/models.html#ruins/diamond) | 1 2 3 4 | 48 | 24 | 12 | background, foreground |
| [`dorsal`](../demos/models.html#shark/dorsal) | 1 2 | 1 | 374 | 672 | background |
| [`dorsalSmall`](../demos/models.html#shark/dorsalSmall) | 1 2 | 1 | 221 | 384 | background |
| [`drum`](../demos/models.html#ruins/drum) | 1 2 3 4 | 240 | 86 | 80 | background, foreground |
| [`fang`](../demos/models.html#teeth/fang) | 2 3 4 | 27 | 135 | 224 | background |
| [`fin`](../demos/models.html#sub/fin) | 1 2 3 4 | 4 | 24 | 12 | background |
| [`flutedColumn`](../demos/models.html#ruins/flutedColumn) | 1 2 3 4 | 30 | 205 | 320 | background |
| [`fringe`](../demos/models.html#jellies/fringe) | 2 3 4 | 14 | 1378 | 2208 | background |
| [`funnel`](../demos/models.html#wrecks/funnel) | 2 3 4 | 5 | 136 | 224 | background |
| [`gillEdge0`](../demos/models.html#shark/gillEdge0) | 1 2 | 2 | 99 | 160 | background |
| [`gillEdge1`](../demos/models.html#shark/gillEdge1) | 1 2 | 2 | 99 | 160 | background |
| [`gillEdge2`](../demos/models.html#shark/gillEdge2) | 1 2 | 2 | 99 | 160 | background |
| [`gillEdge3`](../demos/models.html#shark/gillEdge3) | 1 2 | 2 | 99 | 160 | background |
| [`gillEdge4`](../demos/models.html#shark/gillEdge4) | 1 2 | 2 | 99 | 160 | background |
| [`gillFold`](../demos/models.html#teeth/gillFold) | 2 3 4 | 6 | 221 | 384 | background |
| [`gillSlot0`](../demos/models.html#shark/gillSlot0) | 1 2 | 2 | 99 | 160 | background |
| [`gillSlot1`](../demos/models.html#shark/gillSlot1) | 1 2 | 2 | 99 | 160 | background |
| [`gillSlot2`](../demos/models.html#shark/gillSlot2) | 1 2 | 2 | 99 | 160 | background |
| [`gillSlot3`](../demos/models.html#shark/gillSlot3) | 1 2 | 2 | 99 | 160 | background |
| [`gillSlot4`](../demos/models.html#shark/gillSlot4) | 1 2 | 2 | 99 | 160 | background |
| [`guideRoller`](../demos/models.html#descent/guideRoller) | 1 2 3 4 | 8 | 120 | 196 | background |
| [`gullet`](../demos/models.html#teeth/gullet) | 2 3 4 | 1 | 377 | 672 | background |
| [`hoop`](../demos/models.html#ruins/hoop) | 1 2 3 4 | 46 | 147 | 240 | background |
| [`hub`](../demos/models.html#lift/hub) | 1 2 3 4 | 2 | 166 | 160 | foreground |
| [`impeller`](../demos/models.html#sub/impeller) | 1 2 3 4 | 1 | 90 | 140 | background |
| [`iris`](../demos/models.html#crown/iris) | 2 3 4 | 4 | 451 | 760 | background |
| [`jawFold`](../demos/models.html#teeth/jawFold) | 2 3 4 | 2 | 221 | 384 | background |
| [`jewel`](../demos/models.html#crown/jewel) | 1 2 3 4 | 4 | 126 | 42 | background |
| [`kelp`](../demos/models.html#jellies/kelp) | 1 2 3 4 | 312 | 40 | 48 | background |
| [`keystone`](../demos/models.html#ruins/keystone) | 1 2 | 230 | 24 | 12 | background |
| [`krakenArmL0`](../demos/models.html#crown/krakenArmL0) * | 4 | 1 | 1159 | 2160 | background |
| [`krakenArmL1`](../demos/models.html#leviathan/krakenArmL1) * | 4 | 1 | 901 | 1664 | background |
| [`krakenArmL2`](../demos/models.html#crown/krakenArmL2) * | 4 | 1 | 765 | 1408 | background |
| [`krakenArmL3`](../demos/models.html#crown/krakenArmL3) * | 4 | 1 | 697 | 1280 | background |
| [`krakenArmR0`](../demos/models.html#suckers/krakenArmR0) * | 4 | 1 | 1159 | 2160 | background |
| [`krakenArmR1`](../demos/models.html#suckers/krakenArmR1) * | 4 | 1 | 901 | 1664 | background |
| [`krakenArmR2`](../demos/models.html#leviathan/krakenArmR2) * | 4 | 1 | 765 | 1408 | background |
| [`krakenArmR3`](../demos/models.html#leviathan/krakenArmR3) * | 4 | 1 | 697 | 1280 | background |
| [`krakenBrow`](../demos/models.html#crown/krakenBrow) | 4 | 2 | 494 | 900 | background |
| [`krakenCheek`](../demos/models.html#crown/krakenCheek) | 4 | 2 | 357 | 640 | background |
| [`krakenFillet`](../demos/models.html#crown/krakenFillet) | 4 | 2 | 273 | 480 | background |
| [`krakenHorn`](../demos/models.html#crown/krakenHorn) | 4 | 2 | 442 | 800 | background |
| [`krakenLid`](../demos/models.html#crown/krakenLid) | 4 | 4 | 273 | 480 | background |
| [`krakenMantle`](../demos/models.html#crown/krakenMantle) | 4 | 1 | 2009 | 3840 | background |
| [`krakenRidge`](../demos/models.html#crown/krakenRidge) | 4 | 3 | 255 | 448 | background |
| `light` | 1 2 3 4 | 615 | 4 | 2 | foreground effects, transparent |
| [`loop`](../demos/models.html#teeth/loop) | 1 2 3 4 | 98 | 90 | 140 | background |
| [`lureStem`](../demos/models.html#angler/lureStem) * | 2 3 4 | 1 | 403 | 720 | background |
| [`mandible`](../demos/models.html#teeth/mandible) | 2 3 4 | 1 | 1547 | 2880 | background |
| [`orb`](../demos/models.html#sub/orb) | 1 2 3 4 | 3 | 228 | 360 | background |
| [`oval`](../demos/models.html#descent/oval) | 1 2 3 4 | 109 | 104 | 144 | background, foreground |
| [`palatine`](../demos/models.html#teeth/palatine) | 2 3 4 | 1 | 1547 | 2880 | background |
| [`palmLeaf`](../demos/models.html#mantas/palmLeaf) | 1 2 | 40 | 33 | 36 | background |
| [`pebble`](../demos/models.html#jellies/pebble) | 1 2 3 4 | 502 | 192 | 64 | background |
| [`pectoral`](../demos/models.html#shark/pectoral) | 1 2 | 6 | 425 | 768 | background |
| [`prow`](../demos/models.html#teeth/prow) | 2 3 4 | 2 | 36 | 20 | background |
| [`ray`](../demos/models.html#mantas/ray) | 1 2 3 4 | 3 | 1421 | 2688 | background |
| [`rock`](../demos/models.html#descent/rock) | 1 2 3 4 | 54 | 546 | 182 | background |
| [`rotor`](../demos/models.html#sub/rotor) | 1 2 3 4 | 5 | 54 | 80 | background |
| [`seabedVent`](../demos/models.html#leviathan/seabedVent) | 4 | 18 | 168 | 286 | background |
| [`shaftGuard`](../demos/models.html#sub/shaftGuard) | 1 2 3 4 | 1 | 105 | 160 | background |
| [`sharkKeel0`](../demos/models.html#shark/sharkKeel0) | 1 2 | 2 | 315 | 544 | background |
| [`sharkKeel1`](../demos/models.html#shark/sharkKeel1) | 1 2 | 2 | 315 | 544 | background |
| [`sharkKeel2`](../demos/models.html#shark/sharkKeel2) | 1 2 | 2 | 315 | 544 | background |
| [`sharkLip`](../demos/models.html#shark/sharkLip) | 1 2 | 2 | 273 | 480 | background |
| [`sharkSmile`](../demos/models.html#shark/sharkSmile) | 1 2 | 2 | 273 | 480 | background |
| [`skirt`](../demos/models.html#crown/skirt) | 4 | 1 | 891 | 1600 | background |
| [`sphere`](../demos/models.html#teeth/sphere) | 2 3 4 | 19 | 627 | 1088 | background |
| [`sponge`](../demos/models.html#ruins/sponge) | 1 2 3 4 | 234 | 90 | 144 | background |
| [`subBrace`](../demos/models.html#descent/subBrace) | 1 2 3 4 | 7 | 200 | 336 | background, foreground |
| [`subDome`](../demos/models.html#sub/subDome) | 1 2 3 4 | 1 | 528 | 960 | background |
| [`subPipe`](../demos/models.html#sub/subPipe) | 1 2 3 4 | 2 | 176 | 300 | background |
| [`sucker`](../demos/models.html#suckers/sucker) | 4 | 256 | 117 | 192 | background |
| [`tailFan`](../demos/models.html#shoals/tailFan) | 1 2 3 4 | 26 | 81 | 128 | background |
| [`taper`](../demos/models.html#angler/taper) | 1 2 3 4 | 113 | 42 | 36 | background |
| [`tornSail`](../demos/models.html#jellies/tornSail) | 2 3 4 | 2 | 1365 | 2520 | background |
| [`torus`](../demos/models.html#lift/torus) | 1 2 3 4 | 90 | 405 | 704 | background, foreground |
| [`vent`](../demos/models.html#teeth/vent) | 2 3 4 | 6 | 143 | 240 | background |
| [`wale0`](../demos/models.html#teeth/wale0) | 2 3 4 | 2 | 315 | 544 | background |
| [`wale1`](../demos/models.html#wrecks/wale1) | 2 3 4 | 2 | 315 | 544 | background |
| [`wale2`](../demos/models.html#wrecks/wale2) | 2 3 4 | 2 | 315 | 544 | background |
| [`whaleShark`](../demos/models.html#shark/whaleShark) | 1 2 | 1 | 1927 | 3680 | background |
| [`whip0`](../demos/models.html#mantas/whip0) * | 1 2 3 4 | 1 | 119 | 192 | background |
| [`whip1`](../demos/models.html#shark/whip1) * | 1 2 3 4 | 1 | 119 | 192 | background |
| [`whip2`](../demos/models.html#sub/whip2) * | 1 2 3 4 | 1 | 119 | 192 | background |
| [`wing`](../demos/models.html#shoals/wing) | 1 2 3 4 | 28 | 24 | 12 | background |
| [`wreckHull`](../demos/models.html#wrecks/wreckHull) | 2 3 4 | 2 | 924 | 1728 | background |

</details>

## Furnace Rush

1 · Steel works  /  2 · Blast tunnel  /  3 · The caldera  /  4 · World forge

59 meshes across 34 builders. Sampled peaks of 6213 instances and 451948 triangles.

[Visual mesh list](../demos/models.html#works/list) · [Part checklist](../MODELS.md#furnace-rush) · [Open the stage comparison](../demos/models.html#works)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`coast.bogie`](../src/coast.js#L257) | 1 2 | 104 | `bar` metal · `box` paint · `cut` alloy, metal · `drum` alloy, metal · `tread` alloy |
| [`coast.cab`](../src/coast.js#L237) | 1 2 | 31 | `bar` alloy, gold · `cabLight` lamp, metal · `cut` gold, metal · `driverWindow` alloy, glass · `light` glow · `trainGlass` glass |
| [`coast.pantograph`](../src/coast.js#L323) | 1 2 | 36 | `bar` alloy, gold, metal · `bead` alloy · `box` gold · `cut` alloy, grate · `drum` alloy |
| [`coast.saloon`](../src/coast.js#L278) | 1 2 | 216 | `bead` paint · `box` gold, lamp · `cut` alloy, grate, lacquer, metal, saloon |
| [`coast.train`](../src/coast.js#L339) | 1 2 | 22 | `bar` metal · `carriage` stream · `cut` alloy, grate · `dayCoach` stream |
| [`decks.heatShield`](../src/decks.js#L266) | 1 2 3 4 | 299 | `bar` alloy · `box` lamp · `cut` deck, foundry, metal · `light` glow |
| [`decks.traveling`](../src/decks.js#L334) | 1 2 3 4 | 720 | `bar` alloy, metal · `bead` alloy · `box` deck, grate, lamp, metal · `cut` foundry, grate, metal, stripe · `drum` gold · `light` cone, glow |
| [`furnace.compressor`](../src/furnace.js#L331) | 2 | 217 | `bar` gold, metal · `box` lamp · `cut` grate, metal, stripe · `drum` alloy, foundry |
| [`furnace.drone`](../src/furnace.js#L844) | 1 2 3 4 | 78 | `bar` alloy · `box` lamp · `crawler` alloy, foundry · `cut` metal · `drum` foundry, lamp, metal · `duct` lacquer · `hoop` alloy, lamp · `light` glow, jet · `oval` glass · `torus` gold |
| [`furnace.eruption`](../src/furnace.js#L427) | 2 3 4 | 157 | `light` glow, jet · `oval` billet · `pebble` clinker · `rock` clinker, rock · `stratovolcano` magma · `torus` billet |
| [`furnace.fanWing`](../src/furnace.js#L705) | 1 2 3 4 | 108 | `bell` gold · `drum` alloy · `hoop` gold · `jewel` prism · `light` glow · `lozenge` lamp · `oval` alloy · `sickle` plumage · `sunwing` foundry |
| [`furnace.firebird`](../src/furnace.js#L805) | 1 2 3 4 | 93 | `firebird` alloy, lacquer · `light` glow · `sickle` plumage |
| [`furnace.forge`](../src/furnace.js#L570) | 4 | 597 | `anvil` foundry · `bar` alloy, gold, metal · `box` deck, lamp · `cut` deck, foundry, gold, grate, metal · `drum` alloy, foundry · `hoop` gold · `hotSteel` billet · `hub` foundry, grate · `light` glow, shaft · `torus` alloy, foundry |
| [`furnace.furnace`](../src/furnace.js#L194) | 1 2 | 339 | `bar` alloy, foundry, metal · `bead` lamp · `bosh` foundry · `cut` alloy, billet, foundry, grate, metal · `drum` alloy · `fall` cascade · `light` glow · `returnPipe` foundry · `slagSpout` foundry · `torus` alloy, foundry, lamp |
| [`furnace.gear`](../src/furnace.js#L118) | 1 2 4 | 1176 | `bar` alloy, foundry, metal · `cut` alloy · `driveHub` foundry · `drum` foundry, metal · `loop` foundry, gold · `pinion12` pinion · `pinion13` pinion · `pinion20` pinion · `webSpoke` foundry |
| [`furnace.girder`](../src/furnace.js#L143) | 2 4 | 700 | `box` gold, grate, lamp, stripe · `cut` deck, foundry, metal · `drum` metal · `light` glow |
| [`furnace.jack`](../src/furnace.js#L492) | 4 | 62 | `bar` gold, metal · `box` grate, lamp · `cut` alloy, deck, foundry, lamp, stripe · `drum` alloy, foundry, metal · `hub` metal · `leadScrew` foundry · `linkage` alloy, foundry, metal · `screwNut` foundry · `torus` alloy, gold, lamp |
| [`furnace.ladle`](../src/furnace.js#L241) | 1 2 | 217 | `bar` lamp, metal · `bead` gold · `crucible` foundry · `cut` alloy, foundry, stripe · `drum` alloy, billet, metal · `light` glow, jet · `link` foundry · `loop` alloy · `torus` alloy |
| [`furnace.phoenixHead`](../src/furnace.js#L760) | 1 2 3 4 | 27 | `auricBill` gold · `bead` lamp, metal · `light` glow · `orb` lacquer · `oval` gold, metal · `sickle` gold, lacquer, plumage |
| [`furnace.pilot`](../src/furnace.js#L880) | 1 2 3 4 | 41 | `bar` metal · `bead` gold · `bell` metal · `box` grate, lamp · `cut` alloy, foundry, glass, grate, lamp, leather, rubber · `drum` alloy, foundry, metal · `light` glow · `orb` leather · `visorRim` foundry, lacquer, windscreen · `welderMask` foundry, lacquer |
| [`furnace.press`](../src/furnace.js#L527) | 4 | 129 | `bar` alloy, lamp, metal · `bell` metal · `box` lamp, stripe · `cut` alloy, deck, foundry, gold, grate, stripe · `drum` alloy, foundry · `hammerDie` foundry · `hoop` gold · `hub` alloy, foundry · `light` glow · `pressSeal` foundry · `torus` gold, lamp, metal |
| [`furnace.ribbons`](../src/furnace.js#L742) | 1 2 3 4 | 30 | `jewel` lamp · `light` glow · `lozenge` gold, metal · `trainFeather0` plumage · `trainFeather1` plumage · `trainFeather2` plumage · `trainFeather3` plumage · `trainFeather4` plumage |
| [`furnace.scenes[6]`](../src/furnace.js#L971) | 1 2 3 4 | 349 | `bar` alloy, foundry, metal · `box` foundry, lamp · `cut` deck, foundry, metal, stripe · `drum` foundry, gold · `light` glow · `oval` glass |
| [`furnace.sparks`](../src/furnace.js#L61) | 1 2 3 4 | 368 | `light` glow |
| [`furnace.stack`](../src/furnace.js#L175) | 1 2 | 473 | `bar` metal · `box` alloy · `drum` foundry, lamp · `flue` brick · `light` glow · `torus` alloy, foundry |
| [`furnace.steelworks`](../src/furnace.js#L278) | 1 2 | 502 | `bar` alloy, metal · `box` alloy, grate, lamp, metal · `cut` brick, cabin, deck, foundry, grate, stripe · `light` glow |
| [`furnace.talons`](../src/furnace.js#L786) | 1 2 3 4 | 28 | `bead` alloy, gold, metal · `bell` alloy, metal · `drum` gold · `tip` metal |
| [`furnace.transition`](../src/furnace.js#L649) | 4 | 330 | `box` deck, grate, lamp, stripe · `cut` deck, foundry, gold, metal · `drum` alloy · `light` glow |
| [`furnace.tunnel`](../src/furnace.js#L354) | 2 | 303 | `bar` alloy, foundry · `box` deck, grate, lamp, metal, stripe · `cut` alloy, foundry, lamp, metal, stripe · `drum` metal · `hub` metal · `light` glow · `torus` foundry |
| [`furnace.weld`](../src/furnace.js#L918) | 1 2 3 4 | 39 | `bar` gold, metal · `bead` lamp, metal · `bell` alloy, metal · `cut` alloy, foundry · `drum` alloy, foundry, lacquer, metal · `light` glow |
| [`furnace.welder`](../src/furnace.js#L952) | 1 2 3 4 | 8 | `bar` alloy · `cut` stripe · `drum` foundry, metal |
| [`props.fan`](../src/props.js#L123) | 1 2 3 4 | 192 | `drum` metal · `impeller` alloy · `loop` metal · `rotor` vanes |
| [`props.smoke`](../src/props.js#L69) | 1 2 | 272 | `light` smoke |
| [`props.water`](../src/props.js#L9) | 1 2 3 4 | 1 | `box` lava |

<details><summary>Individual mesh counts for Furnace Rush</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`anvil`](../demos/models.html#steel/anvil) | 4 | 1 | 60 | 32 | background |
| [`auricBill`](../demos/models.html#firebird/auricBill) | 1 2 3 4 | 1 | 240 | 420 | background |
| [`bar`](../demos/models.html#welder/bar) | 1 2 3 4 | 1090 | 34 | 28 | background, foreground |
| [`bead`](../demos/models.html#firebird/bead) | 1 2 3 4 | 87 | 45 | 48 | background, foreground |
| [`bell`](../demos/models.html#firebird/bell) | 1 2 3 4 | 18 | 70 | 64 | background |
| [`bosh`](../demos/models.html#works/bosh) | 1 2 | 3 | 372 | 660 | background |
| [`box`](../demos/models.html#plates/box) | 1 2 3 4 | 999 | 24 | 12 | background, foreground |
| [`cabLight`](../demos/models.html#welder/cabLight) | 1 2 | 4 | 50 | 26 | background |
| [`carriage`](../demos/models.html#welder/carriage) | 1 2 | 2 | 777 | 1440 | background |
| [`crawler`](../demos/models.html#welder/crawler) | 1 2 3 4 | 2 | 169 | 288 | background |
| [`crucible`](../demos/models.html#transport/crucible) | 1 2 | 3 | 351 | 624 | background |
| [`cut`](../demos/models.html#plates/cut) | 1 2 3 4 | 1436 | 96 | 44 | background, foreground |
| [`dayCoach`](../demos/models.html#welder/dayCoach) | 1 2 | 2 | 102 | 160 | background |
| [`driveHub`](../demos/models.html#threads/driveHub) | 1 2 4 | 24 | 231 | 400 | background |
| [`driverWindow`](../demos/models.html#welder/driverWindow) | 1 2 | 4 | 60 | 32 | background |
| [`drum`](../demos/models.html#threads/drum) | 1 2 3 4 | 642 | 86 | 80 | background, foreground |
| [`duct`](../demos/models.html#welder/duct) | 1 2 3 4 | 4 | 247 | 432 | background |
| [`fall`](../demos/models.html#works/fall) | 1 2 | 12 | 575 | 1056 | background |
| [`firebird`](../demos/models.html#firebird/firebird) | 1 2 3 4 | 2 | 644 | 1188 | background |
| [`flue`](../demos/models.html#transport/flue) | 1 2 | 16 | 209 | 360 | background |
| [`hammerDie`](../demos/models.html#steel/hammerDie) | 4 | 1 | 60 | 32 | background |
| [`hoop`](../demos/models.html#forge/hoop) | 1 2 3 4 | 18 | 147 | 240 | background |
| [`hotSteel`](../demos/models.html#steel/hotSteel) | 4 | 1 | 80 | 44 | background |
| [`hub`](../demos/models.html#engagement/hub) | 2 4 | 16 | 166 | 160 | background |
| [`impeller`](../demos/models.html#engagement/impeller) | 1 2 3 4 | 20 | 90 | 140 | background |
| [`jewel`](../demos/models.html#firebird/jewel) | 1 2 3 4 | 9 | 126 | 42 | background |
| [`leadScrew`](../demos/models.html#threads/leadScrew) | 4 | 4 | 1014 | 1680 | background |
| `light` | 1 2 3 4 | 972 | 4 | 2 | foreground effects, transparent |
| [`link`](../demos/models.html#transport/link) | 1 2 | 72 | 91 | 144 | background |
| [`linkage`](../demos/models.html#steel/linkage) | 4 | 6 | 70 | 38 | background |
| [`loop`](../demos/models.html#engagement/loop) | 1 2 3 4 | 92 | 90 | 140 | background |
| [`lozenge`](../demos/models.html#firebird/lozenge) | 1 2 3 4 | 12 | 40 | 20 | background |
| [`orb`](../demos/models.html#firebird/orb) | 1 2 3 4 | 2 | 228 | 360 | background |
| [`oval`](../demos/models.html#firebird/oval) | 1 2 3 4 | 10 | 104 | 144 | background |
| [`pebble`](../demos/models.html#firebird/pebble) | 2 3 4 | 34 | 192 | 64 | background |
| [`pinion12`](../demos/models.html#engagement/pinion12) | 2 | 16 | 3744 | 1872 | background |
| [`pinion13`](../demos/models.html#welder/pinion13) | 1 2 4 | 3 | 4056 | 2028 | background |
| [`pinion20`](../demos/models.html#engagement/pinion20) | 2 4 | 8 | 6240 | 3120 | background |
| [`pressSeal`](../demos/models.html#forge/pressSeal) | 4 | 1 | 290 | 504 | background |
| [`returnPipe`](../demos/models.html#works/returnPipe) | 1 2 | 6 | 143 | 240 | background |
| [`rock`](../demos/models.html#firebird/rock) | 2 3 4 | 40 | 546 | 182 | background |
| [`rotor`](../demos/models.html#engagement/rotor) | 1 2 3 4 | 132 | 54 | 80 | background |
| [`screwNut`](../demos/models.html#forge/screwNut) | 4 | 2 | 250 | 432 | background |
| [`sickle`](../demos/models.html#firebird/sickle) | 1 2 3 4 | 109 | 110 | 180 | background |
| [`slagSpout`](../demos/models.html#transport/slagSpout) | 1 2 | 3 | 40 | 20 | background |
| [`stratovolcano`](../demos/models.html#firebird/stratovolcano) | 2 3 4 | 1 | 12877 | 18032 | background |
| [`sunwing`](../demos/models.html#firebird/sunwing) | 1 2 3 4 | 2 | 143 | 240 | background |
| [`tip`](../demos/models.html#firebird/tip) | 1 2 3 4 | 6 | 50 | 44 | background |
| [`torus`](../demos/models.html#works/torus) | 1 2 3 4 | 174 | 405 | 704 | background |
| [`trainFeather0`](../demos/models.html#firebird/trainFeather0) * | 1 2 3 4 | 1 | 220 | 378 | background |
| [`trainFeather1`](../demos/models.html#firebird/trainFeather1) * | 1 2 3 4 | 1 | 220 | 378 | background |
| [`trainFeather2`](../demos/models.html#firebird/trainFeather2) * | 1 2 3 4 | 1 | 220 | 378 | background |
| [`trainFeather3`](../demos/models.html#firebird/trainFeather3) * | 1 2 3 4 | 1 | 220 | 378 | background |
| [`trainFeather4`](../demos/models.html#firebird/trainFeather4) * | 1 2 3 4 | 1 | 220 | 378 | background |
| [`trainGlass`](../demos/models.html#welder/trainGlass) | 1 2 | 4 | 133 | 216 | background |
| [`tread`](../demos/models.html#welder/tread) | 1 2 | 16 | 231 | 400 | background |
| [`visorRim`](../demos/models.html#welder/visorRim) | 1 2 3 4 | 3 | 80 | 44 | background |
| [`webSpoke`](../demos/models.html#tunnel/webSpoke) | 1 2 4 | 320 | 40 | 20 | background |
| [`welderMask`](../demos/models.html#welder/welderMask) | 1 2 3 4 | 2 | 221 | 384 | background |

</details>

## Orbit Break

1 · Low orbit  /  2 · Jump gate  /  3 · The outer rings  /  4 · Event horizon

70 meshes across 28 builders. Sampled peaks of 3116 instances and 375028 triangles.

[Visual mesh list](../demos/models.html#gantry/list) · [Part checklist](../MODELS.md#orbit-break) · [Open the stage comparison](../demos/models.html#gantry)

| Builder | Chapters | Peak | Mesh and finish |
|---|---|---:|---|
| [`decks.orbitalDeck`](../src/decks.js#L292) | 1 2 3 4 | 246 | `bar` gold, metal, titanium · `box` lamp, metal · `cut` ceramic, grate, lamp, metal · `flushLock` grate, titanium · `lozenge` deck, metal · `padBezel` titanium · `padWing` gold, titanium · `torus` lamp, metal |
| [`decks.traveling`](../src/decks.js#L334) | 1 2 3 4 | 490 | `bar` metal · `bead` alloy, metal · `box` deck, lamp, metal · `cut` ceramic, gold, grate, lamp, metal · `drum` gold, titanium · `hoop` lamp · `light` cone, glow · `oval` lens |
| [`space.arm`](../src/space.js#L1005) | 1 2 3 4 | 22 | `bead` rubber, suit · `bell` suit · `drum` ceramic, gold, suit · `elbow` suit · `oval` suit |
| [`space.astronaut`](../src/space.js#L1037) | 1 2 3 4 | 29 | `airline` coil · `bead` lamp · `box` lamp · `cut` lamp, metal, suit, titanium · `drum` ceramic, gold, titanium · `evaTorso` suit · `lozenge` gold · `orb` titanium · `sphere` lens, suit · `torus` gold |
| [`space.boot`](../src/space.js#L1021) | 1 2 3 4 | 20 | `box` metal · `cut` ceramic, rubber, suit, titanium · `drum` ceramic, suit · `elbow` suit |
| [`space.bridge`](../src/space.js#L644) | 2 3 4 | 81 | `bar` gold · `bead` lamp · `citadel` ceramic, titanium · `cut` lamp, titanium · `drum` lamp, titanium · `light` glow · `mastBase` titanium · `orb` lens · `taper` ceramic, gold, titanium · `torus` ceramic, gold, lamp |
| [`space.collar`](../src/space.js#L461) | 1 | 504 | `bar` metal, titanium · `bead` lamp, metal · `box` lamp, stripe · `coolant` gold · `cut` ceramic, grate, metal, titanium · `drum` titanium · `light` glow · `picket` ceramic, coil, photon, titanium |
| [`space.conductor`](../src/space.js#L382) | 1 2 | 360 | `bar` ceramic, gold · `coupler` ceramic, titanium · `cut` ceramic, lamp, photon, titanium · `light` glow |
| [`space.cruiser`](../src/space.js#L754) | 2 3 4 | 5 | `aurora` ceramic · `bowKeel` engine, titanium · `cut` lamp, titanium |
| [`space.drive`](../src/space.js#L513) | 1 2 3 4 | 420 | `box` lamp · `cut` titanium · `drum` lamp · `hoop` gold, lamp, titanium · `ionCore` plasma · `light` glow · `vectorBell` titanium |
| [`space.flightSurface`](../src/space.js#L555) | 1 2 3 4 | 200 | `bead` lamp · `bell` gold · `canard` flight · `controlFin` flight, titanium · `cut` lamp, metal · `deltaWing` flight · `light` glow · `outrigger` ceramic, titanium · `taper` gold · `tip` plasma |
| [`space.gantry`](../src/space.js#L488) | 1 | 56 | `cut` deck, metal · `drum` gold, titanium |
| [`space.nacelle`](../src/space.js#L692) | 2 3 4 | 46 | `auroraFin` flight · `booster` ceramic, gold, titanium · `cut` grate, lamp, titanium · `drum` engine, titanium · `spar` flight, titanium · `torus` gold, titanium |
| [`space.portal`](../src/space.js#L404) | 1 2 | 3 | `light` glow, halo |
| [`space.promenade`](../src/space.js#L718) | 2 3 4 | 252 | `auroraKeel` engine · `bar` gold, lamp · `bead` lamp · `bell` ceramic, gold · `cut` ceramic, gold, grate, lamp, metal · `goldRail` gold · `light` glow · `lozenge` ceramic · `upperRail` ceramic · `waterline` cabin |
| [`space.pylon`](../src/space.js#L334) | 1 2 | 160 | `bar` gold, lamp, titanium · `bead` glass · `box` stripe · `cut` ceramic, gold · `drum` lamp · `light` glow · `locator` gold · `loop` ceramic · `repeater` ceramic, metal, titanium |
| [`space.racer`](../src/space.js#L579) | 1 2 3 4 | 304 | `bar` lamp · `bell` gold, metal · `box` lamp · `cut` grate, metal, titanium · `hoopFrame` gold · `kiteHull` ceramic, gold, titanium · `racingGlass` lens, titanium · `taper` ceramic, titanium |
| [`space.rescue`](../src/space.js#L1069) | 1 2 3 4 | 1 | `light` glow |
| [`space.satellite`](../src/space.js#L818) | 1 2 | 32 | `bar` gold, lamp, metal · `bead` lamp, lens · `cut` ceramic, gold · `drum` coil · `light` glow · `loop` ceramic · `satBus` insulation · `starScope` titanium |
| [`space.saucer`](../src/space.js#L956) | 1 2 3 4 | 212 | `bar` ceramic · `bayDoor` ceramic · `bead` lamp · `box` lamp · `cut` ceramic, lamp, metal, titanium · `discHull` ceramic · `liftWell` titanium · `light` glow · `torus` gold, lamp, metal, titanium · `tractor` tractor |
| [`space.scenes[7]`](../src/space.js#L1091) | 4 | 180 | `light` glow |
| [`space.solarArray`](../src/space.js#L798) | 1 2 | 50 | `bar` gold, metal · `cut` ceramic, glass, gold · `drum` gold, titanium · `loop` gold · `solarWing` solar |
| [`space.stator`](../src/space.js#L352) | 1 2 | 531 | `bar` metal · `box` gold, lamp · `busBar` ceramic, gold · `cut` ceramic, engine, grate, lamp · `cyclotron` titanium · `fieldGap` titanium · `relayLight` lamp · `relayTrim` ceramic, titanium · `torus` ceramic, coil, gold, titanium |
| [`space.stone`](../src/space.js#L899) | 2 3 4 | 37 | `meteoroid0` regolith · `meteoroid1` regolith · `meteoroid2` regolith · `meteoroid3` regolith · `meteoroid4` regolith · `meteoroid5` regolith |
| [`space.telescope`](../src/space.js#L777) | 1 2 | 18 | `bar` titanium · `bead` lamp · `collector` ceramic · `drum` ceramic, gold, titanium · `light` glow · `loop` gold · `torus` gold |
| [`space.terrace`](../src/space.js#L631) | 2 3 4 | 76 | `bar` gold · `citadel` cabin, ceramic, gold, lens |
| [`space.umbilical`](../src/space.js#L425) | 1 | 198 | `bar` gold, metal · `cut` gold, stripe, titanium · `drum` coil, lamp, titanium · `hoop` ceramic, metal · `light` glow · `umbilical` ceramic, metal · `vJaw` titanium |
| [`space.visitor`](../src/space.js#L922) | 1 2 3 4 | 34 | `bar` skin · `bead` glass, lamp, metal, paint, skin · `bell` metal · `cut` lamp, titanium · `drum` titanium · `flightDome` canopy · `hub` titanium · `orb` leather, skin · `oval` metal, skin |

<details><summary>Individual mesh counts for Orbit Break</summary>

| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |
|---|---|---:|---:|---:|---|
| [`airline`](../demos/models.html#hatch/airline) | 1 2 3 4 | 2 | 128 | 210 | background |
| [`aurora`](../demos/models.html#aurora/aurora) | 2 3 4 | 1 | 1749 | 3328 | background |
| [`auroraFin`](../demos/models.html#aurora/auroraFin) | 2 3 4 | 2 | 169 | 288 | background |
| [`auroraKeel`](../demos/models.html#aurora/auroraKeel) | 2 3 4 | 2 | 306 | 500 | background |
| [`bar`](../demos/models.html#gantry/bar) | 1 2 3 4 | 535 | 34 | 28 | background, foreground |
| [`bayDoor`](../demos/models.html#pilot/bayDoor) | 1 2 3 4 | 20 | 80 | 44 | background |
| [`bead`](../demos/models.html#pilot/bead) | 1 2 3 4 | 174 | 45 | 48 | background, foreground |
| [`bell`](../demos/models.html#aurora/bell) | 1 2 3 4 | 43 | 70 | 64 | background |
| [`booster`](../demos/models.html#aurora/booster) | 2 3 4 | 6 | 323 | 576 | background |
| [`bowKeel`](../demos/models.html#aurora/bowKeel) | 2 3 4 | 2 | 272 | 480 | background |
| [`box`](../demos/models.html#flight-deck/box) | 1 2 3 4 | 391 | 24 | 12 | background, foreground |
| [`busBar`](../demos/models.html#relay/busBar) | 1 2 | 2 | 565 | 896 | background |
| [`canard`](../demos/models.html#nozzle/canard) | 1 2 3 4 | 10 | 77 | 120 | background |
| [`citadel`](../demos/models.html#aurora/citadel) | 2 3 4 | 14 | 225 | 392 | background |
| [`collector`](../demos/models.html#satellite/collector) | 1 2 | 1 | 377 | 672 | background |
| [`controlFin`](../demos/models.html#nozzle/controlFin) | 1 2 3 4 | 20 | 117 | 192 | background |
| [`coolant`](../demos/models.html#gantry/coolant) | 1 | 14 | 144 | 240 | background |
| [`coupler`](../demos/models.html#relay/coupler) | 1 2 | 60 | 80 | 44 | background |
| [`cut`](../demos/models.html#flight-deck/cut) | 1 2 3 4 | 1176 | 96 | 44 | background, foreground |
| [`cyclotron`](../demos/models.html#relay/cyclotron) | 1 2 | 1 | 2755 | 5184 | background |
| [`deltaWing`](../demos/models.html#nozzle/deltaWing) | 1 2 3 4 | 10 | 195 | 336 | background |
| [`discHull`](../demos/models.html#pilot/discHull) | 1 2 3 4 | 1 | 798 | 1456 | background |
| [`drum`](../demos/models.html#gantry/drum) | 1 2 3 4 | 169 | 86 | 80 | background, foreground |
| [`elbow`](../demos/models.html#hatch/elbow) | 1 2 3 4 | 4 | 130 | 216 | background |
| [`evaTorso`](../demos/models.html#hatch/evaTorso) | 1 2 3 4 | 1 | 187 | 320 | background |
| [`fieldGap`](../demos/models.html#gantry/fieldGap) | 1 2 | 1 | 1450 | 2592 | background |
| [`flightDome`](../demos/models.html#pilot/flightDome) | 1 2 3 4 | 1 | 369 | 640 | transparent |
| [`flushLock`](../demos/models.html#aurora/flushLock) | 1 2 3 4 | 40 | 80 | 44 | foreground |
| [`goldRail`](../demos/models.html#aurora/goldRail) | 2 3 4 | 2 | 306 | 500 | background |
| [`hoop`](../demos/models.html#gantry/hoop) | 1 2 3 4 | 48 | 147 | 240 | background, foreground |
| [`hoopFrame`](../demos/models.html#nozzle/hoopFrame) | 1 2 3 4 | 5 | 104 | 168 | background |
| [`hub`](../demos/models.html#pilot/hub) | 1 2 3 4 | 1 | 166 | 160 | background |
| [`ionCore`](../demos/models.html#rocks/ionCore) | 1 2 3 4 | 14 | 195 | 336 | background |
| [`kiteHull`](../demos/models.html#nozzle/kiteHull) | 1 2 3 4 | 15 | 588 | 1080 | background |
| [`liftWell`](../demos/models.html#pilot/liftWell) | 1 2 3 4 | 1 | 231 | 384 | background |
| `light` | 1 2 3 4 | 328 | 4 | 2 | foreground effects, transparent |
| [`locator`](../demos/models.html#relay/locator) | 1 2 | 8 | 187 | 320 | background |
| [`loop`](../demos/models.html#satellite/loop) | 1 2 | 12 | 90 | 140 | background |
| [`lozenge`](../demos/models.html#flight-deck/lozenge) | 1 2 3 4 | 7 | 40 | 20 | background, foreground |
| [`mastBase`](../demos/models.html#aurora/mastBase) | 2 3 4 | 1 | 119 | 192 | background |
| [`meteoroid0`](../demos/models.html#rocks/meteoroid0) | 2 3 4 | 7 | 2562 | 5120 | background |
| [`meteoroid1`](../demos/models.html#aurora/meteoroid1) | 2 3 4 | 8 | 2562 | 5120 | background |
| [`meteoroid2`](../demos/models.html#aurora/meteoroid2) | 2 3 4 | 6 | 2562 | 5120 | background |
| [`meteoroid3`](../demos/models.html#pilot/meteoroid3) | 2 3 4 | 5 | 2562 | 5120 | background |
| [`meteoroid4`](../demos/models.html#rescue/meteoroid4) | 2 3 4 | 6 | 2562 | 5120 | background |
| [`meteoroid5`](../demos/models.html#hatch/meteoroid5) | 2 3 4 | 6 | 2562 | 5120 | background |
| [`orb`](../demos/models.html#pilot/orb) | 1 2 3 4 | 4 | 228 | 360 | background |
| [`outrigger`](../demos/models.html#nozzle/outrigger) | 1 2 3 4 | 30 | 195 | 336 | background |
| [`oval`](../demos/models.html#pilot/oval) | 1 2 3 4 | 11 | 104 | 144 | background, foreground |
| [`padBezel`](../demos/models.html#flight-deck/padBezel) | 1 2 3 4 | 2 | 679 | 1152 | foreground |
| [`padWing`](../demos/models.html#flight-deck/padWing) | 1 2 3 4 | 6 | 40 | 20 | foreground |
| [`picket`](../demos/models.html#gantry/picket) | 1 | 56 | 80 | 44 | background |
| [`racingGlass`](../demos/models.html#nozzle/racingGlass) | 1 2 3 4 | 10 | 304 | 540 | background |
| [`relayLight`](../demos/models.html#relay/relayLight) | 1 2 | 2 | 645 | 1024 | background |
| [`relayTrim`](../demos/models.html#relay/relayTrim) | 1 2 | 80 | 80 | 44 | background |
| [`repeater`](../demos/models.html#nozzle/repeater) | 1 2 | 24 | 100 | 56 | background |
| [`satBus`](../demos/models.html#satellite/satBus) | 1 2 | 1 | 54 | 80 | background |
| [`solarWing`](../demos/models.html#satellite/solarWing) | 1 2 | 6 | 4 | 2 | background |
| [`spar`](../demos/models.html#aurora/spar) | 2 3 4 | 4 | 135 | 224 | background |
| [`sphere`](../demos/models.html#hatch/sphere) | 1 2 3 4 | 2 | 627 | 1088 | background |
| [`starScope`](../demos/models.html#satellite/starScope) | 1 2 | 1 | 225 | 384 | background |
| [`taper`](../demos/models.html#aurora/taper) | 1 2 3 4 | 31 | 42 | 36 | background |
| [`tip`](../demos/models.html#nozzle/tip) | 1 2 3 4 | 10 | 50 | 44 | background |
| [`torus`](../demos/models.html#flight-deck/torus) | 1 2 3 4 | 24 | 405 | 704 | background, foreground |
| [`tractor`](../demos/models.html#hatch/tractor) | 1 2 3 4 | 1 | 294 | 480 | transparent |
| [`umbilical`](../demos/models.html#gantry/umbilical) | 1 | 12 | 80 | 44 | background |
| [`upperRail`](../demos/models.html#aurora/upperRail) | 2 3 4 | 2 | 306 | 500 | background |
| [`vJaw`](../demos/models.html#gantry/vJaw) | 1 | 12 | 70 | 38 | background |
| [`vectorBell`](../demos/models.html#rocks/vectorBell) | 1 2 3 4 | 14 | 294 | 520 | background |
| [`waterline`](../demos/models.html#aurora/waterline) | 2 3 4 | 2 | 306 | 500 | background |

</details>
