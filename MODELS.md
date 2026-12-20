# Stage models

[Download the offline viewer](Rift%20Riot%20-%20In%20Focus.html) · [Open the live comparison](demos/models.html#angler) · [Watch Double Take](demos/Rift%20Riot%20v14%20-%20Double%20Take.mp4) · [Watch In Focus](demos/Rift%20Riot%20v13%20-%20In%20Focus.mp4) · [Preview the bite and the rise](docs/below-the-deck-v13.webp) · [Look up an individual mesh](docs/meshes.md)

[Sunset Line](#sunset-line) · [Moonfall](#moonfall) · [Neon Ward](#neon-ward) · [Titan Falls](#titan-falls) · [Cloud Express](#cloud-express) · [Hadal Lift](#hadal-lift) · [Furnace Rush](#furnace-rush) · [Orbit Break](#orbit-break)

[![Eight arenas. Each pair shows v12 on the left and the new models on the right at the same frame and camera position.](docs/models-v13/overview.webp)](docs/models-v13/overview.webp)

| Stage | Views | Meshes on stage | Featured comparison |
|---|---:|---:|---|
| [Sunset Line](#sunset-line) | 13 | [45](demos/models.html#harbor/list) | [Paddle steamer](demos/models.html#harbor) |
| [Moonfall](#moonfall) | 13 | [62](demos/models.html#dragon/list) | [River dragon](demos/models.html#dragon) |
| [Neon Ward](#neon-ward) | 13 | [62](demos/models.html#delivery/list) | [Express courier](demos/models.html#delivery) |
| [Titan Falls](#titan-falls) | 11 | [48](demos/models.html#offering/list) | [The offering](demos/models.html#offering) |
| [Cloud Express](#cloud-express) | 13 | [62](demos/models.html#bank/list) | [Cockpit](demos/models.html#bank) |
| [Hadal Lift](#hadal-lift) | 16 | [106](demos/models.html#leviathan/list) | [Leviathan](demos/models.html#leviathan) |
| [Furnace Rush](#furnace-rush) | 12 | [58](demos/models.html#firebird/list) | [Firebird](demos/models.html#firebird) |
| [Orbit Break](#orbit-break) | 13 | [69](demos/models.html#pilot/list) | [Visitor cockpit](demos/models.html#pilot) |

[See all eight arenas behind the fighters](docs/models-v13/fights.webp). Each frame includes the health bars, match camera and attacks from an actual CPU match. Click the image to view the 1280 × 720 panels at full size.

The 512 stage entries cover 349 solid and transparent meshes. Shared parts appear in each stage that uses them. The light effects share one more mesh, a quad, for 350 in total. The [full inventory](docs/meshes.md) includes that quad in each stage's count.

For the single-file viewer, choose **Download raw file** on GitHub and open **Rift Riot - In Focus.html** in a WebGL 2 browser. The links to individual parts on this page work in a local copy of the repository.

Each stage has an illustrated sheet. Click it to enlarge. Use **Model list** or press **/** in the comparison to find a part. Try **teeth**, **suction cups**, **wrist** or **propeller**. Choose **Shots** to compare the previous build on the left with the current one on the right. Choose **Meshes** for the highlighted parts, or follow the link below a sheet to see only that stage. Select a thumbnail to open its paused view. Press **Space** to play the short loop, **← →** to move a frame and **Z** to see the full stage. Both viewers use the same shot names and shortcuts.

**Inspect** opens the current meshes. Choose [Jaws & sockets](demos/models.html#teeth), press **I**, then click a tooth. Cyan shows the visible surface. The amber stripes trace the root into the gum. **All 27** shows [both rows](demos/models.html#teeth/fang). Try [one continuous arm](demos/models.html#leviathan/krakenArmR1) or [all 256 cups](demos/models.html#leviathan/sucker). **Locate** finds a close view of the selected mesh. **I** restores the comparison.

[![A tooth seated in the upper gum and a single arm reaching under the mantle. Cyan shows the surface, amber stripes show the hidden part.](docs/attachments-v13.webp)](demos/models.html#teeth/fang)

The times are positions on the inspection clock. The comparison fixes the camera and sets visitor cues independently so you can reproduce a pose. A live match changes pace on hits and knockouts. Each check covers one assembly, repeated set of parts, environment pass or detail view. The [mesh counts](docs/meshes.md) include individual fittings, instances, materials and scene builders. Water, mist and glows use surfaces or light geometry. The sky and distant light patterns use shaders.

## Sunset Line

[![Sunset Line model views with inspection times](docs/models-v13/sunset-line.webp)](docs/models-v13/sunset-line.webp)

[Browse this stage’s meshes](demos/models.html#skyline/list) · [Materials, builders and instance counts](docs/meshes.md#sunset-line)

- [x] [Skyline](demos/models.html#skyline) (22.00 s) — Waterfront blocks, window bays, stepped tower, clock and hands, spire, rooftop fixtures, beacons, warehouses, loading cranes.
- [x] [Suspension bridge](demos/models.html#bridge) (6.30 s) — Pier bases, towers, spans, catenaries, suspenders, lamps, traffic.
- [x] [Railway](demos/models.html#railway) (10.00 s) — Viaduct, supports, trusses, track, signals, wires and lights.
- [x] [Trains](demos/models.html#trains) (3.07 s) — Both liveries and directions, noses, cab glass, lights, doors, windows, chassis, bogies, axles, wheels and couplers. Shared with Neon Ward and Furnace Rush.
- [x] [Harbor](demos/models.html#harbor) (55.60 s) — Channel surface, wake, foam, ferry and paddle steamer, hulls, glazing, rails, paddle, stacks, smoke, flags, curtains, marquee, cornet, keyboard, pianist, conductor and baton.
- [x] [Flight](demos/models.html#flight) (32.00 s) — Gulls, racing monoplane, regular airship and hit-count blimp, suspension and gondola, lettering, fins, propellers, pilot.
- [x] [Platform](demos/models.html#platform) (9.00 s) — Tiles, edge strips, hatching, tactile paving, drains, rail posts, sockets, lamps, front fascia.
- [x] [Environment](demos/models.html#fireworks) (31.00 s) — Sun and moon, clouds and stars, bay reflections, launch trails, shell bursts and knockout salute.

**Detail views**

- [x] [Brass section](demos/models.html#band) (55.80 s) — Keyboard, cornet and baton, hand placement over the keys and synchronized bandleader cues.
- [x] [Racing monoplane](demos/models.html#comet) (1.13 s) — Monoplane canopy, spinner, propeller, wingtip lights, exhaust stubs and banking surfaces.
- [x] [Blue express](demos/models.html#blue) (20.27 s) — Blue service cab, headlamps, windscreen and illuminated windows.
- [x] [Pantograph](demos/models.html#pantograph) (21.40 s) — Hinged links, cross-pins, insulators and roof pickup shoe riding the overhead wire as the carriage moves on its suspension.
- [x] [Night ferry](demos/models.html#ferry) (26.00 s) — Wheelhouse, smoke, railings, cabin windows, lifebuoy, hull lights and wake passing behind the railway.

## Moonfall

[![Moonfall model views with inspection times](docs/models-v13/moonfall.webp)](docs/models-v13/moonfall.webp)

[Browse this stage’s meshes](demos/models.html#halls/list) · [Materials, builders and instance counts](docs/meshes.md#moonfall)

- [x] [Halls](demos/models.html#halls) (18.00 s) — Pagoda tiers, windows, balconies, rafters, curled roofs, finials, lanterns.
- [x] [Pilgrimage](demos/models.html#pilgrimage) (4.00 s) — Ridges, rock shelves, foliage, bridge and approaches, walking pilgrims, hand-carried paper lanterns, lake, slate spring beds, falls, foam and spray.
- [x] [Torii](demos/models.html#torii) (19.80 s) — Posts and footings, beams, roof, plaque, crest, rope, paper streamers, hanging lanterns.
- [x] [Blossom trees](demos/models.html#blossoms) (9.00 s) — Bark, limbs, branches, brass eye, rope, swinging lantern, blossom clusters and falling petals.
- [x] [Shrine fox](demos/models.html#fox) (3.30 s) — Three individual tails, hind and front legs, feet, chest, mask, ears, muzzle, stepping turn, three landing plates, rail contact and leaps.
- [x] [Procession](demos/models.html#procession) (26.30 s) — Lantern frames, shades, lights, hanging hardware and reflections.
- [x] [Koi](demos/models.html#koi) (52.40 s) — Body, gills, fins, eyes, tails, breaching, pearl wake and splashes.
- [x] [River dragon](demos/models.html#dragon) (27.00 s) — Head, antlers, muzzle and whiskers, eyes, mane, spine, body, fins, tail, pearl and trail.
- [x] [Terrace](demos/models.html#terrace) (8.40 s) — Boards, cross strips, vents, studs, rail, balusters, bases, post caps, finials, lamps and fascia.
- [x] [Environment](demos/models.html#eclipse) (17.30 s) — Mountain, lunar eclipse, ghosts of light, water reflections and petals.

**Detail views**

- [x] [Dragon mask](demos/models.html#whiskers) (26.00 s) — Horns, cheek scales, dragon whiskers and fangs around the glowing pearl.
- [x] [Rail jump](demos/models.html#leap) (5.53 s) — Fox takeoff, tucked paws, tail follow-through and landings along the rail.
- [x] [Lantern bearers](demos/models.html#pilgrims) (17.30 s) — Look just above the bridge rail. The cats carry lamps up and down the four arches as the moon passes into shadow.

## Neon Ward

[![Neon Ward model views with inspection times](docs/models-v13/neon-ward.webp)](docs/models-v13/neon-ward.webp)

[Browse this stage’s meshes](demos/models.html#city/list) · [Materials, builders and instance counts](docs/meshes.md#neon-ward)

- [x] [City](demos/models.html#city) (6.22 s) — Blocks, windows, rooftops, elevated rail service, cable runs, utility supports, rain.
- [x] [Market](demos/models.html#market) (5.78 s) — Both approaches, shopfronts, canopies, curved arcade displays with racing, shooting and lucky cat games, trim, speakers, coin slots and controls, ramen, seasoning jars, chopsticks, stools and footrests, vents, fans, shutters, entrance lights, street furniture and steam.
- [x] [Neon](demos/models.html#neon) (6.80 s) — Vertical text, arcade, club, open and district signs, hinged lucky cat, noodle bowl, steam and supports.
- [x] [Traffic](demos/models.html#traffic) (54.42 s) — Street racers, taxi and patrol car bodies, glass, mirrors, trim, spoilers, wheels, tires, headlights, taillights, roof equipment and sirens.
- [x] [Delivery](demos/models.html#delivery) (29.00 s) — Scooter wheels, fork, frame, lamp, exhaust, luggage, rider, helmet, scarf, cat passenger, motion effects.
- [x] [Live broadcast](demos/models.html#broadcast) (55.18 s) — Suspension, screen casing, ticker, health bars, hit counter, projected puppets, fighters' silhouettes, attacks and sparks.
- [x] [Road](demos/models.html#road) (32.00 s) — Tiles, curbs, drains, grilles, covers, markings, reflectors, embedded light strips and fascia.
- [x] [Environment](demos/models.html#power) (15.27 s) — Rain, mist, blackout, search beam and wet reflections.

**Detail views**

- [x] [Air taxi](demos/models.html#cab) (27.12 s) — Taxi roof sign, checker stripe, swiveling thrust fans and lift jets.
- [x] [Noodle bar](demos/models.html#ramen) (8.68 s) — Serving counter, stools, glowing lamps, individual bowls, steam and chopsticks.
- [x] [Police interceptor](demos/models.html#chase) (54.95 s) — Interceptor light bar, wheel rims, bodywork, changing headlight spill and wet reflections.
- [x] [Arcade regular](demos/models.html#regular) (15.27 s) — The robot plays the cat game with a joystick and three buttons. When the cabinets go dark, watch its head and eyes.
- [x] [Noodle chef](demos/models.html#chef) (8.68 s) — An octopus in a headband serves two bowls at once. Follow the noodles from the tips of the chopsticks back to the soup.

## Titan Falls

[![Titan Falls model views with inspection times](docs/models-v13/titan-falls.webp)](docs/models-v13/titan-falls.webp)

[Browse this stage’s meshes](demos/models.html#islands/list) · [Materials, builders and instance counts](docs/meshes.md#titan-falls)

- [x] [Floating islands](demos/models.html#islands) (3.62 s) — Stone overhangs, soil, distant and near greenery, palms, leaf veins, vines, roots, streams.
- [x] [Basin](demos/models.html#basin) (6.00 s) — Cliff faces, canopy, lake, falls, impact spray, foam, rising mist and rainbow.
- [x] [Titan](demos/models.html#titan) (27.00 s) — Submerged shell, crown, masonry, face plates, jaw, eyes, gemstone, ear mechanisms, neck, shoulders, trailing foliage, water runoff.
- [x] [Offering](demos/models.html#offering) (55.00 s) — Stone forearm, wrist and cuff, thumb, hinges, finger segments, palm, floating gem, rotating rings, mountings, light.
- [x] [Parrots](demos/models.html#parrots) (5.20 s) — Each plumage pattern, face, beak, body, wing coverts and primaries, tail feathers and feet.
- [x] [Field technician](demos/models.html#technician) (30.00 s) — Suspension, vine leaves, grip, pack, pith helmet, headlamp, visor, torso, arms, tool and boots.
- [x] [Temple](demos/models.html#temple) (20.80 s) — Slabs, stone joints, inlay bands, diamonds, moss and grass, circular seal, front edge.
- [x] [Environment](demos/models.html#mist) (16.20 s) — Sky, cloud depth, spray, reflected canopy and light shafts.

**Detail views**

- [x] [Guardian optics](demos/models.html#eyes) (22.00 s) — Gem settings, carved brows, moving eyes, moss, seams and stone ear mechanisms.
- [x] [Wrist & knuckles](demos/models.html#fingers) (56.40 s) — Forearm, wrist, inlaid cuff, rotating finger joints, nail plates and socket clearance.
- [x] [Flight feathers](demos/models.html#wings) (5.82 s) — Head turn, bill and layered plumage of the green macaw, with separate strokes at the shoulder and wrist.

## Cloud Express

[![Cloud Express model views with inspection times](docs/models-v13/cloud-express.webp)](docs/models-v13/cloud-express.webp)

[Browse this stage’s meshes](demos/models.html#mills/list) · [Materials, builders and instance counts](docs/meshes.md#cloud-express)

- [x] [Windmills](demos/models.html#mills) (6.98 s) — Island bases, mill walls, cap, windows, shaft, hubs and individual sails.
- [x] [Sky city](demos/models.html#city-sky) (4.12 s) — Platforms, foundations, sluice gates and waterfalls, docks, spires, roofs, glazing, flags and lights.
- [x] [Terminal](demos/models.html#terminal) (28.20 s) — Railway arches and viaduct, train shed, clock, floral sunburst, three-car local, doors, wheels and running gear.
- [x] [Rail route](demos/models.html#rail) (34.30 s) — Suspended bridge piers, catenary, hangers, cables, near stays and lights.
- [x] [Flight](demos/models.html#ace) (18.00 s) — Flock of gulls, RR airship, gondola, engine, ace plane, cockpit, pilot, wings and propeller.
- [x] [Storm fleet](demos/models.html#fleet) (54.00 s) — Clipper hulls, decks, cabin lights, rigging, sails, masts, exhaust and propulsion.
- [x] [Humpback and calf](demos/models.html#humpbacks) (27.68 s) — Flukes, peduncle, body, ventral pleats, head, eyes, mouth, long pectorals, dorsal fin, markings and bank.
- [x] [Carriage](demos/models.html#carriage) (11.00 s) — Traveling deck, apron, wood inlay, brass strips and rails, diagonal braces, posts, gems, armillary globes and lights.
- [x] [Environment](demos/models.html#clouds) (50.78 s) — Layered moving clouds, lightning, sun and moon, near wisps and reflections.

**Detail views**

- [x] [RR airship](demos/models.html#airship) (3.55 s) — Airship envelope, ribs, tail fins, cables, gondola and propulsion.
- [x] [Whale in flight](demos/models.html#pleats) (27.22 s) — Whale throat grooves, lip, eye, flipper ridges and the tail stroke.
- [x] [Cockpit](demos/models.html#bank) (18.00 s) — Pilot, goggles, scarf, backrest, rim, windshield, engine cylinders, propeller, wingtip lights and struts as the red biplane banks.
- [x] [Skywhale calf](demos/models.html#calf) (28.15 s) — The calf takes quicker strokes than the adult. Its tail changes direction after the trunk.

## Hadal Lift

[![Hadal Lift in v12 and v13 at the same stage times, with the angler above and Leviathan below](docs/hadal-v13.webp)](demos/models.html#angler)

[![Hadal Lift model views with inspection times](docs/models-v13/hadal-lift.webp)](docs/models-v13/hadal-lift.webp)

[Browse this stage’s meshes](demos/models.html#angler/list) · [Materials, builders and instance counts](docs/meshes.md#hadal-lift)

- [x] [Angler](demos/models.html#angler) (27.80 s) — Anglerfish body, brows and orbits, eyes, gills, mouth cavity, upper jaw, lower hinge, gums and every fang, lure and bulb, photophores, dorsal, pectorals, caudal fin.
- [x] [Leviathan](demos/models.html#leviathan) (55.00 s) — This giant octopus has eight continuous arms rooted under the mantle. Follow the curls of the tentacles, 256 suckers, webbing, crest, crown jewel, eye sockets, moving eyes and hinged lids.
- [x] [Whale shark](demos/models.html#shark) (5.38 s) — Broad head, eyes, mouth, gill slits, spots, flank ridges, fin roots, dorsal fins, pectorals, tail stock and lobes.
- [x] [Mantas](demos/models.html#mantas) (11.60 s) — Body, wings, cephalic fins, eyes, tail and individual stroke.
- [x] [Fish schools](demos/models.html#shoals) (2.52 s) — Both shoals, striped bodies, eyes, fins and animated tails.
- [x] [Jellies](demos/models.html#jellies) (31.00 s) — Colored bells, scallops, internal organs, rim, oral arms and trailing filaments.
- [x] [Ruins](demos/models.html#ruins) (5.00 s) — Arch stones, columns, capitals, rubble, cliff ledges, overhangs, reef fans, corals, anchored sponges, kelp and other fronds.
- [x] [Wrecks](demos/models.html#wrecks) (33.10 s) — Both hulls, decks, planking, portholes, rails, windows, funnels, masts, rigging, shelf, growth, air pockets.
- [x] [Guest sub](demos/models.html#sub) (32.00 s) — Submarine pressure hull, fairing, viewport, hatch, periscope, pilot, ballast, sealed bearing, spindle, impeller, five propeller blades and guard, bubbles and searchlight.
- [x] [Descent](demos/models.html#descent) (34.60 s) — Moving guide rails, clamps, markers, carriage and pivoting lamps, chimneys, vent plumes and bubbles.
- [x] [Lift](demos/models.html#lift) (18.60 s) — Steel plates, vents, inset lighting, clamps, braces, rails, beacon units, bolts, front grille and apron.
- [x] [Environment](demos/models.html#depths) (9.58 s) — Ripples, shafts, specks, caustics, deep haze and vent backlight.

**Detail views**

- [x] [Jaws & sockets](demos/models.html#teeth) (27.60 s) — All 27 anglerfish teeth, their sockets, curved upper gum and hinged lower jaw. Watch each tooth through the bite.
- [x] [Arm & suckers](demos/models.html#suckers) (55.90 s) — The Leviathan’s tentacles have two rows of suction cups each. Look for curled tips and the bioluminescent stripe.
- [x] [First contact](demos/models.html#rise) (51.40 s) — The Leviathan’s outer arms rise into view first. All eight tentacles rise on the same body.
- [x] [Mantle & eyes](demos/models.html#crown) (56.40 s) — Leviathan crest, lens, blinking eyelids, moving pupils and face plates.

## Furnace Rush

[![Furnace Rush model views with inspection times](docs/models-v13/furnace-rush.webp)](docs/models-v13/furnace-rush.webp)

[Browse this stage’s meshes](demos/models.html#works/list) · [Materials, builders and instance counts](docs/meshes.md#furnace-rush)

- [x] [Steelworks](demos/models.html#works) (7.20 s) — Mill halls, rooflines, stacks, flues and smoke, blast furnaces, tapping ports, glowing pours, troughs and lava.
- [x] [Transport](demos/models.html#transport) (6.32 s) — Passing train, overhead conveyor, carriages, chain runs, numbered crucibles, rims, handles and loads.
- [x] [Tunnel](demos/models.html#tunnel) (20.65 s) — Entrance panels, ribs and beams, gearing, teeth, webs, shafts and bearings, brackets, pistons, fans, pipes and lamps.
- [x] [Caldera](demos/models.html#caldera) (29.60 s) — Peaks, crater, lava streams, eruption, ejecta, ash, smoke and sparks.
- [x] [Forge](demos/models.html#forge) (51.73 s) — Transition lips, hazard markings, columns, screw drives, gears, hammer head, guides, jaws, anvil, steel and impact.
- [x] [Firebird](demos/models.html#firebird) (28.00 s) — Phoenix beak, eyes, head crest, body, hinged hocks, trailing feet, curled talons, wings, layered coverts and primary feathers, eyespots, luminous tail feathers and fiery wake.
- [x] [Welder](demos/models.html#welder) (3.30 s) — Four ducted fans, frame, lamp, swinging harness, helmet, visor, joints, gripper, torch and spark shower.
- [x] [Platform](demos/models.html#plates) (9.63 s) — Heat-resistant plates, vents, glowing slots, hazard stripes, lamps, bars, grilles, fasteners, apron.
- [x] [Environment](demos/models.html#embers) (25.77 s) — Smoke, embers, heat haze, reflections and impact light.

**Detail views**

- [x] [Twin screws](demos/models.html#threads) (54.15 s) — Helical screw threads, follower blocks, collar, safety guards and meshing gears.
- [x] [Impact](demos/models.html#steel) (51.57 s) — Power hammer, closing die, hot billet, contact flash, anvil and rebound.
- [x] [Gear teeth](demos/models.html#engagement) (20.65 s) — Follow a large drive gear and the smaller pinion above it to see how their teeth mesh.

## Orbit Break

[![Orbit Break model views with inspection times](docs/models-v13/orbit-break.webp)](docs/models-v13/orbit-break.webp)

[Browse this stage’s meshes](demos/models.html#gantry/list) · [Materials, builders and instance counts](docs/meshes.md#orbit-break)

- [x] [Launch](demos/models.html#gantry) (4.00 s) — Paired retracting gantries, uprights, structural bracing, locks, runners, conduits, warning lamps and docking lights.
- [x] [Relay Seven](demos/models.html#relay) (16.30 s) — Portal hoops, apertures, inner emitters, numbered pylons, braces, contacts, axial tunnel.
- [x] [Racers](demos/models.html#racers) (53.82 s) — Fuselage, cockpit, wings and fins, nacelles, markings, thrusters and ion trails, formation flight.
- [x] [Aurora](demos/models.html#aurora) (27.27 s) — Cruiser hull plating, keel, superstructure, decks, windows, signage, panels, towers, nacelles, stabilizing fins, drives and exhaust.
- [x] [Satellite](demos/models.html#satellite) (0.75 s) — Core, instruments, antenna, solar arrays, struts and hinges.
- [x] [Debris](demos/models.html#rocks) (32.00 s) — Individual tumbling asteroid bodies, craters, lips, facets, pull and streaks.
- [x] [Rescue](demos/models.html#rescue) (34.10 s) — UFO saucer, glass dome, pilot, lower ring, radial hatch, tractor beam, astronaut, visor, life support and articulated limbs.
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
