# Solenne, "Totality"

Fictional luxury headphone brand. One page, one product, one purchase.

## Concept card
- **Idea:** an ear cup covers noise the way the moon covers the sun.
- **Metaphor:** a total solar eclipse. The scroll is the passage of the moon.
- **Signature:** the ear cup turns face on, blocks the light, and a corona flares around it. With sound on, the city noise fades to nothing at the same moment.
- **Emotion:** held breath.
- **Motion verb:** *cross*. Type passes laterally behind and in front of the product. Every change of world is a disc that grows until it covers the last one.
- **Screenshot:** the cup in totality.

Rejected: *Resonance* (Chladni sand patterns; portable to any audio brand), *Atelier* (watchmaking bench; belongs to watches).

## System
| Role | Value |
|---|---|
| Night | `#0a0908` |
| Sun | `#f4a012` |
| Daylight | `#ccd4d6` |
| Ink | `#14110f` |
| Bone | `#f3ede2` |

- **Type:** Jost variable only. Its O is a true circle, which is the eclipse. Weight and size carry the hierarchy.
- **Shape:** circles or straight lines. No rounded rectangles except full pills.
- **Clock:** one scrubbed GSAP timeline, 12 units long, 1 unit = 1 viewport of scroll. Every 3D and DOM value hangs off it (`src/story.js`).

## Acts (timeline units)
0.0 Approach · 1.2 Form · 4.2 Anatomy · 7.0 Totality · 9.2 Finish · 10.9 Own it

## Fallback
Without WebGL, without JS, or with reduced motion, the same sections lay out as a normal page with stills rendered from the same model (`public/stills`).
