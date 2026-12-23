<?php
/**
 * Connects the film to a WooCommerce product and the real cart.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

function solenne_wc_product() {
	static $product = null;
	if ( null === $product ) {
		$id      = (int) solenne_get( 'wc_product' );
		$product = $id && function_exists( 'wc_get_product' ) ? wc_get_product( $id ) : false;
		$product = $product && 'publish' === $product->get_status() ? $product : false;
	}
	return $product;
}

function solenne_wc_product_choices() {
	$choices = array( 0 => __( 'Choose a product', 'solenne' ) );
	foreach ( wc_get_products( array( 'limit' => 200, 'status' => 'publish', 'type' => array( 'simple', 'variable' ), 'orderby' => 'title', 'order' => 'ASC' ) ) as $p ) {
		$choices[ $p->get_id() ] = $p->get_name();
	}
	return $choices;
}

function solenne_plain( $html ) {
	return trim( html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) );
}

/** Whole prices without the empty cents. */
function solenne_wc_price( $amount ) {
	$amount = (float) $amount;
	$args   = floor( $amount ) === $amount ? array( 'decimals' => 0 ) : array();
	return solenne_plain( wc_price( $amount, $args ) );
}

/** Which variation belongs to a finish: the choice saved on the variation, else a matching name. */
function solenne_wc_variation( $finish ) {
	static $map = null;
	$product = solenne_wc_product();
	if ( ! $product ) {
		return false;
	}
	if ( ! $product->is_type( 'variable' ) ) {
		return $product;
	}
	if ( null === $map ) {
		$map   = array();
		$named = array();
		foreach ( $product->get_children() as $id ) {
			$v = wc_get_product( $id );
			if ( ! $v || 'publish' !== $v->get_status() ) {
				continue;
			}
			$set = $v->get_meta( '_solenne_finish' );
			if ( $set ) {
				$map[ $set ] = $v;
				continue;
			}
			foreach ( $v->get_attributes() as $value ) {
				$named[ sanitize_title( $value ) ] = $v;
			}
		}
		foreach ( array_keys( solenne_finish_defaults() ) as $key ) {
			$name = sanitize_title( solenne_get( "f_{$key}_name" ) );
			if ( ! isset( $map[ $key ] ) && isset( $named[ $name ] ) ) {
				$map[ $key ] = $named[ $name ];
			}
		}
	}
	return isset( $map[ $finish ] ) ? $map[ $finish ] : false;
}

add_filter( 'solenne_config', 'solenne_wc_config' );
function solenne_wc_config( $config ) {
	if ( 'woo' !== $config['mode'] ) {
		return $config;
	}
	foreach ( $config['finishes'] as $id => $f ) {
		$item = solenne_wc_variation( $id );
		$config['finishes'][ $id ]['stock'] = $item && $item->is_purchasable() && $item->is_in_stock();
		$config['finishes'][ $id ]['price'] = $item ? solenne_wc_price( wc_get_price_to_display( $item ) ) : solenne_price_text();
	}
	$config['soldOut'] = __( 'Sold out', 'solenne' );
	$config['woo']     = array(
		'ajax'     => WC_AJAX::get_endpoint( '%%endpoint%%' ),
		'checkout' => wc_get_checkout_url(),
		'failed'   => __( 'That did not work. Please try again.', 'solenne' ),
	);
	return $config;
}

function solenne_wc_state() {
	WC()->cart->calculate_totals();
	$lines = array();
	foreach ( WC()->cart->get_cart() as $key => $item ) {
		$p      = $item['data'];
		$parent = $p->is_type( 'variation' ) ? wc_get_product( $p->get_parent_id() ) : false;
		$finish = $p->is_type( 'variation' ) ? $p->get_meta( '_solenne_finish' ) : '';
		if ( ! $finish && $parent && solenne_wc_product() && $parent->get_id() === solenne_wc_product()->get_id() ) {
			foreach ( array_keys( solenne_finish_defaults() ) as $id ) {
				$v = solenne_wc_variation( $id );
				if ( $v && $v->get_id() === $p->get_id() ) {
					$finish = $id;
				}
			}
		}
		$lines[] = array(
			'key'    => $key,
			'qty'    => (int) $item['quantity'],
			'title'  => solenne_plain( $parent ? $parent->get_name() : $p->get_name() ),
			'note'   => $parent ? solenne_plain( wc_get_formatted_variation( $p, true, false ) ) : '',
			'finish' => $finish,
		);
	}
	return array(
		'count' => WC()->cart->get_cart_contents_count(),
		'total' => solenne_plain( WC()->cart->get_cart_subtotal() ),
		'lines' => $lines,
		'nonce' => wp_create_nonce( 'solenne-cart' ),
	);
}

