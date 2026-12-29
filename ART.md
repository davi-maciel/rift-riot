# Rift Riot art

## Rivals and Follow Through

[Watch the new drawings in motion](https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/jump/cast) or [read the timing study](docs/animation-study.md). The 336 new drawings for each of the eight original fighters come from the built-in ImageGen tool. Each [source directory](art/motion) has 21 transparent sheets and a matching text prompt beside every sheet. The reference for each character is in [assets/stances](assets/stances). No footage, sprites or audio from a reference game ship here.

| Sheet group | What to edit |
|---|---|
| `flight`, `guard`, `hurt` | Takeoff through landing, turns, stance changes, defense, recoil and knockdown |
| `stride`, `passing`, `dash` | A 16-pose walk and a separate 16-pose retreat, ground and air dashes |
| `hands`, `feet`, `lowhands`, `lowfeet`, `skyhands`, `skyfeet` | Six attack families, each with separate timing for light, medium and heavy |
| `arts`, `power`, `finish`, `secret`, `extra`, `tactic` | Character techniques, counters, command normals, solo and team hypers |
| `throw`, `acting`, `rest` | Standing and air throws, missed grabs, entrance, victory and two breaths leading to a gesture |

[Keys](art/motion/keys.cjs) fixes the slot order. Each companion `.cjs` file specifies size, horizontal registration, foot clearance and any source substitutions or pixel corrections. A string such as `hp` aligns the leading contact inside the live attack’s vertical band. The [packer](tools/motion.cjs) quantizes to the fighter’s existing palette, surrounds each crop with a transparent gutter and saves a separate root in [the registry](src/registry.js). [Playback](src/motion.js) selects the drawing from the match and its presentation clocks. [The title drills](src/drills.js) use the same drawings on a musical clock.

Run `npm run motion` to rebuild [the eight atlases](assets/motion). To inspect one fighter’s poses without replacing any atlas, try `MOTION_PROOFS=build/registration MOTION_SHEETS=flight,guard npm run motion -- nyx`. Use `npm run celcheck -- --issues` for links to the largest silhouette changes. Check the point of contact, return to stance and mirrored versions in the game. The numerical checks cannot tell whether a gesture reads clearly or a costume detail drifted.

## First Bell · v17

The [menu study and contact sheet](docs/first-bell.md) show how the team’s existing drawings become eight martial arts routines. The [timing sheets](src/forms.js) combine holds, individual foot placements, travel arcs and hand-drawn pixel accents. The live stage follows each landing.

