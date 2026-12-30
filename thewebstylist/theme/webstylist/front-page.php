<?php get_header(); ?>

<section class="hero" data-hero>
	<div class="hero__film" data-film>
		<video autoplay muted loop playsinline preload="metadata" poster="<?php echo esc_url(tws_asset('img/hero.webp')); ?>" aria-hidden="true"><source src="<?php echo esc_url(tws_asset('video/hero.mp4')); ?>" type="video/mp4"></video>
	</div>
	<div class="wrap hero__in">
		<p class="hero__kick"><?php tws_e('hero_kicker'); ?></p>
		<h1 class="display"><?php tws_e('hero_title'); ?></h1>
		<div class="hero__row">
			<p class="lead"><?php tws_e('hero_text'); ?></p>
			<p class="acts"><a class="btn" href="#start">Start a project <?php echo tws_arrow(); ?></a><a class="btn btn--ghost" href="#work"><?php tws_e('hero_cta2'); ?></a></p>
		</div>
	</div>
</section>

<section class="rack" id="work" aria-labelledby="rack-h">
	<div class="rack__stage">
		<div class="rack__rail" aria-hidden="true"></div>
		<ul class="rack__run" data-rack tabindex="0" aria-label="Recent client sites, scrolls sideways">
			<?php foreach (tws_rows('work', ['name', 'note', 'url', 'img']) as $i => $w) : ?>
			<li class="piece">
				<a <?php echo tws_link_attr($w['url']); ?> draggable="false">
					<svg class="piece__hook" viewBox="0 0 400 74" preserveAspectRatio="none" aria-hidden="true"><path d="M40 74 200 34 360 74" vector-effect="non-scaling-stroke"/></svg>
					<svg class="piece__loop" viewBox="0 0 30 46" aria-hidden="true"><path d="M15 45V30c0-4 10-6 10-15A10 10 0 0 0 5 14"/></svg>
					<span class="piece__img"><?php echo tws_img($w['img'], $w['name'] . ' website on desktop and phone', 'draggable="false" loading="' . ($i < 3 ? 'eager' : 'lazy') . '"'); ?></span>
					<strong><?php echo esc_html($w['name']); ?></strong>
					<span class="piece__note"><?php echo esc_html($w['note']); ?></span>
				</a>
			</li>
			<?php endforeach; ?>
		</ul>
	</div>
	<div class="wrap rack__head">
		<h2 class="display display--m" id="rack-h" data-drop><?php tws_e('rack_title'); ?></h2>
		<div>
			<p class="lead"><?php tws_e('rack_text'); ?></p>
			<div class="rack__ctl">
				<a class="btn btn--dark" href="<?php echo esc_url(home_url('/client-sites/')); ?>">See all the work <?php echo tws_arrow(); ?></a>
				<button type="button" class="nudge" data-nudge="-1" aria-label="Previous sites"><?php echo tws_arrow(); ?></button>
				<button type="button" class="nudge" data-nudge="1" aria-label="More sites"><?php echo tws_arrow(); ?></button>
			</div>
		</div>
	</div>
</section>

<section class="svc" aria-labelledby="svc-h">
	<div class="wrap svc__grid">
		<?php $svc = tws_rows('svc', ['name', 'text', 'url', 'img']); ?>
		<div>
			<h2 class="display display--m" id="svc-h" data-drop><?php tws_e('svc_title'); ?></h2>
			<ul class="svc__list" data-svc>
				<?php foreach ($svc as $i => $s) : ?>
				<li<?php echo $i ? '' : ' class="on"'; ?>><a <?php echo tws_link_attr($s['url']); ?>>
					<h3><?php echo esc_html($s['name']); ?></h3><p><?php echo esc_html($s['text']); ?></p>
					<span class="svc__thumb"><?php echo tws_img($s['img']); ?></span><?php echo tws_arrow(); ?></a></li>
				<?php endforeach; ?>
			</ul>
			<a class="btn btn--dark" href="<?php echo esc_url(home_url('/services/')); ?>">All services <?php echo tws_arrow(); ?></a>
		</div>
		<div class="svc__stage" aria-hidden="true" data-stage>
			<?php foreach ($svc as $i => $s) echo '<div' . ($i ? '' : ' class="on"') . '>' . tws_img($s['img']) . '</div>'; ?>
		</div>
	</div>
