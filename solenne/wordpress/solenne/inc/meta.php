<?php
/**
 * Homepage search and sharing tags, unless an SEO plugin handles them.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

function solenne_has_seo_plugin() {
	return defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' ) || defined( 'SEOPRESS_VERSION' ) || defined( 'THE_SEO_FRAMEWORK_VERSION' );
}

add_filter( 'pre_get_document_title', 'solenne_title', 5 );
function solenne_title( $title ) {
	$own = solenne_is_film() && ! solenne_has_seo_plugin() ? solenne_get( 'meta_title' ) : '';
	return $own ? $own : $title;
}

add_action( 'wp_head', 'solenne_meta', 5 );
function solenne_meta() {
	printf( '<meta name="theme-color" content="%s">' . "\n", esc_attr( solenne_is_film() ? solenne_get( 'c_night' ) : solenne_get( 'c_bone' ) ) );
	if ( ! has_site_icon() ) {
		printf( '<link rel="icon" href="%s" type="image/svg+xml">' . "\n", esc_url( get_template_directory_uri() . '/assets/icon.svg' ) );
	}
	if ( ! solenne_is_film() || solenne_has_seo_plugin() ) {
		return;
	}
	$image = (int) solenne_get( 'og_image' );
	$src   = $image ? wp_get_attachment_image_src( $image, 'full' ) : false;
	$src   = $src ? $src : array( get_template_directory_uri() . '/assets/og.jpg', 1200, 630 );
	$tags  = array(
		'og:type'         => 'website',
		'og:url'          => home_url( '/' ),
		'og:site_name'    => get_bloginfo( 'name' ),
		'og:title'        => wp_get_document_title(),
		'og:description'  => solenne_text( 'meta_text' ),
		'og:image'        => $src[0],
		'og:image:width'  => $src[1],
		'og:image:height' => $src[2],
	);
	printf( '<meta name="description" content="%s">' . "\n", esc_attr( solenne_text( 'meta_text' ) ) );
	foreach ( $tags as $name => $value ) {
		printf( '<meta property="%s" content="%s">' . "\n", esc_attr( $name ), esc_attr( $value ) );
	}
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
}

