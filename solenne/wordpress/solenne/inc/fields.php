<?php
/**
 * One list of everything an owner can edit. The Customizer, the defaults and the
 * sanitizers are all built from it.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

/** The four finishes the 3D model knows about: name, note, metal, leather, background, big word. */
function solenne_finish_defaults() {
	return array(
		'umbra'    => array( 'Umbra', 'Graphite aluminium, black lambskin', '#3a3938', '#191817', '#869397', '#f3ede2' ),
		'moonrock' => array( 'Moonrock', 'Raw silver aluminium, chalk lambskin', '#cfcac2', '#b9b0a3', '#26343a', '#f4a012' ),
		'ember'    => array( 'Ember', 'Red anodised aluminium, oxblood lambskin', '#c2300f', '#4a120b', '#dba487', '#3d0f08' ),
		'dusk'     => array( 'Dusk', 'Blue anodised aluminium, slate lambskin', '#2c5168', '#1c2c37', '#6a8ea2', '#f3ede2' ),
	);
}

function solenne_part_defaults() {
	return array(
		array( 'Cushion', 'Lambskin over slow foam, stitched with no visible seam where it meets your skin.' ),
		array( 'Shell', 'One block of aluminium, milled to 1.1 mm at its thinnest. The fork, dial and hinge all mount here.' ),
		array( 'Diaphragm', 'A 40 mm gold coated dome with nine ripples, so it moves like a piston and never like a drum skin.' ),
		array( 'Voice coil', 'Fourteen turns of copper ribbon, wound edge on and lighter than a grain of rice.' ),
		array( 'Motor', 'A neodymium ring in a steel basket. It keeps the coil in an even field for its whole travel.' ),
		array( 'Battery', 'A ring shaped cell, because the air behind the driver matters more than a bigger battery.' ),
		array( 'Processor', 'Reads eight microphones 48,000 times a second and writes the opposite wave.' ),
		array( 'Halo', 'Sixty amber diodes behind one light guide. The only display you need.' ),
		array( 'Cap', 'Spun on a lathe, dished by two millimetres. Tap it, turn it, or cover it with your palm to talk.' ),
	);
}

/**
 * Sections, each with: title, description, chapter to show in the preview, fields.
 * Field: key => array( type, label, default, max length, description ).
 */
