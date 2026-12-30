# The Web Stylist: design direction

**Idea.** See it through the eye. The homepage already opened on Sterling's film of eyes reflecting the world.
Now the scroll goes through one: into the pupil, with Los Angeles in the iris, and out into the client work.

- **The eye.** Each main page opens on its own eye. Homepage: Los Angeles at sunset. Services: ice and aurora. The iris follows the pointer and drifts on its own when nobody is steering. On the homepage the pupil breathes, and every few seconds the next eye opens out of it: eleven eyes from Sterling's film, in a loop, all sharing one pupil position (53.5%, 51.7%). WebGL draws it (`FS` in `main.js`); without WebGL two pictures and a growing circle make the same trip. It never depends on video autoplay.
- **The circle.** The pupil is the one recurring shape: it opens the work, the menu, the service pictures, the testimonial portraits and the halo behind Sterling.
- **Client work.** One site at a time, pinned. On desktop each site rises over the last. On phones the sites turn on a wheel, so everything stays inside the screen. Sites 1 to 5 open the page this way; the rest stand up one by one in a gallery whose rows are justified, so no screenshot is ever cropped.
- **Concept sites.** One pane open at a time. The film always keeps its 16:9 shape. Closed panes glow with the colors of their site.
- **Services.** One real client site goes from 1440 px to 390 px as you scroll (four real captures). The chapters then stack, each sliding over the one before.

## System
| Role | Value |
|---|---|
| Ink / raised ink | `#0b0c0e` / `#15171a` |
| White / mist | `#ffffff` / `#eef0f2` |
| Yellow (Start a project, emphasis, testimonials) | `#f1cf2f` |
| Blue (focus ring, glow) | `#18bce8` |
| Type | Montserrat only. Headings are light (300) with the key words in semibold (600), sentence case, tight tracking. No italics, no serif |
| Body | Montserrat 450, 16 to 19 px. Nothing on the site is under 14 px |
| Shape | rounded sheets that slide over each other, round buttons |

Rules: "Start a project" is the yellow button. Write "Ai", never "AI". No page builder, no jQuery, no animation library.
Every size is set through `--fs`. Some phones and in-app browsers enlarge text, and `fitType()` in `main.js` keeps headings at the size they were drawn.
With reduced motion on, every pinned scene becomes a plain, complete page.

## Homepage order
Eye > Client work > Client gallery > Services > Testimonials > Concept sites > About > Start a project > Footer
