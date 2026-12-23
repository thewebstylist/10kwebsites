<?php
/**
 * Values the film template and its script need.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

function solenne_buy_mode() {
	$mode = solenne_get( 'buy_mode' );
	if ( 'woo' === $mode && ! ( function_exists( 'solenne_wc_product' ) && solenne_wc_product() ) ) {
		return 'demo';
	}
	return $mode;
}

function solenne_price_text() {
	if ( 'woo' === solenne_buy_mode() ) {
		return solenne_wc_price( solenne_wc_product()->get_price() );
	}
	$price = (float) solenne_get( 'price' );
	return solenne_get( 'currency' ) . number_format_i18n( $price, floor( $price ) === $price ? 0 : 2 );
}

function solenne_text( $key ) {
	return str_replace( '{price}', solenne_price_text(), (string) solenne_get( $key ) );
}

/** Escaped text with the owner's line breaks. The space keeps words apart where a break is hidden. */
function solenne_lines( $key ) {
	return preg_replace( '/\s*\R\s*/', ' <br>', esc_html( solenne_text( $key ) ) );
}

/** The headline moves in up to three pieces. */
function solenne_hero_words() {
	$words = preg_split( '/\s+/', trim( solenne_text( 'hero_title' ) ), -1, PREG_SPLIT_NO_EMPTY );
	while ( count( $words ) > 3 ) {
		// Join the shortest neighbouring pair.
		$best = 0;
		$size = PHP_INT_MAX;
		for ( $i = 0; $i < count( $words ) - 1; $i++ ) {
			$len = mb_strlen( $words[ $i ] . $words[ $i + 1 ] );
			if ( $len < $size ) {
				$size = $len;
				$best = $i;
			}
		}
		array_splice( $words, $best, 2, $words[ $best ] . ' ' . $words[ $best + 1 ] );
	}
	return $words;
}

function solenne_still_url( $id ) {
	$own = (int) solenne_get( 'still_' . $id );
	$url = $own ? wp_get_attachment_image_url( $own, 'full' ) : '';
	return $url ? $url : get_template_directory_uri() . '/assets/stills/' . $id . '.jpg';
}

function solenne_still( $id, $lazy = true ) {
	$own    = (int) solenne_get( 'still_' . $id );
	$stills = solenne_stills();
	$size   = $own ? wp_get_attachment_image_src( $own, 'full' ) : false;
	$alt    = $size ? get_post_meta( $own, '_wp_attachment_image_alt', true ) : $stills[ $id ][1];
	printf(
		'<img class="still" src="%s" width="%d" height="%d" alt="%s"%s>',
		esc_url( solenne_still_url( $id ) ),
		$size ? (int) $size[1] : 1600,
		$size ? (int) $size[2] : 1000,
		esc_attr( $alt ),
		$lazy ? ' loading="lazy"' : ''
	);
}

function solenne_finishes() {
	$out = array();
	foreach ( solenne_finish_defaults() as $id => $d ) {
		$f = array(
			'name'  => solenne_get( "f_{$id}_name" ),
			'note'  => solenne_get( "f_{$id}_note" ),
			'metal' => solenne_get( "f_{$id}_metal" ),
			'skin'  => solenne_get( "f_{$id}_skin" ),
		);
		$tone = solenne_get( "f_{$id}_tone" );
		$word = solenne_get( "f_{$id}_word" );
		if ( $f['metal'] !== $d[2] ) {
			$f['trim'] = solenne_mix( $f['metal'], '#ffffff', 0.5 );
		}
		// The last scene is dark, so a dark word there falls back to the light color.
		$final      = solenne_contrast( $word, '#120805' ) >= 3 ? $word : solenne_get( 'c_bone' );
		$f['tones'] = array( $tone, solenne_ink_on( $tone ), $word, $final );
		$out[ $id ] = $f;
	}
	return $out;
}

