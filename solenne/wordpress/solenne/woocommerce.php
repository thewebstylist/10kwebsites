<?php
/**
 * Shop, category and product pages.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<main id="content" class="page shop">
	<?php
	get_template_part( 'template-parts/band', null, array( 'title' => is_product() ? get_the_title() : woocommerce_page_title( false ), 'note' => '' ) );
	?>
	<div class="wide"><?php woocommerce_content(); ?></div>
</main>
<?php
get_footer();
