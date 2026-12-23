<?php
/**
 * Appearance > Solenne guide.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', 'solenne_guide_menu' );
function solenne_guide_menu() {
	add_theme_page( __( 'Solenne guide', 'solenne' ), __( 'Solenne guide', 'solenne' ), 'edit_theme_options', 'solenne-guide', 'solenne_guide' );
}

add_action( 'admin_post_solenne_product', 'solenne_guide_product' );
function solenne_guide_product() {
	check_admin_referer( 'solenne_product' );
	if ( ! current_user_can( 'edit_theme_options' ) || ! current_user_can( 'publish_products' ) || ! function_exists( 'solenne_wc_create_product' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'solenne' ), 403 );
	}
	set_theme_mod( 'solenne_wc_product', solenne_wc_create_product() );
	set_theme_mod( 'solenne_buy_mode', 'woo' );
	wp_safe_redirect( admin_url( 'themes.php?page=solenne-guide&made=1' ) );
	exit;
}

function solenne_guide() {
	$customize = admin_url( 'customize.php?autofocus[panel]=solenne' );
	$woo       = class_exists( 'WooCommerce' );
	$product   = $woo ? solenne_wc_product() : false;
	?>
	<div class="wrap" style="max-width:760px">
		<h1><?php esc_html_e( 'Solenne guide', 'solenne' ); ?></h1>
		<?php if ( isset( $_GET['made'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification ?>
		<div class="notice notice-success"><p><?php esc_html_e( 'The product is live and connected to the film.', 'solenne' ); ?></p></div>
		<?php endif; ?>

		<h2><?php esc_html_e( 'Edit the homepage', 'solenne' ); ?></h2>
		<p><?php esc_html_e( 'The homepage film is edited in the Customizer, not in the page editor. Open a scene there and the preview jumps to it.', 'solenne' ); ?></p>
		<p><a class="button button-primary" href="<?php echo esc_url( $customize ); ?>"><?php esc_html_e( 'Edit the film', 'solenne' ); ?></a></p>

		<h2><?php esc_html_e( 'Logo, pages and blog', 'solenne' ); ?></h2>
		<ul class="ul-disc">
			<li><?php esc_html_e( 'Logo and site name: Customize > Site Identity. A PNG with a transparent background changes color with each scene.', 'solenne' ); ?></li>
			<li><?php esc_html_e( 'Menu: Customize > Menus, then assign it to Main menu. A Menu button appears on the homepage. Link to a scene with /#form, /#anatomy, /#totality, /#finish or /#own.', 'solenne' ); ?></li>
			<li><?php esc_html_e( 'Blog: create two empty pages, Home and Journal, then choose them under Settings > Reading. The film stays on the homepage.', 'solenne' ); ?></li>
		</ul>

		<h2><?php esc_html_e( 'Sell with WooCommerce', 'solenne' ); ?></h2>
		<?php if ( ! $woo ) : ?>
		<p><?php esc_html_e( 'Optional. Install and activate the WooCommerce plugin, then come back to this page.', 'solenne' ); ?></p>
		<?php elseif ( $product ) : ?>
			<?php if ( 'yes' === get_option( 'woocommerce_coming_soon' ) ) : ?>
		<div class="notice notice-warning inline"><p><?php esc_html_e( 'Your store is still in Coming soon mode, so customers cannot see the cart or checkout. Go live under WooCommerce > Settings > Site visibility.', 'solenne' ); ?></p></div>
			<?php endif; ?>
		<p>
			<?php
			/* translators: %s: product name. */
			printf( esc_html__( 'The film is set to sell %s.', 'solenne' ), '<a href="' . esc_url( get_edit_post_link( $product->get_id() ) ) . '">' . esc_html( $product->get_name() ) . '</a>' );
			?>
		</p>
			<?php if ( 'woo' !== solenne_buy_mode() ) : ?>
		<p><?php esc_html_e( 'The buy button is not using it yet. Change that in Customize > Solenne film > Purchase.', 'solenne' ); ?></p>
			<?php endif; ?>
		<?php else : ?>
		<p><?php esc_html_e( 'This creates and publishes one product with a variation, picture and price for each finish, and connects the buy button to it. You can edit it afterwards like any product.', 'solenne' ); ?></p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="solenne_product">
			<?php wp_nonce_field( 'solenne_product' ); ?>
			<?php submit_button( __( 'Create and publish the product', 'solenne' ), 'secondary', 'submit', false ); ?>
		</form>
		<p><?php esc_html_e( 'Already have a product? Choose it in Customize > Solenne film > Purchase. Each variation has a "Solenne 3D finish" setting.', 'solenne' ); ?></p>
		<?php endif; ?>

		<h2><?php esc_html_e( 'Speed plugins', 'solenne' ); ?></h2>
		<p><?php esc_html_e( 'The theme asks WP Rocket, LiteSpeed, SiteGround and Autoptimize to leave the 3D script alone. If the homepage shows still pictures after you turn one on, exclude this folder from its JavaScript settings:', 'solenne' ); ?></p>
		<p><code>/wp-content/themes/<?php echo esc_html( get_template() ); ?>/assets/film/</code></p>
	</div>
	<?php
}
