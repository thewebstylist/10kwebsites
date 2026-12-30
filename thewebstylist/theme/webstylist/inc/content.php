<?php
/**
 * Every editable text on the site, with its default.
 * section => [title, [key => [label, type, default]]]
 * Types: text, area, url, image. In headings, *word* turns bold.
 */
if (!defined('ABSPATH')) exit;

function tws_fields() {
	static $f;
	if ($f) return $f;

	$rows = function ($prefix, $noun, $cols, $data) {
		$out = [];
		foreach ($data as $i => $vals) {
			$n = $i + 1;
			$j = 0;
			foreach ($cols as $c => $def) { $out["{$prefix}{$n}_{$c}"] = ["$noun $n: {$def[0]}", $def[1], $vals[$j++]]; }
		}
		return $out;
	};

	$chap = [];
	foreach (tws_chapter_defaults() as $i => $c) {
		$n = $i + 1;
		$chap += [
			"chap{$n}_title"  => ["Chapter $n: title", 'text', $c['title']],
			"chap{$n}_accent" => ["Chapter $n: second line", 'text', $c['accent']],
			"chap{$n}_text"   => ["Chapter $n: text", 'area', $c['text']],
			"chap{$n}_list"   => ["Chapter $n: list, one per line", 'area', implode("\n", $c['list'])],
			"chap{$n}_img"    => ["Chapter $n: image", 'image', $c['img'] ?? $c['video'] . '.webp'],
		];
	}

	$f = [
		'site' => ['Contact details', [
			'phone'    => ['Phone, as shown', 'text', '1-855-WEB-STYLIST'],
			'tel'      => ['Phone, digits only', 'text', '18559327895'],
			'email'    => ['Email', 'text', 'Sterling@TheWebStylist.com'],
			'calendly' => ['Calendly link', 'url', 'https://calendly.com/sterlingwilliams/get-a-free-quote-over-the-phone'],
			'form'     => ['Sterling Forms slug', 'text', 'tws-homepage-project-inquiry'],
		]],
		'hero' => ['Homepage: hero', [
			'hero_kicker' => ['Line above the headline', 'text', 'Web designer in Pasadena, serving Los Angeles'],
			'hero_title'  => ['Headline', 'text', 'Websites with *taste.*'],
			'hero_text'   => ['Intro', 'area', 'Built to be remembered. Custom websites, branding and motion by Sterling Williams, designed from scratch.'],
			'hero_cta2'   => ['Second button', 'text', 'See the work'],
		]],
		'rack' => ['Homepage: client work (sites 1 to 5 open the page, the rest fill the gallery)', array_merge([
			'rack_title' => ['Headline', 'text', 'Recent *client work*'],
			'wall_title' => ['Headline above the gallery', 'text', 'From film sets *to job sites.*'],
		], $rows('work', 'Site', ['name' => ['name', 'text'], 'note' => ['what it is', 'text'], 'url' => ['link', 'url'], 'img' => ['image', 'image']], [
			['Joanna Cassidy', 'Actor and artist, official site', 'https://officialjoannacassidy.com/', 'work-joanna-cassidy.webp'],
			['JMH Weiss', 'Real estate development engineering', 'https://jmhweiss.com/', 'work-jmh-weiss.webp'],
			['Brian Alexander Morgan', 'Producer and songwriter', 'https://brianalexandermorgan.com/', 'work-brian-alexander-morgan.webp'],
			['Ghazian Law Group', 'Trial law firm', 'https://ghazianlaw.com/', 'work-ghazian-law.webp'],
			['Billy Gallo', 'Actor and mentor', 'https://billygallo.com/', 'work-billy-gallo.webp'],
			['Oak & Steel Contracting', 'Luxury flooring and showers', 'https://oakandsteelcontracting.com/', 'work-oak-steel.webp'],
			['Sterling Photography', 'Custom WordPress theme', 'https://newsite2027.com/', 'work-sterling-photography.webp'],
			['Dianna Williams Design', 'Luxury interior design studio', 'https://diannawilliamsdesign.com/', 'work-dianna-williams.webp'],
			['Jane Justice Park', 'Actor, author and voice artist', 'https://janejusticepark.com/', 'work-jane-justice-park.webp'],
			['VideoListings.Ai', 'Real estate video platform', 'https://videolistings.ai/', 'work-videolistings.webp'],
			['Smart Masonry Systems', 'Online store for masonry parts', 'https://masonrystore.com/', 'work-masonry.webp'],
			['Devine Reps', 'Talent representation', 'https://devinereps.com/', 'work-devine-reps.webp'],
			['Loosvelt DDS', 'Century City aesthetic dentistry', 'https://loosveltdds.com/', 'work-loosvelt.webp'],
		]))],
		'svc' => ['Homepage: services', array_merge([
			'svc_title' => ['Headline', 'text', 'What needs *styling?*'],
		], $rows('svc', 'Service', ['name' => ['name', 'text'], 'text' => ['text', 'area'], 'url' => ['link', 'url'], 'img' => ['image', 'image']], [
			['Web design', 'Custom sites with their own point of view, on WordPress or Shopify.', '/services/#web-design', 'fit-390.webp'],
			['Branding', 'Logos, color, type and graphic art that all belong together.', '/brand-mockups/', 'brand-cards.webp'],
			['Motion and media', 'Animation, living photos and loops made to be watched.', '/media-content/', 'motion-watch.webp'],
			['Ai content', 'Images, copy, voice and translation, directed by a human eye.', '/ai-content-creation/', 'ai-la-sunset.webp'],
			['Speed, SEO and care', 'Fast loading, findable on Google, backed up and kept secure.', '/site-speed-optimization/', 'phone-safe-passage.webp'],
			['Spotlight sites', 'Flat-rate sites for actors, musicians and crew. Live in 7 days.', '/spotlight/', 'phone-sophie.webp'],
		]))],
		'quotes' => ['Homepage: testimonials', array_merge([
			'quotes_title' => ['Headline', 'text', 'In their *own words.*'],
		], $rows('quote', 'Quote', ['text' => ['quote', 'area'], 'name' => ['name', 'text'], 'role' => ['site or role', 'text'], 'img' => ['image', 'image']], [
			['He treated me like his star pupil and we got my website up and running in no time. He is the best to work with and my site is beyond great.', 'Joanna Cassidy', 'OfficialJoannaCassidy.com', 'q-joanna.webp'],
			['Many of us have these amazing Ai tools, but Sterling Williams is the absolute design magician using the best of them to create truly extraordinary content!', 'Harout Katerjian', 'Emgage', 'q-harout.webp'],
			['The home page in particular is absolutely stunning, and I’ve received countless compliments on the style and feel of it.', 'Dianna Williams', 'DiannaWilliamsDesign.com', 'q-dianna.webp'],
			['I LOVE my new website, DebraProtass.com. Thank you Sterling for your amazing creativity, you’re a magician!', 'Debra Protass', 'Personal brand site', 'q-debra.webp'],
		]))],
		'demos' => ['Homepage: concept sites', array_merge([
			'demos_title' => ['Headline', 'text', 'More ideas. *Less sameness.*'],
			'demos_text'  => ['Text', 'area', 'Ai speeds up the exploring. Human taste decides what stays. These are live concept sites, not client work, so open one and look around.'],
		], $rows('demo', 'Concept', ['name' => ['name', 'text'], 'note' => ['mood', 'text'], 'url' => ['link', 'url'], 'file' => ['file name (video and poster)', 'text']], [
			['Aurello Spritz', 'Bright, spirited, Italian', 'https://sterling-aurello-spritz-brand.newsite2026.com', 'demo-aurello'],
			['Atlas + Brut', 'Architectural and blunt', 'https://sterlingcdn.b-cdn.net/atlas-brut/index.html', 'demo-atlas'],
			['LA Visual Studio', 'Los Angeles streetwear', 'https://sterlingcdn.b-cdn.net/lavisualstudio/index.html', 'demo-lavisual'],
			['Now That’s a Wrap!', 'Fresh, fast, neighborhood', 'https://sterlingcdn.b-cdn.net/nowthatsawrap/', 'demo-wrap'],
			['Onyx Supply', 'A midnight clothing drop', 'https://sterlingcdn.b-cdn.net/onyx/index.html', 'demo-onyx'],
			['Vanta/Loop', 'Kinetic creative studio', 'https://sterlingcdn.b-cdn.net/vantaloop/index.html', 'demo-vanta'],
			['Luxury Watch', 'Scroll-driven product film', 'https://sterlingcdn.b-cdn.net/thewatch/index.html', 'demo-watch'],
			['Underwater Expedition', 'Scroll-driven descent', 'https://sterlingcdn.b-cdn.net/abyssal/index.html', 'demo-abyssal'],
		]))],
		'about' => ['Homepage: about', [
			'about_title' => ['Headline', 'text', 'I dressed people *before* I dressed brands.'],
			'about_text'  => ['Text', 'area', 'I’m Sterling Williams. I spent a decade as a clothing and fashion designer before I founded The Web Stylist, and the eye for cut, fit and finish came with me. You work with me directly, from the first sketch to the day your site goes live.'],
			'about_img'   => ['Photo (cutout with a transparent background, PNG or WebP)', 'image', 'sterling-cutout.webp'],
			'about_link'  => ['Button', 'text', 'More about Sterling'],
			'about_ai'    => ['Sterling Creations Ai line', 'text', 'Need commercials, voice or full brand worlds? That happens at my sister studio.'],
		]],
		'start' => ['Start a project', [
			'start_title' => ['Headline', 'text', 'What could your brand *become?*'],
			'start_text'  => ['Text', 'area', 'Bring the business you already have, or just the idea in your head. Tell me how the next version should feel and I’ll reply personally with the best next step.'],
		]],
		'sp' => ['Services page', [
			'sp_title' => ['Headline', 'text', 'Web design, branding *and what comes next.*'],
			'sp_text'  => ['Intro', 'area', 'Everything your brand needs online, from one designer in Pasadena working with businesses and artists across Los Angeles.'],
			'fit_title' => ['Screen sizes headline', 'text', 'One design. *Every screen.*'],
			'fit_text'  => ['Screen sizes text', 'area', 'This is Oak & Steel Contracting, a real client site. Keep scrolling and watch it go from a desktop to an iPhone.'],
			'sp_quote'  => ['Quote', 'area', 'When visitors see your site for the first time, it should be a snapshot of you, your talents and brand, and even a bit of your soul, and he was able to capture that perfectly for me.'],
			'sp_quote_by' => ['Quote by', 'text', 'Jesse Brewster, musician'],
		]],
		'chap' => ['Services page: chapters', $chap],
		'sp2' => ['Services page: steps and questions', array_merge([
			'steps_title' => ['Steps headline', 'text', 'How a *project goes.*'],
		], $rows('step', 'Step', ['name' => ['name', 'text'], 'text' => ['text', 'area']], [
			['Talk', 'We talk about what the site is for, who it’s for, sites you like, the features you need and the brand pieces you already have.'],
			['Design', 'You see a design concept early, while it’s still easy to change your mind.'],
			['Refine', 'Regular updates and proper reviews at each milestone. You’re involved without having to chase.'],
			['Launch', 'Your site goes live, set up so you can update the everyday content yourself whenever you like.'],
		]), [
			'faq_title' => ['Questions headline', 'text', 'Before *you ask.*'],
		], $rows('faq', 'Question', ['q' => ['question', 'text'], 'a' => ['answer', 'area']], [
			['Can I update the site myself?', 'Yes. I usually build so you can change the everyday content whenever you like, without paying me to do it. Larger companies often prefer that I look after everything, and that works too.'],
			['WordPress or Shopify?', 'WordPress suits most sites, including shops that sell a modest range of products or services. For bigger stores with lots of sizes, colors and shipping rules, Shopify is usually the better fit.'],
			['Can you restyle the WordPress site I already have?', 'Yes. If your content is already in WordPress, much of the groundwork is done. I redesign around it, page by page.'],
			['Do we need to be in the same city?', 'No. The studio is in Pasadena and most of my work is in and around Los Angeles, but I work with clients anywhere.'],
			['My site was hacked. Can you help?', 'Yes. I can clean it, move it to secure hosting if you’d like, and keep WordPress and its plugins updated so it stays clean.'],
		]), [
			'band_title' => ['Closing headline', 'text', 'Ready *when you are.*'],
		])],
	];
	return $f;
}