function solenne_sections() {
	static $sections = null;
	if ( null !== $sections ) {
		return $sections;
	}
	$lines = __( 'Press Enter for a line break.', 'solenne' );

	$sections = array(
		'opening' => array(
			__( '1. Opening', 'solenne' ), '', 'approach',
			array(
				'nav_note'    => array( 'text', __( 'Skip link for keyboard users', 'solenne' ), 'Skip to price and purchase', 60 ),
				'hero_title'  => array( 'text', __( 'Giant headline', 'solenne' ), 'Hear the dark', 28, __( 'Three short words look best.', 'solenne' ) ),
				'hero_text'   => array( 'textarea', __( 'Introduction', 'solenne' ), 'The moon is four hundred times smaller than the sun, and it still puts it out. Totality is a wireless headphone built on the same trick.', 170 ),
				'hero_button' => array( 'text', __( 'Button', 'solenne' ), 'Reserve from {price}', 30, __( '{price} becomes the current price.', 'solenne' ) ),
				'hero_link'   => array( 'link', __( 'Button link', 'solenne' ), '#own', 0, __( '#own jumps to the purchase scene.', 'solenne' ) ),
				'hero_cue'    => array( 'text', __( 'Scroll hint', 'solenne' ), 'Scroll to begin', 30 ),
			),
		),
		'form'    => array(
			__( '2. Three claims', 'solenne' ), __( 'Each title also crosses the screen in giant letters, so keep it short.', 'solenne' ), 'form',
			array(
				'form_nav'     => array( 'text', __( 'Menu label', 'solenne' ), 'Form', 14 ),
				'beat_1_title' => array( 'text', __( 'Claim 1 title', 'solenne' ), '248 grams', 14 ),
				'beat_1_text'  => array( 'textarea', __( 'Claim 1 text', 'solenne' ), 'Each cup is milled from one billet of aluminium, then hollowed until only the strength is left. You will forget it by the second song.', 170 ),
				'beat_2_title' => array( 'text', __( 'Claim 2 title', 'solenne' ), '60 hours', 14 ),
				'beat_2_text'  => array( 'textarea', __( 'Claim 2 text', 'solenne' ), 'One charge covers the flight to Sydney, the flight home, and the working week that follows. Five minutes on the cable buys six more hours.', 170 ),
				'beat_3_title' => array( 'text', __( 'Claim 3 title', 'solenne' ), 'One halo', 14 ),
				'beat_3_text'  => array( 'textarea', __( 'Claim 3 text', 'solenne' ), 'A single line of light circles each cup. It is whole when the battery is full and thins to a crescent as the charge runs down.', 170 ),
			),
		),
		'anatomy' => array(
			__( '3. Parts', 'solenne' ), __( 'Names and descriptions for the nine pieces, from the cushion outward. The pieces themselves are part of the 3D model.', 'solenne' ), 'anatomy',
			array(
				'anatomy_nav'   => array( 'text', __( 'Menu label', 'solenne' ), 'Anatomy', 14 ),
				'anatomy_title' => array( 'textarea', __( 'Heading', 'solenne' ), "Nine layers\nof quiet", 40, $lines ),
			),
		),
		'eclipse' => array(
			__( '4. Eclipse', 'solenne' ), '', 'totality',
			array(
				'totality_nav'   => array( 'text', __( 'Menu label', 'solenne' ), 'Totality', 14 ),
				'hush_1'         => array( 'text', __( 'First line', 'solenne' ), 'First the traffic goes.', 34 ),
				'hush_2'         => array( 'text', __( 'Second line', 'solenne' ), 'Then the room.', 34 ),
				'totality_title' => array( 'textarea', __( 'Heading', 'solenne' ), "Then it is only\nyou and the music.", 46, $lines ),
				'totality_text'  => array( 'textarea', __( 'Text', 'solenne' ), 'Eight microphones listen to the world and answer it with its exact opposite, removing up to 48 dB before it reaches you.', 160 ),
			),
		),
		'finish'  => array(
			__( '5. Finishes', 'solenne' ), __( 'Metal and leather recolor the 3D product. Small text switches between dark and light by itself to stay readable.', 'solenne' ), 'finish',
			array(
				'finish_nav'   => array( 'text', __( 'Menu label', 'solenne' ), 'Finishes', 14 ),
				'finish_title' => array( 'textarea', __( 'Heading', 'solenne' ), "Four ways\nto block the sun", 44, $lines ),
				'finish_drag'  => array( 'text', __( 'Drag hint', 'solenne' ), 'Drag to turn', 24 ),
			),
		),
		'own'     => array(
			__( '6. Purchase', 'solenne' ), '', 'own',
			array(
				'product'    => array( 'text', __( 'Product name (giant)', 'solenne' ), 'Totality', 14 ),
				'engraving'  => array( 'text', __( 'Name engraved on the 3D product', 'solenne' ), 'Solenne', 16 ),
				'own_title'  => array( 'textarea', __( 'Heading', 'solenne' ), "Keep the dark\nfor yourself", 40, $lines ),
				'price'      => array( 'number', __( 'Price', 'solenne' ), '690', 0, __( 'Used by the design preview and custom link. WooCommerce uses its own prices.', 'solenne' ) ),
				'currency'   => array( 'text', __( 'Currency symbol', 'solenne' ), '$', 4 ),
				'buy_mode'   => array(
					'select', __( 'What the buy button does', 'solenne' ), 'demo', 0,
					__( 'WooCommerce needs the plugin and a product. See Appearance > Solenne guide.', 'solenne' ),
					array(
						'demo' => __( 'Demo bag, nothing is sold', 'solenne' ),
						'link' => __( 'Open a link', 'solenne' ),
						'woo'  => __( 'Add to the WooCommerce cart', 'solenne' ),
					),
				),
				'buy_label'  => array( 'text', __( 'Buy button', 'solenne' ), 'Add to bag', 24 ),
				'buy_link'   => array( 'link', __( 'Buy button link (link mode)', 'solenne' ), '', 0 ),
				'wc_product' => array( 'wc_product', __( 'WooCommerce product', 'solenne' ), 0, 0 ),
				'terms'      => array( 'textarea', __( 'Small print', 'solenne' ), 'Free shipping. Sixty nights to change your mind. Ten year repair promise.', 110 ),
				'colophon'   => array( 'textarea', __( 'Bottom line', 'solenne' ), 'Solenne is a fictional brand. The product, its figures and this store are a design concept.', 120 ),
			),
		),
		'bag'     => array(
			__( '7. Bag', 'solenne' ), '', 'own',
			array(
				'bag_label'    => array( 'text', __( 'Bag button', 'solenne' ), 'Bag', 10 ),
				'bag_title'    => array( 'text', __( 'Bag heading', 'solenne' ), 'Your bag', 24 ),
				'bag_empty'    => array( 'text', __( 'Empty message', 'solenne' ), 'Nothing here yet. It is very quiet.', 80 ),
				'bag_checkout' => array( 'text', __( 'Checkout button', 'solenne' ), 'Check out', 24 ),
				'bag_said'     => array( 'textarea', __( 'Demo checkout message', 'solenne' ), 'This is a design concept, so nothing is for sale and no order was placed.', 140 ),
			),
		),
		'colors'  => array(
			__( 'Colors and light', 'solenne' ), __( 'Finish colors are under Finishes.', 'solenne' ), '',
			array(
				'c_sun'      => array( 'color', __( 'Sun: claims background and buttons', 'solenne' ), '#f4a012' ),
				'c_sun_word' => array( 'color', __( 'Giant words over the sun color', 'solenne' ), '#7d3600' ),
				'c_day'      => array( 'color', __( 'Parts background', 'solenne' ), '#ccd4d6' ),
				'c_night'    => array( 'color', __( 'Night: dark scenes', 'solenne' ), '#0a0908' ),
				'c_bone'     => array( 'color', __( 'Light text and pages', 'solenne' ), '#f3ede2' ),
				'c_glow'     => array( 'color', __( 'Eclipse light in 3D', 'solenne' ), '#ffb65c' ),
				'logo_tint'  => array( 'checkbox', __( 'Tint the uploaded logo to match each scene', 'solenne' ), 1, 0, __( 'Needs a logo with a transparent background. Turn off for a full color logo.', 'solenne' ) ),
			),
		),
		'share'   => array(
			__( 'Search and sharing', 'solenne' ), __( 'Ignored when an SEO plugin such as Yoast or Rank Math is active.', 'solenne' ), '',
			array(
				'meta_title' => array( 'text', __( 'Homepage title in Google', 'solenne' ), '', 65, __( 'Empty uses the site title and tagline.', 'solenne' ) ),
				'meta_text'  => array( 'textarea', __( 'Description', 'solenne' ), 'Totality is a wireless headphone from Solenne, built like an eclipse. 248 grams of aluminium, 60 hours of battery, and up to 48 dB less of everything else.', 160 ),
				'og_image'   => array( 'image', __( 'Social share image, 1200 x 630', 'solenne' ), 0 ),
			),
		),
		'stills'  => array(
			__( 'Still version', 'solenne' ), __( 'Pictures shown to visitors who ask for reduced motion or whose device cannot run 3D. Replace them if you change the product colors. The alt text set in the Media Library is used.', 'solenne' ), '',
			array(),
		),
	);

	foreach ( solenne_part_defaults() as $i => $part ) {
		/* translators: %d: part number. */
		$sections['anatomy'][3][ 'part_' . $i . '_name' ] = array( 'text', sprintf( __( 'Part %d name', 'solenne' ), $i + 1 ), $part[0], 14 );
		/* translators: %d: part number. */
		$sections['anatomy'][3][ 'part_' . $i . '_text' ] = array( 'textarea', sprintf( __( 'Part %d text', 'solenne' ), $i + 1 ), $part[1], 130 );
	}
	$n = 0;
	foreach ( solenne_finish_defaults() as $id => $f ) {
		++$n;
		/* translators: %d: finish number. */
		$t = sprintf( __( 'Finish %d', 'solenne' ), $n ) . ': ';
		$sections['finish'][3] += array(
			"f_{$id}_name"  => array( 'text', $t . __( 'name', 'solenne' ), $f[0], 12 ),
			"f_{$id}_note"  => array( 'text', $t . __( 'materials', 'solenne' ), $f[1], 50 ),
			"f_{$id}_metal" => array( 'color', $t . __( 'metal', 'solenne' ), $f[2] ),
			"f_{$id}_skin"  => array( 'color', $t . __( 'leather', 'solenne' ), $f[3] ),
			"f_{$id}_tone"  => array( 'color', $t . __( 'background', 'solenne' ), $f[4] ),
			"f_{$id}_word"  => array( 'color', $t . __( 'giant word', 'solenne' ), $f[5] ),
		);
	}
	foreach ( solenne_stills() as $id => $s ) {
		$sections['stills'][3][ 'still_' . $id ] = array( 'image', $s[0], 0 );
	}
	return $sections;
}

