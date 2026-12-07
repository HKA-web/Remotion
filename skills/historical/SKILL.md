---
name: historical
description: Create vertical 9:16 2.5D historical map animation videos synced to voiceover audio (.mp3) using a physical 5-layer compositing architecture: clean 3D shaded topographic relief map plates (day & night), 2.5D ground-level dioramas, chroma-keyed #00FF00 RGBA chibi peg-doll characters, vessels, physical props, overhead thought callouts, smooth S-curve 2.5D camera tracking, auto-fit subtitles, and sparse one-shot procedural foley SFX—strictly free of neon route lines. Follows a 4-stage workflow: (1) 10 viral title ideas, (2) timed voiceover script & multi-layer storyboard, (3) clean map plate & green-screen sprite generation, and (4) 30 FPS multi-layer video rendering with visual QA.
---

# Historical Map Animation (`historical`)

Produce vertical (`9:16`, `720x1280`, `30 FPS`) 2.5D historical map animation shorts synced to narration audio (`.mp3`) featuring cute 2D chibi peg-doll characters over 3D shaded topographic relief maps and 2.5D ground-level dioramas, using a strict **5-layer physical compositing architecture** with **zero colored neon route lines**.

## When to Use

- The user provides a historical topic, title, script, or voiceover `.mp3` and wants a vertical `9:16` animated history short or storyboard.
- The user references the *OverSimplified*-style chibi peg-doll / 3D relief map animation style.

## Bundled Resources

- `references/style_sheet.md` — Visual style guide, territory hex palette, Dual Environment Modes (Mode A 3D Relief Map ~85% vs. Mode B 2.5D Ground Diorama ~15%), chibi peg-doll anatomy, and comedic gag library.
- `references/prompt_templates.md` — Clean Layer 0 background plate prompts (Mode A Day, Mode A Night, Mode B Diorama) and isolated `#00FF00` green-screen sprite prompts (characters, vessels, props).
- `scripts/engine_25d.py` — 30 FPS 2.5D compositor with `#00FF00` green-screen extraction + spill suppression (`extract_green_screen_sprite`), `spring_pop`, `parabolic_hop`, `paste_moving_sprite`, `draw_flame_cluster` (`alpha_composite`), `draw_overhead_message`, `draw_autofit_subtitle`, and `apply_25d_camera` (with whip-pan motion blur). Includes `extract_sprite_and_inpaint_bg` strictly as a legacy fallback when clean plates are unavailable.
- `scripts/foley_mixer.py` — 44.1 kHz procedural one-shot foley & SFX library (`foley_camera_whoosh`, `foley_pawn_bounce`, `foley_cork_pop`, `foley_parchment_brush`, `foley_sword_unsheathe`, `foley_sword_clash`, `foley_tape_rewind`, `foley_ocean_and_ship`, `foley_war_horn`, `foley_arrow_swish`, `foley_jaw_drop_clatter`, `foley_river_and_cheer`, `foley_desert_march`, `foley_coins_and_checkmarks`, `foley_somber_bell`, `foley_goblet_spill`, `foley_map_crack_and_tear`, `foley_celesta_chime`).
- `assets/scene_config_example.json` — Example timeline schema mapping audio timestamps to camera trajectories, green-screen sprite rigs, overhead head callouts, and sparse foley cues.

## 5-Layer Physical Compositing Architecture

1. **Layer 0 (Clean 3D Relief Map & 2.5D Diorama Plates)**: `900x1600` overscan clean plates in matching day and moonlit-night lighting with parchment-tan terrain (`#B59F78`), snow-capped peaks (`#F4F7FA`), slate-teal waters (`#4B7282`), and subtle flat translucent territory tints—plus 2.5D ground-level dioramas. Strictly empty plates with zero baked-in characters, ships, or text.
2. **Layer 1 (Atmospheric Water, Wind & Classic Map Labels)**: Subtle drifting water-crest ripples, translucent wind-gust ribbons, and classic bold italic serif map labels (`DejaVuSerif-BoldItalic.ttf`) with crisp drop shadows.
3. **Layer 2 (Tangible 2.5D Physical Props & Constructions)**: Depict marches, sieges, naval crossings, and supply chains through physical objects rather than neon route lines—iron chains, timber plank bridges, 3D wooden barrels, isometric cargo crates, watchtowers, fluttering camp banners, flying parabolic scrolls, and alpha-composited translucent flame/ember clusters (`draw_flame_cluster`).
4. **Layer 3 (Articulated Cutout Sprites & Stick-Arm Rigging)**: Chroma-keyed RGBA cutout sprites extracted from `#00FF00` green-screen plates via HSV masking + green-spill suppression (`extract_green_screen_sprite`), animated with `spring_pop` (`0.0 -> 1.16 -> 0.96 -> 1.0`), `parabolic_hop` arcs, thin black stick-arms with white-gloved hands holding props, and compact 2–4 word overhead callouts (`draw_overhead_message`).
5. **Layer 4 (Continuous S-Curve Camera, Auto-Fit Subtitles & Sparse One-Shot Foley)**: Smooth `smootherstep` virtual camera tracking (`900x1600 -> 720x1280`) with optional tilt, battle shake, and whip-pan directional motion blur (`apply_25d_camera`), auto-fit lower-third captions (2–4 words), and sparse one-shot foley accents mixed gently under foreground narration.

