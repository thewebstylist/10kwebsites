<?php get_header(); while (have_posts()) : the_post(); ?>
<article class="plain"><div class="wrap"><h1 class="display"><?php the_title(); ?></h1><div class="prose"><?php the_content(); ?></div></div></article>
<?php endwhile; get_footer();