/** Still pictures: label, default alt text. */
function solenne_stills() {
	return array(
		'approach'        => array( __( 'Opening', 'solenne' ), 'Black Solenne Totality headphones floating in warm rim light, a thin amber ring glowing around the ear cup' ),
		'form'            => array( __( 'Claims', 'solenne' ), 'The headphones in profile against a sun yellow background' ),
		'anatomy'         => array( __( 'Parts', 'solenne' ), 'Exploded view of one ear cup, nine parts spread in a line from the leather cushion to the aluminium cap' ),
		'totality'        => array( __( 'Eclipse', 'solenne' ), 'The ear cup face on and completely black, a solar corona streaming out from behind it' ),
		'finish-umbra'    => array( __( 'Finish 1', 'solenne' ), 'The headphones in the chosen finish' ),
		'finish-moonrock' => array( __( 'Finish 2', 'solenne' ), 'The headphones in the chosen finish' ),
		'finish-ember'    => array( __( 'Finish 3', 'solenne' ), 'The headphones in the chosen finish' ),
		'finish-dusk'     => array( __( 'Finish 4', 'solenne' ), 'The headphones in the chosen finish' ),
		'own'             => array( __( 'Purchase', 'solenne' ), 'The headphones standing in front of a sun about to emerge' ),
	);
}