## Mandatory 4-Stage Execution Workflow

### Stage 1: Present 10 Viral Title & Cold-Open Hook Ideas (If No Topic Is Provided)

If the user has not yet chosen a historical topic, present **10 viral historical map animation concepts** (`60–180s` format). For each concept, include:
- **Title**: High-curiosity title.
- **Cold-Open Hook (00:00–00:10)**: The sharpest geographic or strategic twist, followed by a VHS Rewind transition (`◀◀◀` + scanlines) into the chronological starting year card.
- **Visual Map & Sprite Gag**: The signature physical 2.5D construction, vessel choreography, or stick-arm prop gag (never neon route lines).

If the user already provided a topic, skip Stage 1 and move directly to Stage 2.

### Stage 2: Deliver the Timed Voiceover Script & Scene-by-Scene Storyboard

Write:
1. A **Timed Voiceover Script** (`60–180s`, ~150–350 words) plus a clean copy-ready version when requested so the user can record or generate their `.mp3`.
2. A **Scene-by-Scene Multi-Layer Storyboard Table** (`10–14 scenes`, 4–6 seconds per visual cut/camera shift, ~85% Mode A / ~15% Mode B) specifying for each scene:
   - Timestamp & voiceover beat
   - Layer 0 clean background plate (reusing 3–4 plates with continuous camera pans so geography stays connected)
   - Layer 1 & 2 physical 2.5D props, constructions, and serif map labels
   - Layer 3 cutout sprite choreography, stick-arm prop gags, and optional overhead callouts (<4 words)
   - Layer 4 S-curve camera trajectory and sparse one-shot foley cue

**Wait for the user's `.mp3` voiceover file** (or explicit approval to proceed with synthesized/scripted timing) before running Stages 3 and 4 so every scene transition, action beat, subtitle, and foley hit syncs to the exact audio timestamps.

### Stage 3: Generate Clean 3D Map Plates & Isolated `#00FF00` Cutout Sprites

Use `references/prompt_templates.md` and `references/style_sheet.md` to prepare:
1. **Layer 0 Clean Background Plates** (`9:16` -> normalized to `900x1600` overscan): Mode A Day/Night 3D relief maps and Mode B ground-level dioramas—strictly empty with zero characters, ships, or text.
2. **Layer 3 Isolated Sprites** (`1:1` on solid `#00FF00` green screen): Chibi peg-doll characters (bell-shaped legless pawn body, 1:2 head-to-body ratio, two black dot eyes, no nose, simple line mouth, armless torso for procedural curved stick-arms) plus vessels and standalone props.

**Execution & External Prompt-Pack Handoff Rule:**
- Probe `image-generator` with 1 Layer 0 plate first. If it succeeds, generate the remaining plates and sprites via `image-generator`, copy them from the artifact directory into `plates/` and `sprites/`.
- **If `image-generator` fails with `HTTP 503` / capacity / quota error** (or if the user prefers generating assets in Gemini Web / Whisk / ImageFX): **never fall back to procedural `PIL.ImageDraw` shapes**. Instead, immediately output a **complete copy-ready Prompt Pack** listing every required Layer 0 (`9:16`) and Layer 3 (`1:1` `#00FF00`) prompt with its exact target filename in `plates/` and `sprites/` (including the image-to-image tip to transform the Day plate into the Night plate so coastlines align pixel-for-pixel), then pause until the user confirms the files are saved.
- Before rendering Stage 4, inspect the saved Layer 0 plates visually to calibrate sprite & label coordinates (`nx, ny`) to the actual map coastlines, crop any thin outer paper border (~3% if present), and resize all plates cleanly to `900x1600` (`LANCZOS`).

