<?php
/**
 * Yoast owns titles, descriptions, canonicals and Open Graph when it is active.
 * This file adds local business data, and fills the gap if Yoast is ever off.
 */
if (!defined('ABSPATH')) exit;

function tws_seo_defaults() {
	if (is_front_page()) return ['Web Designer in Pasadena & Los Angeles | The Web Stylist', 'Custom websites, branding and motion by Sterling Williams, a web designer and creative director in Pasadena serving Los Angeles. See the work and start a project.'];
	if (is_page('services')) return ['Web Design, Branding & Website Care | The Web Stylist', 'Custom web design, branding, motion, Ai content, SEO and website care from Sterling Williams in Pasadena, serving businesses and artists across Los Angeles.'];
	return null;
}

add_filter('pre_get_document_title', function ($t) {
	$d = defined('WPSEO_VERSION') ? null : tws_seo_defaults();
	return $d ? $d[0] : $t;
});

add_action('wp_head', function () {
	if (!defined('WPSEO_VERSION') && ($d = tws_seo_defaults())) {
		$url = is_front_page() ? home_url('/') : get_permalink();
		$og = tws_asset('img/og-home.jpg');
		printf('<meta name="description" content="%s">' . "\n", esc_attr($d[1]));
		foreach (['og:type' => 'website', 'og:title' => $d[0], 'og:description' => $d[1], 'og:url' => $url, 'og:image' => $og, 'og:image:width' => 1200, 'og:image:height' => 630] as $p => $c) {
			printf('<meta property="%s" content="%s">' . "\n", $p, esc_attr($c));
		}
		echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
	}

	$biz = [
		'@context' => 'https://schema.org', '@type' => 'ProfessionalService', '@id' => home_url('/#studio'),
		'name' => 'The Web Stylist', 'url' => home_url('/'), 'logo' => tws_asset('img/logo-dark.webp'), 'image' => tws_asset('img/og-home.jpg'),
		'telephone' => '+' . tws('tel'), 'email' => tws('email'),
		'description' => 'Custom web design, branding and creative direction by Sterling Williams.',
		'founder' => ['@type' => 'Person', 'name' => 'Sterling Williams', 'jobTitle' => 'Web designer and creative director', 'url' => home_url('/about/')],
		'address' => ['@type' => 'PostalAddress', 'addressLocality' => 'Pasadena', 'addressRegion' => 'CA', 'addressCountry' => 'US'],
		'areaServed' => [['@type' => 'City', 'name' => 'Pasadena'], ['@type' => 'City', 'name' => 'Los Angeles']],
		'sameAs' => ['https://www.instagram.com/thewebstylist', 'https://www.facebook.com/thewebstylist', 'https://www.youtube.com/thewebstylist'],
	];
	if (is_page('services')) {
		$biz['hasOfferCatalog'] = ['@type' => 'OfferCatalog', 'name' => 'Services', 'itemListElement' => array_map(function ($c) {
			return ['@type' => 'Offer', 'itemOffered' => ['@type' => 'Service', 'name' => $c['title'], 'description' => $c['text'], 'url' => home_url('/services/#' . $c['id'])]];
		}, tws_chapters())];
	}
	if (is_front_page() || is_page(['services', 'about', 'contact'])) {
		echo '<script type="application/ld+json">' . wp_json_encode($biz, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "</script>\n";
	}
}, 5);

/* Any page without its own share image uses the site one. */
add_action('wpseo_add_opengraph_images', function ($images) {
	if (is_object($images) && method_exists($images, 'has_images') && !$images->has_images()) $images->add_image(['url' => tws_asset('img/og-home.jpg'), 'width' => 1200, 'height' => 630, 'type' => 'image/jpeg']);
}, 99);
