# Spec

## Goal
A visitor thinks "this person is a natural indie game developer", and can still find the work quickly.

## Structure
```
content/                 data and media
src/lib/core/            content loader, schema, input, audio, settings, theme registry
src/lib/themes/town/     first theme
src/lib/themes/plain/    accessible HTML view, also the no-WebGL fallback
src/routes/              /, /c/[category], /c/[category]/[item]
static/                  favicon, resources/ (keep existing resume PDF URLs working)
```

A theme exports `{ id, name, Home, Category, Item }`. Adding a theme means adding a folder and one registry entry.
Unknown categories must still render with a generic building.
Pick the theme from `?theme=`, then the saved choice, then random among playable themes (only `town` for now). `plain` is never random.

## Town theme
- HD-2D town: Three.js with an angled top-down follow camera, 32px tiled ground, upright nearest-neighbor sprites, and a map larger than the screen.
- The plaza has a fountain in the center, four category stalls around it, two buildings behind, lamps at the corners, grass and cobble tiles.
- `static/art/town/` supplies all town art. Replacing a same-size PNG needs no code change. Paths, sizes and light positions live in `town-art.ts`.
- Player and guide sprites use 32x32 frames in a 3-column sheet: idle, step, step across down/left/right/up rows. Walking animates the step frames.
- Dusk is the default: cool purple ambient light, warm lamp and window point lights, soft shadows, bloom, subtle top/bottom tilt-shift blur and drifting motes.
- A low-quality toggle disables post-processing and uses a lower pixel ratio; it also reduces shadow cost.
- The guide stands near the spawn. Keyboard E/Enter near the guide, mouse/touch click on the guide, or the touch Interact button opens the pixel dialogue box.
- Dialogue: "Hello, welcome to Sebastian's portfolio!" Choices: "OK", "Thanks", "I'm excited to be here!" Each closes the box.
- Stalls are visual for now. Opening stalls and category routing comes later.
- GitHub and LinkedIn signposts remain planned.
- Interiors, item panels and category routing remain planned.

## Controls
- Desktop: WASD/arrows or click to move, E/Enter to interact, Esc to close.
- Touch: tap to move or virtual joystick, large interact button. Nothing depends on hover.
- A map/menu button jumps straight to any category, and "Simple view" is always visible.

## Quality bar
- Works in portrait and landscape from 360px wide.
- Aim for 60fps on a laptop and 30fps on a mid-range phone. Cap pixel ratio, instance repeated props, limit shadow-casting lights, offer a low-quality setting.
- Initial download under 5 MB. Lazy-load interiors, images and audio.
- Keyboard accessible panels, reduced motion respected, sound off by default.
- Every category and item has a shareable URL that survives refresh on GitHub Pages.

## Assets
Start with simple primitive shapes. Load every model through `themes/town/assets.ts` so a shape can be swapped for a `.glb` file in one line. Use simple circle/box collision, no physics engine.

## Milestones (one PR each)
1. Scaffold, content schema and loader with tests, theme registry, plain view, GitHub Actions deploy that runs on `main` only.
2. Town: map, camera, movement, collision, desktop and touch controls.
3. Buildings, interiors, item panels, routing.
4. NPCs and dialogue, signposts, map menu.
5. Lighting, audio, performance and visual polish.