### Stage 4: Render 30 FPS Video, Mix Sparse Foley & Run Visual QA

1. Measure the voiceover `.mp3` duration with `ffprobe`.
2. Extract all `#00FF00` sprites to RGBA PNGs using `extract_green_screen_sprite` from `scripts/engine_25d.py`.
3. Synthesize sparse one-shot foley cues from `scripts/foley_mixer.py` synced to exact visual hits (`0.20–0.28` gain under `0 dB` foreground narration—never continuous background synth loops or repetitive ambient beds).
4. Render `720x1280` `30 FPS` RGB24 frames using dual curved Bezier stick-arms (`draw_curved_stick_arm`), idle bobbing, and reference-style stroked subtitles (`draw_autofit_subtitle(..., style="stroke")`), and pipe into `ffmpeg` (`libx264 -preset fast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest`, writing output to `outputs/<slug>/video.mp4` and redirecting `ffmpeg` `stderr` to `outputs/<slug>/ffmpeg.log` to avoid pipe deadlocks).
5. Save **5–7 QA keyframes** across major scenes into `outputs/<slug>/qa/` and inspect them visually for green-screen halos, arm collisions, label clipping, and subtitle padding before delivering `outputs/<slug>/video.mp4` and the companion Markdown Storyboard / SFX Cue Sheet (`projects/<slug>/storyboard_and_sfx.md`).

## Critical Gotchas

- **Workspace Folder Separation (`projects/` vs. `outputs/`)**: Store working assets, `voiceover.mp3`, `mixed_audio.wav`, `plates/`, `sprites/`, render scripts, and `storyboard_and_sfx.md` inside `projects/<slug>/`. Always write final deliverables (`video.mp4`, `qa/`, `ffmpeg.log`) to `outputs/<slug>/` to match all other workspace skills.

- **Zero Neon Route Lines**: Always depict marches, naval crossings, and supply chains with tangible 2.5D physical objects (ships, iron chains, timber planks, barrels, crates, banners, watchtowers, flames) and connected camera pans across clean map plates.
- **Clean Plates + Green-Screen First**: Generate empty Layer 0 plates and `#00FF00` sprites separately. Use `extract_sprite_and_inpaint_bg` only as a fallback for legacy single-image keyframes.
- **Never Fall Back to Procedural `PIL.ImageDraw` Art**: Layer 0 3D relief map plates and Layer 3 chibi peg-doll/prop sprites MUST be generated via AI image generation (`image-generator` / `generate_image`) or high-resolution illustrated assets. If `generate_image` fails due to server capacity (`HTTP 503`) or quota, **stop immediately and report the block to the user**—never silently replace them with geometric `PIL.ImageDraw` shapes or Gaussian-noise blobs.
- **Artifact-to-Project Copy**: `image-generator` saves outputs to its own artifact directory and returns the saved file paths; always copy those paths into the project's `plates/` and `sprites/` directories and resize Layer 0 plates to `900x1600` (`LANCZOS`).
- **Reference-Style Stroked Subtitles**: Default lower-third subtitles use bold white sans-serif text with a crisp thick black outline (`stroke_width=5`) and soft drop shadow directly over the map (no opaque dark pill box unless explicitly requested).
- **Translucent Effects Require `alpha_composite`**: Never draw semi-transparent glows directly onto an `RGBA` canvas with `ImageDraw.Draw(canvas, "RGBA")`. Draw onto a transparent patch and apply `canvas.alpha_composite(patch, (x, y))`.
- **Outward-Raised Stick-Arm Angles**: Keep raised/cheering/shocked stick-arm angles between `-45°` and `-68°` (`cos(ang) > 0`, `sin(ang) < 0`) so arms extend cleanly outward and upward instead of crossing over the character's face.
- **Auto-Fit Lower-Third Subtitles**: Measure text width with `draw.textbbox()` and step down font size (`34pt -> 28pt`) whenever `tw > W - 56` so 2–4 word captions never clip at screen edges.
- **Clean FFmpeg Pipe Shutdown (Python 3.11+)**: Close `proc.stdin.close()`, read `proc.stderr.read()`, and call `proc.wait()` instead of `proc.communicate()` after closing `stdin`.
- **Sparse One-Shot Foley Only**: Keep foreground narration crystal clear (`0 dB`) and trigger brief one-shot foley accents (`0.20–0.28` gain) only on major visual hits.
