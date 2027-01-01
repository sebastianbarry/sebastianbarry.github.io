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
- Real 3D, angled top-down follow camera, map larger than the screen. Low-poly, warm, cohesive.
- A shop plaza with a fountain, paths, trees, lamps and one building per category.
- Buildings: Office (work), Workshop (projects), Gallery (art), Record shop (music).
- GitHub and LinkedIn are signposts that ask before opening a new tab.
- Walk to a door to enter. Start with one shared interior layout, restyled per category, with one interactable per item.
- Interacting with an item opens an HTML panel (screenshots, text, skills, links), not text drawn in 3D.
- 3 NPCs with short dialogue from `content/npcs.yaml`.
- Dynamic lighting: slow day/night cycle, sun shadows, lamps and windows that glow at night, a toggle to fix the time.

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