function tws_default($key) {
	static $d;
	if (!$d) { $d = []; foreach (tws_fields() as $s) foreach ($s[1] as $k => $v) $d[$k] = $v[2]; }
	return $d[$key] ?? '';
}

/** Collect numbered rows (work1_, work2_...) and skip any whose first field was cleared. */
function tws_rows($prefix, $cols, $max = 24) {
	$out = [];
	for ($n = 1; $n <= $max; $n++) {
		if (tws_default("{$prefix}{$n}_{$cols[0]}") === '' || tws("{$prefix}{$n}_{$cols[0]}") === '') continue;
		$r = [];
		foreach ($cols as $c) $r[$c] = tws("{$prefix}{$n}_{$c}");
		$out[] = $r;
	}
	return $out;
}

/** Services page chapters as shipped. Links go to the pages kept in the page plan. */
function tws_chapter_defaults() {
	return [
		['id' => 'web-design', 'tone' => 'paper', 'title' => 'Web design', 'accent' => 'built around you',
			'text' => 'Your site is drawn from scratch around your business, designed for the phone first and built so you can update it yourself.',
			'list' => ['Custom WordPress sites', 'Redesigns of the WordPress site you already have', 'Online stores on WordPress or Shopify', 'Scroll-driven and interactive sites'],
			'img' => 'work-brian-alexander-morgan.webp', 'alt' => 'Brian Alexander Morgan music site on desktop and phone',
			'links' => [['See client sites', '/client-sites/'], ['Packages and pricing', '/pricing-packages/']]],
		['id' => 'spotlight', 'tone' => 'ink', 'title' => 'Spotlight sites', 'accent' => 'for working artists',
			'text' => 'Flat-rate websites for actors, film crew, musicians and working creatives, live within seven days of getting your content.',
			'list' => ['From $500', 'Built on my own lightweight WordPress theme', 'Showreel, headshots and résumé in one place', 'You can edit it yourself'],
			'img' => 'spotlight-sophie.webp', 'alt' => 'Sophie Choice site on desktop and phone',
			'links' => [['See Spotlight', '/spotlight/']]],
		['id' => 'branding', 'tone' => 'mist', 'title' => 'Branding and graphic art', 'accent' => 'down to the details',
			'text' => 'A logo is the first thing people recognize. I design it, then carry it through everything else you put your name on.',
			'list' => ['Logos and full brand creation', 'Brand mockups, print and apparel', 'Social and promo banners', 'Email signatures and custom cards'],
			'img' => 'brand-cards.webp', 'alt' => 'The Web Stylist business cards and cup in blue',
			'links' => [['See branding work', '/brand-mockups/'], ['Custom cards', '/custom-cards/']]],
		['id' => 'motion', 'tone' => 'ink', 'title' => 'Motion and media', 'accent' => 'that moves people',
			'text' => 'Still pages get skimmed. Movement in the right place gets watched, shared and remembered.',
			'list' => ['After Effects animation', 'Living photos that loop without a seam', 'Custom GIFs for email and social', 'Video editing for sites and promos'],
			'video' => 'demo-watch', 'alt' => 'Scroll-driven luxury watch film',
			'links' => [['See motion work', '/media-content/']]],
		['id' => 'ai-content', 'tone' => 'paper', 'title' => 'Ai content creation', 'accent' => 'with human taste',
			'text' => 'Ai makes the options. I choose, edit and finish, so what you publish still looks and sounds like you.',
			'list' => ['Custom imagery and graphics', 'Written content', 'Lifelike voiceovers', 'Voice and video translation'],
			'img' => 'ai-la-sunset.webp', 'alt' => 'Pop art sunset over the Los Angeles skyline, made with Ai',
			'links' => [['Ai content services', '/ai-content-creation/'], ['Sterling Creations Ai', 'https://sterlingcreations.ai/']]],
		['id' => 'care', 'tone' => 'ink', 'title' => 'Speed, SEO and care', 'accent' => 'so it stays sharp',
			'text' => 'I keep sites quick, findable and safe long after launch day.',
			'list' => ['Site speed optimization', 'SEO for Pasadena and Los Angeles', 'Secure hosting with hand-run updates and backups', 'Malware and hack cleaning, domains and SSL'],
			'img' => 'work-oak-steel.webp', 'alt' => 'Oak and Steel Contracting site on desktop and phone',
			'links' => [['Site speed', '/site-speed-optimization/'], ['SEO services', '/seo-services/']]],
	];
}

/** Chapters with any edits made in the Customizer. */
function tws_chapters() {
	$out = [];
	foreach (tws_chapter_defaults() as $i => $c) {
		$k = 'chap' . ($i + 1) . '_';
		foreach (['title', 'accent', 'text'] as $f) $c[$f] = tws($k . $f);
		if ($c['title'] === '') continue;
		$c['list'] = array_filter(array_map('trim', explode("\n", tws($k . 'list'))));
		if (tws($k . 'img') !== tws_default($k . 'img')) { $c['img'] = tws($k . 'img'); unset($c['video']); }
		$out[] = $c;
	}
	return $out;
}
