<?php get_header(); $all = tws_rows('work', ['name', 'note', 'url', 'img']); $work = array_slice($all, 0, 5); $wall = array_slice($all, 5); ?>

<section class="lens" data-lens style="--n:<?php echo count($work); ?>">
	<div class="lens__pin">
		<div class="eye" data-eye data-world="<?php echo esc_url(tws_asset('img/')); ?>">
			<div class="eye__ball">
				<?php echo tws_img('eye-la.webp', '', 'fetchpriority="high"' . tws_eye_set('eye-la')); ?>
				<div class="eye__iris"><?php echo tws_img('eye-la.webp', '', 'loading="eager"' . tws_eye_set('eye-la')); ?></div>
			</div>
		</div>
		<div class="lens__say"><div class="wrap" data-say>
			<p class="kick"><?php tws_e('hero_kicker'); ?></p>
			<h1 class="display"><?php tws_e('hero_title'); ?></h1>
			<p class="lead"><?php tws_e('hero_text'); ?></p>
			<p class="acts"><a class="btn" href="#start">Start a project <?php echo tws_arrow(); ?></a><a class="btn btn--ghost" href="#work" data-to-work><?php tws_e('hero_cta2'); ?></a></p>
		</div></div>
		<div class="show" id="work" data-show>
			<div class="show__amb" aria-hidden="true" data-amb><?php foreach ($work as $i => $w) echo '<div' . ($i ? '' : ' class="on"') . '>' . tws_img($w['img']) . '</div>'; ?></div>
			<div class="show__in">
				<div class="show__top"><h2><?php tws_e('rack_title'); ?></h2><a class="more" href="<?php echo esc_url(home_url('/client-sites/')); ?>"><span>See all<span class="wide"> the work</span></span> <?php echo tws_arrow(); ?></a></div>
				<div class="reel" data-reel>
					<?php foreach ($work as $i => $w) echo '<a ' . tws_link_attr($w['url']) . '>' . tws_img($w['img'], $w['name'] . ', ' . $w['note'] . ': website on desktop and phone', $i ? 'loading="lazy"' : 'loading="eager" fetchpriority="low"') . '</a>'; ?>
				</div>
				<div class="tags" data-tags>
					<?php foreach ($work as $i => $w) echo '<div' . ($i ? '' : ' class="on"') . '><p><strong>' . esc_html($w['name']) . '</strong><span>' . esc_html($w['note']) . '</span></p><a class="btn btn--ghost" ' . tws_link_attr($w['url']) . '><span>Visit<span class="wide"> the site</span><span class="sr">, ' . esc_html($w['name']) . '</span></span> ' . tws_arrow() . '</a></div>'; ?>
				</div>
				<div class="ticks" data-ticks aria-hidden="true"><?php echo str_repeat('<i></i>', count($work)); ?></div>
			</div>
		</div>
	</div>
</section>

<?php if ($wall) : ?>
<section class="wall" aria-labelledby="w-h">
	<div class="wrap">
		<h2 class="display display--m" id="w-h" data-focus><?php tws_e('wall_title'); ?></h2>
		<ul class="wall__grid" data-wall>
			<?php foreach ($wall as $w) : ?>
			<li style="--ar:<?php echo tws_ratio($w['img']); ?>"><a <?php echo tws_link_attr($w['url']); ?>>
				<span class="wall__pic"><?php echo tws_img($w['img'], $w['name'] . ' website on desktop and phone'); ?><i aria-hidden="true"><?php echo tws_arrow(); ?></i></span>
				<h3><?php echo esc_html($w['name']); ?></h3><p><?php echo esc_html($w['note']); ?></p>
			</a></li>
			<?php endforeach; ?>
		</ul>
		<a class="btn btn--paper" href="<?php echo esc_url(home_url('/client-sites/')); ?>">See all the work <?php echo tws_arrow(); ?></a>
	</div>
</section>
<?php endif; ?>

<section class="svc sheet" aria-labelledby="svc-h">
	<div class="wrap">
		<h2 class="display display--m" id="svc-h" data-focus><?php tws_e('svc_title'); ?></h2>
		<?php $svc = tws_rows('svc', ['name', 'text', 'url', 'img']); ?>
		<div class="svc__grid" data-svc>
			<div class="svc__side"><div class="svc__stage" aria-hidden="true"><?php foreach ($svc as $i => $s) echo '<div' . ($i ? '' : ' class="on"') . '>' . tws_img($s['img']) . '</div>'; ?></div></div>
			<div>
				<ul class="svc__list">
					<?php foreach ($svc as $i => $s) : ?>
					<li<?php echo $i ? '' : ' class="on"'; ?>><a <?php echo tws_link_attr($s['url']); ?>><h3><?php echo tws_ai(esc_html($s['name'])); ?></h3><p><?php echo esc_html($s['text']); ?></p></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>
		<a class="btn btn--dark" href="<?php echo esc_url(home_url('/services/')); ?>">All services <?php echo tws_arrow(); ?></a>
	</div>
