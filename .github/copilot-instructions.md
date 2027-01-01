# Portfolio rebuild

A personal portfolio that feels like an indie game. The spec is in `docs/SPEC.md`.

## Stack
SvelteKit (Svelte 5), TypeScript strict, adapter-static, Threlte/three.js, deployed to GitHub Pages.

## Rules
- `content/` holds all personal data. Never hardcode it in components.
- `src/lib/core/` must not import from `src/lib/themes/`. Themes never import each other.
- Shared behavior (routing, dialogue state, input, audio, settings) lives in core.
- Never invent facts, dates, metrics or project claims about Sebastian. Mark gaps as TODO.
- Original art only. No Pokémon or Animal Crossing names, sprites, models, fonts or sounds.
- Only add third-party assets with a CC0 or compatible license, recorded in `CREDITS.md`.
- Do not publish a phone number.
- The old built files at the repo root are the live site. Work only on `rebuild` branches.

## Before opening a PR
`npm run check`, `npm run test` and `npm run build` must pass.
