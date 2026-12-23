<?php
/**
 * Small color helpers, so text stays readable whatever the owner picks.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

function solenne_rgb( $hex ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( 3 === strlen( $hex ) ) {
		$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
	}
	return array( hexdec( substr( $hex, 0, 2 ) ), hexdec( substr( $hex, 2, 2 ) ), hexdec( substr( $hex, 4, 2 ) ) );
}

function solenne_luminance( $hex ) {
	$c = array_map(
		function ( $v ) {
			$v /= 255;
			return $v <= 0.04045 ? $v / 12.92 : pow( ( $v + 0.055 ) / 1.055, 2.4 );
		},
		solenne_rgb( $hex )
	);
	return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
}

function solenne_contrast( $a, $b ) {
	$a = solenne_luminance( $a );
	$b = solenne_luminance( $b );
	return ( max( $a, $b ) + 0.05 ) / ( min( $a, $b ) + 0.05 );
}

/** Dark or light text, whichever reads better on this background. */
function solenne_ink_on( $background ) {
	return solenne_contrast( $background, '#14110f' ) >= solenne_contrast( $background, '#f3ede2' ) ? '#14110f' : '#f3ede2';
}

function solenne_mix( $a, $b, $amount ) {
	$a = solenne_rgb( $a );
	$b = solenne_rgb( $b );
	return sprintf( '#%02x%02x%02x', ...array_map( function ( $x, $y ) use ( $amount ) {
		return (int) round( $x + ( $y - $x ) * $amount );
	}, $a, $b ) );
}
