# Orbital Velocity artwork

The five original sources below were generated with the built-in OpenAI imagegen tool in generation mode for Rift Riot v09. Each entry lists the saved source, runtime texture, background setting and final prompt.

The [texture packer](../tools/velocity.cjs) creates local WebP files. Run `node tools/velocity.cjs` to repack these five or `npm run art` to rebuild the full art set. Then run `npm run build` for the portable game. The stage also uses the [earlier space paintings](stage-prompts.md) and [earth and galaxy textures](evolution-art.md).

See the [stage notes](../STAGES.md#orbit-break-in-webgl-2) and [interactive comparison](../demos/orbit.html). The [flight plan](../src/flight.js) places the vessels, gate, debris and deck. [Geometry](../src/orbit.js) and [sky shaders](../src/cosmos.js) supply the WebGL lighting and depth.

## Orbital gate

[Original PNG](../art/velocity/relay.png) · [Packed WebP](../assets/orbit/relay.webp) · Transparent background

The two counter-rotating wheels share this face. Canvas builds up the rim in layers. WebGL maps the face onto a ring with real depth.

<details>
<summary>Final generation prompt</summary>

```text
Use case: stylized-concept. Create one original game asset, an enormous futuristic circular orbital transit gate, in a square frame with true alpha transparency both outside and inside its large round hole. This is a perfectly aligned, perfectly round, orthographic front elevation of a machined sci-fi ring, viewed STRAIGHT DOWN its axis, square on, with zero tilt, as a texture for a rotating 3D object. Gate outer diameter 93 percent of image width, precisely centered. Big empty transparent central hole diameter 57 percent of width. A striking silhouette with eight short gold and pearl white wedge-shaped docking locks at regular intervals like compass points. Lock housings project slightly beyond the circumference. Concentric tracks, the broad outer ring of segmented ivory enamel armor plates with violet cel-shaded undersides, dark indigo recesses, amber hazard stripes and tiny inset runway marker lights, thin indigo engraved seams and bright highlight pixels, then a band of intricate exposed cobalt machinery, radial fins and polished bronze pipes, framed by a continuous brilliant electric turquoise luminous blue inner rim. Exactly the level of craftsmanship in a large hero sprite in a high budget 1990s Japanese sci-fi arcade game. Crisp pixel clusters, beautifully arranged ramps of color, chunky clear details, graphic dark navy ink outlines and sparkling specular edges, meticulous readable pixel-art. Flat even neutral light from the front. Clean silhouette with no haze around the object, no magical particles outside it, absolutely no motion streaks, no cast shadow. Empty transparent space outside the object and clear empty hole, no space background. No wires crossing the hole. No scenery, no stars, no ship, no words, text, symbols, logos, people, borders or interface.
```

</details>

## Gas giant

[Original PNG](../art/velocity/tempest.png) · [Packed WebP](../assets/orbit/tempest.webp) · Opaque background

The GPU samples this storm texture on a sphere. Cloud bands flow at different speeds across the surface. The Canvas sky has its own painted rings and sweeping highlights.

<details>
<summary>Final generation prompt</summary>

```text
Use case: stylized-concept. A seamless 2:1 landscape EQUIRECTANGULAR surface texture to wrap a gas giant for an original high-end pixel art space arcade game. The whole rectangular frame is a FLAT UNROLLED MAP filled to the very edges with liquid turbulent clouds of a turquoise ocean-colored gas planet. No sphere and no sky. Many winding streams of delicate bright mint, icy pale cream and luminous seafoam racing horizontally through deep oceans of aquamarine, teal, ultramarine, indigo. Jewel-like colors. Long sweeping fluid ribbons, a majestic large creamy oval swirling storm in the lower middle near 56% across, delicate filaments, smaller curls and eddies like cyclones. Clouds organized into horizontal latitudes, color changes along the latitudes, dark deeper blue slivers separate the currents. Beautiful sweeping curves and rhythm. The top and bottom of the map fade into narrow quiet bands of deeper marine blue. This is exquisite detailed 32-bit Japanese arcade pixel art, tight deliberate clusters of color, sharp stepped edges and a little dithering, no blur. Even brightness, no directional shadow, no lighting gradient. Avoid land, islands, geography, pictograms, perspective, curvature, stars, sun, moons, graphic overlays, grid, border, labels or letters. The left and right edges should tile horizontally as a texture.
```

</details>

## Flight deck

[Original PNG](../art/velocity/keel.png) · [Packed WebP](../assets/orbit/keel.webp) · Opaque background

Both renderers project the fine grooves and edge markings along the same deck. The packer prefilters the vertical dimension for the shallow viewing angle.

<details>
<summary>Final generation prompt</summary>

```text
Use case: stylized-concept. A single long rectangular sci-fi floor texture for a top-down pixel-art game. Extremely wide 3:1 landscape image. COMPLETELY FLAT top-down orthographic view, perfectly perpendicular and directly above a long horizontal orbital docking deck. The only subject, filling every last pixel of the image out to all four edges, is the upper surface of this spaceship hull. All parallel lines stay parallel. Clean luxurious high tech cel-shaded pixel art in the style of a big-budget original Japanese arcade game. Composition: middle sixty percent of the texture is a broad clear runway made of large brushed, slightly worn slate-lavender steel and titanium armor plates with chamfered corners, subtle facet highlights, restrained dark hairline seams, tiny rivets, few delicate scratches. Two narrow luminous pink chevron markings on either end of that runway pointing to center. No logo. Keep that middle track simple, unbroken and usable as a fighting surface. Along both long horizontal edges at top and bottom, highly detailed mechanical borders with exposed piping, short segments of black and orange safety diagonal hatching, dark blue ventilation grilles, segmented rows of thin brilliant turquoise luminous guidance strips, ivory and gold industrial clamps. Distinct navy outline pixels on silver blue panels, exquisite ramps and slight pixel art dithering. Maintains readable large shapes from a distance. No camera angle, no perspective, no sky or horizon or background, no people, ships, stairs, posts, barriers, pits or raised objects. No text, letters, numbers, signage, watermarks, borders or interface. No title. Flat continuous floor material tile, lit evenly.
```

</details>

## Passenger liner

[Original PNG](../art/velocity/crown.png) · [Packed WebP](../assets/orbit/crown.webp) · Transparent background

Both versions follow the same curved route. The bridge moves with the hull and four jets pulse behind the engines.

<details>
<summary>Final generation prompt</summary>

```text
Use case: stylized-concept. One single magnificent enormous and elegant interstellar passenger liner as a transparent cutout pixel art sprite for a Japanese arcade game. Wide landscape 3:1 aspect. Entire craft must be visible, horizontal side elevation facing RIGHT, side view with a hint of the rear engine bells visible at LEFT, no tilt. It fills nearly the full width, with a small empty transparent margin all around. A believable and very striking original silhouette, long and sleek, streamlined ocean liner in space. Pointed downward-curving layered bow at far right and a stepped observation tower with spires, tiny cobalt-blue glass windows and rotating radar dish halfway up the port side near the rear third. Enormous aligned turquoise glowing circular round thruster outlets on the vertical back at the extreme left. No engine trails or exterior glow. A stripe of hundreds of warm golden passenger windows below the main deck, glass-topped sky gardens, lifeboat bays, tiny navigation lights and magenta accent marks. Majestic superstructure, detailed silver pearl hull armor, navy blue underbelly, bright gold art deco trim with a sweeping wing motif along its side. Delicate pale cyan rim lighting from above, harmonious cobalt purple cel-shaded shadows underneath and epic sense of scale. Strong dark navy outline, readable large shapes at a distance, minute panel seams and meticulous tight pixel clusters, beautifully color-ramped 32-bit arcade game pixel art sprite, completely hand-crafted look. Absolutely no words, letters, marks, logos or flags. No visible people, no additional ships, no smoke, no shadows cast outside, no floor, no stars, no scenery or background, no perspective vanishing point. Transparent alpha background.
```

</details>

## Gate crossing

[Original PNG](../art/velocity/passage.png) · [Packed WebP](../assets/orbit/passage.webp) · Opaque background

Both skies use the tunnel painting to connect the sunrise to the outer rings. The two renderers animate the spiral with different techniques.

<details>
<summary>Final generation prompt</summary>

```text
Use case: stylized-concept. One thrilling original side-scrolling Japanese 32-bit arcade pixel art game background, wide 2:1, the inside of a luminous hyperspace tunnel through an interstellar nebula. Strong one-point perspective toward a small brilliant white starlight exactly at the center of the wide image. Cosmic gas filaments in huge interwoven looping spiral currents of luminous electric aqua and jewel violet, flashes of hot pink, deep midnight indigo shadows, glowing blue lightning splitting off, small starlight points stretched into radial lines of different lengths, corners swept by streamers of light. Like looking down a vast rushing twisting tunnel of pure light and plasma in space. Dynamic sweeping composition that reads clearly at small scale with broad negative spaces of midnight blue between the lights. Brilliant aperture in the middle distance, highest luminosity in the center. Beautiful crisp deliberate pixel clusters, sparkling high-contrast color ramps with a little dithering, clean shapes, lush Japanese cel-shaded sci-fi arcade art. Do not depict anything in the foreground. No planets, objects, portals made of metal, ships, people, floor, scenery, borders, typography, logos or interface. Full bleed to all edges.
```

</details>
