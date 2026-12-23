<?php
/**
 * Pages and posts.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<main id="content" class="page">
<?php
while ( have_posts() ) :
	the_post();
	$solenne_note = '';
	if ( is_singular( 'post' ) ) {
		$solenne_note = '<p>' . esc_html( get_the_date() ) . ' &middot; ' . get_the_category_list( ', ' ) . '</p>';
	}
	get_template_part( 'template-parts/band', null, array( 'title' => get_the_title(), 'note' => $solenne_note ) );
	?>
	<article <?php post_class(); ?>>
		<?php if ( has_post_thumbnail() ) : ?>
		<figure class="lead"><?php the_post_thumbnail( 'full' ); ?></figure>
		<?php endif; ?>
		<div class="prose">
			<?php
			the_content();
			wp_link_pages( array( 'before' => '<nav class="page-links">' . __( 'Pages:', 'solenne' ) . ' ', 'after' => '</nav>' ) );
			the_tags( '<p class="tags">', ', ', '</p>' );
			?>
		</div>
	</article>
	<?php
	if ( is_singular( 'post' ) ) {
		the_post_navigation( array( 'prev_text' => '%title', 'next_text' => '%title' ) );
	}
	if ( comments_open() || get_comments_number() ) {
		comments_template();
	}
endwhile;
?>
</main>
<?php
get_footer();
