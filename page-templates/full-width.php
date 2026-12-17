<?php
/**
 * Template Name: Full width (no title)
 * Template Post Type: page, post
 *
 * For Elementor or block layouts that bring their own hero.
 *
 * @package astravita
 */

get_header();
while ( have_posts() ) :
	the_post();
	echo '<div style="padding-top:78px">';
	the_content();
	echo '</div>';
endwhile;
get_footer();
