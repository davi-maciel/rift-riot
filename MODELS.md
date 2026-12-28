# Stage models

[Download the offline viewer](Rift%20Riot%20-%20In%20Focus.html) · [Open the v12 and v16 comparison](demos/models.html#pavone) · [Watch v14 · Double Take](demos/Rift%20Riot%20v14%20-%20Double%20Take.mp4) · [Watch v13 · In Focus](demos/Rift%20Riot%20v13%20-%20In%20Focus.mp4) · [Preview the v13 bite and rise](docs/below-the-deck-v13.webp) · [Look up an individual mesh](docs/meshes.md)

[Sunset Line](#sunset-line) · [Moonfall](#moonfall) · [Neon Ward](#neon-ward) · [Titan Falls](#titan-falls) · [Cloud Express](#cloud-express) · [Hadal Lift](#hadal-lift) · [Midnight Masque](#midnight-masque) · [Orbit Break](#orbit-break)

[![Eight arenas. Each pair shows v12 on the left and v16 on the right at the same frame and camera position.](docs/models-v16/overview.webp)](docs/models-v16/overview.webp)

| Stage | Views | Meshes on stage | Featured comparison |
|---|---:|---:|---|
| [Sunset Line](#sunset-line) | 13 | [45](demos/models.html#harbor/list) | [Paddle steamer](demos/models.html#harbor) |
| [Moonfall](#moonfall) | 13 | [62](demos/models.html#dragon/list) | [River dragon](demos/models.html#dragon) |
| [Neon Ward](#neon-ward) | 13 | [62](demos/models.html#delivery/list) | [Express courier](demos/models.html#delivery) |
| [Titan Falls](#titan-falls) | 11 | [56](demos/models.html#offering/list) | [The offering](demos/models.html#offering) |
| [Cloud Express](#cloud-express) | 13 | [62](demos/models.html#bank/list) | [Cockpit](demos/models.html#bank) |
| [Hadal Lift](#hadal-lift) | 16 | [108](demos/models.html#leviathan/list) | [Leviathan](demos/models.html#leviathan) |
| [Midnight Masque](#midnight-masque) | 12 | [55](demos/models.html#pavone/list) | [Clockwork peacock](demos/models.html#pavone) |
| [Orbit Break](#orbit-break) | 13 | [69](demos/models.html#pilot/list) | [Visitor cockpit](demos/models.html#pilot) |

[See all eight arenas behind the fighters](docs/models-v16/fights.webp). Each frame includes the health bars, match camera and attacks from an actual CPU match. Open the sheet at full size to see the 1280 × 720 panels.

The viewer has **104 shots** and **519 mesh links**. A shared mesh gets a link for every arena that uses it. The [rendered inventory](docs/meshes.md) counts **372 distinct meshes** across all eight arenas, including 369 opaque shapes, two transparent surfaces and the shared light quad. The light quad appears in the inventory for each arena but has no individual inspection link.

The comparison holds the camera and clock steady between v12 and v16. Try [the middle of the crossing](demos/models.html#arcade) and [the unveiling](demos/models.html#pavone) in the seventh arena. On the left, the old Furnace Rush travels through a foundry. On the right, Midnight Masque carries the fight from a moonlit canal into a flooded opera house. The v13 and v14 recordings preserve their original scenery.

For the single-file viewer, choose **Download raw file** on GitHub and open **Rift Riot - In Focus.html** in a WebGL 2 browser. The links to individual parts on this page work in a local copy of the repository.

Each stage has an illustrated sheet. Click it to enlarge. Use **Model list** or press **/** in the comparison to find a part. Try **teeth**, **suction cups**, **wrist** or **propeller**. Choose **Shots** to compare v12 on the left with v16 on the right. Choose **Meshes** for the highlighted parts, or follow the link below a sheet to see only that stage. Select a thumbnail to open its paused view. Press **Space** to play the short loop, **← →** to move a frame and **Z** to see the full stage. Both viewers use the same shot names and shortcuts.

**Inspect** opens the current meshes. Choose [Jaws & sockets](demos/models.html#teeth), press **I**, then click a tooth. Cyan shows the visible surface. The amber stripes trace the root into the gum. **All 27** shows [both rows](demos/models.html#teeth/fang). Try [one continuous arm](demos/models.html#leviathan/krakenArmR1) or [all 256 cups](demos/models.html#leviathan/sucker). **Locate** finds a close view of the selected mesh. **I** restores the comparison.

[![A tooth seated in the upper gum and a single arm reaching under the mantle. Cyan shows the surface, amber stripes show the hidden part.](docs/models-v16/attachments.webp)](demos/models.html#teeth/fang)

The times are positions on the inspection clock. The comparison fixes the camera and sets visitor cues independently so you can reproduce a pose. A live match changes pace on hits and knockouts. Each check covers one assembly, repeated set of parts, environment pass or detail view. The [mesh counts](docs/meshes.md) include individual fittings, instances, materials and scene builders. Water, mist and glows use surfaces or light geometry. The sky and distant light patterns use shaders.

## Sunset Line

[![Sunset Line model views with inspection times](docs/models-v16/sunset-line.webp)](docs/models-v16/sunset-line.webp)

[Browse this stage’s meshes](demos/models.html#skyline/list) · [Materials, builders and instance counts](docs/meshes.md#sunset-line)

- [x] [Skyline](demos/models.html#skyline) (22.00 s) — Waterfront blocks, window bays, stepped tower, clock and hands, spire, rooftop fixtures, beacons, warehouses, loading cranes.
- [x] [Suspension bridge](demos/models.html#bridge) (6.30 s) — Pier bases, towers, spans, catenaries, suspenders and lamps. Follow the brake lights as the traffic bunches near the towers and spreads out again.
- [x] [Railway](demos/models.html#railway) (10.00 s) — Viaduct, supports, trusses, track, signals, wires and lights.
- [x] [Trains](demos/models.html#trains) (3.07 s) — Cab glass, lights, doors, windows, chassis, bogies, axles, wheels and couplers. The local slows at the station. The express picks up speed. The same trains run over Neon Ward.
- [x] [Harbor](demos/models.html#harbor) (55.60 s) — Wakes, foam, ferry and paddle steamer, glazing, rails, paddle, stacks, smoke, flags, curtains and marquee. The hull pitches with the swell. The pianist, cornet player and conductor keep time on deck.
- [x] [Flight](demos/models.html#flight) (32.00 s) — Gulls, racing monoplane, regular airship and hit-count blimp with suspension, gondola, lettering, fins, propellers and pilot. The blimp slows to show the score.
- [x] [Platform](demos/models.html#platform) (9.00 s) — Tiles, edge strips, hatching, tactile paving, drains, rail posts, sockets, lamps, front fascia.
- [x] [Environment](demos/models.html#fireworks) (31.00 s) — Sun and moon, clouds and stars, bay reflections, launch trails, shell bursts and knockout salute.

**Detail views**

- [x] [Brass section](demos/models.html#band) (55.80 s) — Keyboard, cornet and baton, hand placement over the keys and synchronized bandleader cues.
- [x] [Racing monoplane](demos/models.html#comet) (1.13 s) — Canopy, spinner, propeller, wingtip lights, exhaust stubs and banking surfaces. On the next pass the pilot descends before pulling up.
- [x] [Blue express](demos/models.html#blue) (20.27 s) — Blue service cab, headlamps, windscreen and illuminated windows.
- [x] [Pantograph](demos/models.html#pantograph) (21.40 s) — Hinged links, cross-pins, insulators and roof pickup shoe riding the overhead wire as the carriage moves on its suspension.
- [x] [Night ferry](demos/models.html#ferry) (26.00 s) — Wheelhouse, smoke, railings, cabin windows, lifebuoy, hull lights and wake passing behind the railway.

## Moonfall

[![Moonfall model views with inspection times](docs/models-v16/moonfall.webp)](docs/models-v16/moonfall.webp)

[Browse this stage’s meshes](demos/models.html#halls/list) · [Materials, builders and instance counts](docs/meshes.md#moonfall)

- [x] [Halls](demos/models.html#halls) (18.00 s) — Pagoda tiers, windows, balconies, rafters, curled roofs, finials, lanterns.
- [x] [Pilgrimage](demos/models.html#pilgrimage) (4.00 s) — Ridges, rock shelves, foliage, bridge and approaches, walking pilgrims, hand-carried paper lanterns, lake, slate spring beds, falls, foam and spray. Steps shorten uphill.
- [x] [Torii](demos/models.html#torii) (19.80 s) — Posts and footings, beams, roof, plaque, crest, rope, paper streamers, hanging lanterns.
- [x] [Blossom trees](demos/models.html#blossoms) (9.00 s) — Bark, limbs, branches, brass eye, rope, swinging lantern, blossom clusters and falling petals.
- [x] [Shrine fox](demos/models.html#fox) (3.30 s) — The fox crouches before takeoff and tucks its paws in flight. Three tails follow the turn. Check the mask, ears, muzzle, chest, hind legs, forelegs and contact with all three landing plates.
- [x] [Procession](demos/models.html#procession) (26.30 s) — Lantern frames, shades, lights, hanging hardware and reflections.
- [x] [Koi](demos/models.html#koi) (52.40 s) — Two schools take turns breaching. The tails drive the roll, then the fish reenter in small groups. Look for gills, eyes, flexing fins, pearl wakes and staggered splashes.
- [x] [River dragon](demos/models.html#dragon) (27.00 s) — The body follows the head through a climb and a corkscrew. Look for antlers, moving jaw, whiskers, eyes, mane, fins, tail, pearl and trail.
- [x] [Terrace](demos/models.html#terrace) (8.40 s) — Boards, cross strips, vents, studs, rail, balusters, bases, post caps, finials, lamps and fascia.
- [x] [Environment](demos/models.html#eclipse) (17.30 s) — Mountain, lunar eclipse, ghosts of light, water reflections and petals.

**Detail views**

- [x] [Dragon mask](demos/models.html#whiskers) (26.00 s) — Horns, cheek scales, dragon whiskers and fangs around the glowing pearl.
- [x] [Rail jump](demos/models.html#leap) (5.53 s) — Fox takeoff, tucked paws, tail follow-through and landings along the rail.
- [x] [Lantern bearers](demos/models.html#pilgrims) (17.30 s) — Look just above the bridge rail. The cats carry lamps up and down the four arches as the moon passes into shadow.

## Neon Ward

[Watch one exchange in three TV styles](demos/ward.html). The [street camera](demos/models.html#broadcast) shows where the broadcast hangs over the road. The comparison player shows each screen at a larger size.

[![Neon Ward model views with inspection times](docs/models-v16/neon-ward.webp)](docs/models-v16/neon-ward.webp)

[Browse this stage’s meshes](demos/models.html#city/list) · [Materials, builders and instance counts](docs/meshes.md#neon-ward)

- [x] [City](demos/models.html#city) (6.22 s) — Blocks, windows, rooftops, elevated rail service, cable runs, utility supports, rain.
- [x] [Market](demos/models.html#market) (5.78 s) — Both approaches, shopfronts, canopies, curved arcade displays with racing, shooting and lucky cat games, trim, speakers, coin slots and controls, ramen, seasoning jars, chopsticks, stools and footrests, vents, fans, shutters, entrance lights, street furniture and steam.
- [x] [Neon](demos/models.html#neon) (6.80 s) — Vertical text, arcade, club, open and district signs, hinged lucky cat, noodle bowl, steam and supports.
- [x] [Traffic](demos/models.html#traffic) (54.32 s) — The lead driver brakes and changes lanes before the interceptor follows. Check the glass, mirrors, trim, spoilers, wheels, tires, headlights, taillights, roof gear and sirens.
- [x] [Delivery](demos/models.html#delivery) (29.00 s) — The courier looks into the turn and accelerates past the traffic. Follow the front fork, wheels, frame, light, exhaust, luggage, helmet, scarf and cat passenger.
- [x] [Live broadcast](demos/models.html#broadcast) (55.18 s) — Suspended screen, casing and ticker. The TV follows the live fighters, assists, projectiles, shadows and hits with its own camera, colors and health bars.
- [x] [Road](demos/models.html#road) (32.00 s) — Tiles, curbs, drains, grilles, covers, markings, reflectors, embedded light strips and fascia.
- [x] [Environment](demos/models.html#power) (15.27 s) — Rain, mist, blackout, search beam and wet reflections.

**Detail views**

- [x] [Air taxi](demos/models.html#cab) (27.12 s) — Taxi roof sign, checker stripe and jets. The twin fans tilt for a low approach, a hover or a climbing departure.
- [x] [Noodle bar](demos/models.html#ramen) (8.68 s) — Serving counter, stools, glowing lamps, individual bowls, steam and chopsticks.
- [x] [Police interceptor](demos/models.html#chase) (54.95 s) — Interceptor light bar, wheel rims, bodywork, changing headlight spill and wet reflections.
- [x] [Arcade regular](demos/models.html#regular) (15.27 s) — The robot plays the cat game with a joystick and three buttons. When the cabinets go dark, watch its head and eyes.
- [x] [Noodle chef](demos/models.html#chef) (8.68 s) — An octopus in a headband serves two bowls at once. Follow the noodles from the tips of the chopsticks back to the soup.

## Titan Falls

The guardian takes its broad face and stepped crown from [the original Titan Falls illustration](assets/world/guardian.webp). Compare the [early design notes](docs/stage-prompts.md#the-stone-guardian) with the [carved head](demos/models.html#titan). At the offering, follow the eyes down to the open left palm. The thumb sits on the far side of the index finger. The three rings spin above the knuckles as the guardian bows.

[![Titan Falls model views with inspection times](docs/models-v16/titan-falls.webp)](docs/models-v16/titan-falls.webp)

[Browse this stage’s meshes](demos/models.html#islands/list) · [Materials, builders and instance counts](docs/meshes.md#titan-falls)

- [x] [Floating islands](demos/models.html#islands) (3.62 s) — Stone overhangs, soil, greenery, palms, leaf veins, vines, roots and streams. Watch the trees and rocks settle together as the island drifts.
- [x] [Basin](demos/models.html#basin) (6.00 s) — Cliff faces, canopy, lake, falls, impact spray, foam, rising mist and rainbow.
- [x] [Titan](demos/models.html#titan) (27.00 s) — Submerged shoulders, neck, crown, carved brow, hinged jaw, cheek plates, bronze inlays, eyes, gemstone and temple mechanisms. Vines and runoff trail the rising stone.
- [x] [Offering](demos/models.html#offering) (55.00 s) — The guardian bows over an open left hand. Trace the forearm, wrist, cuff, hinged thumb and fingers to the palm. Three rings turn independently around a floating crystal above its socket.
- [x] [Parrots](demos/models.html#parrots) (5.20 s) — The red scout climbs, the blue macaw skims the water and the green one dives into a bank. Compare their beaks, bodies, wing coverts, primaries, tails and feet.
- [x] [Field technician](demos/models.html#technician) (30.00 s) — A vine, leaf clusters and a fixed grip support the mechanic. The boots tuck, the pack lags and the free hand signals with a wrench. Look for a pith helmet, headlamp and visor.
- [x] [Temple](demos/models.html#temple) (20.80 s) — Slabs, stone joints, inlay bands, diamonds, moss and grass, circular seal, front edge.
- [x] [Environment](demos/models.html#mist) (16.20 s) — Sky, cloud depth, spray, reflected canopy and light shafts.

**Detail views**

- [x] [Guardian optics](demos/models.html#eyes) (22.00 s) — The eyes follow the offering beneath carved brows and moving shutters. Look for the stepped bronze trim, iris, gem settings, moss and seams.
- [x] [Wrist & knuckles](demos/models.html#fingers) (56.40 s) — Separate stone fingers, nail plates and an inlaid cuff. Check the left thumb beyond the index finger and the clearance between the rotating bands and the palm.
- [x] [Flight feathers](demos/models.html#wings) (5.82 s) — Head turn, bill and layered plumage of the green macaw, with separate strokes at the shoulder and wrist.

## Cloud Express

[![Cloud Express model views with inspection times](docs/models-v16/cloud-express.webp)](docs/models-v16/cloud-express.webp)

[Browse this stage’s meshes](demos/models.html#mills/list) · [Materials, builders and instance counts](docs/meshes.md#cloud-express)

- [x] [Windmills](demos/models.html#mills) (6.98 s) — Island bases, mill walls, cap, windows, shaft, hubs and individual sails.
- [x] [Sky city](demos/models.html#city-sky) (4.12 s) — Platforms, foundations, sluice gates and waterfalls, docks, spires, roofs, glazing, flags and lights.
- [x] [Terminal](demos/models.html#terminal) (28.20 s) — Railway arches and viaduct, train shed, clock, floral sunburst, three-car local, doors, wheels and running gear.
- [x] [Rail route](demos/models.html#rail) (34.30 s) — Suspended bridge piers, catenary, hangers, cables, near stays and lights.
- [x] [Flight](demos/models.html#ace) (18.00 s) — Gulls alternate flapping, gliding and diving. The RR airship trims its course. The visiting biplane loops above the train with pilot, cockpit, wings, engine and propeller.
- [x] [Storm fleet](demos/models.html#fleet) (54.00 s) — Three sky clippers bank into different gusts. Follow the masts, rigging, sails, cabin lights, decks, exhaust and propulsion back to each hull.
- [x] [Humpback and calf](demos/models.html#humpbacks) (27.68 s) — A stroke of the flukes starts the dive. The adult banks, coasts and rises to blow. Look for the tail stock, ventral pleats, mouth, eyes, long pectorals, dorsal fin and markings.
- [x] [Carriage](demos/models.html#carriage) (11.00 s) — Traveling deck, apron, wood inlay, brass strips and rails, diagonal braces, posts, gems, armillary globes and lights.
- [x] [Environment](demos/models.html#clouds) (50.78 s) — Layered moving clouds, lightning, sun and moon, near wisps and reflections.

**Detail views**

- [x] [RR airship](demos/models.html#airship) (3.55 s) — Envelope, ribs, fins, cables, gondola and propulsion. The airship changes trim as it meets the updraft.
- [x] [Whale in flight](demos/models.html#pleats) (27.22 s) — Whale throat grooves, lip, eye, flipper ridges and the tail stroke.
- [x] [Cockpit](demos/models.html#bank) (18.00 s) — Pilot, goggles, scarf, backrest, rim, windshield, engine cylinders, propeller, wingtip lights and struts as the red biplane banks.
- [x] [Skywhale calf](demos/models.html#calf) (28.15 s) — The calf takes quicker strokes than the adult. Its tail changes direction after the trunk.

## Hadal Lift

The Leviathan’s silhouette draws on [Pierre Dénys de Montfort’s *Le Poulpe colossal*](https://digitalprojects.binghamton.edu/s/creating-collective-memory/item/3184). In [the engraving](https://eprints.whiterose.ac.uk/id/eprint/146961/1/KRAKEN_accepted_version.pdf#page=12), the arms reach around the rigging and give the ship its scale. On the lift, the tips reach past the guide rails before the eyes rise from the trench.

[Monterey Bay Aquarium’s giant Pacific octopus](https://www.montereybayaquarium.org/visit/exhibits/giant-pacific-octopus) shows the underside of each arm. The [anatomy reference](https://link.springer.com/chapter/10.1007/978-3-030-11330-8_3) describes the oral side facing the mouth. On the [moving model](demos/models.html#suckers), each pair of rows follows that surface around the curl. The tips can turn a few cups toward the camera. The blue ridges and luminous markings stay on the outer skin.

[![Hadal Lift in v12 and v16 at the same stage times, with the angler above and Leviathan below](docs/models-v16/hadal.webp)](demos/models.html#angler)

[![Hadal Lift model views with inspection times](docs/models-v16/hadal-lift.webp)](docs/models-v16/hadal-lift.webp)

[Browse this stage’s meshes](demos/models.html#angler/list) · [Materials, builders and instance counts](docs/meshes.md#hadal-lift)

- [x] [Angler](demos/models.html#angler) (27.80 s) — The lure reaches ahead of the fish during the stalk and bends back in the rush. Check the eyes, brows, gills, mouth cavity, jaws, gums, fangs, bulb, photophores and fins.
- [x] [Leviathan](demos/models.html#leviathan) (55.00 s) — The Leviathan’s eight tentacles pull in sequence from the web beneath one long mantle. Follow the 256 suckers, pleated fins, ridged crown, armored cheeks, amber eyes and blinking lids.
- [x] [Whale shark](demos/models.html#shark) (5.38 s) — The whale shark banks into a glide. A sideways tail stroke follows the bend of the body. Look for eyes, mouth, gill slits, spots, flank ridges, dorsal fins, pectorals and tail lobes.
- [x] [Mantas](demos/models.html#mantas) (11.60 s) — Three rays dip at different times. Each wing bends from the body to the tip. Look for rolled cephalic fins, eyes and a trailing tail.
- [x] [Fish schools](demos/models.html#shoals) (2.52 s) — One school splits around the reef. Another scatters around the hunt and regroups. The striped fish each have eyes, fins and a moving tail.
- [x] [Jellies](demos/models.html#jellies) (31.00 s) — Each bell contracts to rise, then coasts. Follow the scalloped rim, internal organs, oral arms and trailing filaments.
- [x] [Ruins](demos/models.html#ruins) (5.00 s) — Arch stones, columns, capitals, rubble, cliff ledges, overhangs, reef fans, corals, anchored sponges, kelp and other fronds.
- [x] [Wrecks](demos/models.html#wrecks) (33.10 s) — Both hulls, decks, planking, portholes, rails, windows, funnels, masts, rigging, shelf, growth, air pockets.
- [x] [Guest sub](demos/models.html#sub) (32.00 s) — The bathyscaphe stops to scan, then accelerates out of its bubble trail. Check the fairing, viewport, hatch, periscope, pilot, ballast, sealed bearing, spindle, impeller and five guarded blades.
- [x] [Descent](demos/models.html#descent) (34.60 s) — Twin depth gauges start at 75 m and keep the old cable’s 25 m calibration. Watch the clamps, rollers, carriage, pivoting lamps, chimneys, vent plumes and bubbles.
- [x] [Lift](demos/models.html#lift) (18.60 s) — Steel plates, vents, inset lighting, clamps, braces, rails, beacon units, bolts, front grille and apron.
- [x] [Environment](demos/models.html#depths) (9.58 s) — Ripples, shafts, specks, caustics, deep haze and vent backlight.

**Detail views**

- [x] [Jaws & sockets](demos/models.html#teeth) (27.60 s) — All 27 anglerfish teeth, their sockets, curved upper gum and hinged lower jaw. Watch each tooth through the bite.
- [x] [Arm & suckers](demos/models.html#suckers) (55.90 s) — Two rows of suction cups sit on the underside of each arm. The cups turn with the inner surface as the tip coils. The luminous stripe follows the outside.
- [x] [First contact](demos/models.html#rise) (51.40 s) — The outer arms break the skyline first. A pull travels from the common web to each tip before the mantle emerges above the chimneys.
- [x] [Mantle & eyes](demos/models.html#crown) (56.40 s) — The gaze moves before the head. Horizontal pupils and amber irises sit under closing lids. Look for ridges, horns, cheek plates and pleated fins.

## Midnight Masque

[![The canal and clockwork peacock in v16 beside the same camera positions in the v12 foundry](docs/models-v16/masque.webp)](demos/models.html#pavone)

First follow [the rower](demos/models.html#rower) beneath the city lights. Then pass through the arches and look up at the [masked audience](demos/models.html#gallery). The clock lifts away and the bird unfurls its train. [Inspect the vanes](demos/models.html#pavone/trainVane) to see how the two tiers fit behind the wings.

[![Midnight Masque model views with inspection times](docs/models-v16/midnight-masque.webp)](docs/models-v16/midnight-masque.webp)

[Browse the stage meshes](demos/models.html#canal/list) · [Materials, builders and instance counts](docs/meshes.md#midnight-masque)

- [x] [Grand canal](demos/models.html#canal) (4.30 s) — Star trails, moon halo, firework trails, reflections, distant quays, copper domes, campaniles, ribs and weathercocks.
- [x] [Gondola](demos/models.html#rower) (9.55 s) — A carved black hull with brass rails, a notched prow, two lamps, turned seat and masked rower. Follow the wrists, oar and wake on each stroke.
- [x] [Rose window](demos/models.html#basilica) (14.00 s) — Venetian tracery, lancets, leaded glass, stone pediments, rosette, roof ornaments, rails and heraldic banners.
- [x] [Bridge vaults](demos/models.html#arcade) (20.00 s) — The ashlar, vault and gold mouldings share one arch. A hinged lantern hangs from the keystone between two columns.
- [x] [Opera boxes](demos/models.html#gallery) (26.00 s) — Masked spectators hold fans or clap in reply to the fight. Each box has a suspended lamp, curtains, columns and a carved front.
- [x] [Chandelier](demos/models.html#murano) (28.00 s) — A brass suspension, scrolling arms, crystal pendants, rotating facets and candle cups against a velvet swag.
- [x] [Midnight clock](demos/models.html#orologio) (31.00 s) — The gilt bezel surrounds a midnight dial with minute markers, a central bearing and two hands. The clock rises to reveal the organ.
- [x] [Masked gondolier](demos/models.html#gondolier) (28.00 s) — A winged gondola flies in, dips toward the balcony and climbs away. Watch the feather on the boatman’s hat move independently of his mask.
- [x] [Marble ballroom](demos/models.html#ballroom) (4.55 s) — Book-matched marble, compass rose, gilt tile corners, bevelled inlay, running lights, vase lamps and side panels.
- [x] [Clockwork peacock](demos/models.html#pavone) (52.20 s) — The automaton rises on a gilded float. Two trains spread above a pair of articulated wings. A shower of foil follows the chime.
- [x] [Crown and mask](demos/models.html#regalia) (55.50 s) — A flexible segmented neck, hinged beak, jewelled crest, blinking eyelid, brow and enamel cheek turn in response to a hit.
- [x] [Peacock eyes](demos/models.html#ocelli) (54.20 s) — The two tiers of plumes share a hinge. Brass shafts support the curved vanes, jewel pupils, fine herringbone ridges and iridescent eyes.

## Orbit Break

[![Orbit Break model views with inspection times](docs/models-v16/orbit-break.webp)](docs/models-v16/orbit-break.webp)

[Browse this stage’s meshes](demos/models.html#gantry/list) · [Materials, builders and instance counts](docs/meshes.md#orbit-break)

- [x] [Launch](demos/models.html#gantry) (4.00 s) — Paired retracting gantries, uprights, structural bracing, locks, runners, conduits, warning lamps and docking lights.
- [x] [Relay Seven](demos/models.html#relay) (16.30 s) — Portal hoops, apertures, inner emitters, numbered pylons, braces, contacts, axial tunnel.
- [x] [Racers](demos/models.html#racers) (53.57 s) — Cockpits, wings, fins, nacelles, markings, thrusters and trails. One ship skims the rim, a second dives and the third rolls through. They exchange lines on the next lap.
- [x] [Aurora](demos/models.html#aurora) (27.27 s) — The liner banks as the escorts split. Trace the hull plating, keel, decks, windows, signage, towers, nacelles and stabilizers to the drives and exhaust.
- [x] [Satellite](demos/models.html#satellite) (0.75 s) — Core, instruments, antenna, solar arrays, struts and hinges. The panels adjust as the satellite corrects its course.
- [x] [Debris](demos/models.html#rocks) (32.00 s) — Each cratered rock tumbles on its own inclined path before the horizon pulls it in. Watch the crater lips, facets and streaks.
- [x] [Rescue](demos/models.html#rescue) (34.10 s) — The pilot matches the astronaut’s drift and holds station for pickup. Check the saucer, canopy, lower ring, iris hatch, tractor beam, visor, life support and articulated limbs.
- [x] [Flight deck](demos/models.html#flight-deck) (24.00 s) — Plates, edge grilles, recessed lights, pad rings, radial ticks, lamps, clamps, bolts and apron.
- [x] [Environment](demos/models.html#horizon) (55.60 s) — Star field, nebulae, horizon, moons, ringed planet, storm belts, warp field, lensing, accretion disk and black hole.

**Detail views**

- [x] [Visitor cockpit](demos/models.html#pilot) (34.00 s) — Waving alien pilot, cockpit controls, refractive canopy and radial hatch above the tractor beam.
- [x] [Atmospheric bands](demos/models.html#planet) (38.20 s) — Ring shadows across the curved planet, storm bands, small moons and atmosphere.
- [x] [Vectoring thrusters](demos/models.html#nozzle) (7.52 s) — Engine bells, turbine rings and exhaust plumes staying on axis through a bank.
- [x] [Rescue hatch](demos/models.html#hatch) (34.90 s) — Iris leaves, internal lift well, guide lights and suit clearance through the airlock.

## Reused components

- [x] Materials, curves and deformation — continuous surfaces, stable UVs, normal continuity, per-world animation, mirrored transforms and fallback outlines.
- [x] Water and particles — surface meshes, falls, spray, foam, smoke, mist, sparks, wakes and beams.
- [x] Hardware and inhabitants — flags, fans, lanterns, hand-built type, cat heads, ears, faces, paws, headgear and accessories.
- [x] Deck construction — near edge at full jump, support, collision line, brackets, wear, specular highlights, shadows, reflections and sight lines.
