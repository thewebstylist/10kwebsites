# The Web Stylist redesign

Custom WordPress theme for thewebstylist.com. No page builder, no jQuery, no animation library.

- `theme/webstylist/` is the theme. Copy it to `wp-content/themes/` on a **staging** site and activate it.
- Every word, link and image is edited in **Appearance > Customize > The Web Stylist**. Defaults live in `inc/content.php`.
- Yoast keeps ownership of titles, descriptions, canonicals and share tags. The theme adds local business and service data, and a default share image.
- The project form uses the existing Sterling Forms form (`tws-homepage-project-inquiry`). If the plugin is off, visitors see direct contact details instead.
- `tools/seed-local.php` fills an empty local WordPress with the kept pages. Do not run it on the live site.
- `DESIGN.md` holds the design direction and rules.

Status: homepage and Services are designed and waiting for approval. Work, About, Contact and the rest use plain templates for now. No redirects are in place yet.