</section>

<?php $q = tws_rows('quote', ['text', 'name', 'role', 'img']); ?>
<section class="quotes sheet sheet--yellow" aria-labelledby="q-h">
	<div class="wrap">
		<h2 class="display display--m" id="q-h" data-focus><?php tws_e('quotes_title'); ?></h2>
		<div class="quotes__run" data-quotes aria-live="polite">
			<?php foreach ($q as $i => $r) : ?>
			<figure<?php echo $i ? '' : ' class="on"'; ?>>
				<?php if ($r['img']) echo tws_img($r['img'], $r['name']); ?>
				<div><blockquote><p><?php echo tws_ai(esc_html($r['text'])); ?></p></blockquote>
				<figcaption><strong><?php echo esc_html($r['name']); ?></strong> <?php echo esc_html($r['role']); ?></figcaption></div>
			</figure>
			<?php endforeach; ?>
		</div>
		<div class="quotes__nav" data-quotes-nav>
			<?php foreach ($q as $i => $r) echo '<button type="button"' . ($i ? '' : ' aria-current="true"') . '>' . esc_html($r['name']) . '</button>'; ?>
			<a class="more" href="<?php echo esc_url(home_url('/testimonials/')); ?>">Read more testimonials <?php echo tws_arrow(); ?></a>
		</div>
	</div>
</section>

<section class="demos sheet sheet--ink" aria-labelledby="d-h">
	<div class="wrap demos__top">
		<h2 class="display display--m" id="d-h" data-focus><?php tws_e('demos_title'); ?></h2>
		<p class="lead"><?php tws_e('demos_text'); ?></p>
	</div>
	<?php $demos = tws_rows('demo', ['name', 'note', 'url', 'file']); ?>
	<div class="wrap"><div class="bolts__run"><ul class="bolts" data-bolts style="--shut:<?php echo max(0, count($demos) - 1); ?>">
		<?php foreach ($demos as $i => $d) : $f = sanitize_file_name($d['file']); ?>
		<li<?php echo $i ? '' : ' class="on"'; ?>>
			<button type="button" aria-expanded="<?php echo $i ? 'false' : 'true'; ?>" aria-controls="demo-<?php echo $i; ?>"><span><?php echo esc_html($d['name']); ?></span></button>
			<div class="bolts__pane" id="demo-<?php echo $i; ?>"><div>
				<div class="bolts__film"><?php echo tws_img("$f.webp"); ?><video muted loop playsinline preload="none" aria-hidden="true" data-src="<?php echo esc_url(tws_asset("video/$f.mp4")); ?>"></video></div>
				<div class="bolts__info"><p><strong><?php echo esc_html($d['name']); ?></strong> <?php echo esc_html($d['note']); ?></p><a class="btn" <?php echo tws_link_attr($d['url']); ?>>Open the site<span class="sr">, <?php echo esc_html($d['name']); ?></span> <?php echo tws_arrow(); ?></a></div>
			</div></div>
		</li>
		<?php endforeach; ?>
	</ul></div></div>
</section>

<section class="about sheet sheet--mist" aria-labelledby="a-h">
	<div class="wrap about__grid">
		<div class="about__copy">
			<h2 class="display display--m" id="a-h" data-focus><?php tws_e('about_title'); ?></h2>
			<p class="lead"><?php tws_e('about_text'); ?></p>
			<a class="btn btn--dark" href="<?php echo esc_url(home_url('/about/')); ?>"><?php tws_e('about_link'); ?> <?php echo tws_arrow(); ?></a>
			<p class="about__ai"><?php tws_e('about_ai'); ?> <a href="https://sterlingcreations.ai/" target="_blank" rel="noopener">Visit Sterling Creations Ai</a></p>
		</div>
		<div class="about__img" data-halo><i></i><?php echo tws_img(tws('about_img'), 'Sterling Williams in a gray blazer, seated in a director’s chair'); ?></div>
	</div>
</section>

<?php get_template_part('parts/start'); get_footer(); ?>