The [shared roster](src/roster.js) frames two fighters against a [rotating glass globe](src/versus.js). The [Super Neon screen](art/evolution/broadcast/super-neon.png) uses [city art](src/telecast.js), [traffic](src/wardtraffic.js) and [eight tiny portraits](src/superhud.js) created for the 256 × 128 picture. The [camera comparison](docs/first-bell.md#super-neon) pairs the same frame in both views.

## Showtime · v16

[Nyx’s portrait and title art](art/evolution/nyx.md) now show two distinct antenna roots. Both portraits use the same source in [team select](docs/showtime/same.webp), the fight HUD and the hyper cut-in. The [new cover](art/evolution/cover.png) also appears in the title rotation.

The [16 new drawings](art/evolution/hypers.md) are packed into [128-pixel cells](assets/hypers.png) with an indexed palette and hard silhouettes. The [hyper renderer](src/finishers.js) draws them alongside custom trails, impacts and animated fields at the fighters’ native pixel resolution. [Ward TV](demos/ward.html) renders the live fight in three different palettes. See the [side-by-side previews](art/evolution/broadcast) for a still of each.

The [DualShock 4](docs/showtime/ps4.webp) and [Xbox](docs/showtime/xbox.webp) diagrams use [original vector drawings](src/controllers.js). Each leader line starts at the same coordinates as the moving button it labels. The hardware references were [Sony’s illustrated guide](https://manuals.playstation.net/document/pdf/CUH-1006A_1007A-1.0_1.pdf) and [a cross-platform button map](https://www.customcontrollers.com/guides/controller-buttons-layout).

## Earlier releases

[Orbital Velocity](docs/velocity-art.md) adds five original paintings for Orbit Break. The source catalog links the flight gate, planet, carrier deck, passenger liner and vortex along with the final prompts and packed textures.

[Pixel Parade](docs/specials.png) shows one frame from each of the 32 specials. The game draws them with the fighters on the same 640 × 360 grid. [The effects renderer](src/pixels.js) combines indexed cels with pixel shapes for the moving ice fragments, steam rings, folded paper, eye, swipes and lightning. [The gallery tool](tools/combatbook.cjs) captures the attacks directly from the [playable move viewer](src/preview.js).

[Full Spectrum](docs/evolution-art.md) documents the current roster, signature effects, moving creatures, WebGL textures and cover. It includes all 45 new source files and the final prompts. Run `npm run art` to repack these assets.

The built-in imagegen tool produced the original art for this game. All game art is included locally. The descriptions and generation prompts below document the original release. Kairo, Nyx and Volt have new designs in v06. Zuri and Akari now summon spirits. The original set used 35 source images, including 24 animation sheets, four stages, two portrait sets, the cover, the logo and three effects sheets.

[In the Groove](docs/stances.md) adds 72 original neutral poses with a separate rhythm for each fighter. Run `npm run stances` to rebuild the current stance sheets from the archived sources, including the three v06 replacements.

See [the illustrated stage guide](STAGES.md) for the animated sets. [The stage art catalog](docs/stage-prompts.md) lists the 24 additional source sheets, two earlier concepts, reference images, final prompts and packaged textures.

## Files

| Use | Saved paths |
|---|---|
| Fighter sprite atlases | `assets/fighters/kairo.png`, `nyx.png`, `brass.png`, `zuri.png`, `rook.png`, `akari.png`, `hex.png`, `volt.png` in the same folder |
| Portraits in roster order | `assets/fighters/face0.webp` through `assets/fighters/face7.webp` |
| Sunset Line, Moonfall, Neon Ward and Titan Falls | `assets/stages/0.webp` through `assets/stages/3.webp` |
| Cloud Express, Hadal Lift, Furnace Rush and Orbit Break | `assets/stages/4.webp` through `assets/stages/7.webp` |
| Stage layers, vehicles, creatures and machinery | `assets/world/` and the [sprite atlas index](src/tiles.js) |
| Cover, wordmark and icon | `assets/title.webp`, `assets/logo.png`, `assets/icon.png` |
| Current effects, supers and cinematic portraits | `assets/effects.png`, `assets/signatures.png`, `assets/cutin.png` |
| Source sheets for contacts, projectiles and elemental attacks | `assets/fx0.png`, `assets/fx1.png`, `assets/fx2.png` |
| Fighter motion and registration | [game sheets](assets/motion), [source sheets and prompts](art/motion), [pivot table](src/registry.js) |
| Original neutral poses, movement and summoned companions | `assets/stances/`, `assets/travel/`, `assets/spirits/` |
| Creatures and Orbit Break textures | `assets/creatures/`, `assets/orbit/` |

The original [air chase still](docs/air-chase.png) comes from the first recording at 8.35 seconds. [Original arenas](docs/landmarks.webp) and [moving platforms](docs/platforms.webp) are in-game captures from [the stage book renderer](tools/stagebook.cjs).

## Sprite sheet prompts

Each sheet uses the common direction, one character description and one pose list in that order. Sheets B and C use that character's A sheet as a visual reference. All three sheets use transparency. The importer in `tools/atlas.cjs` takes a directory with files named after each fighter plus 0, 1 or 2, such as `kairo0.png`. It uses the transparent silhouettes to isolate 16 frames per sheet, anchors the poses to a shared baseline and packs the result as an eight-column by six-row atlas. The game uses the finished atlases directly.

### Common direction

```text
Use case: stylized-concept. Asset: a real fighting game character animation sprite atlas. Square 1536x1536 transparent PNG with a VERY STRICT 4 by 4 grid of exactly 16 different small full body arcade fighter sprites, one sprite per evenly spaced square cell. The sheet will be sliced up by software. Don't draw the grid. Each cell has ample transparent gutter on all edges; no overlapping; never clip feet, hands or hair. All sprites SAME character wearing EXACT SAME costume, FACING TO THE RIGHT, consistent proportions, consistent scale. No shadows on the floor, text, labels, scenery or effects.
Art direction: exquisite hand-pixelled 1998 Japanese 2D arcade fighting game pixel art sprites with dark midnight ink contours, hard-edged pixel clusters and stepped saturated 4-tone ramps, precise gorgeous cel shaded highlights and strong contrast. Dynamic exaggerated foreshortening and punchy silhouettes, adult athletic anatomy 6.5 heads tall. Each frame should look like a beautiful playable fighter sprite about 120px tall, enlarged with nearest neighbor.
```

### Character descriptions in roster order

```text
KAIRO, a lean muscled young adult male street brawler with brown skin, large wild spiky snow-white hair, vivid scarlet short open cropped biker jacket with high collar, bare chiseled torso, black fingerless gloves with red cuffs, baggy deep indigo track pants with white stripes, chunky white and bright red sneakers. Hyper cool and cocky.

NYX, adult female futuristic ninja with athletic physique and very long flowing high ponytail of vivid turquoise hair streaming behind her, black face mask over mouth, dark navy fitted ninja suit with bold teal sleeveless tunic, long bright cyan scarf, black gloves, silver arm guards, deep navy leggings and armored teal shin-high boots. Fierce, elegant, streamlined silhouette.

BRASS, a massive heavyweight humanoid boxing robot with a small rounded helmet head with a cyan glowing single visor, oversized bright yellow construction armor chest, huge cylindrical yellow piston forearms and huge clenched steel fists like boxing gloves, chunky black metal joints and legs with yellow armored boots and blue glowing power cores. Strong, imposing, bulky retro-industrial design. About 5 heads tall with a massive upper body.

ZURI, adult Black woman capoeira dancer and kickboxer with deep brown skin, huge wild round violet afro with yellow headband, golden hoop earrings, vibrant yellow sleeveless athletic crop top, fingerless gloves with yellow wrist wraps, flowing bright purple flared capoeira pants with yellow stripe and high-top yellow and white trainers. Agile, fierce and dance-like.

ROOK, a massive muscular anthropomorphic white Bengal tiger martial artist with feline tiger head and black stripes, white fur with pale blue shadows, short pointy tiger ears and golden eyes. Bare powerful chest, massive clawed paws with red prayer beads on wrists, red waist sash, oversized billowing cobalt blue martial arts pants, bare tiger feet. Feral, regal presence. Brawler stance.

AKARI, a tall athletic adult female shrine dancer and kung fu master with a short straight black bob haircut and a large bright red bow on her head. Cream-white kimono top with billowing sleeves, vivid crimson wide divided hakama pants, golden obi belt, white socks and black sandals. Graceful, flowing martial arts stances with open palms.

HEX, a tall slender male shadow sorcerer wearing a dark violet hood over a smooth faceless porcelain white theatrical mask with thin glowing magenta eye slits. Long torn violet split coat tails flutter behind him, black and purple fitted armored bodysuit, high gold-trimmed purple boots, gold shoulder trim and magenta clawed gloves. Sinister and stylish.

VOLT, a young adult male street dancer with light tan skin, spiky jet black hair under a bright lime backwards baseball cap and large orange studio headphones, sleeveless oversized lime green hooded vest, black tank top, orange fingerless gloves, baggy black cargo shorts, lime green high-top sneakers with orange soles. Exuberant and agile.
```

### A

```text
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only!
Top row: 1 relaxed combative idle fists raised legs apart; 2 forward stride with fists ready; 3 sprinting flat out to right body leaning forward; 4 guarding with arms shielding head in front.
Second row: 1 deep crouch with knees bent; 2 rising jump with one knee up; 3 falling back from jump legs spread arms out; 4 crouched low forward leg sweep kick on floor.
Third row: 1 horizontal full extension straight jab punch to right; 2 powerful lunging cross punch to right; 3 explosive vertical jumping uppercut fist straight up; 4 fully extended high side kick to the right.
Bottom row: 1 flinch hit in face reeling back to left; 2 thrown through air back arched horizontal head to LEFT; 3 channeling energy crouched down pulling both hands back towards left hip; 4 both arms thrust forward palms together toward right, firing pose. NO projectiles or effects.
```

### B

```text
Use the attached image as exact character design, pixel art style and layout reference. Draw a NEW sheet of 16 different frames of the SAME fighter, with NEW POSES as follows.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only! Keep the sprite sizes consistent.
Top row: a four frame animation of bouncing in place in the SAME upright fighting stance as the first reference pose, fists raised. Feet planted in same spots at all times. 1 idle with bent knees fists high; 2 idle with slightly raised fists shifted weight to back leg; 3 idle standing taller knees almost straight fists relaxed; 4 idle in between slightly leaning forward.
Second row: 1 walking forward to right mid-step with legs crossing under body; 2 sprint to right opposite leg forward with long stride; 3 wind up for a strong punch pulling arm back, twisting torso to left; 4 standing kick windup lifting knee up to chest.
Third row: 1 waist height fully extended straight front kick at right; 2 flying horizontal kick in mid-air to right; 3 jumping forward in air punching straight diagonally DOWN to right; 4 airborne forward somersault upside down curled into a ball.
Bottom row: 1 crouching low straight forward punch to right; 2 doubling over recoiling after being punched hard in stomach, bent over facing right; 3 knocked out lying on back horizontally on floor head at LEFT, feet at right; 4 victory pose standing confidently triumphant. No weapons, no projectiles or effects.
```

### C

```text
Use the attached reference as exact character and style model. Draw a NEW sprite sheet of EXACTLY 16 distinct new action frames keeping this character's costume, proportions, hair and art style. 4 equal rows and 4 equal columns. ALL FACING RIGHT. Unarmed. Bare hands, NO props, no motion trails, no effects.
Top row: ONE READABLE WALK CYCLE to right in ready stance with fists raised, four different moments; 1 stepping right with near foot forward, 2 moment when feet pass with rear foot in air, 3 opposite leg stepping in front, 4 on tiptoe with legs about to cross.
Second row: 1 initiating a fast jab punch to right with elbow still bent; 2 FULLY extended powerful lunging straight punch towards right, 3 powerful downward hammer punch with fist hitting ground; 4 deep low sliding forward kick, feet to right, body leaning way back.
Third row: 1 standing vertical straight up high axe kick; 2 mid-air spinning roundhouse kick toward RIGHT showing back to viewer; 3 rising knee attack with knee forward-high; 4 aerial spinning dive kick diagonally down-right, leg fully extended.
Fourth row: 1 standing motionless arms crossed in challenge; 2 feet planted arms thrown straight up toward sky as if calling lightning; 3 lunging forward outstretched hands as if grabbing opponent; 4 powering up screaming with chest out and clenched fists down to sides.
```

## Portraits

The first four and last four character descriptions followed this prompt, each prefixed by TOP LEFT, TOP RIGHT, BOTTOM LEFT or BOTTOM RIGHT in reading order.

```text
Use case: illustration-story. Create a square album of FOUR awesome fighting game portraits in a strict 2x2 grid. Four equal-size square tiles that completely fill the image. Perfectly straight invisible cuts at exactly 50% width and 50% height. Art goes to edge. No borders, no gaps. Absolutely NO text or labels or logos, only art. Each panel is a different fighter's face in an extreme close-up dynamic headshot from shoulders up, eyes at center, ALL in three-quarter view facing RIGHT. Each face must be centered, big, intense and charismatic, aggressive attitude. Each panel has a different vivid flat color speed line burst background. Fabulous genuine late 90s Japanese arcade game versus screen character art. Bold decisive black ink linework, beautiful hard edged punchy CEL SHADING, dramatic muscular stylized anatomy, sculptural, inked details, vibrant colors, sharp rim lighting, exciting composition, hand drawn 2D anime, premium quality. No full figures, only head portraits.
```

## Stages

Each stage uses this common prompt followed by one of the four settings.

```text
Use case: stylized-concept. Create one original stunning panoramic full bleed 2:1 aspect ratio 2D fighting game background, side view, 2048x1024. Premium hand-pixelled Japanese arcade game pixel art, like a breathtaking 1999 high-end 32-bit arcade sprite stage rendered at a native resolution of 800x400 then enlarged with nearest neighbor. Crisp pixel clusters, impeccable detail, limited palette ramps with a little pixel dithering. Gorgeous atmospheric perspective, dramatic luminous colors, cinematic light. Pure 2D pixel art, no painterly brush marks. Straight on side elevation view, straight horizon, no tilt. The bottom 20% of the image must be the level, unbroken, empty, wide horizontal foreground floor platform running all the way across the screen left to right where the action takes place. Flat floor line exactly 80% from top, with some subtle foreshortening texture on top and dark shading at the very bottom. The entire midground in front of the backdrop must be open. Environment ONLY. NO people, NO fighters, NO typographic elements or logos, NO screen interface, NO borders.
```

### Sunset Line

```text
Setting: "Sunset Line". A Japanese seaside megacity under a radiant peach-orange sky with a huge glowing low golden sun slightly left of center, soaring illuminated dramatic coral pink cumulus pixel clouds opening into violet twilight overhead, a few thin contrails. Across a shimmering sunlit bay a red suspension bridge rises at the right surrounded by a distant retrofuturistic skyscraper skyline with amber lights, aerial antennas, futuristic blue silhouettes fading into the distance. The foreground is a straight empty horizontal concrete rooftop train platform with glossy indigo shadows and yellow and white industrial markings glowing lines, a low delicate metal railing behind it, some distant rooftop ventilation ducts on edges. Stunning saturated purples, oranges, yellows, and cool blues, evocative summer.
```

### Moonfall

```text
Setting: "Moonfall". Mountain-top Shinto shrine in moonlight with ornate layered pagoda silhouette and an enormous slender dark red vermilion torii gate framing the left half of a beautiful luminous full moon behind it, dark blue starry sky, rolling wisps of lavender clouds, cyan glowing falling waterfalls and ghostly deep mountains dissolving into cool cobalt mist in the distance. Crimson Japanese maple branches growing into the corners from the sides, blooming vermilion leaves backlit. Warm glowing stone lanterns either side. Bottom floor is a wide uninterrupted dark blue horizontal stone brick terrace with a few maple leaves on it, low red wood fence behind it. Very atmospheric vibrant blue and red.
```

### Neon Ward

```text
Setting: "Neon Ward". An exciting rain-slick Hong Kong style futuristic entertainment district at night, a narrow opening to a city canyon in the center, dense urban detail on either side, cables, fire escapes, lots of tall glowing neon signs with katakana glyphs, a giant luminous smiling pink lucky cat neon sign on left building, small food stalls with red lanterns at sides. Vibrant teal cyan light and electric pinks reflecting off puddles. Bottom 20% of image is a flat wide empty wet asphalt street with shiny rippling pink cyan reflections, yellow lane stripes running horizontally across it. Unforgettable, alive with color.
```

### Titan Falls

```text
Setting: "Titan Falls". In daylight a gigantic abandoned mossy humanoid robot head leaning to one side with a single glowing amber eye half submerged in a turquoise lagoon, vines trailing from its rusty armor on the left. Distant ancient temples on tiny floating green islands among waterfalls and brilliant white cumulus clouds against an azure blue sky. Huge cascades with mist and rainbow on right, deep lush rainforest with tropical foliage framing the edges, brilliant sunny lime green and aqua tones. Entire bottom floor is a broad empty continuous horizontal stone bridge of aged huge blocks shaded teal carved with gold geometric lines, with hints of grass in the cracks. Gorgeous bright adventurous scene.
```

## Cover

```text
Use case: illustration-story. Widescreen 16:9 landscape key art for an original late 90s Japanese 2D fighting game title screen. No text, no symbols. Gorgeous peak 1998 hand inked Japanese arcade cabinet illustration, bold crisp black calligraphic contour lines, highly graphic hard cel-cut shadow shapes, wild dynamic foreshortening and anatomy, acid colors, cream highlights, cyan and salmon red rim light, subtle screenprint halftones, small flecks of energy and exploding ink. Visually stunning.
Composition: STRICTLY group characters on the RIGHT 60% of image ONLY. Leave the left 40% of the entire picture a clean expanse of very dark indigo and cobalt blue with subtle speedlines for a future game menu.
A dynamic triangular montage of THREE cool adult fighters from hips up, lunging into battle, faces big and expressive, all proudly facing towards the LEFT. At center-right foreground, very prominent, a handsome muscular young adult male street brawler with tan brown skin, huge windswept spiky SNOW WHITE hair, confident sharp mischievous grin, open bright scarlet red short jacket with high collar and rolled up sleeves over bare ripped torso, chunky black fingerless fighting gloves with red cuffs, punching out toward viewer and left edge with foreshortened fist. Behind him on the right, a fierce adult female futuristic ninja with long bright turquoise ponytail streaming dynamically upwards, black face mask covering mouth, teal sleeveless fitted ninja suit, silver arm guards, and long flowing cyan scarf; her visible eyes have thick black liner. Looming larger in the back above the two behind the man's hair, an imposing snarling anthro white Bengal tiger martial artist with black stripes, white fur with pale blue shadows and blazing golden eyes. No other characters. All heads should be fully in shot. Background electric blue dark indigo radial action burst streaked with diagonal scarlet red and warm yellow paint strokes behind characters. Poster quality, powerful, clean and polished like the box art of a cult arcade classic. No text or logos.
```

## Logo

```text
Use case: logo-brand. Create a single bold iconic 90s Japanese arcade fighting game title logo reading EXACTLY "RIFT RIOT" (R I F T on the first line; R I O T on the second line). The letterforms are the star. Two stacked tight offset rows, chunky athletic italic custom hand-lettered display type, fiercely leaning forward, strong angular cuts, the whole composition slants dynamically slightly upward toward the right, very legible. RIFT in bright warm ivory with silvery cyan cool reflections at bottom and RIOT in a hot golden yellow to vivid vermilion orange gradient with razor bright yellow highlights. Bold near-black navy ink outlines, thin warm ivory keyline around silhouette; heavy deep indigo 3D extrusion shadow and a couple of vivid scarlet brush strokes exploding sideways behind the wordmark like a comet trailing on the left, a few graphic star glints. Premium professional, graphic, crisp 2D screen printed anime arcade cabinet logo in limited palette, big shapes. Center on transparent background as a die cut sticker, fully visible, wide 3:2 landscape. Nothing else. No subtitle, no small text, no numbers, no symbols, no characters, no watermark or background.
```

## Impact effects

```text
Use case: stylized-concept. Asset type: animation frame sheet. A square pixel art VFX sprite atlas for a 2D 90s arcade anime fighting game on a TRANSPARENT background. A very strict EVEN 4-column by 4-row grid containing exactly 16 isolated hand-pixelled FX sprites. No grid lines. Each single sprite sits in the center of its square, separated by ample transparent space on all sides, no overlapping or clipping. No people, only energy effects. Each row is ONE sequence, left to right in four unique evolving stages.
TOP ROW: explosive jagged yellow, white and orange sharp starburst impact with bright center and sparks scattering, from compact slash flare to explosive burst to large star to fading away into scattered sparks.
SECOND ROW: brilliant cyan white shattering shield circular crescent block impact effect with little glass shards, 4 evolving stages.
THIRD ROW: circular glowing white & gold speed slash curved brush stroke arc, sweeping clockwise growing into full circle white-hot ring and dissipates.
FOURTH ROW: gray-blue and cream animated cel shaded dust clouds like when fighting game character jumps off ground, horizontally spreading low to the ground, expanding then dispersing.
Style: highly dynamic fluid exaggerated anime effects rendered as exquisite hand-crafted retro game pixel art sprites in the best quality 1998 32-bit fighting arcade game tradition, bright saturated sharp solid opaque clean limited-palette shapes, intentional pixels visible, dark sharp colored rims, highly legible silhouettes, no soft glow, no realism, no words, no shadows.
```

## Projectiles

```text
Use case: stylized-concept. Create a square genuine transparent 2D game VFX animation sprite sheet for an original premium 1999 Japanese arcade fighting game. Strict 4 by 4 sheet with 16 isolated vibrant pixel art magic sprites, each effect always stays entirely inside its square cell, with 12% transparent margin, no touching. NO grid lines. No text, no characters. Each row is a four-frame beautiful loop of the same effect, four variations left to right of the same size and angle, like a professional animation cel atlas. Pure hand-crafted vibrant Japanese arcade pixel art, precise hard pixel clusters, gorgeous sharp cel-shaded shapes, limited palettes, vivid contrast to stand out, no watercolor, no realism, no soft glow.
Top row: A round golden-white hot core with twisting orange and red tongues of flame trailing to the LEFT, fire projectile traveling right. Four variations as the flames flicker.
Second row: light blue and white blocky jagged ice crystals erupting from the ground in a huge tall spike, four phases of the eruption.
Third row: swirling violet and hot pink black-hole magic ball with glinting magenta purple energy streaks and sparks, four frames as it spins.
Bottom row: brilliant lime-green and yellow high voltage electricity ball with bolts of lightning trailing on the LEFT, four variations.
```

## Elemental attacks

```text
Use case: stylized-concept. Create a square genuine transparent 2D game VFX animation sprite sheet for an original premium 1999 Japanese arcade fighting game. Strict 4 by 4 sheet with 16 isolated vibrant pixel art magic sprites, each effect always stays entirely inside its square cell, with 12% transparent margin, no touching. NO grid lines. No text, no characters. Each row is a four-frame beautiful loop of the same effect, four variations left to right of the same size and angle, like a professional animation cel atlas. Pure hand-crafted vibrant Japanese arcade pixel art, precise hard pixel clusters, gorgeous sharp cel-shaded shapes, limited palettes, vivid contrast to stand out, no watercolor, no realism, no soft glow.
Top row: Huge powerful swooping flaming crescent-shaped slash from bottom left to top right, white-hot luminous yellow core, bright orange and scarlet accents and flying sparks.
Second row: three diagonal parallel curved rapid energy claw slash marks angled from top right to lower left, white with brilliant blue energy tail and little sparks.
Third row: gorgeous rose and scarlet swirling pink flower petal tornado, pink and white cherry blossom streaks.
Bottom row: cobalt violet inside and gold outside circular neon energy brush swoops swirling around an invisible circle, jagged sound wave streaks and particles.
```
