</main>
<footer class="foot">
	<div class="wrap foot__grid">
		<div>
			<?php echo tws_img('logo-dark.webp', 'The Web Stylist: web design, graphic art, content creation', 'class="foot__logo"'); ?>
			<p>Web design and creative direction by Sterling Williams.<br>Pasadena, California.</p>
		</div>
		<nav aria-label="Footer">
			<h2>Pages</h2>
			<ul><?php tws_menu(); ?><li><a href="<?php echo esc_url(home_url('/testimonials/')); ?>">Testimonials</a></li><li><a href="<?php echo esc_url(home_url('/blog/')); ?>">Journal</a></li></ul>
		</nav>
		<div>
			<h2>Talk</h2>
			<ul>
				<li><a href="tel:<?php echo esc_attr(tws('tel')); ?>"><?php tws_e('phone'); ?></a></li>
				<li><a href="mailto:<?php echo esc_attr(tws('email')); ?>"><?php tws_e('email'); ?></a></li>
				<li><a href="<?php echo esc_url(tws('calendly')); ?>" target="_blank" rel="noopener">Book a call on Calendly</a></li>
			</ul>
		</div>
		<div>
			<h2>Elsewhere</h2>
			<ul>
				<li><a href="https://sterlingcreations.ai/" target="_blank" rel="noopener">Sterling Creations Ai</a></li>
				<li><a href="https://thewordpressninja.com/" target="_blank" rel="noopener">The WordPress Ninja</a></li>
				<li><a href="https://instagram.com/thewebstylist" target="_blank" rel="noopener">Instagram</a></li>
				<li><a href="https://facebook.com/thewebstylist" target="_blank" rel="noopener">Facebook</a></li>
				<li><a href="https://youtube.com/thewebstylist" target="_blank" rel="noopener">YouTube</a></li>
			</ul>
		</div>
	</div>
	<p class="foot__mark" aria-hidden="true">The Web <em>Stylist</em></p>
	<div class="wrap foot__legal"><p>© <?php echo esc_html(date_i18n('Y')); ?> Sterling Williams. The Web Stylist™</p><a href="<?php echo esc_url(home_url('/privacy-policy/')); ?>">Privacy</a></div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