function solenne_wc_fail( $fallback = '' ) {
	$text = array();
	foreach ( wc_get_notices( 'error' ) as $n ) {
		$text[] = solenne_plain( is_array( $n ) ? $n['notice'] : $n );
	}
	wc_clear_notices();
	$text = implode( ' ', array_filter( $text ) );
	wp_send_json( array( 'error' => true, 'message' => $text ? $text : ( $fallback ? $fallback : __( 'That did not work. Please try again.', 'solenne' ) ) ) );
}

add_action( 'wc_ajax_solenne_bag', 'solenne_wc_bag' );
function solenne_wc_bag() {
	wp_send_json( solenne_wc_state() );
}

/** Adding works without a nonce, like WooCommerce's own add to cart, so cached pages keep selling. */
add_action( 'wc_ajax_solenne_add', 'solenne_wc_add' );
function solenne_wc_add() {
	$finish = isset( $_POST['finish'] ) ? sanitize_key( wp_unslash( $_POST['finish'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	$item   = solenne_wc_variation( $finish );
	if ( ! $item || ! $item->is_purchasable() || ! $item->is_in_stock() ) {
		solenne_wc_fail( __( 'Sorry, this finish is not available right now.', 'solenne' ) );
	}
	$is_var     = $item->is_type( 'variation' );
	$product_id = $is_var ? $item->get_parent_id() : $item->get_id();
	$variation  = $is_var ? $item->get_id() : 0;
	$attributes = $is_var ? $item->get_variation_attributes() : array();
	if ( ! apply_filters( 'woocommerce_add_to_cart_validation', true, $product_id, 1, $variation, $attributes ) || false === WC()->cart->add_to_cart( $product_id, 1, $variation, $attributes ) ) {
		solenne_wc_fail();
	}
	do_action( 'woocommerce_ajax_added_to_cart', $product_id );
	wp_send_json( solenne_wc_state() );
}

add_action( 'wc_ajax_solenne_qty', 'solenne_wc_qty' );
function solenne_wc_qty() {
	if ( ! check_ajax_referer( 'solenne-cart', 'nonce', false ) ) {
		solenne_wc_fail( __( 'Your bag has expired. Please reload the page.', 'solenne' ) );
	}
	$key  = isset( $_POST['key'] ) ? sanitize_key( wp_unslash( $_POST['key'] ) ) : '';
	$qty  = isset( $_POST['qty'] ) ? absint( $_POST['qty'] ) : 0;
	$item = WC()->cart->get_cart_item( $key );
	if ( ! $item ) {
		solenne_wc_fail();
	}
	$p = $item['data'];
	if ( $qty > $item['quantity'] && ( $p->is_sold_individually() || ! $p->has_enough_stock( $qty ) ) ) {
		solenne_wc_fail( __( 'That is all we have in stock.', 'solenne' ) );
	}
	if ( ! apply_filters( 'woocommerce_update_cart_validation', true, $key, $item, $qty ) ) {
		solenne_wc_fail();
	}
	WC()->cart->set_quantity( $key, $qty );
	wp_send_json( solenne_wc_state() );
}

/* Bag count on the other pages */
function solenne_wc_count() {
	return '<b class="bag-count">' . (int) ( WC()->cart ? WC()->cart->get_cart_contents_count() : 0 ) . '</b>';
}
add_filter(
	'woocommerce_add_to_cart_fragments',
	function ( $fragments ) {
		$fragments['b.bag-count'] = solenne_wc_count();
		return $fragments;
	}
);

/* The dark band already shows the title */
add_filter( 'woocommerce_show_page_title', '__return_false' );
remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_title', 5 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );

/* Link a variation to a finish of the 3D product */
add_action( 'woocommerce_product_after_variable_attributes', 'solenne_wc_finish_field', 10, 3 );
function solenne_wc_finish_field( $loop, $data, $post ) {
	$options = array( '' => __( 'Match by name', 'solenne' ) );
	foreach ( array_keys( solenne_finish_defaults() ) as $id ) {
		$options[ $id ] = solenne_get( "f_{$id}_name" );
	}
	woocommerce_wp_select(
		array(
			'id'            => 'solenne_finish_' . $loop,
			'name'          => 'solenne_finish[' . $loop . ']',
			'label'         => __( 'Solenne 3D finish', 'solenne' ),
			'value'         => get_post_meta( $post->ID, '_solenne_finish', true ),
			'options'       => $options,
			'wrapper_class' => 'form-row form-row-full',
		)
	);
}

add_action( 'woocommerce_admin_process_variation_object', 'solenne_wc_save_finish', 10, 2 );
function solenne_wc_save_finish( $variation, $i ) {
	// WooCommerce checks the nonce and permission before this runs.
	if ( isset( $_POST['solenne_finish'][ $i ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		$id = sanitize_key( wp_unslash( $_POST['solenne_finish'][ $i ] ) ); // phpcs:ignore WordPress.Security.NonceVerification
		$variation->update_meta_data( '_solenne_finish', array_key_exists( $id, solenne_finish_defaults() ) ? $id : '' );
	}
}

/** Creates one product with a variation per finish, using the names and price in the Customizer. */
function solenne_wc_create_product() {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';

	$names = array();
	foreach ( array_keys( solenne_finish_defaults() ) as $id ) {
		$names[ $id ] = solenne_get( "f_{$id}_name" );
	}
	$label     = __( 'Finish', 'solenne' );
	$attribute = new WC_Product_Attribute();
	$attribute->set_name( $label );
	$attribute->set_options( array_values( $names ) );
	$attribute->set_visible( true );
	$attribute->set_variation( true );

	$product = new WC_Product_Variable();
	$product->set_name( solenne_get( 'product' ) );
	$product->set_status( 'publish' );
	$product->set_short_description( solenne_text( 'hero_text' ) );
	$product->set_attributes( array( $attribute ) );
	$product_id = $product->save();

	$gallery = array();
	foreach ( $names as $id => $name ) {
		$own = (int) solenne_get( 'still_finish-' . $id );
		if ( ! $own ) {
			$tmp = wp_tempnam( $id . '.jpg' );
			copy( get_template_directory() . '/assets/stills/finish-' . $id . '.jpg', $tmp );
			$own = media_handle_sideload( array( 'name' => sanitize_file_name( solenne_get( 'product' ) . '-' . $name . '.jpg' ), 'tmp_name' => $tmp ), $product_id );
			if ( is_wp_error( $own ) ) {
				wp_delete_file( $tmp );
				$own = 0;
			} else {
				update_post_meta( $own, '_wp_attachment_image_alt', solenne_get( 'product' ) . ', ' . $name );
			}
		}
		$v = new WC_Product_Variation();
		$v->set_parent_id( $product_id );
		$v->set_attributes( array( sanitize_title( $label ) => $name ) );
		$v->set_regular_price( solenne_get( 'price' ) );
		$v->set_description( solenne_get( "f_{$id}_note" ) );
		$v->update_meta_data( '_solenne_finish', $id );
		if ( $own ) {
			$v->set_image_id( $own );
			$gallery[] = $own;
		}
		$v->save();
	}
	$product = wc_get_product( $product_id );
	if ( $gallery ) {
		$product->set_image_id( array_shift( $gallery ) );
		$product->set_gallery_image_ids( $gallery );
	}
	$product->set_default_attributes( array( sanitize_title( $label ) => reset( $names ) ) );
	$product->save();
	WC_Product_Variable::sync( $product_id );
	return $product_id;
}
