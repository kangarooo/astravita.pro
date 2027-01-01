<?php
/**
 * Blog, archives and search.
 *
 * @package astravita
 */

get_header();

if ( is_search() ) {
	/* translators: %s: search query. */
	$astravita_title = sprintf( __( 'Search: %s', 'astravita' ), get_search_query() );
} elseif ( is_archive() ) {
	$astravita_title = get_the_archive_title();
} elseif ( is_home() && ! is_front_page() ) {
	$astravita_title = single_post_title( '', false );
} else {
	$astravita_title = __( 'Latest news', 'astravita' );
}

astravita_frame_open();
get_template_part( 'template-parts/page-hero', null, array( 'title' => $astravita_title, 'trail' => astravita_trail() ) );
?>
<div class="wrap">
	<?php if ( have_posts() ) : ?>
		<div class="post-list">
			<?php
			$astravita_i = 0;
			while ( have_posts() ) :
				the_post();
				?>
				<a class="card tilt post-card reveal" style="--d:<?php echo esc_attr( ( $astravita_i++ % 3 ) * 0.1 ); ?>s" href="<?php the_permalink(); ?>">
					<div class="thumb"><?php the_post_thumbnail( 'medium_large' ); ?></div>
					<div class="body">
						<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
						<h2><?php the_title(); ?></h2>
						<p><?php echo esc_html( get_the_excerpt() ); ?></p>
					</div>
				</a>
			<?php endwhile; ?>
		</div>
		<?php the_posts_pagination(); ?>
	<?php else : ?>
		<div class="entry">
			<p class="lead"><?php esc_html_e( 'Nothing here yet. Try a search.', 'astravita' ); ?></p>
			<?php get_search_form(); ?>
		</div>
	<?php endif; ?>
</div>
<?php
astravita_frame_close();
get_footer();
