<?php
/**
 * The moon dial in the logo. On the homepage it eclipses as you scroll.
 *
 * @package Solenne
 */

defined( 'ABSPATH' ) || exit;
?>
<svg class="phase" aria-hidden="true" viewBox="0 0 40 40"><defs><mask id="moon"><rect width="40" height="40" fill="#fff"/><circle id="moon-disc" cx="<?php echo solenne_is_film() ? '-20' : '10'; ?>" cy="20" r="14.4" fill="#000"/></mask></defs><circle cx="20" cy="20" r="14" fill="currentColor" mask="url(#moon)"/><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="1"/></svg>
