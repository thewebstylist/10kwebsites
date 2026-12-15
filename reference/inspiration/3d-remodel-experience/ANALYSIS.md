# Video Analysis: "Website Experiences" for a Remodeling Company

**Source:** "GPT-6.3 Makes Insane 3D Websites. Most Won't Rank. Here's the Fix" by Nico | AI Ranking
(YouTube `H68VNt0ZLvw`, 8:27, uploaded 2026-12-14)

**The demo:** a website for a home remodeling company in Fort Collins, Colorado (kitchens,
bathrooms, basements, additions, whole-home remodels). Instead of *reading* about a kitchen
remodel, visitors *walk through* one.

**The video's main point:** good looks alone won't win anymore, because everyone has the same AI
tools. An experience wins, but only if it sits on a solid SEO foundation (he calls that the
"skeleton"). Without it, the site never ranks.

Frames in this folder were captured from the video. Note: the YouTube thumbnail is a stylized
render and **not** the real site. The frames below are the real UI.

---

## 1. The hero experience (homepage / kitchen) — frame by frame

| Frame | What it shows |
|---|---|
| `01-model-view-hotspots.jpg` | Default "Model" view: isometric cutaway of kitchen + living room on a dark green stage |
| `02-pull-wall-down.jpg` | Drag handle on a wall: "Pull the wall up and down" (cutaway control) |
| `03-stand-at-island-first-person.jpg` | Camera flies to eye level "inside the island", window view of the foothills |
| `04-cabinetry-swatches-guided-copy.jpg` | Bottom dock: cabinetry swatches, wall toggle, serif story copy, "Sit on the sofa →" |
| `05-time-of-day-slider.jpg` | Light slider: Afternoon → Golden hour → Midnight |
| `06-basement-stage-builder-page.jpg` | Basement service page: 6-stage build scroller (a different interaction per service) |

### Layout and chrome
- **Full-bleed dark stage:** deep forest/charcoal green (~`#1E2824` to `#26312C`). The 3D model
  floats on it with soft contact shadows.