function solenne_fields() {
	static $fields = null;
	if ( null === $fields ) {
		$fields = array();
		foreach ( solenne_sections() as $section ) {
			$fields += $section[3];
		}
	}
	return $fields;
}

function solenne_get( $key ) {
	$fields = solenne_fields();
	return get_theme_mod( 'solenne_' . $key, isset( $fields[ $key ] ) ? $fields[ $key ][2] : '' );
}

function solenne_sanitizer( $type, $max = 0, $choices = array(), $default = '' ) {
	$cut = function ( $v ) use ( $max ) {
		return $max ? mb_substr( $v, 0, $max ) : $v;
	};
	switch ( $type ) {
		case 'textarea':
			return function ( $v ) use ( $cut ) {
				return $cut( sanitize_textarea_field( $v ) );
			};
		case 'color':
			return function ( $v ) use ( $default ) {
				$v = sanitize_hex_color( $v );
				return $v ? $v : $default;
			};
		case 'number':
			return function ( $v ) {
				return (string) max( 0, (float) $v );
			};
		case 'image':
		case 'wc_product':
			return 'absint';
		case 'checkbox':
			return function ( $v ) {
				return $v ? 1 : 0;
			};
		case 'select':
			return function ( $v ) use ( $choices, $default ) {
				return isset( $choices[ $v ] ) ? $v : $default;
			};
		case 'link':
			return 'esc_url_raw';
		default:
			return function ( $v ) use ( $cut ) {
				return $cut( sanitize_text_field( $v ) );
			};
	}
}
