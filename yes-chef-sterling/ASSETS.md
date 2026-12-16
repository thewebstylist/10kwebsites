# Asset sources & licenses

Every file in this site is listed here with where it came from. No third-party 3D models,
textures, photos or icons are used.

## Code libraries

| Asset | Source | License |
|---|---|---|
| `vendor/three.module.min.js` and `vendor/addons/**` (EffectComposer, RenderPass, UnrealBloomPass, OutputPass, ShaderPass, MaskPass, Pass, CopyShader, LuminosityHighPassShader, OutputShader, BufferGeometryUtils) | Three.js **r170**, npm package `three@0.170.0` | MIT — see `vendor/THREE-LICENSE.txt` |

## Fonts (self-hosted, Latin subset, WOFF2)

| Font | Source | License |
|---|---|---|
| Cormorant Garamond 500/600, normal + italic | npm `@fontsource/cormorant-garamond@5.3.1` (The Cormorant Project Authors, Christian Thalmann / Catharsis Fonts) | SIL Open Font License 1.1 — `fonts/CORMORANT-OFL.txt` |
| Inter 400/500/600 | npm `@fontsource/inter@5.3.2` (Rasmus Andersson) | SIL Open Font License 1.1 — `fonts/INTER-OFL.txt` |

## 3D environment, materials and signage

Built entirely in code for this project (`js/world.js`, `js/textures.js`): geometry, wood,
marble, brick, tile, leather and slat textures are generated procedurally on a canvas at load
time; the 3D signs and chalkboards are drawn with the site fonts and the logo artwork.
Owned by the business; no outside license applies.

## Logo

| File | Origin |
|---|---|
| `index.html` `<symbol id="emblem">` / `<symbol id="mark">`, `assets/logo/emblem.svg`, `mark.svg`, `favicon.svg` | Vector emblem drawn by hand for this project (ring text, flame, crossed knife and whisk), refined from the AI concept below. |
| `assets/img/logo-concept-ai.jpg` | AI concept used only as a reference (not shown on the site). Higgsfield job `0bf240c1-7276-4393-85cd-20a60b901400`. |

## Images (AI-generated)

Generated for this project on **16 Dec 2026** with Higgsfield (model `gpt_image_2_6`, 1k),
then resized to 1024 px wide and converted to WebP. No real people, faces or likeness of
Chef Sterling appear. They are illustrations of the *kind* of food and service offered —
replace them with real photography when available.

| File | Subject | Higgsfield job ID |
|---|---|---|
| `assets/img/ribeye.webp` | Dry-aged ribeye | `0534e2fa-1d54-4b38-87b6-d5b4bff55dab` |
| `assets/img/pappardelle.webp` | Short-rib pappardelle | `4868b7c3-e2fc-4433-8b4e-bed456f1891a` |
| `assets/img/scallops.webp` | Seared scallops | `cad8b71e-9023-462a-8b77-edb1d0c65897` |
| `assets/img/branzino.webp` | Whole roasted branzino | `8c3ec573-302c-46ff-a8be-36c6695cd2f0` |
| `assets/img/torte.webp` | Chocolate torte | `0aea5eb4-43d4-4711-a082-16d636f08e60` |
| `assets/img/salad.webp` | Heirloom tomato & burrata | `d337424b-b743-466b-ad44-0f4605c3cb69` |
| `assets/img/grazing.webp` | Catering grazing table | `6a7437b5-2d26-41ee-b224-f31ea63a8c26` |
| `assets/img/mealprep.webp` | Weekly meal-prep boxes | `bbdbe7a7-1330-416c-b097-806f69357ec1` |
| `assets/img/canapes.webp` | Passed canapés | `630700ca-505a-4ee8-80f8-a81e619b73af` |
| `assets/img/class.webp` | Cooking-class station (hands only) | `16606103-79c8-44eb-a182-11b70355f7b6` |
| `assets/img/privatedinner.webp` | Private dinner table setting | `405c8d46-b4ff-432b-8c88-e8a074b4ceb8` |

## Renders

| File | Origin |
|---|---|
| `assets/img/hero-preview.webp`, `assets/img/hero-preview.jpg` | Screenshot rendered from this site’s own 3D scene (`index.html?shot=1`). |

## Placeholders still to replace

- `assets/img/chef-sterling.webp` — **not included.** Add a real headshot (see README §4).
- All content tagged `sample: true` in `js/content.js` (prices, hours, phone, address, menu,
  classes, bio).
