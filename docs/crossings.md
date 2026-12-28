# Crossing traffic

The following camera views open the animated models in the [inspection room](../demos/models.html). Use the timeline to inspect a turn or follow a vehicle through a pass.

## Sunset Line

| Subject | What to watch |
| --- | --- |
| [Suspension bridge](../demos/models.html#bridge) | The two traffic lanes travel at different speeds. Gaps compress near the towers, brake lamps brighten and the vehicles spread out again on the open span. Each car retains its place in line. |
| [Local train](../demos/models.html#trains) and [blue express](../demos/models.html#blue) | The local slows over the station and the express accelerates through it. Car bodies settle after the bogies cross a joint. The wheels stay on the rails and the [pickup](../demos/models.html#pantograph) stays on the wire. |
| [Monoplane](../demos/models.html#comet) and gulls | The pilot banks over the bridge, flies a lower second pass and pulls up as the light changes. The gulls alternate strokes and glides. Some birds tuck their wings and dive toward the water. |
| [Ferry](../demos/models.html#ferry) and [showboat](../demos/models.html#harbor) | The bow and stern sample the same uneven swell a hull length apart. The paddle wheel and spray follow the speed of the steamer. The [band](../demos/models.html#band) keeps its own beat. |
| [Score blimp](../demos/models.html#flight) | Land a six-hit combo. The guest slows to show the score while the scheduled airship climbs clear of the captain. |

## Moonfall

| Subject | What to watch |
| --- | --- |
| [Koi](../demos/models.html#koi) | The opposing schools take turns crossing the middle. Bodies roll at the crest, then tails follow into the water. [The clearance check](../tests/moonfall.test.cjs) covers complete cycles. |
| [Shrine fox](../demos/models.html#leap) | Paws tuck under the body on the way up. The fox reaches for the next rail and settles its weight on landing. |
| [Pilgrims](../demos/models.html#pilgrims) and [paper lanterns](../demos/models.html#procession) | The bearers shorten their stride uphill. Airborne lanterns drift in gusts. |
| [River dragon](../demos/models.html#dragon) | Follow the whiskers and the wave of motion down the spine as the head turns. |

## Neon Ward

| Subject | What to watch |
| --- | --- |
| [Elevated railway](../demos/models.html#city) | The train changes speed between stations and alternates its acceleration profile on the next pass. |
| [Air taxi](../demos/models.html#cab) | A low approach, climbing departure and short hover each have different braking points. Both lift fans tilt as the cab changes altitude. |
| [Pursuit](../demos/models.html#traffic) and [interceptor](../demos/models.html#chase) | The lead driver brakes and cuts across a lane. The interceptor responds later, closing the gap. Both suspensions react to the same pavement joints. The searchlights sweep, stop and reverse independently. |
| [Delivery scooter](../demos/models.html#delivery) | Tag a teammate to call the courier. The rider checks the street, steers around traffic and accelerates out of the turn. Watch the helmet, scarf and cat in the basket. |
| [Live screen](../demos/ward.html) | Choose Harbor Heat, Crimson Gate or Pocket Circuit. The screen uses the current fighters, pose frames, assists, shadows, projectiles and hits. The comparison player runs the same move on all three displays at once. |

## Titan Falls

| Subject | What to watch |
| --- | --- |
| [Macaws](../demos/models.html#parrots) | The red bird scouts higher up. The blue one crosses just above the water. The green one banks out of a dive. |
| [Technician](../demos/models.html#technician) | The vine pivots from a fixed point. Boots tuck for clearance, and the tools lag behind the swing. |
| [Guardian](../demos/models.html#titan) | Watch the shutters open before the head turns. Follow the [wrist](../demos/models.html#fingers) from forearm to thumb as the palm rises. |

## Cloud Express

| Subject | What to watch |
| --- | --- |
| [Humpback pair](../demos/models.html#humpbacks) | The adult powers down with the flukes, banks and coasts into the rise. The calf follows with its own stroke timing. |
| [Sky rail](../demos/models.html#rail) and [airship](../demos/models.html#airship) | Watch the relative speed on the bridge and the ship trimming its pitch in the rising air. |
| [Flying ace](../demos/models.html#ace) and [storm clippers](../demos/models.html#fleet) | The fighter banks into its pass. The larger ships carry their momentum through the storm. |

## Hadal Lift

| Subject | What to watch |
| --- | --- |
| [Whale shark](../demos/models.html#shark), [rays](../demos/models.html#mantas) and [jellies](../demos/models.html#jellies) | The shark sweeps its tail sideways. The rays dive in succession and the jellies pulse upward, coasting between contractions. |
| [Angler](../demos/models.html#angler) and [shoal](../demos/models.html#shoals) | The angler waits with its light extended. Small fish separate as the jaws open. |
| [Bathyscaphe](../demos/models.html#sub) and [Leviathan](../demos/models.html#rise) | Compare a propeller-driven approach with the larger animal rising from below. Follow the underside of the arms as the tips curl. |

## Midnight Masque

| Subject | What to watch |
| --- | --- |
| [Gondolas](../demos/models.html#rower) and [bridge](../demos/models.html#arcade) | Each oar stroke adds speed, then the boat glides. On the bridge approach the last block of buildings and moorings clears the view of the opera. |
| [Masked gondolier](../demos/models.html#gondolier) | The flying boat banks in, dips toward the stage for a salute and climbs out with the mask lights trailing behind. |
| [Clock](../demos/models.html#orologio) and [peacock](../demos/models.html#pavone) | A knockout can bring midnight forward. The hands converge before the clock rises. Two feather tiers unfold as 17 pairs of lights ripple across the outer fan. |

## Orbit Break

| Subject | What to watch |
| --- | --- |
| [Satellite](../demos/models.html#satellite) and [launch](../demos/models.html#nozzle) | The relay coasts through a correction, its panels compensating for the turn. The pilot drops below it, picks up speed and breaks away as the gate fills the frame. |
| [Aurora](../demos/models.html#aurora) and [asteroid belt](../demos/models.html#rocks) | The liner banks slowly. Its two escorts split above and below the flight path. Each rock follows its own inclined trajectory until the horizon draws it in. |
| [Racers](../demos/models.html#racers) | One craft skims the upper rim, another dives beneath it and the third rolls through the gap. On the next lap they exchange lines. Reduced motion removes the full roll. |
| [Orbital rescue](../demos/models.html#rescue) | Land a seven-hit combo. The pilot matches the astronaut’s drift, closes the lateral gap and holds the craft steady as the suit clears the [hatch](../demos/models.html#hatch). |

## Implementation and verification

[The routes](../src/crossings.js) are functions of the simulation clocks. They can be sampled in any order. Monotone cubic interpolation keeps velocity continuous through each authored turn or stop. Velocity drives pitch, steering, trim and lift. Wheel rotation uses distance traveled. The main game and [inspection cameras](../demos/lenses.js) sample the same paths.

Run `node --test tests/crossings.test.cjs` to check vehicle spacing, offscreen wraps, varying speeds, flight paths, the rescue lock, both camera walls and reduced motion. Run `node tools/broadcastcheck.cjs` with Playwright and Chrome configured to compare live poses and exercise the TV player.
