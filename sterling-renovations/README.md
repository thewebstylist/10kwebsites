# Sterling Renovations · 3D remodel demo

A concept site for a design-build remodeling company. It is a showcase piece for prospects in the renovation industry. It is styled as a modern luxury home: limestone and plaster grounds, espresso type, white oak and walnut, polished chrome details, set in Bodoni Moda and Manrope. Sterling Creations Ai is credited in the footer.

Sterling Renovations is a concept brand. All figures, reviews and pricing on the page are illustrative.

## What's on the page

| Section | Interaction |
| --- | --- |
| Hero, "Walk through it" | A 3D kitchen and living room you can spin. Pull the front wall up and down. Jump to first-person views at the island and from the sofa. Switch the divider between half wall and open. Swap cabinetry (White oak, Walnut, Juniper, Midnight). Move the light slider from afternoon to golden hour to midnight. Play the fireplace ambience. |
| The build | A 640vh scroll section. The same house assembles itself in six stages: blueprint, framing, drywall, floors, cabinetry, then light and life. |
| Bathrooms | A budget slider from $15k to $70k. The 3D bathroom changes between Refresh, Signature and Spa packages. |
| Services, process, proof, FAQ, contact | Static content with scroll reveals. The FAQ also has FAQPage JSON-LD. |

Every 3D scene is built in code: procedural canvas textures and no model files. Three.js is bundled and split, so the page paints first and each scene loads lazily as you approach it. The hero's text headline is the LCP element.

## Develop

```bash
npm install
npm run build   # esbuild bundles src/ into assets/js (code-split, minified)
npm run serve   # http://localhost:8080
```

Commit `assets/js` with the source, so the folder deploys as plain static files.

## Files

- `index.html`: markup, meta tags and JSON-LD
- `css/site.css`: brand tokens and all styles
- `src/main.js`: page entry. Nav, reveals, count-ups, the bath slider copy and lazy 3D loading.
- `src/hero.js`, `src/build.js`, `src/bath.js`: the three 3D scenes
- `src/house.js`: the show house, with each part tagged by build stage
- `src/kit.js`, `src/textures.js`, `src/stage.js`: materials, procedural textures, renderer and lighting
- `src/ambience.js`: synthesized room tone and fire crackle (WebAudio)

The design reference is in `../reference/inspiration/3d-remodel-experience/ANALYSIS.md`.
