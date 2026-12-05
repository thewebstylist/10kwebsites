# Lux Lounge EFR redesign: Design Package

Real business, real content, real event photos (pulled from luxloungeefr.com, their own
event albums). Source notes live in `reference/content/luxlounge-source.md`.

## Build state
- Hero: **Lights Up**, Tier 1, code-animated (no AI video; the Higgsfield connector in this
  session is read-only). Their 85th Academy Awards Governors Ball room starts with only the LED
  ceiling rings lit; scrolling raises the house lights and the camera pulls back and tilts down
  into the lounge. Two layers built from one real photo (`hero-night.jpg` is derived from
  `hero-lit.jpg`). Upgrade path: swap the stage for a generated scrub video later.
- Feeling: after-dark VIP lounge. Imagery: their real photos. One CTA: Request a quote.
- Mobile: deviation from the default static hero, said out loud. With no video to download, phones
  get the animated hero too (shorter, 400vh). Reduced motion gets the composed static hero.

## Round 2 (client feedback): their colors, their content
Feedback: the all-dark build didn't relate to their current bright white and green site, and
should show their real promo content. Changes:
- Light canvas (#F4F5F0, white panels) with their header green #41B34A as the action color
  (black text on green for contrast), deep green #24802D for small green text, lime #C7FF87
  (from their own CSS) as the highlight.
- Dark is now kept only for rooms that need it: the Lights Up hero photo, the "Pick the glow"
  illuminated lounge, the Style Catalog card (matches the cover's black marble), the quote card,
  and the footer (their footer is dark too). These use a `.dz` dark-zone token override.
- Their real logo (`assets/img/logo.png`, frame 1 of their animated GIF) sits on a green tile,
  the way it sits in their green header bar today.
- New "What's new at Lux" slider with their five real banners (LA 2027, Neisse sofa, Bouclé,
  custom branding, Style Catalog). The slider arrow dots baked into the screenshots were
  painted out. Wipe transitions, story-style progress tabs, autoplay that pauses on hover,
  focus, off-screen, and hidden tabs; no autoplay under reduced motion.
- New Style Catalog section (Winter 2027 cover, pointer tilt) linking to luxloungeefr.com/catalog.
- New "Custom branding" feature in Custom, with the Ulta Beauty World photo from their banner.
- Display font changed from Syne to Archivo 800, a cleaner grotesk closer to their logo and
  banner type.

## 1. Brand premise
**Lights up.** Every great room starts empty and dark; Lux is what happens when the lights come
up. Their real world is LED rings, illuminated cubes, and violet ballrooms, so the whole site is
lit from within: the hero raises the house lights, the interactive moment lets the visitor switch
on an illuminated lounge, and the close asks them to light up their own room.

## 2. Palette (sampled from the Governors Ball photo)
```css
:root{
  --canvas:#0F0B1A;      /* indigo ink from the ceiling shadows */
  --panel:#1A1428;
  --panel-2:#231B36;
  --accent:#FF5CA8;      /* LED magenta from the walls: CTA + rare emphasis */
  --accent-hover:#FF7DBA;
  --accent-muted:rgba(255,92,168,.16);
  --ring:#8AA2FF;        /* LED ring blue: the motif lines, never the CTA */
  --amber:#FFB979;       /* table-candle warmth, tiny touches */
  --text-primary:#F4EEF8;
  --text-secondary:#B9AECB;
}
```

## 3. Type trio
- Display: **Syne** 700/800 (gallery/fashion character, wide and confident)
- Body: **DM Sans** 400/500/600
- Mono: **DM Mono** 400 (labels, seat counts, HUD)

## 4. Band map (hero 520vh desktop; ranges are starting points)
| Band | Range | Footage moment | Copy | Entrance |
|---|---|---|---|---|
| 1 | 0.00 to 0.22 | Dark room, only the LED rings glow, tight on the rings | "Every great room starts in the dark." | Blur-to-sharp (eyes adjusting), load ramp |
| 2 | 0.27 to 0.49 | House lights rising, camera easing back | "Then the lights come up." | LED chase: characters switch on in sequence |
| 3 | 0.54 to 0.75 | Room fully lit, tilting down to the lounge | "Oscars. Emmys. Grammys. Super Bowl." / "Governors Balls, backstage lounges, and VIP rooms, furnished by Lux since 2004." | Word punch with overshoot |
| 4 | 0.80 to 1.00 | Composed rest on the lounge and table | "Anything you can imagine, we can create." / "Luxury lounge furniture, custom fabrication, and full setup for events nationwide." / [Request a quote] [Call (888) 247-4411] | Word rise into staged settle |

HUD chip: "House lights" with a live percentage. Caption chip: "85th Academy Awards Governors Ball. Furnished by Lux Lounge."

## 5. Static hero copy
Eyebrow "Lux Lounge EFR. Event furniture rentals since 2004." / H: "Anything you can imagine, we can create." / sub + both CTAs as band 4.

## 6. Below the fold (all funnels to #quote)
1. Proof marquee: real client and event names from their site.
2. Promise ("The part nobody sees is the part we do best."): on time, clean, one specialist; each with a real review line.
3. Collections rail: Illuminated, Awards season, Festival, Poolside, Modern white + all 20 collection chips.
4. **Interactive moment, "Pick the glow"**: hold the switch to power an illuminated lounge, then choose its color (their multi-color LED pieces run off a wireless remote).
5. Events bento: real rooms with names and years.
6. Custom: See it first (2D/3D), Built in our shop, Delivered and installed + service links.
7. Packages: headcount tabs with real package names and seat counts + six featured sets with piece lists.
8. Membership Rewards: Silver/Gold/Platinum meter.
9. Sustainability: "Owning is static. Renting is circular." + six pillars around a self-drawing loop.
10. Reviews: real Yelp/site quotes.
11. Reach: markets, three warehouses, memberships.
12. FAQ from real objections (late delivery, dirty furniture, communication, budget, rush, colors, quantity).
13. Quote form: mailto to info@luxloungeefr.com, honest success state, phone beside it.
14. Footer.

## 7. Vector layer
LED ring ellipses (the signature) as section dividers that draw themselves, the hold-switch ring,
the circular loop in sustainability, the illuminated lounge drawing. Whisper bokeh in the hero.
Fixed background environment: two slow drifting glows (magenta, ring blue) plus grain.

## 8. Engineering
Lerp loop that rests, delta-gated writes, band pacing with flick test, scrims + text-shadow token,
live reduced-motion gate both directions, complete without JS motion, quality floor.

## 9. Copy gate
Zero em dashes, zero stock words (leverage, seamless, empower, unlock, robust, actionable,
data-driven, solutions), plus the AI-tell sweep, before anyone sees it.
