# 3D asset pipeline

Free assets for the single-file three.js pages, with a credit entry for every file.
None of this is published by Jekyll (`tools/`, `src/`, `assets/vendor/` and `node_modules/` are excluded in `_config.yml`);
assets reach the site only by being inlined into a built page.

Set-up once: `npm install`. The terrain bake also needs Playwright with Chromium.

| Step | Command |
|---|---|
| Find a Poly Haven texture (CC0) | `node tools/search_polyhaven.mjs asphalt` |
| Download it (1k default, 2k max; diffuse + normal + ARM, re-encoded smaller) | `node tools/fetch_polyhaven.mjs asphalt_02 [--res 2k] [--grey] [--rough]` |
| Find a NASA model | `node tools/fetch_nasa.mjs --search satellite` |
| Download and optimise it | `node tools/fetch_nasa.mjs "3D Models/…/….glb" [--id slug]` |
| Optimise any GLB | `tools/optimize_glb.sh in.glb out.glb [--ratio 0.5] [--tex 1024] [--keep-png] [--no-simplify]` |
| Bake a real-terrain close-up | `node tools/bake_terrain.mjs --name andersen-afb --lat 13.58 --lon 144.93 --radius 6 [--zoom 14] [--water] [--trees]` |
| Footer credit for some assets | `node tools/credits.mjs polyhaven/asphalt_02 terrain/andersen-afb` |
| Build a page | `node tools/build.mjs <dir-with-main.js-and-shell.html> --out interactives/<name>/index.html` |
| Size check of built pages | `node tools/build.mjs --check interactives/*/index.html` |

In a page's `main.js`, import an asset by its `CREDITS.json` id; the build inlines it as base64 and puts its credit in `<!--CREDITS-->`:

```js
import { loadPBR, setPBRRenderer } from '../../src/lib/pbrTexture.js';
import { loadGLB } from '../../src/lib/loadGLB.js';          // registers MeshoptDecoder
import concrete from 'vendor:polyhaven/concrete_floor_worn_001';
import guam from 'vendor:terrain/andersen-afb';
setPBRRenderer(renderer);
const pad = loadPBR(concrete, { repeat: 20, tint: 0xd8d4cc });
scene.add((await loadGLB(guam)).scene);
```

`tools/template/` is a working example (the Guam bake in an orbit view).

Rules kept by the scripts:
- Poly Haven: textures only, never HDRIs, never above 2k; descriptive User-Agent.
- NASA: credit "Model: NASA"; no implied endorsement, no NASA insignia on non-NASA subjects.
- Terrain imagery: EOX Sentinel-2 cloudless **2016 only** (CC BY 4.0). The 2018–2025 layers are CC BY-NC-SA. Pages never stream tiles live.
- Base64 adds a third: a 2.4 MB GLB becomes 3.2 MB in the page. GitHub Pages gzips it, so the download is close to the binary size, but the 4 MB check is on the file.
