# Historical Map Animation — Production Style Sheet

## 1. Narrative Structure & Pacing Formula

| Structural Element | Specification |
| :--- | :--- |
| **Cold Open Hook (`00:00–00:10`)** | Opens immediately with the most surprising twist/punchline of the story, followed by a VHS Rewind transition (`◀◀◀` icon + scanlines + `foley_tape_rewind`) to jump back to the chronological start. |
| **Visual Beat Frequency** | New visual action, prop pop-in, or camera movement every **1.5 to 3.0 seconds**, with a scene cut or major camera shift every **4 to 6 seconds**, synced phrase-by-phrase to the voiceover. |
| **Camera Motion** | Continuous smooth `smootherstep` easing across `900x1600` overscan plates (zoom-ins on cities/islands, macro pull-backs, pan-and-track following vessels). |
| **Chronological Anchors** | Large semi-translucent white serif year overlays (`1802`, `1803`) appear directly over the map to mark timeline shifts. |

## 2. Dual Environment System

| Environment Mode | Screen Time | Visual Treatment & Usage |
| :--- | :--- | :--- |
| **Mode A: Top-Down 3D Relief Map (Day & Night)** | ~85% | Default view uses muted parchment-tan terrain (`#B59F78`), snow-capped peaks (`#F4F7FA`), and slate-teal oceans/rivers (`#4B7282`). Night plates use cool silver-blue moonlight over dark parchment and deep navy-teal waters. |
| **Mode B: Ground-Level 2.5D Cutout Diorama** | ~15% | Used for high-impact human/action beats (ship decks, beaches, plantations, camps). Uses a realistic shallow depth-of-field illustrated/photographic background with a clear foreground plane where 2D chibi sprites stand with soft ground shadows. |

## 3. Map Territory Color Palette & Cartographic Overlays

> **Rule:** Never draw glowing neon route lines or laser arrows. Show movement via physical 2.5D vessels, bridges, chains, barrels, crates, banners, and connected camera pans.

| Territory / Element | Hex Color | Border & Label Styling |
| :--- | :--- | :--- |
| **Terrain (Parchment-Tan)** | `#B59F78` | 3D topographic elevation shading, terracotta cliffs, snow-capped peaks (`#F4F7FA`) |
| **Oceans & Rivers** | `#4B7282` | Slate-teal water with Layer 1 subtle drifting water-crest ripples |
| **Cerulean Territory (e.g., USA)** | `#2A95A8` / `#2C8EB5` | Crisp white internal borders or dark ink outer border; serif label |
| **Royal Blue Territory (e.g., France)** | `#163791` / `#2B4AA8` | Bold dark ink outline; classic serif label (`DejaVuSerif-BoldItalic.ttf`) |
| **Crimson Territory (e.g., Britain)** | `#C92828` / `#D11D27` | Bold dark ink outline; white/black-stroked serif label |
| **Burnt Orange Territory (e.g., Spain)** | `#C76D20` | Bold dark ink outline; serif label |
| **Dark Navy / Revolutionary** | `#21335E` | Bold dark ink outline with subtle texture |
| **Forest Green Territory** | `#3D8526` | Bold dark ink outline; serif label |
| **Callout Highlights** | `#FFEB3B` (Yellow) or `#FFFFFF` | Subtle oval highlight rings or compact serif badges when needed for geographic clarity |

## 4. Character Design, Rigging & Comedic Gags

- **Core Chibi Peg-Doll Anatomy**:
  - **1:2 head-to-body ratio**, bell-shaped legless pawn base (smooth flat bottom, **no legs or feet**).
  - Large round head, **two solid black dot eyes**, **no nose**, simple clean line mouth, bold dark-brown/black ink outlines, and soft cel-shading.
  - Generate torso **armless** on `#00FF00` so Layer 3 procedural thin black stick-arms with white-gloved hands can be articulated cleanly (`-45°` to `-68°` for outward raised arms).
- **Signature Expressions & Humor Mechanics**:
  - **Extreme Jaw-Drop**: Elongated cartoon scream dropping vertically to the base of the pawn body.
  - **Hidden Daggers**: Characters smile and shake hands in front while holding glinting silver daggers behind their backs.
  - **Literal Visual Puns**: National stereotypes or metaphors shown as physical props (e.g., dueling with a baguette instead of a sword).
  - **Illness / Defeat Gag**: Skin tint turns yellow/green (`#F2D61D` or seasick green), eyes become `X X`, and pawn bodies tip over sideways.
  - **Real Historical Portrait Meme**: Cutout of a classical oil painting slides in from the edge with an animated cartoon blue teardrop.
  - **Country Stick-Arm Gags**: Map territories themselves sprout black stick arms with white cartoon gloves to grab land or swing props.

## 5. Tangible 2.5D Props & Visual Metaphors

- **Naval & Trade**: 2D wooden tall ships with cream or faction-flag sails, fire-boats, escape skiffs, 3D isometric wooden barrels and cargo crates, miniature 2D city clusters topped with animated flags.
- **Construction & Siege**: Sequentially locking iron chain links, timber plank bridges, bundled reeds, wooden watchtowers, fluttering camp banners, and alpha-composited translucent flame/ember clusters.
- **Negotiation & Economy**: Wooden A-frame campaign easel with pointer stick, metal briefcases with price tags, stacks of cash/goods, cobweb-filled empty wallet, and anachronistic parody signs (`"FOR SALE"` flipping to `"SOLD"`).
