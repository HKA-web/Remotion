# Master Prompt Templates (`historical`)

> **Important:** Always generate **empty Layer 0 background plates** and **isolated `#00FF00` Layer 3 sprites** separately. Never bake characters, ships, route lines, or bottom subtitle text into Layer 0 plates.

## 1. Layer 0 — Clean 3D Topographic Relief Map Plate (Day) (`aspect_ratio="9:16"`)
```text
Vertical 9:16 top-down 3D shaded topographic relief map of [GEOGRAPHIC_REGION], rendered in the exact style of an ultra-detailed historical cartography strategy map plate. Intricate realistic fractal coastlines dotted with tiny coastal islands, razor-sharp hand-shaded 3D mountain ridges, deep valleys, and rugged cliffs with warm parchment-tan and olive-ochre terrain (#B59F78), crisp snow-capped peaks (#F4F7FA), and deep slate-teal ocean and river waters (#4B7282). [OPTIONAL_TERRITORY_TINT: e.g., Rich flat translucent terracotta-crimson territory wash over one region and muted forest-green or cerulean wash over the other with crisp dark-ink shoreline and border outlines]. Strictly an empty environment background plate only: NO characters, NO people, NO soldiers, NO animals, NO ships, NO text labels, NO UI, NO watermarks.
```

## 2. Layer 0 — Clean Night/Twilight 3D Relief Map Plate (`aspect_ratio="9:16"`)
```text
Vertical 9:16 top-down 3D shaded topographic relief map of [GEOGRAPHIC_REGION] at night under cool silver-blue moonlight, rendered in the exact style of an ultra-detailed historical cartography strategy map plate. Intricate realistic fractal coastlines dotted with tiny coastal islands, razor-sharp hand-shaded 3D mountain ridges and valleys with moonlit dark-parchment land, glowing silver-white snow peaks, deep navy-teal river/ocean waters, and crisp dark-ink shoreline outlines. Strictly an empty environment background plate only: NO characters, NO people, NO soldiers, NO animals, NO ships, NO text labels, NO UI, NO watermarks.
```

## 3. Layer 0 — Clean 2.5D Ground-Level Diorama Plate (Mode B) (`aspect_ratio="9:16"`)
```text
Vertical 9:16 2.5D ground-level historical environment background plate of [ENVIRONMENT_DESCRIPTION, e.g., the wide wooden plank deck of an ancient river warship / tropical beach with shallow depth-of-field palm trees]. Misty blurred background terrain with a clear, well-lit foreground ground/deck plane where 2D cutout characters will stand. Warm historical cel-shaded illustration lighting. Strictly an empty environment background plate only: NO characters, NO people, NO soldiers, NO animals, NO text, NO watermarks.
```

## 4. Layer 3 — Isolated `#00FF00` Chibi Peg-Doll Character Sprite (`aspect_ratio="1:1"`)
```text
1:1 square isolated 2D rich cel-shaded historical vector illustration character sprite on a solid, flat, uniform pure neon green (#00FF00) chroma-key background. Cute 2D chibi peg-doll historical character with a bell-shaped legless pawn body (smooth flat-bottomed pawn base, NO legs or feet), 1:2 head-to-body ratio, large round head, two solid black dot eyes, no nose, expressive clean line mouth, crisp dark-brown/black ink outlines, and detailed cel-shaded costume folds, ornate headgear/crowns/hats/epaulets, and expressive beards/mustaches: [COSTUME_AND_HELMET_DETAILS]. Armless pawn torso so procedural curved stick-arms can be attached cleanly. Centered full-body cutout, NO drop shadow on background, NO text, NO green on the character costume.
```

## 5. Layer 3 — Isolated `#00FF00` Vessel & Prop Sprite (`aspect_ratio="1:1"`)
```text
1:1 square isolated 2D vector cartoon sprite on a solid, flat, uniform pure neon green (#00FF00) background. 2D cel-shaded [VESSEL_OR_PROP_DESCRIPTION, e.g., ancient wooden river warship / covered fire-boat / escape rowboat skiff / wooden A-frame campaign easel] in side-3/4 view with bold black ink outlines. Centered, NO water waves attached, NO shadow, NO text, NO green on the object.
```
