<?php
/**
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
if ( ! solenne_is_film() ) :
	?>
<footer class="foot">
	<p class="foot-name"><?php bloginfo( 'name' ); ?></p>
	<div class="foot-row">
		<?php /* translators: 1: year, 2: site name. */ ?>
		<p><?php printf( esc_html__( '&copy; %1$s %2$s', 'solenne' ), esc_html( wp_date( 'Y' ) ), esc_html( get_bloginfo( 'name' ) ) ); ?></p>
		<?php solenne_menu( 'footer', 'menu-inline' ); ?>
	</div>
</footer>
	<?php
endif;
wp_footer();
?>
</body>
</html>
