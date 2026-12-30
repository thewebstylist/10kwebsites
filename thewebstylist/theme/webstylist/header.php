<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f1cf2f">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main">Skip to content</a>
<?php
$words = array_filter(array_map('trim', explode('|', tws('tape'))));
$inch = 1;
ob_start();
// One length of tape: two inches of numbers, then a printed phrase, and so on.
foreach (array_merge($words, $words) as $w) {
	for ($i = 0; $i < 3; $i++) echo '<i>' . $inch++ . '</i>';
	echo '<b>' . esc_html($w) . '</b>';
}
$tape = ob_get_clean();
?>
<header class="top" data-top>
	<div class="tape" aria-hidden="true"><div class="tape__run" data-tape><span><?php echo $tape; ?></span><span><?php echo $tape; ?></span></div></div>
	<div class="bar">
		<a class="brand" href="<?php echo esc_url(home_url('/')); ?>" aria-label="The Web Stylist, home">
			<?php echo tws_img('logo-light.webp', '', 'class="brand__l" loading="eager"'), tws_img('logo-dark.webp', '', 'class="brand__d" loading="eager"'); ?>
			<span>The Web Stylist</span>
		</a>
		<nav class="nav" aria-label="Main"><ul><?php tws_menu(); ?></ul></nav>
		<a class="btn btn--go" href="<?php echo esc_url(home_url('/get-a-free-quote/')); ?>">Start a project</a>
		<button class="burger" type="button" data-open aria-haspopup="dialog" aria-controls="menu"><span class="sr">Open menu</span><i></i><i></i></button>
	</div>
</header>
<dialog class="menu" id="menu" aria-label="Menu" data-menu>
	<div class="menu__in">
		<button class="menu__x" type="button" data-close>Close</button>
		<nav aria-label="Menu"><ul><?php tws_menu(); ?></ul></nav>
		<a class="btn" href="<?php echo esc_url(home_url('/get-a-free-quote/')); ?>">Start a project <?php echo tws_arrow(); ?></a>
		<div class="menu__foot">
			<a href="tel:<?php echo esc_attr(tws('tel')); ?>"><?php tws_e('phone'); ?></a>
			<a href="mailto:<?php echo esc_attr(tws('email')); ?>"><?php tws_e('email'); ?></a>
			<p><a href="https://instagram.com/thewebstylist">Instagram</a> <a href="https://facebook.com/thewebstylist">Facebook</a> <a href="https://youtube.com/thewebstylist">YouTube</a></p>
		</div>
	</div>
</dialog>
<main id="main" tabindex="-1">
