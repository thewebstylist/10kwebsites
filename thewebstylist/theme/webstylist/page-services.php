<?php get_header(); $ch = tws_chapters(); ?>

<section class="sp-hero">
	<div class="eye" data-eye><div class="eye__ball">
		<?php echo tws_img('eye-ice.webp', '', 'fetchpriority="high"' . tws_eye_set('eye-ice')); ?>
		<div class="eye__iris"><?php echo tws_img('eye-ice.webp', '', 'loading="eager"' . tws_eye_set('eye-ice')); ?></div>
	</div></div>
	<div class="wrap">
		<h1 class="display" data-focus><?php tws_e('sp_title'); ?></h1>
		<div class="sp-hero__row"><p class="lead"><?php tws_e('sp_text'); ?></p><p class="acts"><a class="btn" href="<?php echo esc_url(home_url('/get-a-free-quote/')); ?>">Start a project <?php echo tws_arrow(); ?></a></p></div>
		<nav class="jump" aria-label="On this page"><ul>
			<?php foreach ($ch as $c) echo '<li><a href="#' . esc_attr($c['id']) . '">' . esc_html($c['title']) . '</a></li>'; ?>
		</ul></nav>
	</div>
</section>

<section class="fit" data-fit aria-labelledby="fit-h">
	<div class="fit__pin">
		<div class="fit__copy">
			<h2 class="display display--m" id="fit-h" data-focus><?php tws_e('fit_title'); ?></h2>
			<p class="lead"><?php tws_e('fit_text'); ?></p>
		</div>
		<div class="fit__stage" data-fit-stage>
			<div class="fit__frame" data-fit-frame>
				<?php foreach ([[1440, 900, 'desktop'], [1024, 768, 'laptop'], [768, 1024, 'tablet'], [390, 844, 'iPhone']] as $i => $s) {
					echo tws_img("fit-{$s[0]}.webp", "Oak and Steel Contracting site at {$s[2]} width", 'data-w="' . $s[0] . '" data-h="' . $s[1] . '" data-n="' . $s[2] . '" loading="eager"' . ($i ? '' : ' class="on"'));
				} ?>
			</div>
			<div class="fit__tape" data-fit-tape aria-hidden="true"><output data-fit-out>1440 px, desktop</output></div>
		</div>
	</div>
</section>

<div class="chapters" data-chapters>
	<?php foreach ($ch as $i => $c) : ?>
	<section class="chap chap--<?php echo esc_attr($c['tone']); ?>" id="<?php echo esc_attr($c['id']); ?>">
		<div class="wrap chap__grid">
			<div class="chap__copy">
				<h2><?php echo tws_ai(esc_html($c['title'])); ?> <em><?php echo esc_html($c['accent']); ?></em></h2>
				<p class="lead"><?php echo esc_html($c['text']); ?></p>
				<ul class="points"><?php foreach ($c['list'] as $l) echo '<li>' . esc_html($l) . '</li>'; ?></ul>
				<p class="acts"><?php foreach ($c['links'] as $j => $l) echo '<a class="' . ($j ? 'more' : 'btn ' . ($c['tone'] === 'ink' ? 'btn--paper' : 'btn--dark')) . '" ' . tws_link_attr($l[1]) . '>' . esc_html($l[0]) . ' ' . tws_arrow() . '</a>'; ?></p>
			</div>
			<div class="chap__img">
				<?php if (!empty($c['video'])) : ?>
				<video muted loop playsinline preload="none" poster="<?php echo esc_url(tws_asset("img/{$c['video']}.webp")); ?>" data-src="<?php echo esc_url(tws_asset("video/{$c['video']}.mp4")); ?>" data-play aria-label="<?php echo esc_attr($c['alt']); ?>"></video>
				<?php else : echo tws_img($c['img'], $c['alt'], 'loading="eager" fetchpriority="low"'); endif; ?>
			</div>
		</div>
	</section>
	<?php endforeach; ?>
</div>

<section class="steps sheet" aria-labelledby="st-h">
	<div class="wrap">
		<h2 class="display display--m" id="st-h" data-focus><?php tws_e('steps_title'); ?></h2>
		<ol>
			<?php foreach (tws_rows('step', ['name', 'text']) as $s) echo '<li><h3><span>' . esc_html($s['name']) . '</span></h3><p>' . esc_html($s['text']) . '</p></li>'; ?>
		</ol>
	</div>
</section>

<section class="onequote sheet sheet--yellow"><div class="wrap"><figure><blockquote><p><?php tws_e('sp_quote'); ?></p></blockquote><figcaption><?php tws_e('sp_quote_by'); ?></figcaption></figure></div></section>

<section class="faq sheet" aria-labelledby="fq-h">
	<div class="wrap faq__grid">
		<h2 class="display display--m" id="fq-h" data-focus><?php tws_e('faq_title'); ?></h2>
		<div>
			<?php foreach (tws_rows('faq', ['q', 'a']) as $f) echo '<details><summary>' . esc_html($f['q']) . '</summary><p>' . esc_html($f['a']) . '</p></details>'; ?>
		</div>
	</div>
</section>

<section class="band sheet sheet--ink"><div class="wrap">
	<h2 class="display" data-focus><?php tws_e('band_title'); ?></h2>
	<p class="acts"><a class="btn" href="<?php echo esc_url(home_url('/get-a-free-quote/')); ?>">Start a project <?php echo tws_arrow(); ?></a><a class="btn btn--ghost" href="<?php echo esc_url(tws('calendly')); ?>" target="_blank" rel="noopener">Book a call on Calendly</a></p>
</div></section>

<?php get_footer(); ?>
