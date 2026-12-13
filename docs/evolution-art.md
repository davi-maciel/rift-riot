# Full Spectrum artwork

The built-in ImageGen tool produced 45 new source sheets and illustrations for v06. The [previous art catalog](../ART.md) covers the original silhouettes, the five retained fighters and the stage backgrounds. These are original character designs. The references below come from this project.

## In the game

[![Eight signature attacks captured in the game](signatures.png)](signatures.png)

The combat renderer draws fighters, companions, trails, guards, projectiles, signature art, hit sparks and dust together. [Pixel routines](../src/pixels.js) animate individual sparks, stepped rings, streamers, forks of lightning and the waves in a fire plume. The dragon and flame stream sit behind the fighters. A smaller burst crosses the defender on contact. In a team attack, each member runs the same move as in a solo attack.

[The atlas builder](../tools/effects.cjs) converts the original three effect sheets into [48 cels with six shades each](../assets/effects.png), then packs [32 signature cels](../assets/signatures.png) and [eight cinematic portraits](../assets/cutin.png). The [fighter renderer](../src/paint.js) rasterizes at native resolution before reducing the picture for distant camera positions. It scales the 640 × 360 action layer using nearest-neighbor sampling and draws the lettering at the output resolution. Video capture uses 1280 × 720. Live play tracks the display density with a canvas between 960 × 540 and 2560 × 1440. Larger screens use pixelated enlargement.

Run `npm run art` to pack the character, movement, creature, portrait, stage texture and effect sheets. Run `npm run build` to update the offline game. [The pixel check](../tools/pixelcheck.cjs) counts palette entries, checks transparent borders and uniqueness, and samples real moves at two camera scales. [The capture tool](../tools/combatbook.cjs) renders the examples on this page.

## Source sheets and final prompts

Each entry links the original output of ImageGen, its reference images if any and its final in-game textures. Reference cutouts in `art/evolution/creatures` preserve the designs of the earlier [stage visitors](stage-prompts.md).

### Fighters and stances

#### kairo0

Source [`art/evolution/fighters/kairo0.png`](../art/evolution/fighters/kairo0.png) · Transparent PNG

