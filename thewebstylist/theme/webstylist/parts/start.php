<?php
/** Start a project: Sterling Forms markup (same form slug and field names as the current homepage) plus direct contact. */
tws_need_form();
$h = $args['level'] ?? 'h2';
$types = ['Custom website', 'WordPress redesign', 'Brand identity + art direction', 'Vibe-coded prototype', 'Motion + media content', 'Something else'];
?>
<section class="start sheet sheet--ink" id="start">
	<div class="wrap start__grid">
		<div class="start__side">
			<?php echo "<$h class=\"display\" data-focus>"; tws_e('start_title'); echo "</$h>"; ?>
			<p class="lead"><?php tws_e('start_text'); ?></p>
			<div class="direct">
				<?php $sub = $h === 'h1' ? 'h2' : 'h3'; echo "<$sub class=\"direct__h\">Rather talk first?</$sub>"; ?>
				<a class="btn btn--ghost" href="<?php echo esc_url(tws('calendly')); ?>" target="_blank" rel="noopener">Book a call on Calendly <?php echo tws_arrow(); ?></a>
				<p><a href="tel:<?php echo esc_attr(tws('tel')); ?>"><?php tws_e('phone'); ?></a><br><a href="mailto:<?php echo esc_attr(tws('email')); ?>"><?php tws_e('email'); ?></a></p>
			</div>
		</div>
		<form class="form" id="project-form" action="#project-form" method="post" data-sterling-form-slug="<?php echo esc_attr(tws('form')); ?>" aria-label="Start a project">
			<div data-sterling-fields>
				<fieldset>
					<legend>What can I help create?</legend>
					<div class="chips">
						<?php foreach ($types as $i => $t) : ?>
						<div class="chip"><input type="radio" name="project_type" id="pt<?php echo $i; ?>" value="<?php echo esc_attr($t); ?>" required><label for="pt<?php echo $i; ?>"><?php echo esc_html($t); ?></label></div>
						<?php endforeach; ?>
					</div>
				</fieldset>
				<div class="form__two">
					<p><label for="project-name">Your name</label><input id="project-name" name="name" type="text" autocomplete="name" required></p>
					<p><label for="project-email">Email address</label><input id="project-email" name="email" type="email" autocomplete="email" inputmode="email" required></p>
				</div>
				<p><label for="project-timeline">Ideal timing</label>
					<select id="project-timeline" name="timeline"><option>As soon as possible</option><option>Within 1–2 months</option><option>Within 3–6 months</option><option>Exploring for later</option></select></p>
				<p><label for="project-message">Tell me about the vision</label><textarea id="project-message" name="message" rows="4" placeholder="What should the next version of your brand feel like?" required></textarea></p>
				<div class="form__send">
					<button class="btn" type="submit"><span data-sterling-submit-label>Send my inquiry</span> <?php echo tws_arrow(); ?></button>
					<p>Sent securely and privately. I reply personally.</p>
				</div>
			</div>
			<div class="form__status" data-sterling-status role="status" aria-live="polite" tabindex="-1"></div>
			<div class="form__fallback" data-sterling-fallback hidden><p>Please reach me directly at <a href="mailto:<?php echo esc_attr(tws('email')); ?>"><?php tws_e('email'); ?></a> or <a href="tel:<?php echo esc_attr(tws('tel')); ?>"><?php tws_e('phone'); ?></a>. Your answers are still in the form above.</p></div>
			<noscript><p>This form needs JavaScript to send securely. Please email <a href="mailto:<?php echo esc_attr(tws('email')); ?>"><?php tws_e('email'); ?></a>.</p></noscript>
		</form>
	</div>
</section>
