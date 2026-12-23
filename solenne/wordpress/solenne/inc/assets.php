<?php
/**
 * Scripts and styles, and keeping speed plugins away from the 3D files.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

/** Hashed file names from the build. */
function solenne_build() {
	static $entry = null;
	if ( null === $entry ) {
		$file  = get_template_directory() . '/assets/film/manifest.php';
		$entry = is_readable( $file ) ? require $file : array( 'js' => '', 'css' => '' );
	}
	return $entry;
}

add_action( 'wp_enqueue_scripts', 'solenne_assets' );
function solenne_assets() {
	$uri   = get_template_directory_uri() . '/assets/';
	$build = solenne_build();
	// The build puts a hash in these names, so no version query is needed. On the script it would also
	// make the browser load the module twice, because its own chunks import it without the query.
	wp_enqueue_style( 'solenne-film', $uri . 'film/' . $build['css'], array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
	wp_enqueue_style( 'solenne-theme', $uri . 'theme.css', array( 'solenne-film' ), SOLENNE_VERSION );
	wp_add_inline_style( 'solenne-theme', solenne_css() );
	wp_enqueue_script( 'solenne-theme', $uri . 'theme.js', array(), SOLENNE_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );

	if ( solenne_is_film() ) {
		wp_enqueue_script_module( 'solenne-film', $uri . 'film/' . $build['js'], array(), null );
	} elseif ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}

/** The film has no blocks or shop templates in it, so it does not need their styles. */
add_action( 'wp_enqueue_scripts', 'solenne_trim_film', 100 );
function solenne_trim_film() {
	if ( ! solenne_is_film() ) {
		return;
	}
	foreach ( array( 'wp-block-library', 'wp-block-library-theme', 'classic-theme-styles', 'global-styles', 'woocommerce-general', 'woocommerce-layout', 'woocommerce-smallscreen', 'wc-blocks-style' ) as $handle ) {
		wp_dequeue_style( $handle );
	}
}

add_action( 'wp_head', 'solenne_preload', 2 );
function solenne_preload() {
	$build = solenne_build();
	if ( ! empty( $build['font'] ) ) {
		printf( '<link rel="preload" as="font" type="font/woff2" crossorigin href="%s">' . "\n", esc_url( get_template_directory_uri() . '/assets/film/' . $build['font'] ) );
	}
}

/* Speed plugins: leave the module and its settings as they are. */
add_filter( 'wp_script_attributes', 'solenne_script_attributes' );
function solenne_script_attributes( $attr ) {
	if ( isset( $attr['id'] ) && 'solenne-film-js-module' === $attr['id'] ) {
		$attr += array( 'data-no-optimize' => '1', 'data-no-defer' => '1', 'data-no-minify' => '1', 'data-cfasync' => 'false' );
	}
	return $attr;
}

function solenne_exclude_list( $list ) {
	$list   = is_array( $list ) ? $list : array_filter( array_map( 'trim', explode( ',', (string) $list ) ) );
	$list[] = 'solenne/assets/film/';
	return $list;
}
foreach ( array( 'rocket_delay_js_exclusions', 'rocket_exclude_defer_js', 'rocket_exclude_js', 'litespeed_optimize_js_excludes', 'litespeed_optm_js_defer_exc', 'litespeed_optm_gm_js_exc', 'sgo_js_minify_exclude', 'sgo_js_async_exclude', 'sgo_javascript_combine_exclude' ) as $solenne_hook ) {
	add_filter( $solenne_hook, 'solenne_exclude_list' );
}
add_filter(
	'autoptimize_filter_js_exclude',
	function ( $list ) {
		return is_array( $list ) ? solenne_exclude_list( $list ) : $list . ', solenne/assets/film/';
	}
);