</section>

<section class="quotes cut" aria-labelledby="q-h">
	<div class="wrap">
		<div class="quotes__top">
			<h2 class="display display--m" id="q-h" data-drop><?php tws_e('quotes_title'); ?></h2>
			<a class="more" href="<?php echo esc_url(home_url('/testimonials/')); ?>">Read more testimonials <?php echo tws_arrow(); ?></a>
		</div>
	</div>
	<?php $q = tws_rows('quote', ['text', 'name', 'role', 'img']); ?>
	<div class="quotes__run" data-quotes tabindex="0" role="group" aria-label="Testimonials, scrolls sideways">
		<?php foreach ($q as $r) : ?>
		<figure>
			<?php if ($r['img']) echo tws_img($r['img'], $r['name']); ?>
			<div><blockquote><p><?php echo esc_html($r['text']); ?></p></blockquote>
			<figcaption><strong><?php echo esc_html($r['name']); ?></strong> <?php echo esc_html($r['role']); ?></figcaption></div>
		</figure>
		<?php endforeach; ?>
	</div>
	<div class="wrap quotes__nav" data-quotes-nav>
		<?php foreach ($q as $i => $r) echo '<button type="button"' . ($i ? '' : ' aria-current="true"') . '>' . esc_html($r['name']) . '</button>'; ?>
	</div>
</section>

<section class="demos" aria-labelledby="d-h">
	<div class="wrap demos__top">
		<h2 class="display display--m" id="d-h" data-drop><?php tws_e('demos_title'); ?></h2>
		<p class="lead"><?php tws_e('demos_text'); ?></p>
	</div>
	<ul class="bolts" data-bolts>
		<?php foreach (tws_rows('demo', ['name', 'note', 'url', 'file']) as $i => $d) : $f = sanitize_file_name($d['file']); ?>
		<li<?php echo $i === 1 ? ' class="on"' : ''; ?>>
			<div class="bolts__film"><?php echo tws_img("$f.webp"); ?><video muted loop playsinline preload="none" aria-hidden="true" data-src="<?php echo esc_url(tws_asset("video/$f.mp4")); ?>"></video></div>
			<button type="button" aria-expanded="<?php echo $i === 1 ? 'true' : 'false'; ?>"><span><?php echo esc_html($d['name']); ?></span></button>
			<div class="bolts__info"><p><strong><?php echo esc_html($d['name']); ?></strong> <?php echo esc_html($d['note']); ?></p><a class="btn btn--paper" <?php echo tws_link_attr($d['url']); ?>>Open the site <?php echo tws_arrow(); ?></a></div>
		</li>
		<?php endforeach; ?>
	</ul>
</section>

<section class="about cut" aria-labelledby="a-h">
	<div class="wrap about__grid">
		<div class="about__copy">
			<h2 class="display display--m" id="a-h" data-drop><?php tws_e('about_title'); ?></h2>
			<p class="lead"><?php tws_e('about_text'); ?></p>
			<a class="btn btn--dark" href="<?php echo esc_url(home_url('/about/')); ?>"><?php tws_e('about_link'); ?> <?php echo tws_arrow(); ?></a>
			<p class="about__ai"><?php tws_e('about_ai'); ?> <a href="https://sterlingcreations.ai/" target="_blank" rel="noopener">Visit Sterling Creations Ai</a></p>
		</div>
		<div class="about__img" data-drift="0.06"><?php echo tws_img(tws('about_img'), 'Sterling Williams in a gray blazer, seated in a director’s chair'); ?></div>
	</div>
</section>

<?php get_template_part('parts/start'); get_footer(); ?>
