# Hyper art

I used the built-in imagegen tool in generate mode with transparency to make [the original art](hypers.png). [The sprite packer](../../tools/hyper-atlas.cjs) converts each drawing to a hard-edged, indexed arcade cel for [the in-game sheet](../../assets/hypers.png). The game renders moving parts, ribbons, weather, impacts and distortions on its 640 × 360 action plane.

## Generation prompt

An original arcade game sprite atlas, precisely a four-column by four-row grid of 16 distinct isolated FULL COLOR pixel art sprites. Square image, equal square cells, centered object inside each cell, 12% empty padding around every shape. Entirely transparent empty background. No grid lines, panels, words, text, numerals, shadows outside the silhouettes, no glows outside the shapes. Unify as extravagant late-1990s hand-painted Japanese arcade fighting game pixel artwork at around 100px native resolution per object. Exquisite bold dark indigo outer contours, stylized faceted chunky shading, flame highlights, jewel-like polished saturated colors and intense tiny white specular pixels. Make each a legible detailed sprite that can be scaled up in a flashy super move. All original designs.

Row 1 in exact order from left to right:
1. flaming black spherical meteor with yellow lava cracks, a short crimson tail at upper left, hurtling down right.
2. Jagged triangular black volcano bursting open, gold lava pouring down steep slopes.
3. Floating diamond-shaped cyan ice prism with deep blue beveled facets.
4. Ornate vertically elongated turquoise broken ice mirror surrounded by two matching crystalline insect wings made of blades.
Row 2 in order:
1. gigantic armored yellow gold and gunmetal steam locomotive front rushing to the RIGHT, a small vivid cyan headlamp, racing three-quarter view, massive dark wheels.
2. massive industrial gilded mechanical crushing press, viewed head-on, twin chrome hydraulic plungers above, black and gold lower plate facing DOWN, chevron details.
3. Magenta neon stacked concert loudspeaker column, two gold woofers in a black casing, front view.
4. A front-facing majestic carnival mask with an intricate gold and purple feather headdress and cobalt jewels.
Row 3 in order:
1. Powerful leaping white spirit tiger with blue stripes, ferocious, whole body, paws and long tail, profile, running toward RIGHT.
2. Huge craggy midnight blue mountain summit with white snow and little ice blue rim light. Snowy mountains against transparent background.
3. Fiery red, gold and ivory folded origami dragon head with open jaws, ornate paper horns, Japanese long dragon, close-up side view facing RIGHT.
4. blooming origami lotus flower made of folded jewel-pink and ivory paper, side view, golden center.
Row 4 in order:
1. Large gothic curved magenta scythe blade, silver edge with a bright purple eye gemstone on the hilt, tip pointing RIGHT. Blade only, no long handle.
2. vertical violet magical oval dimensional portal framed with floating black amethyst shards, pitch-black center.
3. front view of circular neon lime green gold and black pinball bumper with a mint lightning bolt symbol on it.
4. Glassy round translucent electric plasma sphere with chartreuse and cyan lightning forks swirling around a bright white nucleus.

Four columns, four rows. Everything separated, no part of any sprite touching another, each aligned to exact cell center. No background, transparent alpha. This is a production game spritesheet.
