<?php
/**
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<main id="content" class="page">
	<?php get_template_part( 'template-parts/band', null, array( 'title' => __( 'Nothing here but the dark', 'solenne' ), 'note' => '' ) ); ?>
	<div class="prose">
		<p><?php esc_html_e( 'That page has moved or never existed. Search for it, or go back to the start.', 'solenne' ); ?></p>
		<?php get_search_form(); ?>
		<p><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Go to the homepage', 'solenne' ); ?></a></p>
	</div>
</main>
<?php
get_footer();