Packed [`assets/fighters/kairo.png`](../assets/fighters/kairo.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Character model: KAIRO the magma drake, an athletic upright male red salamander DRAGON brawler. Completely nonhuman head: bright vermilion dragon scales, long squared reptilian snout with a sly fang grin, bright amber eyes, two black swept-back blazing horns and a spiky golden fire crest. Two arms, two legs, no wings. Lean powerful chest with dark lava scales and glowing orange-gold fissures, open cropped SCARLET biker jacket with upturned collar and rolled sleeves, black fingerless gloves with red cuffs. Loose dark indigo track pants with a white stripe, chunky white and red sneakers. One short muscular red reptilian tail curving behind him. Charismatic and cocky.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only!
Top row: 1 relaxed combative idle fists raised legs apart; 2 forward stride with fists ready; 3 sprinting flat out to right body leaning forward; 4 guarding with arms shielding head in front.
Second row: 1 deep crouch with knees bent; 2 rising jump with one knee up; 3 falling back from jump legs spread arms out; 4 crouched low forward leg sweep kick on floor.
Third row: 1 horizontal full extension straight jab punch to right; 2 powerful lunging cross punch to right; 3 explosive vertical jumping uppercut fist straight up; 4 fully extended high side kick to the right.
Bottom row: 1 flinch hit in face reeling back to left; 2 thrown through air back arched horizontal head to LEFT; 3 channeling energy crouched down pulling both hands back towards left hip; 4 both arms thrust forward palms together toward right, firing pose. NO projectiles or effects.
Every pose must show the same entirely nonhuman head in a right-facing side view. Keep each body inside its own cell. No weapons or other props, no effects.
```

</details>

#### kairo1

Source [`art/evolution/fighters/kairo1.png`](../art/evolution/fighters/kairo1.png) · Transparent PNG

References [`art/evolution/fighters/kairo0.png`](../art/evolution/fighters/kairo0.png)

Packed [`assets/fighters/kairo.png`](../assets/fighters/kairo.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Reference image: sheet A, exact matching design, coloring, anatomy, scale, costume. Preserve those, replace the poses. All frames face RIGHT. KAIRO the magma drake, an athletic upright male red salamander DRAGON brawler. Completely nonhuman head: bright vermilion dragon scales, long squared reptilian snout with a sly fang grin, bright amber eyes, two black swept-back blazing horns and a spiky golden fire crest. Two arms, two legs, no wings. Lean powerful chest with dark lava scales and glowing orange-gold fissures, open cropped SCARLET biker jacket with upturned collar and rolled sleeves, black fingerless gloves with red cuffs. Loose dark indigo track pants with a white stripe, chunky white and red sneakers. One short muscular red reptilian tail curving behind him. Charismatic and cocky.
Use the attached image as exact character design, pixel art style and layout reference. Draw a NEW sheet of 16 different frames of the SAME fighter, with NEW POSES as follows.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only! Keep the sprite sizes consistent.
Top row: a four frame animation of bouncing in place in the SAME upright fighting stance as the first reference pose, fists raised. Feet planted in same spots at all times. 1 idle with bent knees fists high; 2 idle with slightly raised fists shifted weight to back leg; 3 idle standing taller knees almost straight fists relaxed; 4 idle in between slightly leaning forward.
Second row: 1 walking forward to right mid-step with legs crossing under body; 2 sprint to right opposite leg forward with long stride; 3 wind up for a strong punch pulling arm back, twisting torso to left; 4 standing kick windup lifting knee up to chest.
Third row: 1 waist height fully extended straight front kick at right; 2 flying horizontal kick in mid-air to right; 3 jumping forward in air punching straight diagonally DOWN to right; 4 airborne forward somersault upside down curled into a ball.
Bottom row: 1 crouching low straight forward punch to right; 2 doubling over recoiling after being punched hard in stomach, bent over facing right; 3 knocked out lying on back horizontally on floor head at LEFT, feet at right; 4 victory pose standing confidently triumphant. No weapons, no projectiles or effects.
Keep every illustration, including long limbs, completely separated with ample transparent space. No ghosts, fog, aura, motion or speed effects.
```

</details>

#### kairo2

Source [`art/evolution/fighters/kairo2.png`](../art/evolution/fighters/kairo2.png) · Transparent PNG

References [`art/evolution/fighters/kairo0.png`](../art/evolution/fighters/kairo0.png)

Packed [`assets/fighters/kairo.png`](../assets/fighters/kairo.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Reference image: sheet A, exact matching design, coloring, anatomy, scale, costume. Preserve those, replace the poses. All frames face RIGHT. KAIRO the magma drake, an athletic upright male red salamander DRAGON brawler. Completely nonhuman head: bright vermilion dragon scales, long squared reptilian snout with a sly fang grin, bright amber eyes, two black swept-back blazing horns and a spiky golden fire crest. Two arms, two legs, no wings. Lean powerful chest with dark lava scales and glowing orange-gold fissures, open cropped SCARLET biker jacket with upturned collar and rolled sleeves, black fingerless gloves with red cuffs. Loose dark indigo track pants with a white stripe, chunky white and red sneakers. One short muscular red reptilian tail curving behind him. Charismatic and cocky.
Use the attached reference as exact character and style model. Draw a NEW sprite sheet of EXACTLY 16 distinct new action frames keeping this character's costume, proportions, hair and art style. 4 equal rows and 4 equal columns. ALL FACING RIGHT. Unarmed. Bare hands, NO props, no motion trails, no effects.
Top row: 1 rapid first running step; 2 powerful forward sprint; 3 dramatic midair pose ready to strike; 4 landing on toes with knees bent.
Second row: 1 initiating a fast jab punch to right with elbow still bent; 2 FULLY extended powerful lunging straight punch towards right, 3 powerful downward hammer punch with fist hitting ground; 4 deep low sliding forward kick, feet to right, body leaning way back.
Third row: 1 standing vertical straight up high axe kick; 2 mid-air spinning roundhouse kick toward RIGHT showing back to viewer; 3 rising knee attack with knee forward-high; 4 aerial spinning dive kick diagonally down-right, leg fully extended.
Fourth row: 1 standing motionless arms crossed in challenge; 2 feet planted arms thrown straight up toward sky as if calling lightning; 3 lunging forward outstretched hands as if grabbing opponent; 4 powering up screaming with chest out and clenched fists down to sides.
Keep every illustration, including long limbs, completely separated with ample transparent space. No ghosts, fog, aura, motion or speed effects.
```

</details>

#### kairoIdle

Source [`art/evolution/fighters/kairoIdle.png`](../art/evolution/fighters/kairoIdle.png) · Transparent PNG

References [`art/evolution/fighters/kairo0.png`](../art/evolution/fighters/kairo0.png)

Packed [`assets/stances/kairo.png`](../assets/stances/kairo.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Game art production. Make ONE NEW original transparent PNG SPRITE SHEET of the fighter in the attached image. That reference is a model sheet for EXACT character likeness, outfit, anatomy, color, pixel scale and rendering, NOT for poses or sheet layout. New layout is THREE BY THREE, 9 total.
KAIRO the magma drake, an athletic upright male red salamander DRAGON brawler. Completely nonhuman head: bright vermilion dragon scales, long squared reptilian snout with a sly fang grin, bright amber eyes, two black swept-back blazing horns and a spiky golden fire crest. Two arms, two legs, no wings. Lean powerful chest with dark lava scales and glowing orange-gold fissures, open cropped SCARLET biker jacket with upturned collar and rolled sleeves, black fingerless gloves with red cuffs. Loose dark indigo track pants with a white stripe, chunky white and red sneakers. One short muscular red reptilian tail curving behind him. Charismatic and cocky.
NEW IDLE STANCE held across all nine cels: The cocky challenge. Loose confident STREET FIGHTER stance with a sly draconic fang grin, his weight on his rear leg, torso tilted BACK just slightly. Left side of picture: his rear arm hangs low with its gloved fist loosely closed below his hip. Right side: his lead elbow bent forward, forearm up with the open glove PALM UP beckoning his rival to come closer. Relaxed loose hips, wide feet. Do not make a conventional two-fist boxing guard.
This is a slow delicate frame-by-frame idle loop in a 2D side view 1990s Japanese arcade fighting game. Draw the SAME full body character in that SAME DISTINCT STANCE nine times, ALWAYS turned toward the opponent on the RIGHT of the image. An animator's tiny successive redraws: silhouettes almost identical, slight articulation in limbs, fabric and expression. Feet pinned to identical positions inside each cell, identical limb lengths, same head size, exact proportions and colors throughout. No changes in camera, no turns. No attacks, no steps, no jumps.
Read in order left to right. First row three frames: rest to half inhale, his chest rises, tail curls up and lead glove lifts a little and jacket collar shifts. Second row three frames: small peak of breath, then softly settle. Bottom row three frames: from the same stance a tiny character accent, cocky smirk deepens, lead-hand fingers slowly curl inward in a 'come here' gesture while keeping the same pose.
STYLE: authentic hand-pixelled 32-bit sprite art. Sharp stepped pixel clusters, bold almost-black contours, crisp cel shading, rich saturated palette, carefully crafted anatomy, clear readable faces, excellent finish like the reference. No gradients or painterly texture.
FORMAT: a square sheet. Exactly THREE equal-height rows, each containing exactly THREE equally spaced separate sprites in equal square cells. 9 full bodies, complete tips of hair and shoes in frame with TRANSPARENT PADDING all round. No silhouette touches a neighbor or page edge. All transparent background including gaps. No floor, no shadows, no writing, no props, no magic, no effects, no numbers, no icons, no borders, no gridlines.
```

</details>

#### nyx0

Source [`art/evolution/fighters/nyx0.png`](../art/evolution/fighters/nyx0.png) · Transparent PNG

Packed [`assets/fighters/nyx.png`](../assets/fighters/nyx.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Character model: NYX the glasswing, a sleek feminine arctic MANTIS spirit, athletic and fast, an icy turquoise insect with a triangular dark-blue armored head, luminous turquoise angular compound eyes, no nose, no mouth, two long sharp turquoise antennae swept back. Long cooling ribbons of bright CYAN translucent wing casings stream back like a comet from her upper back. Teal high scarf, fitted midnight blue chitin, brilliant silver and turquoise shoulder and shin plates, two slim humanoid arms with three-fingered articulated mantis hands and bent forearms. Exactly two long legs with teal pointed armored feet. Entirely nonhuman. Cold, elegant and streamlined.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only!
Top row: 1 relaxed combative idle fists raised legs apart; 2 forward stride with fists ready; 3 sprinting flat out to right body leaning forward; 4 guarding with arms shielding head in front.
Second row: 1 deep crouch with knees bent; 2 rising jump with one knee up; 3 falling back from jump legs spread arms out; 4 crouched low forward leg sweep kick on floor.
Third row: 1 horizontal full extension straight jab punch to right; 2 powerful lunging cross punch to right; 3 explosive vertical jumping uppercut fist straight up; 4 fully extended high side kick to the right.
Bottom row: 1 flinch hit in face reeling back to left; 2 thrown through air back arched horizontal head to LEFT; 3 channeling energy crouched down pulling both hands back towards left hip; 4 both arms thrust forward palms together toward right, firing pose. NO projectiles or effects.
Every pose must show the same entirely nonhuman head in a right-facing side view. Keep each body inside its own cell. No weapons or other props, no effects.
```

</details>

#### nyx1

Source [`art/evolution/fighters/nyx1.png`](../art/evolution/fighters/nyx1.png) · Transparent PNG

References [`art/evolution/fighters/nyx0.png`](../art/evolution/fighters/nyx0.png)

Packed [`assets/fighters/nyx.png`](../assets/fighters/nyx.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Reference image: sheet A, exact matching design, coloring, anatomy, scale, costume. Preserve those, replace the poses. All frames face RIGHT. NYX the glasswing, a sleek feminine arctic MANTIS spirit, athletic and fast, an icy turquoise insect with a triangular dark-blue armored head, luminous turquoise angular compound eyes, no nose, no mouth, two long sharp turquoise antennae swept back. Long cooling ribbons of bright CYAN translucent wing casings stream back like a comet from her upper back. Teal high scarf, fitted midnight blue chitin, brilliant silver and turquoise shoulder and shin plates, two slim humanoid arms with three-fingered articulated mantis hands and bent forearms. Exactly two long legs with teal pointed armored feet. Entirely nonhuman. Cold, elegant and streamlined.
Use the attached image as exact character design, pixel art style and layout reference. Draw a NEW sheet of 16 different frames of the SAME fighter, with NEW POSES as follows.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only! Keep the sprite sizes consistent.
Top row: a four frame animation of bouncing in place in the SAME upright fighting stance as the first reference pose, fists raised. Feet planted in same spots at all times. 1 idle with bent knees fists high; 2 idle with slightly raised fists shifted weight to back leg; 3 idle standing taller knees almost straight fists relaxed; 4 idle in between slightly leaning forward.
Second row: 1 walking forward to right mid-step with legs crossing under body; 2 sprint to right opposite leg forward with long stride; 3 wind up for a strong punch pulling arm back, twisting torso to left; 4 standing kick windup lifting knee up to chest.
Third row: 1 waist height fully extended straight front kick at right; 2 flying horizontal kick in mid-air to right; 3 jumping forward in air punching straight diagonally DOWN to right; 4 airborne forward somersault upside down curled into a ball.
Bottom row: 1 crouching low straight forward punch to right; 2 doubling over recoiling after being punched hard in stomach, bent over facing right; 3 knocked out lying on back horizontally on floor head at LEFT, feet at right; 4 victory pose standing confidently triumphant. No weapons, no projectiles or effects.
Keep every illustration, including long limbs, completely separated with ample transparent space. No ghosts, fog, aura, motion or speed effects.
```

</details>

#### nyx2

Source [`art/evolution/fighters/nyx2.png`](../art/evolution/fighters/nyx2.png) · Transparent PNG

References [`art/evolution/fighters/nyx0.png`](../art/evolution/fighters/nyx0.png)

Packed [`assets/fighters/nyx.png`](../assets/fighters/nyx.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Reference image: sheet A, exact matching design, coloring, anatomy, scale, costume. Preserve those, replace the poses. All frames face RIGHT. NYX the glasswing, a sleek feminine arctic MANTIS spirit, athletic and fast, an icy turquoise insect with a triangular dark-blue armored head, luminous turquoise angular compound eyes, no nose, no mouth, two long sharp turquoise antennae swept back. Long cooling ribbons of bright CYAN translucent wing casings stream back like a comet from her upper back. Teal high scarf, fitted midnight blue chitin, brilliant silver and turquoise shoulder and shin plates, two slim humanoid arms with three-fingered articulated mantis hands and bent forearms. Exactly two long legs with teal pointed armored feet. Entirely nonhuman. Cold, elegant and streamlined.
Use the attached reference as exact character and style model. Draw a NEW sprite sheet of EXACTLY 16 distinct new action frames keeping this character's costume, proportions, hair and art style. 4 equal rows and 4 equal columns. ALL FACING RIGHT. Unarmed. Bare hands, NO props, no motion trails, no effects.
Top row: 1 rapid first running step; 2 powerful forward sprint; 3 dramatic midair pose ready to strike; 4 landing on toes with knees bent.
Second row: 1 initiating a fast jab punch to right with elbow still bent; 2 FULLY extended powerful lunging straight punch towards right, 3 powerful downward hammer punch with fist hitting ground; 4 deep low sliding forward kick, feet to right, body leaning way back.
Third row: 1 standing vertical straight up high axe kick; 2 mid-air spinning roundhouse kick toward RIGHT showing back to viewer; 3 rising knee attack with knee forward-high; 4 aerial spinning dive kick diagonally down-right, leg fully extended.
Fourth row: 1 standing motionless arms crossed in challenge; 2 feet planted arms thrown straight up toward sky as if calling lightning; 3 lunging forward outstretched hands as if grabbing opponent; 4 powering up screaming with chest out and clenched fists down to sides.
Keep every illustration, including long limbs, completely separated with ample transparent space. No ghosts, fog, aura, motion or speed effects.
```

</details>

#### nyxIdle

Source [`art/evolution/fighters/nyxIdle.png`](../art/evolution/fighters/nyxIdle.png) · Transparent PNG

References [`art/evolution/fighters/nyx0.png`](../art/evolution/fighters/nyx0.png)

Packed [`assets/stances/nyx.png`](../assets/stances/nyx.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Game art production. Make ONE NEW original transparent PNG SPRITE SHEET of the fighter in the attached image. That reference is a model sheet for EXACT character likeness, outfit, anatomy, color, pixel scale and rendering, NOT for poses or sheet layout. New layout is THREE BY THREE, 9 total.
NYX the glasswing, a sleek feminine arctic MANTIS spirit, athletic and fast, an icy turquoise insect with a triangular dark-blue armored head, luminous turquoise angular compound eyes, no nose, no mouth, two long sharp turquoise antennae swept back. Long cooling ribbons of bright CYAN translucent wing casings stream back like a comet from her upper back. Teal high scarf, fitted midnight blue chitin, brilliant silver and turquoise shoulder and shin plates, two slim humanoid arms with three-fingered articulated mantis hands and bent forearms. Exactly two long legs with teal pointed armored feet. Entirely nonhuman. Cold, elegant and streamlined.
NEW IDLE STANCE held across all nine cels: The winter seal. In a slim, stealthy, long low ninja stance, torso leaning diagonally toward the RIGHT from the hips. Front knee deeply bent over the forward boot, rear leg extended behind, BOTH soles fixed on ground. Her near hand makes a slender TWO-FINGER UP sign vertically just in front of her helmet. Other arm sweeps straight BACK to the left with open hand low. Teal scarf and ice wings stream behind to the left. No fists, no running, no kneeling.
This is a slow delicate frame-by-frame idle loop in a 2D side view 1990s Japanese arcade fighting game. Draw the SAME full body character in that SAME DISTINCT STANCE nine times, ALWAYS turned toward the opponent on the RIGHT of the image. An animator's tiny successive redraws: silhouettes almost identical, slight articulation in limbs, fabric and expression. Feet pinned to identical positions inside each cell, identical limb lengths, same head size, exact proportions and colors throughout. No changes in camera, no turns. No attacks, no steps, no jumps.
Read in order left to right. First row three frames: rest to half inhale, she shifts her weight a little lower over the leading leg as the tips of the scarf and ice wings float upward behind her. Second row three frames: small peak of breath, then softly settle. Bottom row three frames: from the same stance a tiny character accent, her finger seal lowers a fraction and ice wings and scarf slowly ripple in the breeze.
STYLE: authentic hand-pixelled 32-bit sprite art. Sharp stepped pixel clusters, bold almost-black contours, crisp cel shading, rich saturated palette, carefully crafted anatomy, clear readable faces, excellent finish like the reference. No gradients or painterly texture.
FORMAT: a square sheet. Exactly THREE equal-height rows, each containing exactly THREE equally spaced separate sprites in equal square cells. 9 full bodies, complete tips of hair and shoes in frame with TRANSPARENT PADDING all round. No silhouette touches a neighbor or page edge. All transparent background including gaps. No floor, no shadows, no writing, no props, no magic, no effects, no numbers, no icons, no borders, no gridlines.
```

</details>

#### volt0

Source [`art/evolution/fighters/volt0.png`](../art/evolution/fighters/volt0.png) · Transparent PNG

Packed [`assets/fighters/volt.png`](../assets/fighters/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Character model: VOLT the lightning tree frog, exuberant athletic spring-legged anthropomorphic FROG. Big broad lime-green frog head, enormous two prominent round gold eyes with black horizontal pupils bulging above his head, wide mischievous amphibian grin, two vivid black cheek stripes, lemon colored chin. Chunky orange headphones over his cheeks, no hat, no hair. Lime skin, thick muscular frog thighs, very long slim lower legs, round orange-tipped webbed fingers. Open sleeveless electric yellow-green hoodie over charcoal tank, loose dark charcoal knee-length cargo shorts, orange wristbands and chunky lime high-top sneakers with orange soles. Playful breakdancer energy, clearly a frog.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only!
Top row: 1 relaxed combative idle fists raised legs apart; 2 forward stride with fists ready; 3 sprinting flat out to right body leaning forward; 4 guarding with arms shielding head in front.
Second row: 1 deep crouch with knees bent; 2 rising jump with one knee up; 3 falling back from jump legs spread arms out; 4 crouched low forward leg sweep kick on floor.
Third row: 1 horizontal full extension straight jab punch to right; 2 powerful lunging cross punch to right; 3 explosive vertical jumping uppercut fist straight up; 4 fully extended high side kick to the right.
Bottom row: 1 flinch hit in face reeling back to left; 2 thrown through air back arched horizontal head to LEFT; 3 channeling energy crouched down pulling both hands back towards left hip; 4 both arms thrust forward palms together toward right, firing pose. NO projectiles or effects.
Every pose must show the same entirely nonhuman head in a right-facing side view. Keep each body inside its own cell. No weapons or other props, no effects.
```

</details>

#### volt1

Source [`art/evolution/fighters/volt1.png`](../art/evolution/fighters/volt1.png) · Transparent PNG

References [`art/evolution/fighters/volt0.png`](../art/evolution/fighters/volt0.png)

Packed [`assets/fighters/volt.png`](../assets/fighters/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Reference image: sheet A, exact matching design, coloring, anatomy, scale, costume. Preserve those, replace the poses. All frames face RIGHT. VOLT the lightning tree frog, exuberant athletic spring-legged anthropomorphic FROG. Big broad lime-green frog head, enormous two prominent round gold eyes with black horizontal pupils bulging above his head, wide mischievous amphibian grin, two vivid black cheek stripes, lemon colored chin. Chunky orange headphones over his cheeks, no hat, no hair. Lime skin, thick muscular frog thighs, very long slim lower legs, round orange-tipped webbed fingers. Open sleeveless electric yellow-green hoodie over charcoal tank, loose dark charcoal knee-length cargo shorts, orange wristbands and chunky lime high-top sneakers with orange soles. Playful breakdancer energy, clearly a frog.
Use the attached image as exact character design, pixel art style and layout reference. Draw a NEW sheet of 16 different frames of the SAME fighter, with NEW POSES as follows.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only! Keep the sprite sizes consistent.
Top row: a four frame animation of bouncing in place in the SAME upright fighting stance as the first reference pose, fists raised. Feet planted in same spots at all times. 1 idle with bent knees fists high; 2 idle with slightly raised fists shifted weight to back leg; 3 idle standing taller knees almost straight fists relaxed; 4 idle in between slightly leaning forward.
Second row: 1 walking forward to right mid-step with legs crossing under body; 2 sprint to right opposite leg forward with long stride; 3 wind up for a strong punch pulling arm back, twisting torso to left; 4 standing kick windup lifting knee up to chest.
Third row: 1 waist height fully extended straight front kick at right; 2 flying horizontal kick in mid-air to right; 3 jumping forward in air punching straight diagonally DOWN to right; 4 airborne forward somersault upside down curled into a ball.
Bottom row: 1 crouching low straight forward punch to right; 2 doubling over recoiling after being punched hard in stomach, bent over facing right; 3 knocked out lying on back horizontally on floor head at LEFT, feet at right; 4 victory pose standing confidently triumphant. No weapons, no projectiles or effects.
Keep every illustration, including long limbs, completely separated with ample transparent space. No ghosts, fog, aura, motion or speed effects.
```

</details>

#### volt2

Source [`art/evolution/fighters/volt2.png`](../art/evolution/fighters/volt2.png) · Transparent PNG

References [`art/evolution/fighters/volt0.png`](../art/evolution/fighters/volt0.png)

Packed [`assets/fighters/volt.png`](../assets/fighters/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Reference image: sheet A, exact matching design, coloring, anatomy, scale, costume. Preserve those, replace the poses. All frames face RIGHT. VOLT the lightning tree frog, exuberant athletic spring-legged anthropomorphic FROG. Big broad lime-green frog head, enormous two prominent round gold eyes with black horizontal pupils bulging above his head, wide mischievous amphibian grin, two vivid black cheek stripes, lemon colored chin. Chunky orange headphones over his cheeks, no hat, no hair. Lime skin, thick muscular frog thighs, very long slim lower legs, round orange-tipped webbed fingers. Open sleeveless electric yellow-green hoodie over charcoal tank, loose dark charcoal knee-length cargo shorts, orange wristbands and chunky lime high-top sneakers with orange soles. Playful breakdancer energy, clearly a frog.
Use the attached reference as exact character and style model. Draw a NEW sprite sheet of EXACTLY 16 distinct new action frames keeping this character's costume, proportions, hair and art style. 4 equal rows and 4 equal columns. ALL FACING RIGHT. Unarmed. Bare hands, NO props, no motion trails, no effects.
Top row: 1 rapid first running step; 2 powerful forward sprint; 3 dramatic midair pose ready to strike; 4 landing on toes with knees bent.
Second row: 1 initiating a fast jab punch to right with elbow still bent; 2 FULLY extended powerful lunging straight punch towards right, 3 powerful downward hammer punch with fist hitting ground; 4 deep low sliding forward kick, feet to right, body leaning way back.
Third row: 1 standing vertical straight up high axe kick; 2 mid-air spinning roundhouse kick toward RIGHT showing back to viewer; 3 rising knee attack with knee forward-high; 4 aerial spinning dive kick diagonally down-right, leg fully extended.
Fourth row: 1 standing motionless arms crossed in challenge; 2 feet planted arms thrown straight up toward sky as if calling lightning; 3 lunging forward outstretched hands as if grabbing opponent; 4 powering up screaming with chest out and clenched fists down to sides.
Keep every illustration, including long limbs, completely separated with ample transparent space. No ghosts, fog, aura, motion or speed effects.
```

</details>

#### voltIdle

Source [`art/evolution/fighters/voltIdle.png`](../art/evolution/fighters/voltIdle.png) · Transparent PNG

References [`art/evolution/fighters/volt0.png`](../art/evolution/fighters/volt0.png)

Packed [`assets/stances/volt.png`](../assets/stances/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Game art production. Make ONE NEW original transparent PNG SPRITE SHEET of the fighter in the attached image. That reference is a model sheet for EXACT character likeness, outfit, anatomy, color, pixel scale and rendering, NOT for poses or sheet layout. New layout is THREE BY THREE, 9 total.
VOLT the lightning tree frog, exuberant athletic spring-legged anthropomorphic FROG. Big broad lime-green frog head, enormous two prominent round gold eyes with black horizontal pupils bulging above his head, wide mischievous amphibian grin, two vivid black cheek stripes, lemon colored chin. Chunky orange headphones over his cheeks, no hat, no hair. Lime skin, thick muscular frog thighs, very long slim lower legs, round orange-tipped webbed fingers. Open sleeveless electric yellow-green hoodie over charcoal tank, loose dark charcoal knee-length cargo shorts, orange wristbands and chunky lime high-top sneakers with orange soles. Playful breakdancer energy, clearly a frog.
NEW IDLE STANCE held across all nine cels: The live wire crouch. Distinctive coiled frog posture, feet spaced apart, deeply bent knees splayed to either side and powerful thighs. Back rounded leaning forward. One long arm propping against the ground between the feet with splayed orange finger pads. Other orange-tipped hand held up loosely in front of face with two fingers held out in a V shape. Chin raised toward opponent and wide mischievous grin. No fists.
This is a slow delicate frame-by-frame idle loop in a 2D side view 1990s Japanese arcade fighting game. Draw the SAME full body character in that SAME DISTINCT STANCE nine times, ALWAYS turned toward the opponent on the RIGHT of the image. An animator's tiny successive redraws: silhouettes almost identical, slight articulation in limbs, fabric and expression. Feet pinned to identical positions inside each cell, identical limb lengths, same head size, exact proportions and colors throughout. No changes in camera, no turns. No attacks, no steps, no jumps.
Read in order left to right. First row three frames: rest to half inhale, his shoulders and head bounce up by a tiny amount to the beat as the frog throat inflates slightly. Second row three frames: small peak of breath, then softly settle. Bottom row three frames: from the same stance a tiny character accent, his two fingers curl and his enormous eyes blink.
STYLE: authentic hand-pixelled 32-bit sprite art. Sharp stepped pixel clusters, bold almost-black contours, crisp cel shading, rich saturated palette, carefully crafted anatomy, clear readable faces, excellent finish like the reference. No gradients or painterly texture.
FORMAT: a square sheet. Exactly THREE equal-height rows, each containing exactly THREE equally spaced separate sprites in equal square cells. 9 full bodies, complete tips of hair and shoes in frame with TRANSPARENT PADDING all round. No silhouette touches a neighbor or page edge. All transparent background including gaps. No floor, no shadows, no writing, no props, no magic, no effects, no numbers, no icons, no borders, no gridlines.
```

</details>

### Spirits

#### zuri0

Source [`art/evolution/spirits/zuri0.png`](../art/evolution/spirits/zuri0.png) · Transparent PNG

Packed [`assets/spirits/zuri.png`](../assets/spirits/zuri.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Character model: ZURI the rhythm octopus, an exuberant female cephalopod capoeira dancer, entirely nonhuman, saturated GRAPE VIOLET skin. Huge vivid purple octopus head with a bundle of thick upward curled violet octopus tentacles for hair, pink suckers, golden bands on tentacles, large expressive golden eyes with horizontal black pupils, mischievous grin, cute blunt squid face with no nose. Athletic two arms and two legs, stylized athletic martial artist. Golden yellow athletic top, gold hoop earrings and wide yellow cuffs, baggy magenta-purple capoeira pants with bright yellow stripe, yellow and white trainers. A joyful confident acrobat.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only!
Top row: 1 relaxed combative idle fists raised legs apart; 2 forward stride with fists ready; 3 sprinting flat out to right body leaning forward; 4 guarding with arms shielding head in front.
Second row: 1 deep crouch with knees bent; 2 rising jump with one knee up; 3 falling back from jump legs spread arms out; 4 crouched low forward leg sweep kick on floor.
Third row: 1 horizontal full extension straight jab punch to right; 2 powerful lunging cross punch to right; 3 explosive vertical jumping uppercut fist straight up; 4 fully extended high side kick to the right.
Bottom row: 1 flinch hit in face reeling back to left; 2 thrown through air back arched horizontal head to LEFT; 3 channeling energy crouched down pulling both hands back towards left hip; 4 both arms thrust forward palms together toward right, firing pose. NO projectiles or effects.
Every pose must show the same entirely nonhuman head in a right-facing side view. Keep each body inside its own cell. No weapons or other props, no effects.
```

</details>

#### akari0

Source [`art/evolution/spirits/akari0.png`](../art/evolution/spirits/akari0.png) · Transparent PNG

Packed [`assets/spirits/akari.png`](../assets/spirits/akari.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make an ORIGINAL transparent PNG sprite sheet for a 1990s side-view 2D arcade fighting game, consisting of EXACTLY FOUR equally spaced rows, each row has FOUR separate full body sprites for a total of sixteen poses. This square sheet will be programmatically sliced. Invisible regular 4x4 grid. Ample transparent gaps on all sides around each character, no overlap, no clipping even a finger or shoe. Characters exactly same identity, costume, colors and scale in all poses, all face RIGHT, unarmed. Transparent background and gaps, no motion lines, energy effects, scenery, shadows, text, numerals, labels or borders.
Top quality hand-pixelled Japanese arcade sprite art, gorgeously shaded stepped pixel ramps, hard-edged cel shading, bold crisp nearly black ink contours and clusters of real pixel detail. Confident stylish anatomy like a premium 32-bit pixel brawler, exaggerated foreshortening and powerful clean silhouettes. Looks like 144 pixel tall sprites enlarged with nearest neighbor. No humans, no chibi, no 3D.
Character model: AKARI the paper crane spirit, elegant tall feminine anthropomorphic red-crowned CRANE in shrine robes. The head of a white Japanese crane, sharp black beak, scarlet crown, a single black stripe running from the red eyes along the white neck. White feather crest with a small red bow behind. Origami-like angular folds in white plumage and enormous flowing ivory kimono sleeves with vermilion lining like folded paper wings. Gold obi cord, deep red divided hakama trousers, black talon sandals. Two white feathered arms end in delicate black clawed hands. Upright, precise, regal. No human skin or hair.
Each row has EXACTLY FOUR frames left to right. All face the right side of the image attacking an invisible enemy on the right. Full bodies only!
Top row: 1 relaxed combative idle fists raised legs apart; 2 forward stride with fists ready; 3 sprinting flat out to right body leaning forward; 4 guarding with arms shielding head in front.
Second row: 1 deep crouch with knees bent; 2 rising jump with one knee up; 3 falling back from jump legs spread arms out; 4 crouched low forward leg sweep kick on floor.
Third row: 1 horizontal full extension straight jab punch to right; 2 powerful lunging cross punch to right; 3 explosive vertical jumping uppercut fist straight up; 4 fully extended high side kick to the right.
Bottom row: 1 flinch hit in face reeling back to left; 2 thrown through air back arched horizontal head to LEFT; 3 channeling energy crouched down pulling both hands back towards left hip; 4 both arms thrust forward palms together toward right, firing pose. NO projectiles or effects.
Every pose must show the same entirely nonhuman head in a right-facing side view. Keep each body inside its own cell. No weapons or other props, no effects.
```

</details>

### Portraits and cover

#### faces

Source [`art/evolution/faces.png`](../art/evolution/faces.png) · Opaque PNG

References [`art/evolution/fighters/kairo0.png`](../art/evolution/fighters/kairo0.png) · [`art/evolution/fighters/nyx0.png`](../art/evolution/fighters/nyx0.png) · [`art/evolution/fighters/volt0.png`](../art/evolution/fighters/volt0.png)

Packed [`assets/fighters/face0.webp`](../assets/fighters/face0.webp) · [`assets/fighters/face1.webp`](../assets/fighters/face1.webp) · [`assets/fighters/face7.webp`](../assets/fighters/face7.webp) · [`assets/fighters/face3.webp`](../assets/fighters/face3.webp) · [`assets/cutin.png`](../assets/cutin.png)

<details>
<summary>Final prompt</summary>

```text
Use case: illustration-story. Create a square album of FOUR awesome fighting game portraits in a strict 2x2 grid. Four equal-size square tiles that completely fill the image. Perfectly straight invisible cuts at exactly 50% width and 50% height. Art goes to edge. No borders, no gaps. Absolutely NO text or labels or logos, only art. Each panel is a different fighter's face in an extreme close-up dynamic headshot from shoulders up, eyes at center, ALL in three-quarter view facing RIGHT. Each face must be centered, big, intense and charismatic, aggressive attitude. Each panel has a different vivid flat color speed line burst background. Fabulous genuine late 90s Japanese arcade game versus screen character art. Bold decisive black ink linework, beautiful hard edged punchy CEL SHADING, dramatic muscular stylized anatomy, sculptural, inked details, vibrant colors, sharp rim lighting, exciting composition, hand drawn 2D anime, premium quality. No full figures, only head portraits.
Use these attached sprites JUST as design and color references to illustrate matching PORTRAITS. Not a sprite sheet. Exactly four separately colored edge-to-edge illustrations in a grid of two rows of two square headshots, no other panels. Keep entire faces in view with eyes at center. No effects covering faces.
Upper LEFT, dark red burst, match fighter in reference 1. SHOW ONLY THEIR FACE AND SHOULDERS. KAIRO the magma drake, an athletic upright male red salamander DRAGON brawler. Completely nonhuman head: bright vermilion dragon scales, long squared reptilian snout with a sly fang grin, bright amber eyes, two black swept-back blazing horns and a spiky golden fire crest. Two arms, two legs, no wings. Lean powerful chest with dark lava scales and glowing orange-gold fissures, open cropped SCARLET biker jacket with upturned collar and rolled sleeves, black fingerless gloves with red cuffs. Loose dark indigo track pants with a white stripe, chunky white and red sneakers. One short muscular red reptilian tail curving behind him. Charismatic and cocky.
Upper RIGHT, deep cobalt blue burst, match fighter in reference 2. SHOW ONLY THEIR FACE AND SHOULDERS. NYX the glasswing, a sleek feminine arctic MANTIS spirit, athletic and fast, an icy turquoise insect with a triangular dark-blue armored head, luminous turquoise angular compound eyes, no nose, no mouth, two long sharp turquoise antennae swept back. Long cooling ribbons of bright CYAN translucent wing casings stream back like a comet from her upper back. Teal high scarf, fitted midnight blue chitin, brilliant silver and turquoise shoulder and shin plates, two slim humanoid arms with three-fingered articulated mantis hands and bent forearms. Exactly two long legs with teal pointed armored feet. Entirely nonhuman. Cold, elegant and streamlined.
Bottom LEFT, bright yellow burst, match fighter in reference 3. SHOW ONLY THEIR FACE AND SHOULDERS. VOLT the lightning tree frog, exuberant athletic spring-legged anthropomorphic FROG. Big broad lime-green frog head, enormous two prominent round gold eyes with black horizontal pupils bulging above his head, wide mischievous amphibian grin, two vivid black cheek stripes, lemon colored chin. Chunky orange headphones over his cheeks, no hat, no hair. Lime skin, thick muscular frog thighs, very long slim lower legs, round orange-tipped webbed fingers. Open sleeveless electric yellow-green hoodie over charcoal tank, loose dark charcoal knee-length cargo shorts, orange wristbands and chunky lime high-top sneakers with orange soles. Playful breakdancer energy, clearly a frog.
Bottom RIGHT, vibrant violet burst. Close-up portrait of a confident Black woman capoerista with an enormous round deep purple afro, gold headband, dark brown skin, glowing gold angular markings under eyes, gold hoops, yellow top, violet and gold sound halos behind her. Bold eyes, clever grin. Facing right.
```

</details>

#### cover

Source [`art/evolution/cover.png`](../art/evolution/cover.png) · Opaque PNG

References [`art/evolution/faces.png`](../art/evolution/faces.png)

Packed [`assets/title.webp`](../assets/title.webp)

<details>
<summary>Final prompt</summary>

```text
Use case: illustration-story. Make ONE single continuous beautiful 16:9 panoramic landscape arcade fighting game key art. Attached square reference is a model sheet for four ORIGINAL characters only. Use their precise character designs. Change their poses, tilt, expressions and placement for a cohesive widescreen ENSEMBLE POSTER. NO GRID and NO separate panels.
Design for this title screen layout: the LEFT 33% of the image is empty deep midnight indigo blue slash marks and indigo speed streaks, shadow, no faces or hands in the left third. Leave it dark for overlaying a menu later. Concentrate ALL FOUR characters in an electrifying dynamic triangular cluster on the CENTER RIGHT 65 percent, keep all faces inside picture and away from bottom edge. The four are launching into action toward the LEFT! Near center front dominant: KAIRO the horned red scaled dragon man with sharp teeth, bright gold crested mane and black horns, angled confident grin, blazing open scarlet red cropped biker jacket over lava-cracked dark torso, muscular thick forearm in a black and red glove punching towards lower left with exciting foreshortening. Looming high behind him: beautiful mighty ZURI a Black woman with a huge fluffy purple afro, broad gold headband, hoop earrings, luminous golden lightning makeup on cheekbones, gold top, one powerful fist raised, two brilliant golden sound halos behind her. On the far right, the elegant armored ice mantis NYX with sleek faceted indigo faceplate, cyan luminous eyes, silver armored arms, turquoise scarf and crystalline blue dragonfly wings streaming to the right edge. And smaller, leaping over the group in the back left of their triangle, VOLT the wicked grinning lime green tree frog with rounded golden eyes, orange headphones and lime green hoodie, popping a peace sign with sticky orange fingertips. All faces and anatomy clean, powerful, large and expressive and distinct.
Art direction: Gorgeous peak 1998 hand inked Japanese arcade cabinet illustration. Bold black calligraphic contours, crisp dramatic cel-shaded muscle shapes, wild dynamic foreshortening, evocative eyes, acid colors, rich powerfully graphic blacks, cream highlights, cyan and salmon red rim light. Fine manga screenprint halftones, paint flecks, ecstatic energy, electric cobalt, gold and scarlet paint strokes exploding around and behind the party. Spectacular finished box art. No superfluous characters. NOT a grid. NO text letters numbers watermarks or logo anywhere.
```

</details>

### Travel cycles

#### akariWalk

Source [`art/evolution/travel/akariWalk.png`](../art/evolution/travel/akariWalk.png) · Transparent PNG

References [`art/stances/akari.png`](../art/stances/akari.png)

Packed [`assets/travel/akari.png`](../assets/travel/akari.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Generate ONE NEW sprite sheet of NINE cels of a looping side-on walk cycle. Reference image is our design reference ONLY. Draw a NEW set of 9 sequential subtly different frames of this character WALKING towards the RIGHT with a clear walking gait. Strict square 3 BY 3 grid (3 rows and 3 columns) of isolated full body figures.
AKARI, a tall athletic adult female shrine dancer and kung fu master with a short straight black bob haircut and a large bright red bow on her head. Cream-white kimono top with billowing sleeves, vivid crimson wide divided hakama pants, golden obi belt, white socks and black sandals. Graceful, flowing martial arts stances with open palms.
Gliding upright ballet-like steps, one straight open palm forward in a kung fu guard, sleeves swaying with the breeze, back straight, hips level.
One complete rhythmic WALK cycle, walking to the right in place like a treadmill. Classic professional animator CONTACT, DOWN, PASS, UP pattern. Feet visibly walk, no attacks or running. Back foot lifts off the ground and swings past planted foot, then front heel lands. Alternate legs. Keep the upper body in a consistent pose, same height and pivot. Read left to right, top to bottom.
Top row: 1 contact with NEAR LEG extended to right, heel just touching ground, far foot well behind, feet apart; 2 weight goes onto near leg, trailing foot starting to lift, stance narrows; 3 legs overlap in passing position, far knee bent, feet CLOSE TOGETHER.
Middle row: 4 far leg swinging forward while near foot moves back under body; 5 opposite contact position with FAR LEG extended to right, near leg reaching back to left BEHIND, feet wide apart; 6 weight goes onto far leg as near heel lifts, slightly narrowed stance.
Bottom row: 7 passing pose with legs overlapping, NEAR knee bent and lifted, feet CLOSE TOGETHER; 8 near foot starting to extend forward past planted foot; 9 return to frame 1 stride with legs apart.
Art: precision hand-pixelled hard stepped cel shaded pixel art, bold black contours, arcade fighter art matching reference style. Identical right-facing side view, face, head size, costume and anatomy across every frame. Clean transparent PNG with exactly NINE separated silhouettes with generous gutters each inside a same-size cell, align soles to bottom of each cell, zero overlap or clipping of hair or toes. No lettering, no FX, motion lines, floor shadows, background or grid marks.
```

</details>

#### brassWalk

Source [`art/evolution/travel/brassWalk.png`](../art/evolution/travel/brassWalk.png) · Transparent PNG

References [`art/stances/brass.png`](../art/stances/brass.png)

Packed [`assets/travel/brass.png`](../assets/travel/brass.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Generate ONE NEW sprite sheet of NINE cels of a looping side-on walk cycle. Reference image is our design reference ONLY. Draw a NEW set of 9 sequential subtly different frames of this character WALKING towards the RIGHT with a clear walking gait. Strict square 3 BY 3 grid (3 rows and 3 columns) of isolated full body figures.
BRASS, a massive heavyweight humanoid boxing robot with a small rounded helmet head with a cyan glowing single visor, oversized bright yellow construction armor chest, huge cylindrical yellow piston forearms and huge clenched steel fists like boxing gloves, chunky black metal joints and legs with yellow armored boots and blue glowing power cores. Strong, imposing, bulky retro-industrial design. About 5 heads tall with a massive upper body.
Heavy purposeful stomping stride with GREAT WEIGHT, massive fists up in boxing guard, broad shoulders, forward hunch, tiny movement in upper body. Legs really walk heel-to-toe.
One complete rhythmic WALK cycle, walking to the right in place like a treadmill. Classic professional animator CONTACT, DOWN, PASS, UP pattern. Feet visibly walk, no attacks or running. Back foot lifts off the ground and swings past planted foot, then front heel lands. Alternate legs. Keep the upper body in a consistent pose, same height and pivot. Read left to right, top to bottom.
Top row: 1 contact with NEAR LEG extended to right, heel just touching ground, far foot well behind, feet apart; 2 weight goes onto near leg, trailing foot starting to lift, stance narrows; 3 legs overlap in passing position, far knee bent, feet CLOSE TOGETHER.
Middle row: 4 far leg swinging forward while near foot moves back under body; 5 opposite contact position with FAR LEG extended to right, near leg reaching back to left BEHIND, feet wide apart; 6 weight goes onto far leg as near heel lifts, slightly narrowed stance.
Bottom row: 7 passing pose with legs overlapping, NEAR knee bent and lifted, feet CLOSE TOGETHER; 8 near foot starting to extend forward past planted foot; 9 return to frame 1 stride with legs apart.
Art: precision hand-pixelled hard stepped cel shaded pixel art, bold black contours, arcade fighter art matching reference style. Identical right-facing side view, face, head size, costume and anatomy across every frame. Clean transparent PNG with exactly NINE separated silhouettes with generous gutters each inside a same-size cell, align soles to bottom of each cell, zero overlap or clipping of hair or toes. No lettering, no FX, motion lines, floor shadows, background or grid marks.
```

</details>

#### hexWalk

Source [`art/evolution/travel/hexWalk.png`](../art/evolution/travel/hexWalk.png) · Transparent PNG

References [`art/stances/hex.png`](../art/stances/hex.png)

Packed [`assets/travel/hex.png`](../assets/travel/hex.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make ONE square 3x3 grid of NINE perfectly isolated full body fighting game sprites in a smooth, looping SIDE VIEW moving animation. Transparent background. The attached reference is our original design. Match the model exactly, new poses. HEX, a tall slender male shadow sorcerer wearing a dark violet hood over a smooth faceless porcelain white theatrical mask with thin glowing magenta eye slits. Long torn violet split coat tails flutter behind him, black and purple fitted armored bodysuit, high gold-trimmed purple boots, gold shoulder trim and magenta clawed gloves. Sinister and stylish.\nMotion across nine frames read in order: LEVITATING and flying forward slowly in a stately upright glide with toes pointed down and both legs drifting slightly behind. Arms FLOATING OUT low behind like a vampire with palms down, tense fingers splayed. Head held high looking down at opponent. Long torn cloak streams in rolling S curves behind him out to the left. The first three frames start the motion, the second three extend in the same airborne position and the last three loop back to first. Torso and limbs DO NOT flail, hold gliding pose. No landing. All facing RIGHT. No enemies, NO projectiles, trails, special effects or shadows, no boxes, text or grid. Hand pixelled 32 bit arcade pixel art with crisp black contours and hard stepped cel shading. Exactly 3 equal rows and 3 equal columns; do not overlap or crop any part. Generous transparent margins around each figure.
```

</details>

#### kairoWalk

Source [`art/evolution/travel/kairoWalk.png`](../art/evolution/travel/kairoWalk.png) · Transparent PNG

References [`art/evolution/fighters/kairo0.png`](../art/evolution/fighters/kairo0.png)

Packed [`assets/travel/kairo.png`](../assets/travel/kairo.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Generate ONE NEW sprite sheet of NINE cels of a looping side-on walk cycle. Reference image is our design reference ONLY. Draw a NEW set of 9 sequential subtly different frames of this character WALKING towards the RIGHT with a clear walking gait. Strict square 3 BY 3 grid (3 rows and 3 columns) of isolated full body figures.
KAIRO the magma drake, an athletic upright male red salamander DRAGON brawler. Completely nonhuman head: bright vermilion dragon scales, long squared reptilian snout with a sly fang grin, bright amber eyes, two black swept-back blazing horns and a spiky golden fire crest. Two arms, two legs, no wings. Lean powerful chest with dark lava scales and glowing orange-gold fissures, open cropped SCARLET biker jacket with upturned collar and rolled sleeves, black fingerless gloves with red cuffs. Loose dark indigo track pants with a white stripe, chunky white and red sneakers. One short muscular red reptilian tail curving behind him. Charismatic and cocky.
Shoulders loose, elbows bent, upper body confidently rocking SLIGHTLY at the waist, head steady, tail held behind and follows along. Right hand forward in loose fighting guard, knees softly bent.
One complete rhythmic WALK cycle, walking to the right in place like a treadmill. Classic professional animator CONTACT, DOWN, PASS, UP pattern. Feet visibly walk, no attacks or running. Back foot lifts off the ground and swings past planted foot, then front heel lands. Alternate legs. Keep the upper body in a consistent pose, same height and pivot. Read left to right, top to bottom.
Top row: 1 contact with NEAR LEG extended to right, heel just touching ground, far foot well behind, feet apart; 2 weight goes onto near leg, trailing foot starting to lift, stance narrows; 3 legs overlap in passing position, far knee bent, feet CLOSE TOGETHER.
Middle row: 4 far leg swinging forward while near foot moves back under body; 5 opposite contact position with FAR LEG extended to right, near leg reaching back to left BEHIND, feet wide apart; 6 weight goes onto far leg as near heel lifts, slightly narrowed stance.
Bottom row: 7 passing pose with legs overlapping, NEAR knee bent and lifted, feet CLOSE TOGETHER; 8 near foot starting to extend forward past planted foot; 9 return to frame 1 stride with legs apart.
Art: precision hand-pixelled hard stepped cel shaded pixel art, bold black contours, arcade fighter art matching reference style. Identical right-facing side view, face, head size, costume and anatomy across every frame. Clean transparent PNG with exactly NINE separated silhouettes with generous gutters each inside a same-size cell, align soles to bottom of each cell, zero overlap or clipping of hair or toes. No lettering, no FX, motion lines, floor shadows, background or grid marks.
```

</details>

#### nyxWalk

Source [`art/evolution/travel/nyxWalk.png`](../art/evolution/travel/nyxWalk.png) · Transparent PNG

References [`art/evolution/fighters/nyx0.png`](../art/evolution/fighters/nyx0.png)

Packed [`assets/travel/nyx.png`](../assets/travel/nyx.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Make ONE square 3x3 grid of NINE perfectly isolated full body fighting game sprites in a smooth, looping SIDE VIEW moving animation. Transparent background. The attached reference is our original design. Match the model exactly, new poses. NYX the glasswing, a sleek feminine arctic MANTIS spirit, athletic and fast, an icy turquoise insect with a triangular dark-blue armored head, luminous turquoise angular compound eyes, no nose, no mouth, two long sharp turquoise antennae swept back. Long cooling ribbons of bright CYAN translucent wing casings stream back like a comet from her upper back. Teal high scarf, fitted midnight blue chitin, brilliant silver and turquoise shoulder and shin plates, two slim humanoid arms with three-fingered articulated mantis hands and bent forearms. Exactly two long legs with teal pointed armored feet. Entirely nonhuman. Cold, elegant and streamlined.\nMotion across nine frames read in order: GLIDING swiftly forward in a ice-skating motion, upper body leaning forwards and low, one knee forward, one leg stretched BACK to the left, arms bent behind the body. Scarf streaming. Keep the athletic tucked glide pose. Behind her shoulders two translucent insect wings THRUM in a single beat from raised up behind her on the left to straight back to angled down to back up. The first three frames start the motion, the second three extend in the same airborne position and the last three loop back to first. Torso and limbs DO NOT flail, hold gliding pose. No landing. All facing RIGHT. No enemies, NO projectiles, trails, special effects or shadows, no boxes, text or grid. Hand pixelled 32 bit arcade pixel art with crisp black contours and hard stepped cel shading. Exactly 3 equal rows and 3 equal columns; do not overlap or crop any part. Generous transparent margins around each figure.
```

</details>

#### passingA

Source [`art/evolution/travel/passingA.png`](../art/evolution/travel/passingA.png) · Transparent PNG

References [`art/evolution/travel/kairoWalk.png`](../art/evolution/travel/kairoWalk.png) · [`art/evolution/travel/zuriWalk.png`](../art/evolution/travel/zuriWalk.png) · [`art/evolution/travel/strideA.png`](../art/evolution/travel/strideA.png)

Packed [`assets/travel/kairo.png`](../assets/travel/kairo.png) · [`assets/travel/zuri.png`](../assets/travel/zuri.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Our three uploaded sprite sheets show the EXTREME poses of our arcade game walk cycles. We ONLY need the missing IN-BETWEEN PASSING poses of both characters. Draw a new wide transparent 2:1 sprite sheet with EXACTLY TWO ROWS of FOUR SPRITES per row. Row one is the red bipedal dragon in an open scarlet biker jacket, black gloves and striped track pants, red sneakers with white soles. Row two is the dark-skinned violet afro dancer in a purple tracksuit with gold stripes and white gold sneakers. Preserve these exact characters and costumes and original consistent anatomy, facing RIGHT as shown. Detailed 32-bit arcade fighter PIXEL ART with bold stepped outlines, vivid contrasting cel shading, clear solid clusters and crisp highlights.\nAll eight figures are in the middle of a walking step with one planted foot on ground and one foot raised. Erect upper body. Stationary head height. NO wide stride, feet very CLOSE together, it is essential that LEGS ARE VERTICAL just under hips in all eight poses. Animate the arm swing at moderate amplitude, halfway between the references. For EACH row, four poses in order, all facing right.\n1. Mid-step. VISIBLE NEAR arm swinging slightly backward behind hip, visible NEAR leg straight directly under hip planted, darker far leg raising behind in the air with knee sharply bent, heel up.\n2. DARK FAR knee has come forward towards right, off the ground, foreleg swinging out in front, bright NEAR leg planted slightly behind. NEAR elbow has swung FORWARD just in front of ribs, AWAY hand behind body.\n3. Mid-step on OTHER foot. NEAR elbow now forward in front of their chest, dark FAR leg straight directly below hip planted. NEAR leg trailing behind, bent, raised heel.\n4. NEAR knee has come forward towards right, off the ground, foreleg swinging out in front, dark far leg planted slightly behind. NEAR arm back at their side again, away arm slightly forward.\nAll bodies facing to RIGHT. 4x2 invisible grid, drawn in sequence, same scale, professional sprite atlas for slicing in game. Each figure fully visible in its cell, generous transparent space around each, no overlaps. No FX, ground, grid, shadow, text, numbers or background. Transparent PNG.
```

</details>

#### passingB

Source [`art/evolution/travel/passingB.png`](../art/evolution/travel/passingB.png) · Transparent PNG

References [`art/evolution/travel/rookWalk.png`](../art/evolution/travel/rookWalk.png) · [`art/evolution/travel/brassWalk.png`](../art/evolution/travel/brassWalk.png) · [`art/evolution/travel/strideB.png`](../art/evolution/travel/strideB.png)

Packed [`assets/travel/rook.png`](../assets/travel/rook.png) · [`assets/travel/brass.png`](../assets/travel/brass.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Our three uploaded sprite sheets show the EXTREME poses of our arcade game walk cycles. We ONLY need the missing IN-BETWEEN PASSING poses of both characters. Draw a new wide transparent 2:1 sprite sheet with EXACTLY TWO ROWS of FOUR SPRITES per row. Row one is the huge white tiger wrestler with trailing striped tail, red sash and torn wide royal blue pants. Row two is the big squat bright yellow industrial hydraulic robot with steel fists. Preserve these exact characters and costumes and original consistent anatomy, facing RIGHT as shown. Detailed 32-bit arcade fighter PIXEL ART with bold stepped outlines, vivid contrasting cel shading, clear solid clusters and crisp highlights.\nAll eight figures are in the middle of a walking step with one planted foot on ground and one foot raised. Erect upper body. Stationary head height. NO wide stride, feet very CLOSE together, it is essential that LEGS ARE VERTICAL just under hips in all eight poses. Animate the arm swing at moderate amplitude, halfway between the references. For EACH row, four poses in order, all facing right.\n1. Mid-step. VISIBLE NEAR arm swinging slightly backward behind hip, visible NEAR leg straight directly under hip planted, darker far leg raising behind in the air with knee sharply bent, heel up.\n2. DARK FAR knee has come forward towards right, off the ground, foreleg swinging out in front, bright NEAR leg planted slightly behind. NEAR elbow has swung FORWARD just in front of ribs, AWAY hand behind body.\n3. Mid-step on OTHER foot. NEAR elbow now forward in front of their chest, dark FAR leg straight directly below hip planted. NEAR leg trailing behind, bent, raised heel.\n4. NEAR knee has come forward towards right, off the ground, foreleg swinging out in front, dark far leg planted slightly behind. NEAR arm back at their side again, away arm slightly forward.\nAll bodies facing to RIGHT. 4x2 invisible grid, drawn in sequence, same scale, professional sprite atlas for slicing in game. Each figure fully visible in its cell, generous transparent space around each, no overlaps. No FX, ground, grid, shadow, text, numbers or background. Transparent PNG.
```

</details>

#### passingC

Source [`art/evolution/travel/passingC.png`](../art/evolution/travel/passingC.png) · Transparent PNG

References [`art/evolution/travel/akariWalk.png`](../art/evolution/travel/akariWalk.png) · [`art/evolution/travel/voltWalk.png`](../art/evolution/travel/voltWalk.png) · [`art/evolution/travel/strideC.png`](../art/evolution/travel/strideC.png)

Packed [`assets/travel/akari.png`](../assets/travel/akari.png) · [`assets/travel/volt.png`](../assets/travel/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Our three uploaded sprite sheets show the EXTREME poses of our arcade game walk cycles. We ONLY need the missing IN-BETWEEN PASSING poses of both characters. Draw a new wide transparent 2:1 sprite sheet with EXACTLY TWO ROWS of FOUR SPRITES per row. Row one is the black haired red and white shrine priestess in long red hakama trousers. Row two is the bright green frog in charcoal cargo shorts with yellow hoodie and orange headphones. Preserve these exact characters and costumes and original consistent anatomy, facing RIGHT as shown. Detailed 32-bit arcade fighter PIXEL ART with bold stepped outlines, vivid contrasting cel shading, clear solid clusters and crisp highlights.\nAll eight figures are in the middle of a walking step with one planted foot on ground and one foot raised. Erect upper body. Stationary head height. NO wide stride, feet very CLOSE together, it is essential that LEGS ARE VERTICAL just under hips in all eight poses. Animate the arm swing at moderate amplitude, halfway between the references. For EACH row, four poses in order, all facing right.\n1. Mid-step. VISIBLE NEAR arm swinging slightly backward behind hip, visible NEAR leg straight directly under hip planted, darker far leg raising behind in the air with knee sharply bent, heel up.\n2. DARK FAR knee has come forward towards right, off the ground, foreleg swinging out in front, bright NEAR leg planted slightly behind. NEAR elbow has swung FORWARD just in front of ribs, AWAY hand behind body.\n3. Mid-step on OTHER foot. NEAR elbow now forward in front of their chest, dark FAR leg straight directly below hip planted. NEAR leg trailing behind, bent, raised heel.\n4. NEAR knee has come forward towards right, off the ground, foreleg swinging out in front, dark far leg planted slightly behind. NEAR arm back at their side again, away arm slightly forward.\nAll bodies facing to RIGHT. 4x2 invisible grid, drawn in sequence, same scale, professional sprite atlas for slicing in game. Each figure fully visible in its cell, generous transparent space around each, no overlaps. No FX, ground, grid, shadow, text, numbers or background. Transparent PNG.
```

</details>

#### rookWalk

Source [`art/evolution/travel/rookWalk.png`](../art/evolution/travel/rookWalk.png) · Transparent PNG

References [`art/stances/rook.png`](../art/stances/rook.png)

Packed [`assets/travel/rook.png`](../assets/travel/rook.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Generate ONE NEW sprite sheet of NINE cels of a looping side-on walk cycle. Reference image is our design reference ONLY. Draw a NEW set of 9 sequential subtly different frames of this character WALKING towards the RIGHT with a clear walking gait. Strict square 3 BY 3 grid (3 rows and 3 columns) of isolated full body figures.
ROOK, a massive muscular anthropomorphic white Bengal tiger martial artist with feline tiger head and black stripes, white fur with pale blue shadows, short pointy tiger ears and golden eyes. Bare powerful chest, massive clawed paws with red prayer beads on wrists, red waist sash, oversized billowing cobalt blue martial arts pants, bare tiger feet. Feral, regal presence. Brawler stance.
Prowling low and predatory upright on TWO feet, arms reaching forward with curved claws, tiger tail swaying and knees bent. Feline rolling shoulders. No tall straightening.
One complete rhythmic WALK cycle, walking to the right in place like a treadmill. Classic professional animator CONTACT, DOWN, PASS, UP pattern. Feet visibly walk, no attacks or running. Back foot lifts off the ground and swings past planted foot, then front heel lands. Alternate legs. Keep the upper body in a consistent pose, same height and pivot. Read left to right, top to bottom.
Top row: 1 contact with NEAR LEG extended to right, heel just touching ground, far foot well behind, feet apart; 2 weight goes onto near leg, trailing foot starting to lift, stance narrows; 3 legs overlap in passing position, far knee bent, feet CLOSE TOGETHER.
Middle row: 4 far leg swinging forward while near foot moves back under body; 5 opposite contact position with FAR LEG extended to right, near leg reaching back to left BEHIND, feet wide apart; 6 weight goes onto far leg as near heel lifts, slightly narrowed stance.
Bottom row: 7 passing pose with legs overlapping, NEAR knee bent and lifted, feet CLOSE TOGETHER; 8 near foot starting to extend forward past planted foot; 9 return to frame 1 stride with legs apart.
Art: precision hand-pixelled hard stepped cel shaded pixel art, bold black contours, arcade fighter art matching reference style. Identical right-facing side view, face, head size, costume and anatomy across every frame. Clean transparent PNG with exactly NINE separated silhouettes with generous gutters each inside a same-size cell, align soles to bottom of each cell, zero overlap or clipping of hair or toes. No lettering, no FX, motion lines, floor shadows, background or grid marks.
```

</details>

#### strideA

Source [`art/evolution/travel/strideA.png`](../art/evolution/travel/strideA.png) · Transparent PNG

References [`art/evolution/travel/kairoWalk.png`](../art/evolution/travel/kairoWalk.png) · [`art/evolution/travel/zuriWalk.png`](../art/evolution/travel/zuriWalk.png)

Packed [`assets/travel/kairo.png`](../assets/travel/kairo.png) · [`assets/travel/zuri.png`](../assets/travel/zuri.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Our uploaded transparent sheets show the first half of a WALK CYCLE with the same leg too far forward. Create the missing opposite-leg frames for our side-view 1990s arcade fighter. Single 2:1 wide landscape transparent PNG sprite sheet. EXACTLY two rows of four poses EACH, eight sprites total. Full figures all unarmed and facing RIGHT. Preserve the character identities, shape language, detail and costume. Keep strong bold inky outlines, high-contrast cel shading in stepped colors, game-ready pixel art in the same style as the two references. Transparent gaps. Top row four cels of the red dragon in scarlet jacket with red sneakers. The WHITE STRIPE on the visible pants leg must trail back diagonally to the LEFT in the first two frames. Lower row four cels of the violet-haired dancer. The YELLOW STRIPE goes back diagonally to LEFT in first two frames.
IMPORTANT reference shows wrong foot! In all poses the brightly lit near leg (their own right leg, visible to us) MUST reach BEHIND the fighter toward the LEFT of the image, and the darker far leg is IN FRONT of them stepping toward the right side of image. Swap which arm leads too! Bring the near arm FORWARD towards RIGHT, elbow bent, far arm tucked BACK. Keep the same heights. NO mirroring heads! Faces facing RIGHT as before.
Frame order, separately in EACH OF THE TWO rows: (1) big open stride with shadowed far foot on right, bright near foot way back left. (2) weight on dark front foot with bright heel raising far behind. (3) passing pose, body is vertical, far leg straight on ground, NEAR knee flexed and shoe kicking back towards left. (4) near knee raised forward about to step. All heads face RIGHT. Leave ample space around each sprite, all parts fully visible. No FX, letters, ground, or shadow, no gridlines, no scenery. Full bodies only.
```

</details>

#### strideB

Source [`art/evolution/travel/strideB.png`](../art/evolution/travel/strideB.png) · Transparent PNG

References [`art/evolution/travel/rookWalk.png`](../art/evolution/travel/rookWalk.png) · [`art/evolution/travel/brassWalk.png`](../art/evolution/travel/brassWalk.png)

Packed [`assets/travel/rook.png`](../assets/travel/rook.png) · [`assets/travel/brass.png`](../assets/travel/brass.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Our uploaded transparent sheets show the first half of a WALK CYCLE with the same leg too far forward. Create the missing opposite-leg frames for our side-view 1990s arcade fighter. Single 2:1 wide landscape transparent PNG sprite sheet. EXACTLY two rows of four poses EACH, eight sprites total. Full figures all unarmed and facing RIGHT. Preserve the character identities, shape language, detail and costume. Keep strong bold inky outlines, high-contrast cel shading in stepped colors, game-ready pixel art in the same style as the two references. Transparent gaps. Top row four cels of the white tiger in blue pants with a red sash, wrist beads. Lower row four cels of the massive yellow robot with the blue circular power core.
IMPORTANT reference shows wrong foot! In all poses the brightly lit near leg (their own right leg, visible to us) MUST reach BEHIND the fighter toward the LEFT of the image, and the darker far leg is IN FRONT of them stepping toward the right side of image. Swap which arm leads too! Bring the near arm FORWARD towards RIGHT, elbow bent, far arm tucked BACK. Keep the same heights. NO mirroring heads! Faces facing RIGHT as before.
Frame order, separately in EACH OF THE TWO rows: (1) big open stride with shadowed far foot on right, bright near foot way back left. (2) weight on dark front foot with bright heel raising far behind. (3) passing pose, body is vertical, far leg straight on ground, NEAR knee flexed and shoe kicking back towards left. (4) near knee raised forward about to step. All heads face RIGHT. Leave ample space around each sprite, all parts fully visible. No FX, letters, ground, or shadow, no gridlines, no scenery. Full bodies only.
```

</details>

#### strideC

Source [`art/evolution/travel/strideC.png`](../art/evolution/travel/strideC.png) · Transparent PNG

References [`art/evolution/travel/akariWalk.png`](../art/evolution/travel/akariWalk.png) · [`art/evolution/travel/voltWalk.png`](../art/evolution/travel/voltWalk.png)

Packed [`assets/travel/akari.png`](../assets/travel/akari.png) · [`assets/travel/volt.png`](../assets/travel/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Our uploaded transparent sheets show the first half of a WALK CYCLE with the same leg too far forward. Create the missing opposite-leg frames for our side-view 1990s arcade fighter. Single 2:1 wide landscape transparent PNG sprite sheet. EXACTLY two rows of four poses EACH, eight sprites total. Full figures all unarmed and facing RIGHT. Preserve the character identities, shape language, detail and costume. Keep strong bold inky outlines, high-contrast cel shading in stepped colors, game-ready pixel art in the same style as the two references. Transparent gaps. Top row four cels of the red hakama pants girl with large bow and white sleeves. Lower row four cels of our small electric frog with orange headphones and black shorts.
IMPORTANT reference shows wrong foot! In all poses the brightly lit near leg (their own right leg, visible to us) MUST reach BEHIND the fighter toward the LEFT of the image, and the darker far leg is IN FRONT of them stepping toward the right side of image. Swap which arm leads too! Bring the near arm FORWARD towards RIGHT, elbow bent, far arm tucked BACK. Keep the same heights. NO mirroring heads! Faces facing RIGHT as before.
Frame order, separately in EACH OF THE TWO rows: (1) big open stride with shadowed far foot on right, bright near foot way back left. (2) weight on dark front foot with bright heel raising far behind. (3) passing pose, body is vertical, far leg straight on ground, NEAR knee flexed and shoe kicking back towards left. (4) near knee raised forward about to step. All heads face RIGHT. Leave ample space around each sprite, all parts fully visible. No FX, letters, ground, or shadow, no gridlines, no scenery. Full bodies only.
```

</details>

#### voltWalk

Source [`art/evolution/travel/voltWalk.png`](../art/evolution/travel/voltWalk.png) · Transparent PNG

References [`art/evolution/fighters/volt0.png`](../art/evolution/fighters/volt0.png)

Packed [`assets/travel/volt.png`](../assets/travel/volt.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Generate ONE NEW sprite sheet of NINE cels of a looping side-on walk cycle. Reference image is our design reference ONLY. Draw a NEW set of 9 sequential subtly different frames of this character WALKING towards the RIGHT with a clear walking gait. Strict square 3 BY 3 grid (3 rows and 3 columns) of isolated full body figures.
VOLT the lightning tree frog, exuberant athletic spring-legged anthropomorphic FROG. Big broad lime-green frog head, enormous two prominent round gold eyes with black horizontal pupils bulging above his head, wide mischievous amphibian grin, two vivid black cheek stripes, lemon colored chin. Chunky orange headphones over his cheeks, no hat, no hair. Lime skin, thick muscular frog thighs, very long slim lower legs, round orange-tipped webbed fingers. Open sleeveless electric yellow-green hoodie over charcoal tank, loose dark charcoal knee-length cargo shorts, orange wristbands and chunky lime high-top sneakers with orange soles. Playful breakdancer energy, clearly a frog.
Funky low crouched strut on strong springy frog legs, toes pointed, bouncy swagger, arms held low for balance. Deeply bent knees throughout.
One complete rhythmic WALK cycle, walking to the right in place like a treadmill. Classic professional animator CONTACT, DOWN, PASS, UP pattern. Feet visibly walk, no attacks or running. Back foot lifts off the ground and swings past planted foot, then front heel lands. Alternate legs. Keep the upper body in a consistent pose, same height and pivot. Read left to right, top to bottom.
Top row: 1 contact with NEAR LEG extended to right, heel just touching ground, far foot well behind, feet apart; 2 weight goes onto near leg, trailing foot starting to lift, stance narrows; 3 legs overlap in passing position, far knee bent, feet CLOSE TOGETHER.
Middle row: 4 far leg swinging forward while near foot moves back under body; 5 opposite contact position with FAR LEG extended to right, near leg reaching back to left BEHIND, feet wide apart; 6 weight goes onto far leg as near heel lifts, slightly narrowed stance.
Bottom row: 7 passing pose with legs overlapping, NEAR knee bent and lifted, feet CLOSE TOGETHER; 8 near foot starting to extend forward past planted foot; 9 return to frame 1 stride with legs apart.
Art: precision hand-pixelled hard stepped cel shaded pixel art, bold black contours, arcade fighter art matching reference style. Identical right-facing side view, face, head size, costume and anatomy across every frame. Clean transparent PNG with exactly NINE separated silhouettes with generous gutters each inside a same-size cell, align soles to bottom of each cell, zero overlap or clipping of hair or toes. No lettering, no FX, motion lines, floor shadows, background or grid marks.
```

</details>

#### zuriWalk

Source [`art/evolution/travel/zuriWalk.png`](../art/evolution/travel/zuriWalk.png) · Transparent PNG

References [`art/stances/zuri.png`](../art/stances/zuri.png)

Packed [`assets/travel/zuri.png`](../assets/travel/zuri.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Generate ONE NEW sprite sheet of NINE cels of a looping side-on walk cycle. Reference image is our design reference ONLY. Draw a NEW set of 9 sequential subtly different frames of this character WALKING towards the RIGHT with a clear walking gait. Strict square 3 BY 3 grid (3 rows and 3 columns) of isolated full body figures.
ZURI, adult Black woman capoeira dancer and kickboxer with deep brown skin, huge wild round violet afro with yellow headband, golden hoop earrings, vibrant yellow sleeveless athletic crop top, fingerless gloves with yellow wrist wraps, flowing bright purple flared capoeira pants with yellow stripe and high-top yellow and white trainers. Agile, fierce and dance-like.
Light capoeira skip in a bent-knee dance guard, one forearm across chest, opposite arm low. Afro trailing as her weight transfers from foot to foot.
One complete rhythmic WALK cycle, walking to the right in place like a treadmill. Classic professional animator CONTACT, DOWN, PASS, UP pattern. Feet visibly walk, no attacks or running. Back foot lifts off the ground and swings past planted foot, then front heel lands. Alternate legs. Keep the upper body in a consistent pose, same height and pivot. Read left to right, top to bottom.
Top row: 1 contact with NEAR LEG extended to right, heel just touching ground, far foot well behind, feet apart; 2 weight goes onto near leg, trailing foot starting to lift, stance narrows; 3 legs overlap in passing position, far knee bent, feet CLOSE TOGETHER.
Middle row: 4 far leg swinging forward while near foot moves back under body; 5 opposite contact position with FAR LEG extended to right, near leg reaching back to left BEHIND, feet wide apart; 6 weight goes onto far leg as near heel lifts, slightly narrowed stance.
Bottom row: 7 passing pose with legs overlapping, NEAR knee bent and lifted, feet CLOSE TOGETHER; 8 near foot starting to extend forward past planted foot; 9 return to frame 1 stride with legs apart.
Art: precision hand-pixelled hard stepped cel shaded pixel art, bold black contours, arcade fighter art matching reference style. Identical right-facing side view, face, head size, costume and anatomy across every frame. Clean transparent PNG with exactly NINE separated silhouettes with generous gutters each inside a same-size cell, align soles to bottom of each cell, zero overlap or clipping of hair or toes. No lettering, no FX, motion lines, floor shadows, background or grid marks.
```

</details>

### Signature attacks

#### volcano

Source [`art/evolution/effects/volcano.png`](../art/evolution/effects/volcano.png) · Transparent PNG

Packed [`assets/signatures.png`](../assets/signatures.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Asset for an original 2D arcade fighting game: a transparent wide 2:1 pixel art animation sprite sheet. STRICT grid exactly FOUR COLUMNS by TWO ROWS: 8 individual sprites. DO NOT draw grid lines. Each row is the 4 sequential cels of ONE magic effect at the same scale and consistent design. Spectacular 1990s 32-bit fighting game chunky PIXEL ART: dark outlines, crisp visible hard-edged square pixel clusters, 6 colors of cel shading per effect stepping to white-hot highlights, forceful graphic shapes, like a master pixel artist designed these at 100 pixels square and enlarged using nearest neighbor.
TOP ROW from left to right: A roaring dragon head formed entirely of living fire, side view facing RIGHT. Red outline, scarlet, electric orange, golden yellow and ivory, two white horns and a bright fiery eye. Isolated head with sweeping flame mane trailing to LEFT. Open jaws face right (a powerful beam will emit from its mouth in game, do NOT draw the beam). 4-frame loop, the jaws open with the roar and the mane races backwards, crest lifts, fiery highlights chase from nose to horns, cinders fly off.
BOTTOM ROW from left to right: An angry billowing thundercloud with two wide, stylized glowing yellow frog eyes on the top. Puffy, WIDE storm cloud. A deep midnight purple outline, indigo and dark teal cloud masses above a neon green, yellow, white flashing underside. Little forked lightning flickers across its belly. The cloud tumbles and lights up from inside, lightning crawls left to right across it. NO long bolts below.
Each effect must be surrounded by transparent space, at least 7% margin within each square, roughly even sizes. One WHOLE sprite in each square. No overlaps between sprites and NO CLIPPING. 4 by 2 grid, no other elements. Do not paint a background. No glow haze, no gradients, no blur, no floor shadow, no people, no words, no symbols, no letters or numbers, no labels, no borders. All original designs.
```

</details>

#### glacier

Source [`art/evolution/effects/glacier.png`](../art/evolution/effects/glacier.png) · Transparent PNG

Packed [`assets/signatures.png`](../assets/signatures.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Asset for an original 2D arcade fighting game: a transparent wide 2:1 pixel art animation sprite sheet. STRICT grid exactly FOUR COLUMNS by TWO ROWS: 8 individual sprites. DO NOT draw grid lines. Each row is the 4 sequential cels of ONE magic effect at the same scale and consistent design. Spectacular 1990s 32-bit fighting game chunky PIXEL ART: dark outlines, crisp visible hard-edged square pixel clusters, 6 colors of cel shading per effect stepping to white-hot highlights, forceful graphic shapes, like a master pixel artist designed these at 100 pixels square and enlarged using nearest neighbor.
TOP ROW from left to right: An eruption of powerful sapphire ice crystals bursting out of ground upwards. Rich ultramarine outlines, brilliant turquoise and white highlights and big clean geometric angular facets with a few cracks. 1 a small low cluster of crystals, 2 the crystals shoot upwards, 3 a magnificent fully grown asymmetrical crown of multiple overlapping skewed icicles, 4 the crystals shatter into blocky flying chunks and sparkles. No actual ground.
BOTTOM ROW from left to right: A blue ethereal roaring white tiger head of icy wind, dynamic side view facing RIGHT, trails of wind curling to the LEFT. ONLY head and curling ghost mane, no body. Deep blue stripes, ivory teeth, cobalt outline, pale blue eyes, intricate sweeping eyebrows. Four different frames in sequence. 1 appears, 2 jaws agape, 3 biting forward with a fierce snarl, 4 roaring with more wind streams.
Each effect must be surrounded by transparent space, at least 7% margin within each square, roughly even sizes. One WHOLE sprite in each square. No overlaps between sprites and NO CLIPPING. 4 by 2 grid, no other elements. Do not paint a background. No glow haze, no gradients, no blur, no floor shadow, no people, no words, no symbols, no letters or numbers, no labels, no borders. All original designs.
```

</details>

#### pistons

Source [`art/evolution/effects/pistons.png`](../art/evolution/effects/pistons.png) · Transparent PNG

Packed [`assets/signatures.png`](../assets/signatures.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Asset for an original 2D arcade fighting game: a transparent wide 2:1 pixel art animation sprite sheet. STRICT grid exactly FOUR COLUMNS by TWO ROWS: 8 individual sprites. DO NOT draw grid lines. Each row is the 4 sequential cels of ONE magic effect at the same scale and consistent design. Spectacular 1990s 32-bit fighting game chunky PIXEL ART: dark outlines, crisp visible hard-edged square pixel clusters, 6 colors of cel shading per effect stepping to white-hot highlights, forceful graphic shapes, like a master pixel artist designed these at 100 pixels square and enlarged using nearest neighbor.
TOP ROW from left to right: A single huge mechanical silver fist with four squared shiny knuckles and bright golden yellow cylindrical hydraulic wrist with hazard stripes and a glowing turquoise core. Clenched fist thrust to the RIGHT. Side view. One massive industrial robot gauntlet in each frame, dynamic extreme foreshortening, compressed hot steam trails to the LEFT. 1 retracted coils, 2 extends with streaks, 3 piston reaches maximum speed shooting steam behind it, 4 more steam blows out, fist retracts. Fist and short piston only, no arms or people.
BOTTOM ROW from left to right: A gorgeous magic energy soundwave in an elliptical spinning horizontal ring, seen at a slight angle from above, with a hollow center. Jagged tiny rising audio spectrum bars along the outer rim at varying angles. Strong plum outlines, rich violet, hot pink, saturated gold and yellow white bright edges. Crackling aura. In this 4 frame loop the sound waves flare, the peaks of the bars dance and spin in a circle and arcs pulse outward.
Each effect must be surrounded by transparent space, at least 7% margin within each square, roughly even sizes. One WHOLE sprite in each square. No overlaps between sprites and NO CLIPPING. 4 by 2 grid, no other elements. Do not paint a background. No glow haze, no gradients, no blur, no floor shadow, no people, no words, no symbols, no letters or numbers, no labels, no borders. All original designs.
```

</details>

#### eclipse

Source [`art/evolution/effects/eclipse.png`](../art/evolution/effects/eclipse.png) · Transparent PNG

Packed [`assets/signatures.png`](../assets/signatures.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Asset for an original 2D arcade fighting game: a transparent wide 2:1 pixel art animation sprite sheet. STRICT grid exactly FOUR COLUMNS by TWO ROWS: 8 individual sprites. DO NOT draw grid lines. Each row is the 4 sequential cels of ONE magic effect at the same scale and consistent design. Spectacular 1990s 32-bit fighting game chunky PIXEL ART: dark outlines, crisp visible hard-edged square pixel clusters, 6 colors of cel shading per effect stepping to white-hot highlights, forceful graphic shapes, like a master pixel artist designed these at 100 pixels square and enlarged using nearest neighbor.
TOP ROW from left to right: A gorgeous flying origami crane in a single folded piece of enchanted paper, with beautiful geometric paper feather shapes. Flying to RIGHT. Powerful red ink outline, ruby, vermilion, apricot, ivory and brilliant white. Pink sakura petals swirl behind the paper bird. Frame 1 wings raised in a V, frame 2 wings level, frame 3 wings sweeping down, frame 4 wings back up, creased paper wings fold on the upstroke.
BOTTOM ROW from left to right: A cosmic black hole made of swirling spirals of violent energy, luminous jagged purple outer rim sweeping IN toward a hollow black center with a very thin white inner rim. Deep purple outline, violet, saturated magenta, shining hot pink, white. Tiny starbursts, chunks of cosmic rock. Front view, virtually ROUND. 4 animation frames of the same portal rotating in a vortex, bright purple plasma flaring up into sweeping tendrils and sweeping clockwise.
Each effect must be surrounded by transparent space, at least 7% margin within each square, roughly even sizes. One WHOLE sprite in each square. No overlaps between sprites and NO CLIPPING. 4 by 2 grid, no other elements. Do not paint a background. No glow haze, no gradients, no blur, no floor shadow, no people, no words, no symbols, no letters or numbers, no labels, no borders. All original designs.
```

</details>

### Visitors and wildlife

#### skywhale

Source [`art/evolution/creatures/skywhale.png`](../art/evolution/creatures/skywhale.png) · Transparent PNG

References [`art/evolution/creatures/skywhaleRef.png`](../art/evolution/creatures/skywhaleRef.png)

Packed [`assets/creatures/skywhale.png`](../assets/creatures/skywhale.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. A transparent, square 3 BY 3 pixel-art animation sprite sheet of ONE creature for an original arcade fighter stage. Exactly THREE equal height rows each with THREE equal square cells in reading order. Exactly 9 full body figures. The attached image is OUR original creature design reference. Use vivid shaded 32-bit pixel art, spectacular cel shading and opulent detailed jewel tones with fine crisp dark outlines matching it. A majestic white celestial humpback whale, curved ivory flanks and sky blue and gold filigree like reference. Same elongated whale, same size, same volume, identity and markings in every frame. Head ALWAYS pointing slightly upward toward the RIGHT EDGE. Lateral view of a believable whale swimming stroke. Torso and eye position remain nearly stationary on the same horizontal axis, and all the animation is in the spine, flukes and slender pectoral fins. The horizontal two-lobed flukes move vertically. Row 1 left to right: 1 flukes at the TOP, curled sharply up, flippers reaching down, as reference; 2 tail just beginning to lower; 3 tail angled gently upward. Row 2: 4 tail STRETCHED LEVEL horizontally trailing behind to left; 5 spine curving DOWN, flippers sweeping behind; 6 tail flukes at LOWEST point FAR BELOW its head, ribcage high, flippers swept up. Row 3: 7 tail still bent down but beginning to rise; 8 nearly level flukes with pectoral fins extending outward; 9 tail bent back upward near its starting position. Clearly distinct key poses. No splashes or particles.
Very important: exact 3 by 3 regular grid. Fit each single full creature INSIDE its own cell at identical scale leaving generous space around each silhouette. WHOLLY isolated silhouettes, clean alpha transparency. No clipping tails, no overlaps. All facing RIGHT, one consistent design. No shadows or extra objects, no ghosts, no backgrounds, text, numbers, or grid lines.
```

</details>

#### flukes

Source [`art/evolution/creatures/flukes.png`](../art/evolution/creatures/flukes.png) · Transparent PNG

References [`art/evolution/creatures/skywhale.png`](../art/evolution/creatures/skywhale.png)

Packed [`assets/creatures/flukes.png`](../assets/creatures/flukes.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. The reference shows the main animation keys of our game’s flying humpback whale. Make the missing in-between frames for the lower half of its tail stroke. New fully TRANSPARENT SQUARE sprite sheet of EXACTLY THREE ROWS of THREE whales, 9 sprites total, no grid lines. Each image centered in one square cell. Keep the same exact elegant whale with white ridged belly, ivory skin, blue and gold filigree, fine indigo outlines and turquoise jewels, lush detailed arcade pixel art. Eyes, nose and head should stay in the same position, always facing RIGHT as in the reference. Whole body fully visible from fluke to nose. Each of these frames the same scale and length. Each tail is behind to LEFT, NEVER UPWARD.\nTOP ROW: THREE in-between poses with the tail FLUKES LEVEL and trailing to the left or slightly downward. Nose points slightly up, tail is just below centerline, flippers reaching back and down at first, then tucking up.\nMIDDLE ROW: THREE in-between poses with tail flukes angled down slightly below belly. JUST HALFWAY downward, halfway between a straight horizontal tail and a curled down one. From left to right each tail becomes more curved downward. Belly rolls, pectoral fins fold closer to body.\nBOTTOM ROW: THREE frames from the whale gliding forward as it completes an upstroke. Tail initially low, sweeps back and levels out. The far flipper spreads out, near flipper sweeps forward.\nMatch reference accurately. 9 figures total. Side view, gorgeous distinct animation cels. No backgrounds, no bubbles, no motion lines, no floor, no gaps in anatomy, no lettering, no cropping, no overlap or touching between whales. 3x3 invisible grid with generous gaps on all sides.
```

</details>

#### shark

Source [`art/evolution/creatures/shark.png`](../art/evolution/creatures/shark.png) · Transparent PNG

References [`art/evolution/creatures/sharkRef.png`](../art/evolution/creatures/sharkRef.png)

Packed [`assets/creatures/shark.png`](../assets/creatures/shark.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. A transparent, square 3 BY 3 pixel-art animation sprite sheet of ONE creature for an original arcade fighter stage. Exactly THREE equal height rows each with THREE equal square cells in reading order. Exactly 9 full body figures. The attached image is OUR original creature design reference. Use vivid shaded 32-bit pixel art, spectacular cel shading and opulent detailed jewel tones with fine crisp dark outlines matching it. The same large peaceful blue-green spotted whale shark and stripe pattern as the reference. A natural horizontal side to side caudal sweep. Head always at RIGHT, body and eye remain in place with very subtle yaw as the gill slits open. Rows are successive poses of ONE swimming cycle. Top row: caudal fin sweeps toward the viewer, from a fully extended profile on the left through a quarter turn to a large side bend with the tail visible closer to the viewer and foreshortened, the visible pectoral fin tipping up. Middle row: fin sweeps back through a straight silhouette to the far side, pectoral fin tips lower, change the curvature of the caudal peduncle and the tilt of the back fin. Bottom row: tail bent to the far side away from the viewer then sweeping back. Vary how much of the tail and its dark or light surface we see and how the body undulates, suit an actual swimming animation. No bubbles, no trails.
Very important: exact 3 by 3 regular grid. Fit each single full creature INSIDE its own cell at identical scale leaving generous space around each silhouette. WHOLLY isolated silhouettes, clean alpha transparency. No clipping tails, no overlaps. All facing RIGHT, one consistent design. No shadows or extra objects, no ghosts, no backgrounds, text, numbers, or grid lines.
```

</details>

#### fox

Source [`art/evolution/creatures/fox.png`](../art/evolution/creatures/fox.png) · Transparent PNG

References [`art/evolution/creatures/foxRef.png`](../art/evolution/creatures/foxRef.png)

Packed [`assets/creatures/fox.png`](../assets/creatures/fox.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. A transparent, square 3 BY 3 pixel-art animation sprite sheet of ONE creature for an original arcade fighter stage. Exactly THREE equal height rows each with THREE equal square cells in reading order. Exactly 9 full body figures. The attached image is OUR original creature design reference. Use vivid shaded 32-bit pixel art, spectacular cel shading and opulent detailed jewel tones with fine crisp dark outlines matching it. Entirely original small three-tailed lunar fox guardian from our shrine, a quadruped with silky pale white fur, huge THREE white plume tails, ultramarine crescent markings on the flanks and tails, golden ear tips and a little golden collar bell, pale blue shadows and violet paws. Use reference for style only. No red markings, no objects on its back. Side view of the same fox facing RIGHT, feet on same baseline, faces always clear. Top row 1 seated looking up, 2 seated head turned to observer with perked ears, 3 crouching propped on both forelegs preparing to spring. Middle row 4 pushing off, 5 stretched horizontal mid leap legs outstretched like a leaping fox, 6 forepaws touching down hind legs extended. Bottom row 7 gathering hind feet up close under belly, 8 standing proudly on all fours with ears up, 9 sitting down head tipped and eyes closed. All have three billowing fluffy tails with differing arcs in each frame. All face right.
Very important: exact 3 by 3 regular grid. Fit each single full creature INSIDE its own cell at identical scale leaving generous space around each silhouette. WHOLLY isolated silhouettes, clean alpha transparency. No clipping tails, no overlaps. All facing RIGHT, one consistent design. No shadows or extra objects, no ghosts, no backgrounds, text, numbers, or grid lines.
```

</details>

#### tide

Source [`art/evolution/creatures/tide.png`](../art/evolution/creatures/tide.png) · Transparent PNG

References [`art/evolution/creatures/koiRef.png`](../art/evolution/creatures/koiRef.png) · [`art/evolution/creatures/anglerRef.png`](../art/evolution/creatures/anglerRef.png)

Packed [`assets/creatures/tide.png`](../assets/creatures/tide.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Draw an ORIGINAL 2D pixel-art animation sprite sheet for an arcade action game. Use the two supplied designs as models. Transparent PNG, 2:1 landscape orientation, in a REGULAR GRID, 4 columns and 2 rows. EXACTLY EIGHT separate full-body sprite cels. Beautiful, detailed 32-bit arcade pixel art, crisp dark contours, clean cel shading. Image has a TRANSPARENT background. Leave generous fully transparent padding between all sprites even tail tips. Never clip a fin, hand or foot. No labels, borders, numbers, text, ground, scenery, shadow or extra props. Don't include motion lines, water, drops or sparkles in the gaps. Keep each character facing its original direction, same size and markings. Draw in-between poses for natural motion. No stretched copies. Clear differences in posture in EVERY cel. Each of the two rows is a separate four-frame animation.
TOP row four drawings of the FIRST image only. A freely swimming elegant orange and white koi with flowing gold edged fins FACING RIGHT. Straight swimming pivot at the eye. 1 tail swooping high, 2 tail flows behind curling upward, 3 tail sweeps flat and bends, 4 entire tail trailing softly downward with the near fin raised.
BOTTOM row four drawings of the SECOND image only. The luminescent dark purple angler fish, FACING RIGHT. Flapping tail and jaw opening. 1 tightly closed mouth, fan tail tipped high. 2 mouth slightly open, fin back, tail folds. 3 mouth open more and dorsal fin erect, tail level. 4 huge gaping mouth with yellow eye, tail flicking down.
Output exactly 4 sprites per row, every character fully separated, consistent size, all transparent gaps, no grids.
```

</details>

#### reefDance

Source [`art/evolution/creatures/reefDance.png`](../art/evolution/creatures/reefDance.png) · Transparent PNG

References [`art/evolution/creatures/rayRef.png`](../art/evolution/creatures/rayRef.png) · [`art/evolution/creatures/jellyRef.png`](../art/evolution/creatures/jellyRef.png)

Packed [`assets/creatures/reefDance.png`](../assets/creatures/reefDance.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Draw an ORIGINAL 2D pixel-art animation sprite sheet for an arcade action game. Use the two supplied designs as models. Transparent PNG, 2:1 landscape orientation, in a REGULAR GRID, 4 columns and 2 rows. EXACTLY EIGHT separate full-body sprite cels. Beautiful, detailed 32-bit arcade pixel art, crisp dark contours, clean cel shading. Image has a TRANSPARENT background. Leave generous fully transparent padding between all sprites even tail tips. Never clip a fin, hand or foot. No labels, borders, numbers, text, ground, scenery, shadow or extra props. Don't include motion lines, water, drops or sparkles in the gaps. Keep each character facing its original direction, same size and markings. Draw in-between poses for natural motion. No stretched copies. Clear differences in posture in EVERY cel. Each of the two rows is a separate four-frame animation.
TOP row four drawings of the FIRST image only. Manta ray facing right, upturned fin stroke. Highly visible different wing postures, airy and graceful. 1 both triangular wing-fins extended high up. 2 fins halfway up. 3 fins level. 4 fins sweep strongly DOWNWARDS, descending back toward tail. Keep central eye line stable.
BOTTOM row four drawings of the SECOND image only. Pulsing jellyfish with translucent luminous pink, cyan and purple striped bell and dangling tendrils. 1 open broad umbrella, tendrils flowing left. 2 lowering the rim halfway. 3 narrowing rim toward the center. 4 fully contracted into tall narrow cylinder with gathered tendrils trailing straight down.
Output exactly 4 sprites per row, every character fully separated, consistent size, all transparent gaps, no grids.
```

</details>

#### abyssDance

Source [`art/evolution/creatures/abyssDance.png`](../art/evolution/creatures/abyssDance.png) · Transparent PNG

References [`art/evolution/creatures/octopusRef.png`](../art/evolution/creatures/octopusRef.png) · [`art/evolution/creatures/krakenRef.png`](../art/evolution/creatures/krakenRef.png)

Packed [`assets/creatures/abyssDance.png`](../assets/creatures/abyssDance.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Draw an ORIGINAL 2D pixel-art animation sprite sheet for an arcade action game. Use the two supplied designs as models. Transparent PNG, 2:1 landscape orientation, in a REGULAR GRID, 4 columns and 2 rows. EXACTLY EIGHT separate full-body sprite cels. Beautiful, detailed 32-bit arcade pixel art, crisp dark contours, clean cel shading. Image has a TRANSPARENT background. Leave generous fully transparent padding between all sprites even tail tips. Never clip a fin, hand or foot. No labels, borders, numbers, text, ground, scenery, shadow or extra props. Don't include motion lines, water, drops or sparkles in the gaps. Keep each character facing its original direction, same size and markings. Draw in-between poses for natural motion. No stretched copies. Clear differences in posture in EVERY cel. Each of the two rows is a separate four-frame animation.
TOP row four drawings of the FIRST image only. Friendly pink octopus swimming right, animating its many arms in a billowing breast stroke. 1 arms curled up. 2 arms open wide. 3 arms curved downward. 4 arms gathered under, head taller, fully blinking.
BOTTOM row four drawings of the SECOND image only. Giant stern violet octopus head with blue glowing diamond spots and curled beard tentacles, facing the viewer. 1 wide threatening golden eyes, tentacles curved upwards. 2 eyes half closed as tentacles relax. 3 eyes fully closed, tentacles uncurling. 4 eyes fully open, bright glowing cyan pupils and angry tentacles flared wide.
Output exactly 4 sprites per row, every character fully separated, consistent size, all transparent gaps, no grids.
```

</details>

#### visitors

Source [`art/evolution/creatures/visitors.png`](../art/evolution/creatures/visitors.png) · Transparent PNG

References [`art/evolution/creatures/cosmoRef.png`](../art/evolution/creatures/cosmoRef.png) · [`art/evolution/creatures/welderRef.png`](../art/evolution/creatures/welderRef.png)

Packed [`assets/creatures/visitors.png`](../assets/creatures/visitors.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Draw an ORIGINAL 2D pixel-art animation sprite sheet for an arcade action game. Use the two supplied designs as models. Transparent PNG, 2:1 landscape orientation, in a REGULAR GRID, 4 columns and 2 rows. EXACTLY EIGHT separate full-body sprite cels. Beautiful, detailed 32-bit arcade pixel art, crisp dark contours, clean cel shading. Image has a TRANSPARENT background. Leave generous fully transparent padding between all sprites even tail tips. Never clip a fin, hand or foot. No labels, borders, numbers, text, ground, scenery, shadow or extra props. Don't include motion lines, water, drops or sparkles in the gaps. Keep each character facing its original direction, same size and markings. Draw in-between poses for natural motion. No stretched copies. Clear differences in posture in EVERY cel. Each of the two rows is a separate four-frame animation.
TOP row four drawings of the FIRST image only. Happy white cat in bubble spacesuit floating, waving towards us with a paw. 1 paw high up, legs slightly apart. 2 paw waving sideways, first leg straight. 3 paw lower, other leg kicking up. 4 paw at chest, eyes blink, knees tucked, tail curled up.
BOTTOM row four drawings of the SECOND image only. Tiny round industrial construction robot with a friendly black screen face showing two turquoise dot eyes, holding a small red triangular flag with one hand. 1 robot waves the flag ABOVE head, wide open face. 2 waving flag at head level, flag cloth fluttering. 3 flag almost horizontal to its right, happy eye lights. 4 arms lowered and dips head, eyes blink into flat lines, flag hanging down.
Output exactly 4 sprites per row, every character fully separated, consistent size, all transparent gaps, no grids.
```

</details>

#### crew

Source [`art/evolution/creatures/crew.png`](../art/evolution/creatures/crew.png) · Transparent PNG

References [`art/evolution/creatures/luckyRef.png`](../art/evolution/creatures/luckyRef.png) · [`art/evolution/creatures/mechanicRef.png`](../art/evolution/creatures/mechanicRef.png)

Packed [`assets/creatures/crew.png`](../assets/creatures/crew.png)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Draw an ORIGINAL 2D pixel-art animation sprite sheet for an arcade action game. Use the two supplied designs as models. Transparent PNG, 2:1 landscape orientation, in a REGULAR GRID, 4 columns and 2 rows. EXACTLY EIGHT separate full-body sprite cels. Beautiful, detailed 32-bit arcade pixel art, crisp dark contours, clean cel shading. Image has a TRANSPARENT background. Leave generous fully transparent padding between all sprites even tail tips. Never clip a fin, hand or foot. No labels, borders, numbers, text, ground, scenery, shadow or extra props. Don't include motion lines, water, drops or sparkles in the gaps. Keep each character facing its original direction, same size and markings. Draw in-between poses for natural motion. No stretched copies. Clear differences in posture in EVERY cel. Each of the two rows is a separate four-frame animation.
TOP row four drawings of the FIRST image only. The seated little orange tabby cat superhero with bright red cape and shiny gold bell. One paw raised. 1 waving paw stretched HIGH and cape billowing up. 2 waving paw extended forward and cape flowing straight back. 3 waving paw at cheek height, eyes open and cape low. 4 paw across chest and eyes open, tail flicking back up.
BOTTOM row four drawings of the SECOND image only. Little cartoon monkey mechanic wearing goggles and a red scarf, seated with a joyful expression. Holds a small silver wrench. 1 waving hands high overhead with eyes closed. 2 waving one hand left, other hand holds wrench overhead. 3 lowering wrench near face, eyes open. 4 open eyes, hands and wrench lowered over knees, tail moving.
Output exactly 4 sprites per row, every character fully separated, consistent size, all transparent gaps, no grids.
```

</details>

### Orbit Break textures

#### dustlane

Source [`art/evolution/orbit/dustlane.png`](../art/evolution/orbit/dustlane.png) · Opaque PNG

Packed [`assets/orbit/dustlane.webp`](../assets/orbit/dustlane.webp)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Original seamless open space environment texture in a wide 2:1 landscape for a high-end Japanese arcade pixel-art game. No foreground at all, no planets, no sun, no ships, no gate, no ground, no horizon. ONLY a deep navy black starfield with a bright dusty Milky Way nebula, diagonal sweeping ribbon of violet rose and neon turquoise gas with midnight indigo shadows, from just above bottom LEFT toward upper RIGHT of the wide sky. Beautiful intricate glowing strands and fine clusters, thin bright filaments, tiny point-like jewel stars. Texture has plenty of dark negative space framing the central ribbon. Strong pixel-cluster details and saturated colors, space-opera, high quality hand-painted cel art at the scale of 32-bit pixel art. Some open dark navy space along both left and right edges for tiling. No text, letters, numerals, lines, labels, borders or interface.
```

</details>

#### pelagos

Source [`art/evolution/orbit/pelagos.png`](../art/evolution/orbit/pelagos.png) · Opaque PNG

Packed [`assets/orbit/pelagos.webp`](../assets/orbit/pelagos.webp)

<details>
<summary>Final prompt</summary>

```text
Use case: stylized-concept. Painted video-game planet ALBEDO TEXTURE MAP in landscape 2:1 EQUIRECTANGULAR flat unrolled projection, for wrapping onto a 3D sphere. THE ENTIRE RECTANGULAR IMAGE IS A FLAT ATLAS OF AN OCEANIC SCIFI WORLD. No spherical shape, no curvature, no atmosphere, no stars, no outer space. All edges must extend to the edge of the frame, top and bottom are polar ice, seamless at left and right edges. Very detailed stylized 32-bit pixel game illustration with crisp clusters. A midnight ocean world with fantastic islands, rugged continental coastlines, tropical turquoise reefs, bright ultramarine blue seas occupying 70 percent, dramatic violet and periwinkle mountainous land, threadlike networks of glowing warm orange and golden city lights, extensive white fluffy spiral storm cloud formations streaming across the equator. Saturated, cleanly separated cel-shaded pixel textures. Strong contrast, even lighting, no vignette, no sun, no directional shadow of a planet. No map grid of any kind. No text, labels, arrows or interface.
```

</details>
