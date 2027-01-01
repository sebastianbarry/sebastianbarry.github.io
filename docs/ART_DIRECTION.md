# Art direction: HD-2D town (replaces the low-poly 3D look)

Mood reference: pixel sprites in a lit, layered world, like Octopath Traveler. All art is original. `art-preview.png` shows the intended mood, not an exact layout.

## Look
- Angled top-down (3/4) view. 32px tiles and 32x32 characters.
- Keep three.js. Sprites stand upright in the 3D scene; ground is tiled planes. Nearest-neighbor filtering, no smoothing.
- Dusk by default: cool purple ambient, warm lamp and window point lights, soft shadows, bloom, slight tilt-shift blur at top and bottom, drifting motes, animated fountain water.
- Characters and UI stay sharp.

## Scene
Fountain in the center. Four category stalls around it (work, projects, art, music). Two buildings behind. Lamps at the plaza corners. The camera follows when the map is larger than the screen.

## Guide
Stands near the spawn point. Interacting opens a pixel dialogue box:
"Hello, welcome to Sebastian's portfolio!"
Choices: "OK", "Thanks", "I'm excited to be here!" Each closes the box.

## Art files (`static/art/town/`)
Replacing a PNG with one of the same size must need no code change.
- `player.png`, `guide.png`: 32x32 frames, 3 columns (idle, step, step), rows down/left/right/up.
- `cobble.png`, `grass.png`: 32x32 tiles.
- `stall-*.png` 64x64, `building-*.png` 128x112, `fountain.png` 96x80, `lamp.png` 32x64.
Keep all paths, sizes and light positions in one manifest file.
