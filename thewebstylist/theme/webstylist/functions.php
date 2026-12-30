<?php
/** The Web Stylist theme. */
if (!defined('ABSPATH')) exit;

define('TWS_VER', '1.2.0');
require get_template_directory() . '/inc/content.php';
require get_template_directory() . '/inc/customizer.php';
require get_template_directory() . '/inc/seo.php';

add_action('after_setup_theme', function () {
	add_theme_support('title-tag');
	add_theme_support('post-thumbnails');
	add_theme_support('html5', ['search-form', 'gallery', 'caption', 'style', 'script']);
	add_theme_support('responsive-embeds');
	register_nav_menus(['primary' => 'Main menu (leave empty to use Work, Services, About, Contact)']);
});

add_action('wp_enqueue_scripts', function () {
	$dir = get_template_directory();
	$uri = get_template_directory_uri();
	wp_enqueue_style('webstylist', $uri . '/assets/css/main.css', [], filemtime($dir . '/assets/css/main.css'));
	wp_enqueue_script('webstylist', $uri . '/assets/js/main.js', [], filemtime($dir . '/assets/js/main.js'), ['strategy' => 'defer', 'in_footer' => true]);
	// The theme's own templates never use these.
	if (is_front_page() || is_page('services')) {
		wp_dequeue_style('wp-block-library');
		wp_dequeue_style('classic-theme-styles');
		wp_dequeue_style('global-styles');
	}
}, 20);

/**
 * Sterling Forms: the form markup lives in the theme, so ask the plugin for its
 * connector on any page that prints the form. Does nothing if the plugin is off.
 */
function tws_need_form() {
	foreach (['sterling-forms-core', 'sterling-forms-connector'] as $h) {
		if (wp_script_is($h, 'registered')) wp_enqueue_script($h);
	}
}

add_action('wp_head', function () {
	$f = get_template_directory_uri() . '/assets/fonts/';
	echo '<link rel="preload" href="' . esc_url($f . 'montserrat.woff2') . '" as="font" type="font/woff2" crossorigin>' . "\n";
	echo "<script>document.documentElement.classList.add('js')</script>\n";
}, 1);

remove_action('wp_head', 'print_emoji_detection_script', 7);
remove_action('wp_print_styles', 'print_emoji_styles');

/* ---------- helpers ---------- */

/** Theme asset URL. */
function tws_asset($path) { return get_template_directory_uri() . '/assets/' . ltrim($path, '/'); }

/** Image URL: accepts a bundled file name or a full URL picked in the Customizer. */
function tws_src($v) { return preg_match('~^(https?:)?//~', $v) ? $v : tws_asset('img/' . $v); }

/** <img> with real dimensions for bundled files, so nothing shifts while loading. */
function tws_img($v, $alt = '', $attr = '') {
	$size = '';
	$file = get_template_directory() . '/assets/img/' . $v;
	if (!preg_match('~^(https?:)?//~', $v) && is_file($file)) {
		static $cache = [];
		if (!isset($cache[$v])) $cache[$v] = getimagesize($file);
		if ($cache[$v]) $size = ' width="' . (int) $cache[$v][0] . '" height="' . (int) $cache[$v][1] . '"';
	}
	if (strpos($attr, 'loading=') === false && strpos($attr, 'fetchpriority') === false) $attr .= ' loading="lazy"';
	return '<img src="' . esc_url(tws_src($v)) . '" alt="' . esc_attr($alt) . '"' . $size . ' decoding="async" ' . trim($attr) . '>';
}

/** Width over height, so the gallery can give every picture its whole shape. */
function tws_ratio($v) {
	$f = get_template_directory() . '/assets/img/' . $v;
	$s = !preg_match('~^(https?:)?//~', $v) && is_file($f) ? getimagesize($f) : false;
	if (!$s && ($id = attachment_url_to_postid($v)) && ($m = wp_get_attachment_metadata($id)) && !empty($m['height'])) $s = [$m['width'], $m['height']];
	return $s ? round($s[0] / $s[1], 4) : 1.8;
}

/** Editable text. *word* turns bold. */
function tws($key) { return get_theme_mod('tws_' . $key, tws_default($key)); }
/* "Ai" keeps its small i even inside uppercase headings. */
function tws_ai($s) { return preg_replace('/\bAi\b/u', '<span class="ai">Ai</span>', $s); }
function tws_rich($s) { return tws_ai(preg_replace('/\*(.+?)\*/u', '<em>$1</em>', esc_html($s))); }
function tws_e($key) { echo tws_rich(tws($key)); }

/** Smaller file of an opening eye for phones. */
function tws_eye_set($n) {
	return ' srcset="' . esc_url(tws_asset("img/$n-m.webp")) . ' 1100w, ' . esc_url(tws_asset("img/$n.webp")) . ' 1800w" sizes="(max-width:940px) 366px, 1800px"';
}

/** Site links accept "/services/" or a full URL. */
function tws_url($u) { return $u !== '' && $u[0] === '/' ? home_url($u) : $u; }
function tws_is_ext($u) { return $u !== '' && $u[0] !== '/' && $u[0] !== '#' && strpos($u, home_url()) !== 0; }
function tws_link_attr($u) {
	return 'href="' . esc_url(tws_url($u)) . '"' . (tws_is_ext($u) ? ' target="_blank" rel="noopener"' : '');
}
function tws_arrow() { return '<svg class="arw" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; }

/** Main menu: the five links, real pages only. */
function tws_menu() {
	$items = [['Work', '/client-sites/'], ['Services', '/services/'], ['About', '/about/'], ['Contact', '/contact/']];
	$loc = get_nav_menu_locations();
	if (!empty($loc['primary']) && ($set = wp_get_nav_menu_items($loc['primary']))) {
		$items = array_map(function ($i) { return [$i->title, $i->url]; }, $set);
	}
	$here = trailingslashit(home_url(strtok($_SERVER['REQUEST_URI'] ?? '/', '?')));
	foreach ($items as $i) {
		$url = tws_url($i[1]);
		$cur = $here === trailingslashit($url) ? ' aria-current="page"' : '';
		echo '<li><a href="' . esc_url($url) . '"' . $cur . '>' . esc_html($i[0]) . '</a></li>';
	}
}
