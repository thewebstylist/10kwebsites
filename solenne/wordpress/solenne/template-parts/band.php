<?php
/**
 * Dark band with the page title and a sliver of corona.
 *
 * @package Solenne
 *
 * @var array $args title (may hold markup from core), note.
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="band">
	<h1><?php echo wp_kses_post( $args['title'] ); ?></h1>
	<?php if ( ! empty( $args['note'] ) ) : ?>
	<div class="band-note"><?php echo wp_kses_post( $args['note'] ); ?></div>
	<?php endif; ?>
</div>
