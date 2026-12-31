# YT MISTERY STUDIO Architecture

## Shared source of truth

`shared/data-registry/` contains JSON registries for episodes, characters, environments, audio, and assets. Existing JavaScript episode and character registries remain the source implementations for runtime models and scenes. The studio registries store metadata and references only.

## Main entry points

- `index.html`: Main Studio dashboard.
- `index.html?mode=ep01-preview`: preserved Episode 1 Three.js application and existing cinematic runtime within the studio entry point.
- `ep02.html`: preserved Episode 2 blockout viewer.
- `modules/characters/`, `modules/environments/`, `modules/episodes/`, `modules/audio/`, `modules/assets/`, `modules/export/`: independent module pages.

## Export

Episode 1 export remains owned by `production/produce.mjs` and `PRODUCE_EP01.bat`. The export module verifies manifest and media availability but does not claim browser-side export success. Browser export action copies `npm run produce`.

## Loading

`shared/data-loader.js` loads JSON registries lazily with a cache and explicit fetch error handling. Three.js viewers are not initialized on the dashboard.
