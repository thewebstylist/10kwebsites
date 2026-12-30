<?php
/** Local preview only: wp eval-file tools/seed-local.php. Creates the kept pages at their real slugs with the Google titles from the page plan. */
$next = 'This page gets its full design next, in the same style as the homepage and Services.';
$pages = [
	'home' => ['The Web Stylist', '', 'Web Designer in Pasadena & Los Angeles | The Web Stylist', 'Custom websites, branding and motion by Sterling Williams, a web designer and creative director in Pasadena serving Los Angeles. See the work and start a project.'],
	'services' => ['Services', '', 'Web Design, Branding & Website Care | The Web Stylist', 'Custom web design, branding, motion, Ai content, SEO and website care from Sterling Williams in Pasadena, serving businesses and artists across Los Angeles.'],
	'client-sites' => ['Work', $next, 'Website & Branding Portfolio | The Web Stylist', ''],
	'about' => ['About', $next, 'About Sterling Williams | The Web Stylist', ''],
	'contact' => ['Contact', $next, 'Contact a Pasadena Web Designer | The Web Stylist', ''],
	'get-a-free-quote' => ['Start a project', '', 'Get a Website Design Quote | The Web Stylist', ''],
	'testimonials' => ['Testimonials', $next, 'Client Testimonials | The Web Stylist', ''],
	'pricing-packages' => ['Packages and pricing', $next, 'Website Design Packages & Pricing | The Web Stylist', ''],
	'brand-mockups' => ['Branding', $next, 'Brand Identity, Logos & Graphic Art | The Web Stylist', ''],
	'media-content' => ['Motion and media', $next, 'Video, Motion & Photography Work | The Web Stylist', ''],
	'ai-content-creation' => ['Ai content creation', $next, 'Ai Content Creation for Businesses | The Web Stylist', ''],
	'seo-services' => ['SEO services', $next, 'SEO Services in Pasadena & Los Angeles | The Web Stylist', ''],
	'site-speed-optimization' => ['Speed and care', $next, 'Website Speed Optimization & Care | The Web Stylist', ''],
	'spotlight' => ['Spotlight sites', $next, 'Spotlight Websites for Actors & Artists | The Web Stylist', ''],
	'custom-cards' => ['Custom cards', $next, 'Custom Greeting Cards | The Web Stylist', ''],
	'privacy-policy' => ['Privacy policy', $next, '', ''],
	'blog' => ['Journal', '', 'Web Design & Branding Journal | The Web Stylist', ''],
];
foreach ($pages as $slug => $p) {
	$old = get_page_by_path($slug);
	$id = wp_insert_post(['ID' => $old ? $old->ID : 0, 'post_type' => 'page', 'post_status' => 'publish', 'post_name' => $slug, 'post_title' => $p[0], 'post_content' => $p[1]]);
	if ($p[2]) update_post_meta($id, '_yoast_wpseo_title', $p[2]);
	if ($p[3]) update_post_meta($id, '_yoast_wpseo_metadesc', $p[3]);
	if ($slug === 'home') {
		update_option('show_on_front', 'page'); update_option('page_on_front', $id);
		$og = get_template_directory_uri() . '/assets/img/og-home.jpg';
		foreach (['_yoast_wpseo_opengraph-image', '_yoast_wpseo_twitter-image'] as $k) update_post_meta($id, $k, $og);
	}
	if ($slug === 'blog') update_option('page_for_posts', $id);
}
echo "seeded\n";