function solenne_config() {
	$parts = array();
	foreach ( array_keys( solenne_part_defaults() ) as $i ) {
		$parts[] = array( solenne_get( "part_{$i}_name" ), solenne_get( "part_{$i}_text" ) );
	}
	$stills = array();
	foreach ( array_keys( solenne_finish_defaults() ) as $id ) {
		$stills[ $id ] = solenne_still_url( 'finish-' . $id );
	}
	$config = array(
		'mode'         => solenne_buy_mode(),
		'product'      => solenne_get( 'product' ),
		'price'        => (float) solenne_get( 'price' ),
		'symbol'       => solenne_get( 'currency' ),
		'locale'       => str_replace( '_', '-', get_locale() ),
		'said'         => solenne_get( 'bag_said' ),
		'bagLabel'     => solenne_get( 'bag_label' ),
		'addLabel'     => solenne_get( 'buy_label' ),
		'parts'        => $parts,
		'finishes'     => solenne_finishes(),
		'finishStills' => $stills,
		'glow'         => '#ffb65c' === solenne_get( 'c_glow' ) ? '' : solenne_get( 'c_glow' ),
		'engraving'    => solenne_get( 'engraving' ),
		'preview'      => is_customize_preview(),
	);
	return apply_filters( 'solenne_config', $config );
}

/** Colors as CSS variables. Gradients are only rebuilt where a color was changed. */
function solenne_css() {
	$sun   = solenne_get( 'c_sun' );
	$day   = solenne_get( 'c_day' );
	$night = solenne_get( 'c_night' );
	$bone  = solenne_get( 'c_bone' );
	$css   = sprintf(
		':root{--sun:%1$s;--day:%2$s;--night:%3$s;--bone:%4$s;--sun-word:%5$s;--on-sun:%6$s;--on-day:%7$s}',
		$sun, $day, $night, $bone, solenne_get( 'c_sun_word' ), solenne_ink_on( $sun ), solenne_ink_on( $day )
	);
	if ( '#f4a012' !== $sun ) {
		$css .= sprintf( '[data-sky=form]{background:radial-gradient(75%% 75%% at 50%% 48%%,%s 0%%,%s 48%%,%s 100%%)}', solenne_mix( $sun, '#ffffff', 0.25 * min( 1, 0.3 + solenne_luminance( $sun ) * 1.6 ) ), $sun, solenne_mix( $sun, '#000000', 0.08 ) );
		$css .= '.pill.hot{color:' . solenne_ink_on( $sun ) . '}';
		if ( solenne_contrast( $sun, '#120805' ) < 3 ) {
			// Too dark to stand out in the last scene.
			$css .= '.offer .pill.hot{background:var(--bone);color:var(--ink)}';
		}
	}
	if ( '#ccd4d6' !== $day ) {
		$css .= sprintf( '[data-sky=anatomy]{background:radial-gradient(80%% 80%% at 50%% 55%%,%s 0%%,%s 55%%,%s 100%%)}', solenne_mix( $day, '#ffffff', 0.45 * min( 1, 0.2 + solenne_luminance( $day ) * 1.6 ) ), $day, solenne_mix( $day, '#000000', 0.12 ) );
	}
	$glow = solenne_get( 'c_glow' );
	if ( '#0a0908' !== $night || '#ffb65c' !== $glow ) {
		$css .= sprintf( '.live .sky{background:radial-gradient(90%% 80%% at 50%% 46%%,%s 0%%,%s 46%%,%s 78%%)}', solenne_mix( $night, $glow, 0.14 ), solenne_mix( $night, $glow, 0.03 ), $night );
	}
	if ( '#ffb65c' !== $glow ) {
		$css .= sprintf( '[data-sky=own]{background:radial-gradient(circle var(--sr,36vh) at var(--sx,58.5%%) var(--sy,47%%),#060302 99.4%%,#0000 100%%),linear-gradient(180deg,#050404 0%%,%s 45%%,%s 82%%,%s 100%%)}', solenne_mix( '#050404', $glow, 0.05 ), solenne_mix( '#050404', $glow, 0.28 ), solenne_mix( '#050404', $glow, 0.55 ) );
	}
	return $css;
}
