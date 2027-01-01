<?php
/**
 * Single post.
 *
 * @package astravita
 */

get_header();

while ( have_posts() ) :
	the_post();
	astravita_frame_open();
	astravita_page_cover();
	get_template_part(
		'template-parts/page-hero',
		null,
		array(
			'title' => astravita_screen_title( get_the_ID() ),
			'trail' => astravita_trail( get_the_ID() ),
			'meta'  => esc_html( get_the_date() ) . ' · ' . esc_html( get_the_author() ),
		)
	);
	?>
	<article id="post-<?php the_ID(); ?>" <?php post_class( 'entry' ); ?>>
		<div class="wrap">
			<div class="entry-content">
				<?php if ( has_post_thumbnail() ) : ?>
					<figure class="alignwide reveal"><?php the_post_thumbnail( 'large' ); ?></figure>
				<?php endif; ?>
				<?php
				the_content();
				wp_link_pages();
				the_tags( '<p class="meta">', ' · ', '</p>' );
				?>
			</div>
		</div>
	</article>
	<div class="wrap">
		<?php
		the_post_navigation(
			array(
				'prev_text' => '← %title',
				'next_text' => '%title →',
			)
		);
		?>
	</div>
	<?php
	if ( comments_open() || get_comments_number() ) {
		comments_template();
	}
	astravita_frame_close();
endwhile;

get_footer();
