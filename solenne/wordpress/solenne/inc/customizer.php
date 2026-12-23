<?php
/**
 * Appearance > Customize > Solenne film.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

add_action( 'customize_register', 'solenne_customize' );
function solenne_customize( $wp_customize ) {
	$wp_customize->add_panel(
		'solenne',
		array(
			'title'       => __( 'Solenne film', 'solenne' ),
			'description' => __( 'The words, prices and colors of the homepage film. Open a scene and the preview jumps to it. Clear a field and save to leave it blank.', 'solenne' ),
			'priority'    => 25,
		)
	);

	foreach ( solenne_sections() as $sid => $section ) {
		$section_id = 'solenne_' . $sid;
		$wp_customize->add_section( $section_id, array( 'title' => $section[0], 'description' => $section[1], 'panel' => 'solenne' ) );

		foreach ( $section[3] as $key => $f ) {
			$type    = $f[0];
			$max     = isset( $f[3] ) ? $f[3] : 0;
			$choices = isset( $f[5] ) ? $f[5] : array();
			$id      = 'solenne_' . $key;
			if ( 'wc_product' === $type && ! class_exists( 'WooCommerce' ) ) {
				continue;
			}
			$wp_customize->add_setting( $id, array( 'default' => $f[2], 'transport' => 'refresh', 'sanitize_callback' => solenne_sanitizer( $type, $max, $choices, $f[2] ) ) );

			$args = array( 'label' => $f[1], 'section' => $section_id, 'description' => isset( $f[4] ) ? $f[4] : '' );
			if ( 'color' === $type ) {
				$wp_customize->add_control( new WP_Customize_Color_Control( $wp_customize, $id, $args ) );
				continue;
			}
			if ( 'image' === $type ) {
				$wp_customize->add_control( new WP_Customize_Media_Control( $wp_customize, $id, $args + array( 'mime_type' => 'image' ) ) );
				continue;
			}
			if ( 'wc_product' === $type ) {
				$type    = 'select';
				$choices = solenne_wc_product_choices();
			}
			// A browser "url" field would refuse #own, so links are plain text here and cleaned on save.
			$args['type'] = 'link' === $type ? 'text' : $type;
			if ( $choices ) {
				$args['choices'] = $choices;
			}
			$args['input_attrs'] = array_filter( array( 'maxlength' => $max ) );
			if ( 'number' === $type ) {
				$args['input_attrs'] = array( 'min' => 0, 'step' => '0.01' );
			}
			$wp_customize->add_control( $id, $args );
		}
	}
}

add_action( 'customize_controls_enqueue_scripts', 'solenne_customize_controls' );
function solenne_customize_controls() {
	wp_enqueue_script( 'solenne-customize', get_template_directory_uri() . '/assets/customize-controls.js', array( 'customize-controls' ), SOLENNE_VERSION, true );
	$map = array();
	foreach ( solenne_sections() as $id => $section ) {
		if ( $section[2] ) {
			$map[ 'solenne_' . $id ] = $section[2];
		}
	}
	wp_localize_script( 'solenne-customize', 'solenneChapters', $map );
}

add_action( 'customize_preview_init', 'solenne_customize_preview' );
function solenne_customize_preview() {
	wp_enqueue_script( 'solenne-preview', get_template_directory_uri() . '/assets/customize-preview.js', array( 'customize-preview' ), SOLENNE_VERSION, true );
}
