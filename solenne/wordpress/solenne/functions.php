<?php
/**
 * Solenne theme setup.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

define( 'SOLENNE_VERSION', wp_get_theme( get_template() )->get( 'Version' ) );

require get_template_directory() . '/inc/fields.php';
require get_template_directory() . '/inc/color.php';
require get_template_directory() . '/inc/film.php';
require get_template_directory() . '/inc/assets.php';
require get_template_directory() . '/inc/meta.php';
require get_template_directory() . '/inc/customizer.php';
require get_template_directory() . '/inc/setup-page.php';
if ( class_exists( 'WooCommerce' ) ) {
	require get_template_directory() . '/inc/woocommerce.php';
}

add_action( 'after_setup_theme', 'solenne_setup' );
function solenne_setup() {
	load_theme_textdomain( 'solenne', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'custom-logo', array( 'flex-width' => true, 'flex-height' => true, 'height' => 80, 'width' => 320 ) );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'editor-styles' );
	add_editor_style( 'assets/editor.css' );
	add_theme_support( 'woocommerce' );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
	register_nav_menus(
		array(
			'primary' => __( 'Main menu', 'solenne' ),
			'footer'  => __( 'Footer menu', 'solenne' ),
		)
	);
}

add_action( 'after_setup_theme', 'solenne_content_width', 0 );
function solenne_content_width() {
	$GLOBALS['content_width'] = 760;
}

/** True on the page that plays the film. */
function solenne_is_film() {
	return is_front_page() && ! is_paged();
}

add_filter( 'body_class', 'solenne_body_class' );
function solenne_body_class( $classes ) {
	$classes[] = solenne_is_film() ? 'solenne-film' : 'solenne-inner';
	return $classes;
}

add_filter( 'excerpt_length', 'solenne_excerpt_length' );
function solenne_excerpt_length() {
	return 28;
}

/** Site name with the moon dial, or the uploaded logo tinted to match each scene. */
function solenne_logo() {
	$film = solenne_is_film();
	$href = $film ? '#approach' : home_url( '/' );
	$id   = (int) get_theme_mod( 'custom_logo' );
	$img  = $id ? wp_get_attachment_image_src( $id, 'full' ) : false;

	echo '<a class="logo" href="' . esc_url( $href ) . '"' . ( $film ? ' data-to="approach"' : ' rel="home"' ) . '>';
	if ( $img && $img[1] && $img[2] ) {
		if ( solenne_get( 'logo_tint' ) ) {
			printf(
				'<span class="logo-mark" role="img" aria-label="%1$s" style="--logo:url(%2$s);aspect-ratio:%3$d/%4$d"></span>',
				esc_attr( get_bloginfo( 'name' ) ),
				esc_url( $img[0] ),
				(int) $img[1],
				(int) $img[2]
			);
		} else {
			printf( '<img class="logo-img" src="%s" width="%d" height="%d" alt="%s">', esc_url( $img[0] ), (int) $img[1], (int) $img[2], esc_attr( get_bloginfo( 'name' ) ) );
		}
	} else {
		get_template_part( 'template-parts/moon' );
		echo '<span class="logo-text">' . esc_html( get_bloginfo( 'name' ) ) . '</span>';
	}
	echo '</a>';
}

function solenne_has_menu() {
	return has_nav_menu( 'primary' ) || has_nav_menu( 'footer' );
}

function solenne_menu( $location, $class ) {
	if ( has_nav_menu( $location ) ) {
		wp_nav_menu( array( 'theme_location' => $location, 'container' => false, 'menu_class' => $class, 'depth' => 1, 'fallback_cb' => false ) );
	}
}
