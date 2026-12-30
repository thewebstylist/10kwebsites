<?php get_header(); ?>
<section class="plain"><div class="wrap"><h1 class="display"><?php echo is_home() ? 'Journal' : esc_html(wp_strip_all_tags(get_the_archive_title())); ?></h1>
<div class="prose"><?php while (have_posts()) : the_post(); ?><h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2><?php the_excerpt(); endwhile; the_posts_pagination(); ?></div></div></section>
<?php get_footer();
