<?php
/**
 * Blog, archives and search.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
get_header();

if ( is_search() ) {
	/* translators: %s: search words. */
	$solenne_title = sprintf( __( 'Results for %s', 'solenne' ), esc_html( get_search_query( false ) ) );
} elseif ( is_archive() ) {
	$solenne_title = get_the_archive_title();
} else {
	$solenne_page  = (int) get_option( 'page_for_posts' );
	$solenne_title = $solenne_page ? get_the_title( $solenne_page ) : __( 'Journal', 'solenne' );
}
?>
<main id="content" class="page">
	<?php get_template_part( 'template-parts/band', null, array( 'title' => $solenne_title, 'note' => is_archive() ? get_the_archive_description() : '' ) ); ?>
	<div class="roll">
	<?php if ( have_posts() ) : ?>
		<?php
		while ( have_posts() ) :
			the_post();
			?>
		<article <?php post_class( 'entry' ); ?>>
			<div>
				<h2><a href="<?php the_permalink(); ?>"><?php echo get_the_title() ? wp_kses_post( get_the_title() ) : esc_html__( 'Untitled', 'solenne' ); ?></a></h2>
				<p class="entry-date"><time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time></p>
				<?php the_excerpt(); ?>
			</div>
			<?php if ( has_post_thumbnail() ) : ?>
			<a class="entry-pic" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true"><?php the_post_thumbnail( 'large' ); ?></a>
			<?php endif; ?>
		</article>
		<?php endwhile; ?>
		<?php the_posts_pagination( array( 'mid_size' => 1, 'prev_text' => __( 'Newer', 'solenne' ), 'next_text' => __( 'Older', 'solenne' ) ) ); ?>
	<?php else : ?>
		<div class="prose"><p><?php esc_html_e( 'Nothing found. Try a search.', 'solenne' ); ?></p><?php get_search_form(); ?></div>
	<?php endif; ?>
	</div>
</main>
<?php
get_footer();
