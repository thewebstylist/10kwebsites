<?php
/**
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
$solenne_film = solenne_is_film();
$solenne_mode = solenne_buy_mode();
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="<?php echo $solenne_film ? '#own' : '#content'; ?>"><?php echo $solenne_film ? esc_html( solenne_text( 'nav_note' ) ) : esc_html__( 'Skip to content', 'solenne' ); ?></a>

<header class="bar">
	<?php solenne_logo(); ?>
	<nav aria-label="<?php echo $solenne_film ? esc_attr__( 'Chapters', 'solenne' ) : esc_attr__( 'Main', 'solenne' ); ?>">
	<?php
	if ( $solenne_film ) {
		foreach ( array( 'form', 'anatomy', 'totality', 'finish' ) as $solenne_id ) {
			$solenne_label = solenne_get( $solenne_id . '_nav' );
			if ( '' !== $solenne_label ) {
				printf( '<a href="#%1$s" data-to="%1$s">%2$s</a>', esc_attr( $solenne_id ), esc_html( $solenne_label ) );
			}
		}
	} else {
		solenne_menu( 'primary', 'menu-inline' );
	}
	?>
	</nav>
	<div class="tools">
		<?php if ( $solenne_film ) : ?>
		<button class="sound" type="button" aria-pressed="false" hidden><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="sound-label"><?php esc_html_e( 'Sound off', 'solenne' ); ?></span></button>
		<?php endif; ?>
		<?php if ( solenne_has_menu() ) : ?>
		<button class="menu-open" type="button" aria-haspopup="dialog" hidden><?php esc_html_e( 'Menu', 'solenne' ); ?></button>
		<?php endif; ?>
		<?php if ( $solenne_film && 'link' !== $solenne_mode ) : ?>
		<button class="bag" type="button" aria-haspopup="dialog"><?php echo esc_html( solenne_get( 'bag_label' ) ); ?> <b data-count>0</b></button>
		<?php elseif ( ! $solenne_film && function_exists( 'wc_get_cart_url' ) ) : ?>
		<a class="bag" href="<?php echo esc_url( wc_get_cart_url() ); ?>"><?php echo esc_html( solenne_get( 'bag_label' ) ); ?> <?php echo solenne_wc_count(); // phpcs:ignore WordPress.Security.EscapeOutput -- built from an integer. ?></a>
		<?php endif; ?>
	</div>
</header>
<?php if ( solenne_has_menu() ) : ?>
<dialog class="sheet menu-sheet" data-lenis-prevent aria-label="<?php esc_attr_e( 'Menu', 'solenne' ); ?>">
	<form method="dialog"><button class="close"><?php esc_html_e( 'Close', 'solenne' ); ?></button></form>
	<nav aria-label="<?php esc_attr_e( 'Site', 'solenne' ); ?>">
		<?php
		solenne_menu( 'primary', 'menu-big' );
		solenne_menu( 'footer', 'menu-small' );
		?>
	</nav>
</dialog>
<?php endif; ?>
