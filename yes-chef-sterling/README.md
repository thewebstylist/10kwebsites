# Yes Chef Sterling! — 3D walk-through website

An immersive website for **Yes Chef Sterling!** (Pasadena, CA): a fullscreen landing page, a
walkable 3D restaurant built with Three.js, and a conventional **Classic View** with the
same content. Plain HTML, CSS and JavaScript — no build step, no server code.

> **Demo status.** Prices, hours, phone, address, the menu, class schedule and the chef bio are
> **sample content** and are tagged “Sample” on the site. All forms are **demos**: they validate,
> show a preview and keep the request in the visitor’s own browser. Nothing is booked, reserved
> or sent anywhere.

---

## 1. Preview it on your computer

The site uses JavaScript modules, so it must be opened through a small local web server
(double-clicking `index.html` will not work).

**You need one of these (either is fine):**

- **Python 3** (already on most Macs and Linux machines; Windows: python.org), or
- **Node.js 18+** (nodejs.org)

**Then, in a terminal:**

```bash
cd yes-chef-sterling

# Option A — Python
python3 -m http.server 8080

# Option B — Node
npx serve -l 8080 .
```

Open **http://localhost:8080** in Chrome, Edge, Firefox or Safari. Press `Ctrl+C` in the
terminal to stop the server.

To test on your phone: keep the server running, make sure the phone is on the same Wi-Fi, and
open `http://<your-computer's-IP>:8080`.

## 2. Put it online

Upload the whole `yes-chef-sterling` folder to any static host (Netlify, Cloudflare Pages,
GitHub Pages, Vercel, an ordinary web host’s `public_html`, etc.). No server settings are needed.
Keep the folder structure exactly as it is.

## 3. How visitors use it

| | Desktop | Phone / tablet |
|---|---|---|
| Walk | `W A S D` or arrow keys (`Shift` = faster) | Left-thumb joystick |
| Look | Drag with the mouse · optional **Mouse look** button (or `L`) locks the pointer | Drag anywhere else (works at the same time as the joystick) |
| Open things | Point at them and press `E` / `Enter`, or click them or their label | Tap the object, its label, or the big button at the bottom |
| Doors | Walk close, press `Space` (or the on-screen button) | Tap the on-screen button |
| Back to the entrance | `H` or the **Entrance** button | **Entrance** button |
| Pause / release mouse | `Esc` | **Pause** button |

The menu (top right) has **Book Chef Sterling**, all the pages, “Go to” shortcuts for every
room, and the **Classic View**. Visitors without WebGL, and anyone who prefers it, get the
Classic View automatically.

---

## 4. Change the business content — `js/content.js`

Everything a visitor reads comes from **one file**: `js/content.js`. Both the 3D tour and the
Classic View read from it.

- **Name, tagline, phone, email, address, hours:** `BRAND`
- **Chef bio and photo:** `CHEF`
- **Menu dishes and prices:** `MENU`
- **Tables and seat counts:** `TABLES` (the reservation form uses these limits)
- **Private chef / catering / meal prep packages:** `PRIVATE_CHEF`, `CATERING`, `MEAL_PREP`
- **Classes:** `CLASSES` (day of week + time; the next dates are calculated automatically in
  Pacific Time)

**Removing “Sample” tags:** every demo item has `sample: true`. Once you replace an item with
real details, change it to `sample: false` (or delete the line) and the tag disappears.

**Chef Sterling’s photo:** save a headshot as `assets/img/chef-sterling.webp` (about 1000 px
wide), then in `content.js` set `photo: 'assets/img/chef-sterling.webp'` inside `CHEF`.
Until then a clearly marked placeholder is shown.

**Dish and service photos** live in `assets/img/`. To swap one, replace the file with your own
photo of the same name (WebP or JPG, ~1024 px wide), or change the `img` path in `content.js`.

## 5. Change branding (colors, fonts, logo)

- **Website colors:** the `:root` block at the top of `css/style.css` (`--copper`, `--cream`,
  `--ink`, …).
- **3D material colors:** `PALETTE` at the top of `js/world.js`.
- **Fonts:** Cormorant Garamond (headings) and Inter (text), self-hosted in `fonts/`. To swap,
  add `.woff2` files and update the `@font-face` rules and `--font-display` / `--font-body`.
- **Logo:** the emblem is vector artwork in the `<svg>` block at the top of `index.html`
  (symbols `#emblem` and `#mark`). Stand-alone copies are in `assets/logo/` (`emblem.svg`,
  `mark.svg`, `favicon.svg`). The 3D signs draw the same emblem in `js/textures.js`
  (`drawEmblem`, `drawMark`). Replace those if you get a professionally designed logo.
- **Landing / social preview image:** `assets/img/hero-preview.webp` (page) and
  `hero-preview.jpg` (link previews). It is a render of the 3D scene; replace it with a photo
  of the real restaurant when you have one.

## 6. Change the 3D space — `js/world.js`

The whole building is made in code (no 3D model files), so it is small and editable.

- **Move or add tables:** `TABLE_LAYOUT` near the top (x / z in metres; the room runs
  x −12…12, z −10…10, front door at z = 10). Add the matching table to `TABLES` in
  `content.js` so the reservation form knows its seats.
- **“Go to” spots:** `DESTS` (where a visitor lands and what they look at).
- **Clickable things:** search for `interactable(` — each call links an object to a panel
  (`kind: 'table' | 'menu' | 'counter' | 'classes' | 'catering' | 'mealprep' | 'host'`).
- **Doors:** search for `makeDoor(` (hinge position, width, which way it swings).
- **Lights:** the “Lighting” section (`spot(...)`, `point(...)`).
- **Collisions** come from boxes added with `addCollider(...)` (or `box(..., { collide: true })`) next to each wall and furniture
  piece; walls and furniture you add should get one too.

Movement speed, look sensitivity and reach are constants at the top of `js/tour.js`.

## 7. Forms and email

The forms are demos by design (you chose “No email” during setup). Each request is validated,
previewed and saved only in the visitor’s browser (`localStorage`, key `ycs-demo-requests`).

To receive real requests later, connect the form to a form service or your own server endpoint
in `js/ui.js` (function `onSubmit`). Keep any API keys or email passwords **on the server**,
never in these files, and change the demo wording in the preview once requests are really sent.

## 8. Files

```
index.html            page structure, logo SVG, landing, HUD, overlays
css/style.css         all styles (brand tokens at the top)
js/content.js         ← business content (edit this most)
js/main.js            views, menu, routing, loading/fallbacks
js/ui.js              panels, demo forms, Classic View
js/tour.js            camera, movement, collisions, doors, labels, touch controls
js/world.js           the 3D building, furniture, lights
js/textures.js        procedural textures and 3D signage
vendor/               Three.js r170 (MIT) and the few add-ons used
fonts/                self-hosted fonts (SIL Open Font License)
assets/img/           AI-generated food/scene images + hero render
assets/logo/          logo SVGs
ASSETS.md             where every asset came from and its license
```

`window.__tour` is exposed in the browser console for testing; it is harmless and can be
removed from `js/main.js`.

## 9. Browser support & performance

Current Chrome, Edge, Firefox and Safari (desktop and mobile). Phones and low-power devices
automatically use a lighter render mode (no bloom or real-time shadows), and any device that
renders slowly in the first seconds drops to that mode too. Visitors with “reduce motion”
turned on get instant teleports and calmer flames. Total download is about 2.5 MB.
