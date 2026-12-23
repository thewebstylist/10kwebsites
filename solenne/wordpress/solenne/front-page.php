<?php
/**
 * The film. Text, prices and colors come from Appearance > Customize > Solenne film.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;

if ( ! solenne_is_film() ) {
	// Page 2 and on of the latest posts, when the blog has no page of its own.
	get_template_part( 'index' );
	return;
}

get_header();
$solenne_finishes = solenne_finishes();
$solenne_first    = reset( $solenne_finishes );
$solenne_mode     = solenne_buy_mode();
?>
<div class="sky" aria-hidden="true"><i data-sky="form"></i><i data-sky="anatomy"></i><i data-sky="totality"></i><i data-sky="finish"></i><i data-sky="own"></i></div>
<canvas id="stage" aria-hidden="true"></canvas>

<main id="film">
	<section id="approach" class="act">
		<div class="back"><h1 class="giant hero"><?php echo implode( ' ', array_map( function ( $w ) { return '<span>' . esc_html( $w ) . '</span>'; }, solenne_hero_words() ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></h1></div>
		<?php solenne_still( 'approach', false ); ?>
		<div class="front">
			<p class="lede at-bl"><?php echo esc_html( solenne_text( 'hero_text' ) ); ?></p>
			<div class="at-br hero-cta">
				<?php if ( solenne_get( 'hero_button' ) ) : ?>
				<a class="pill" href="<?php echo esc_url( solenne_get( 'hero_link' ) ? solenne_get( 'hero_link' ) : '#own' ); ?>"><span><?php echo esc_html( solenne_text( 'hero_button' ) ); ?></span></a>
				<?php endif; ?>
				<span class="cue"><?php echo esc_html( solenne_get( 'hero_cue' ) ); ?></span>
			</div>
		</div>
	</section>

	<section id="form" class="act" aria-label="<?php echo esc_attr( solenne_get( 'form_nav' ) ); ?>">
		<div class="back">
			<?php for ( $solenne_i = 1; $solenne_i <= 3; $solenne_i++ ) : ?>
			<p class="giant word" aria-hidden="true"><?php echo esc_html( solenne_text( "beat_{$solenne_i}_title" ) ); ?></p>
			<?php endfor; ?>
		</div>
		<?php solenne_still( 'form' ); ?>
		<div class="front">
			<?php for ( $solenne_i = 1; $solenne_i <= 3; $solenne_i++ ) : ?>
			<div class="beat <?php echo 2 === $solenne_i ? 'at-br' : 'at-bl'; ?>" data-beat="<?php echo (int) $solenne_i - 1; ?>"><h2><?php echo esc_html( solenne_text( "beat_{$solenne_i}_title" ) ); ?></h2><p><?php echo esc_html( solenne_text( "beat_{$solenne_i}_text" ) ); ?></p></div>
			<?php endfor; ?>
		</div>
	</section>

	<section id="anatomy" class="act" aria-labelledby="h-anatomy">
		<?php solenne_still( 'anatomy' ); ?>
		<div class="front">
			<h2 id="h-anatomy" class="big at-tr"><?php echo solenne_lines( 'anatomy_title' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the function. ?></h2>
			<ol class="parts">
				<?php foreach ( array_keys( solenne_part_defaults() ) as $solenne_i ) : ?>
				<li><b><?php echo esc_html( solenne_get( "part_{$solenne_i}_name" ) ); ?></b><span><?php echo esc_html( solenne_get( "part_{$solenne_i}_text" ) ); ?></span></li>
				<?php endforeach; ?>
			</ol>
			<p class="part-note at-bl" aria-live="off"><b></b><span></span></p>
		</div>
	</section>

	<section id="totality" class="act" aria-labelledby="h-totality">
		<?php solenne_still( 'totality' ); ?>
		<div class="front">
			<p class="hush hush-a at-l"><?php echo esc_html( solenne_text( 'hush_1' ) ); ?></p>
			<p class="hush hush-b at-r"><?php echo esc_html( solenne_text( 'hush_2' ) ); ?></p>
			<div class="duo">
				<h2 id="h-totality" class="hush hush-c at-bl"><?php echo solenne_lines( 'totality_title' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the function. ?></h2>
				<p class="hush hush-d at-br"><?php echo esc_html( solenne_text( 'totality_text' ) ); ?></p>
			</div>
		</div>
	</section>

	<section id="finish" class="act" aria-labelledby="h-finish">
		<div class="back"><p class="giant finish-name" aria-hidden="true"><?php echo esc_html( $solenne_first['name'] ); ?></p></div>
		<?php solenne_still( 'finish-umbra' ); ?>
		<div class="front">
			<h2 id="h-finish" class="mid at-tl"><?php echo solenne_lines( 'finish_title' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the function. ?></h2>
			<fieldset class="finishes at-bl">
				<legend class="vh"><?php esc_html_e( 'Choose a finish', 'solenne' ); ?></legend>
				<?php foreach ( $solenne_finishes as $solenne_id => $solenne_f ) : ?>
				<label style="--m:<?php echo esc_attr( $solenne_f['metal'] ); ?>;--k:<?php echo esc_attr( $solenne_f['skin'] ); ?>"><input type="radio" name="finish" value="<?php echo esc_attr( $solenne_id ); ?>"<?php checked( $solenne_id, 'umbra' ); ?>><i></i><span><?php echo esc_html( $solenne_f['name'] ); ?></span></label>
				<?php endforeach; ?>
			</fieldset>
			<p class="finish-note at-tr" aria-live="polite"><?php echo esc_html( $solenne_first['note'] ); ?></p>
			<p class="drag" aria-hidden="true"><?php echo esc_html( solenne_get( 'finish_drag' ) ); ?></p>
		</div>
	</section>

	<section id="own" class="act" aria-labelledby="h-own">
		<div class="back"><p class="giant final" aria-hidden="true"><?php echo esc_html( solenne_get( 'product' ) ); ?></p></div>
		<?php solenne_still( 'own' ); ?>
		<div class="front">
			<div class="offer">
				<h2 id="h-own" class="mid"><?php echo solenne_lines( 'own_title' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the function. ?></h2>
				<p class="price"><b><?php echo esc_html( solenne_price_text() ); ?></b><span>
				<?php
				/* translators: %s: finish name. */
				printf( esc_html__( 'in %s', 'solenne' ), '<span data-finish-name>' . esc_html( $solenne_first['name'] ) . '</span>' );
				?>
				</span></p>
				<?php if ( 'link' === $solenne_mode ) : ?>
				<a class="pill hot" data-add href="<?php echo esc_url( solenne_get( 'buy_link' ) ? solenne_get( 'buy_link' ) : '#own' ); ?>"><span><?php echo esc_html( solenne_text( 'buy_label' ) ); ?></span></a>
				<?php else : ?>
				<button class="pill hot" type="button" data-add><span><?php echo esc_html( solenne_text( 'buy_label' ) ); ?></span></button>
				<?php endif; ?>
				<?php if ( solenne_get( 'terms' ) ) : ?>
				<p class="terms"><?php echo esc_html( solenne_text( 'terms' ) ); ?></p>
				<?php endif; ?>
			</div>
			<p class="colophon"><?php echo esc_html( solenne_text( 'colophon' ) ); ?></p>
		</div>
	</section>
</main>
<div id="reel" aria-hidden="true"></div>

<?php if ( 'link' !== $solenne_mode ) : ?>
<dialog class="sheet bag-sheet" data-lenis-prevent aria-labelledby="h-bag">
	<form method="dialog"><button class="close"><?php esc_html_e( 'Close', 'solenne' ); ?></button></form>
	<h2 id="h-bag"><?php echo esc_html( solenne_get( 'bag_title' ) ); ?></h2>
	<ul class="lines"></ul>
	<p class="empty"><?php echo esc_html( solenne_get( 'bag_empty' ) ); ?></p>
	<div class="sum"><span><?php echo 'woo' === $solenne_mode ? esc_html__( 'Subtotal', 'solenne' ) : esc_html__( 'Total', 'solenne' ); ?></span><b data-total></b></div>
	<button class="pill hot" type="button" data-checkout><span><?php echo esc_html( solenne_get( 'bag_checkout' ) ); ?></span></button>
	<p class="said" role="status"></p>
</dialog>
<?php endif; ?>
<script type="application/json" id="solenne-config"><?php echo wp_json_encode( solenne_config(), JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ); ?></script>
<?php
get_footer();