- **Left column, editorial copy over the canvas:**
  - a tiny letter-spaced uppercase eyebrow (e.g. "… RENOVATIONS")
  - a large **high-contrast serif headline** in cream, mixing roman and *italic* (e.g. "…of this
    *home*", "…came …*n?*")
  - a short sans-serif paragraph in muted cream.
- **Top center, view switcher:** a segmented pill with icons, **Model | Island | Sofa** (cube,
  cooktop and sofa icons). The active segment is a cream pill with dark text; the others are cream
  text on translucent dark.
- **Top right:**
  - **Listen**: a muted-speaker icon that toggles ambient sound, off by default
  - a divider
  - a small photo thumbnail with **"See the real remodel ↗"**, which links the fantasy to real
    project proof.
- **Bottom dock**, above a hairline divider, with three groups:
  - **Wall:** a segmented toggle, `Half wall | Open`
  - **CABINETRY** `Juniper`: a label, the current value, and three round material swatches (white
    oak, walnut, juniper green). The active swatch has a ring, and hovering one shows the tooltip
    "Change cabinetry".
  - **LIGHT** `Golden hour`: a sun icon, a slider, and a moon icon.
- **Hotspots in the scene:** round dark buttons with an icon, plus a label pill ("Pull down",
  "Stand at the island") that appears on hover.
- **First-person hint:** "Drag to look around" with a hand icon, bottom right.
- **Guided narrative:** in first-person views, a serif caption explains the space (e.g. "…past the
  ledge to the fireplace, …check the view sitting down.") with an underlined text link to the next
  viewpoint, **"Sit on the sofa →"**. So the viewpoints form a story-led tour, not just free roam.

### Interactions (what each one does)
1. **Orbit / spin the whole house:** drag to rotate the dollhouse in Model view.
2. **Pull the wall up/down:** a vertical drag handle raises or lowers the cutaway wall. The
   `Half wall / Open` toggle switches the kitchen/living divider between a half wall and fully open.
3. **Teleport to viewpoints:** Model → Island → Sofa. The camera tweens smoothly into first-person
   at standing or seated eye height.
4. **Look around:** in first-person, drag pans the camera within clamped yaw/pitch.
5. **Swap cabinetry:** White oak → Walnut → Juniper changes the cabinet material live.
6. **Time of day:** the slider moves the sun from afternoon to golden hour to midnight. Sun angle,
   color and intensity, the sky in the windows and the ambient light all change, and at night the
   pendants, lamps and fireplace glow.
7. **Listen:** optional ambient audio (room tone, fire crackle).
8. **See the real remodel:** a jump to the real project photos.

### The 3D model's art direction
- Stylized realism: clean, slightly chunky geometry, soft PBR materials and gentle shadows. The look
  is "premium architectural dollhouse", not photoreal.
- **Gabled cutaway shell:**
  - white plaster walls with warm oak trim on every cut edge
  - a thick oak floor slab with a visible edge, like a cut-through model
  - exposed timber ceiling beams.
- **Kitchen:**
  - a long island with a white veined stone top, a fluted wood or green base, three cream bouclé
    stools with wood legs, and a black undermount sink with a brass gooseneck faucet
  - globe pendants, a range with a hood, and shaker cabinets with brass pulls
  - an arched pantry door with a fluted glass panel.
- **Living room:**
  - a stone/brick fireplace with a floating wood mantel and a mountain-and-sun print above it
  - built-in shelves with pottery and books
  - a cream sofa, a green accent chair and a round side table with a lamp
  - big black-framed windows looking out on the Colorado foothills.
- **Props:** fiddle-leaf and pothos plants in textured pots, and a bowl of lemons and limes on a
  cutting board.
- **Palette:**
  - deep green stage `#1F2A26`
  - cream `#F2EBDD`
  - oak `#C8925A`
  - walnut `#6B3F2A`
  - juniper `#4F6650`
  - stone white `#E9E6E0`
  - brass `#B8893A`.

### Typography
- **Display:** a high-contrast editorial serif with a true italic (Cormorant, Playfair or a Didone
  look; matches Sterling's existing Didone direction).
- **UI:** a small geometric/grotesk sans (Inter / Manrope / Satoshi). Labels are UPPERCASE and
  tracked, values in sentence case.

---

## 2. Service pages: a different signature interaction per service

The site doesn't reuse the hero on every page. Each service gets **its own** interactive idea. That
sets the pages apart from each other, for users and for Google.

| Service page | Signature interaction (from the video) |
|---|---|
| **Basement finishing** (frame 06) | **Stage builder:** "STAGE 04 —— 06" counter; serif headline "Warmth *underfoot.*"; a 2×3 grid of stage cards (01 Concrete, 02 Framing, 03 Drywall, 04 Flooring, 05 Lighting, 06 Furniture); ← → arrows; "Scroll or select a stage". The isometric basement (stairs, black railing, window well, pendants) builds up one layer per stage. A bottom pill switches **Room / Lounge / Wet bar** layouts, plus a night toggle. Footer note: "Illustrative model. Not to scale." |
| **Bathroom** | **Price slider:** sliding the budget up makes the bathroom visibly fancier (finish tiers). You can still step inside, e.g. into the shower. |
| **Whole home** | **Renovation timelapse:** an animation of the whole house being renovated. |
| **Second concept site** | **Scroll-drawn plan:** as you scroll, a floor plan draws in and gets "built", with before/after sliders. |

Basement page chrome (light theme):
- **Background:** warm greige `#ECEBE3`.
- **Nav:** Portfolio · Our Process · About · Locations ▾, plus a dark green pill CTA **"Start a
  project ↗"**.
- **Breadcrumb eyebrow:** "BASEMENT FINISHING", with **"View pricing ↓"** on the right.
- **Headline:** the italic word is set in warm tan/brown.
- **Active stage card:** solid dark green; the others have hairline borders.

---

## 3. The "skeleton" (the SEO process he insists comes first)

1. **Business intake:**
   - crawl the existing site (it found ~147 pages) and the Google Business Profile
   - record every service, town served, published price and award
   - **flag conflicts instead of guessing** (29 flags, e.g. four different phone numbers), and fix
     the facts before building.
2. **Keywords → sitemap:** ~318 keywords became **34 pages**, only 5 of them service pages, in five
   groups: services, service areas, blog, company and legal. One main keyword per page, and no two
   pages fight for the same one.
3. **The 4 checks every page must pass:**
   1. Do people search for it?
   2. Does Google currently rank pages *about exactly this* term?
   3. Does the business actually sell it?
   4. Is there enough unique to say? (e.g. "luxury kitchen renovation" folds into "custom kitchen
      renovation")
4. **Launch checks, on staging, before Google sees it:**
   - Lighthouse 100 for Performance, SEO, Accessibility and Best Practices
   - pages readable by AI agents (agentic browsing and SEO)
   - publish only after everything passes, because re-crawling a bad first index takes months.
5. **Never forget conversion.** The site is a business asset. Don't let flash bury the CTA.

---

## 4. How we'd build it (our stack, matching this repo)

The geometry looks **code-built** (primitives with rounded edges and PBR materials), which fits
"built in minutes". That means we can build it ourselves with no 3D modeling and no paid assets.

- **Engine:** Three.js loaded as an ES module (jsDelivr is allowed in the `10kwebsites` environment).
  Plain HTML/CSS/JS with no build step, the same as the 10k-websites skill.
- **Scene:**
  - procedural rooms from `RoundedBoxGeometry`, `CylinderGeometry` and `LatheGeometry`
  - `RoomEnvironment` for image-based lighting (needs no HDRI download)
  - `ACESFilmic` tone mapping, PCF soft shadows on a single sun, and a baked contact-shadow plane
    under the slab.
- **Cutaway:** the front walls are separate meshes, and the wall handle animates `scale.y` or
  position. `Half wall / Open` swaps the divider mesh.
- **Viewpoints:** named camera rigs (position + target) for Model, Island and Sofa, tweened with
  GSAP or a hand-rolled ease.
  - **Model view:** OrbitControls with clamped polar angle and zoom.
  - **First-person:** pointer-drag yaw/pitch with clamps.
- **Materials:** cabinet material presets (color, roughness, small procedural wood-grain canvas
  texture), swapped on swatch click.
- **Time of day:** one `t` value (0 to 1) drives:
  - sun direction, color and intensity
  - hemisphere light
  - the background and window sky gradient
  - the lamp, pendant and fireplace emissive intensity and point lights.
- **Performance, the part that makes it rank:**
  - The page ships as real server HTML first: headline, copy, services, reviews, CTA, schema.
  - The canvas loads after first paint, on `requestIdleCallback` or on interaction, behind a
    lightweight poster image. That keeps the LCP element as text or a poster, never WebGL.
  - On low-power devices, `prefers-reduced-motion` or save-data, show the poster plus a "Explore in
    3D" button instead of auto-loading.
  - Target a JS budget under ~200 KB gzipped for Three.js plus the scene, and pause rendering when
    the canvas is offscreen.
- **Accessibility:**
  - every control is a real `<button>` with `aria-pressed` or slider semantics
  - full keyboard support
  - a visually hidden text description of the room
  - captions for the guided tour.
- **Agentic SEO:**
  - semantic HTML and JSON-LD (`HomeAndConstructionBusiness`, `Service`, `FAQPage`,
    `BreadcrumbList`, `Review`)
  - `llms.txt` and clean internal linking
  - one H1 per page that matches its target keyword.

### Suggested site plan to mirror the demo
- **Home:** the interactive kitchen + living room (Model/Island/Sofa, wall, cabinetry, light,
  listen, "See the real remodel"), then the normal sections: services, process, portfolio, reviews,
  service areas, CTA.
- **Kitchen remodeling:** the same engine, with a finish configurator (cabinets, counters,
  hardware) and the time-of-day slider.
- **Bathroom remodeling:** a budget slider that morphs finish tiers, plus a "step into the shower"
  view.
- **Basement finishing:** the 6-stage build scroller with Room / Lounge / Wet bar layouts.
- **Whole-home remodeling:** a scroll-scrubbed renovation timelapse of the house exterior and
  interior.
- **Service-area, blog, company and legal pages:** fast, mostly static templates that share the
  same design tokens.

---

## 5. Open decisions before building
- **Which business is this for?** A real client (we'd run the intake on their current site and
  Google Business Profile first) or a demo/concept brand?
- **Real project photos for "See the real remodel"** (strongly recommended for trust), or
  generated placeholders clearly labeled as such?
- **Scope for v1:** homepage hero only, or homepage + all service pages?
