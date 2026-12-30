<?php
/**
 * Single post.
 *
 * @package astravita
 */

get_header();

while ( have_posts() ) :
	the_post();
	$astravita_cats = get_the_category_list( ', ' );
	// Only blog posts are news. Votes and other content types show their own name, e.g. "Votes".
	$astravita_kind = 'post' === get_post_type() ? __( 'News', 'astravita' ) : get_post_type_object( get_post_type() )->labels->name;
	// Plugins tell where their pages belong: array( array( label, address ), … ). See the filter in AstraVita Vote.
	$astravita_trail = (array) apply_filters( 'astravita_trail', array(), get_the_ID() );
	if ( $astravita_trail ) {
		array_unshift( $astravita_trail, array( __( 'Home', 'astravita' ), home_url( '/' ) ) );
	}
	get_template_part(
		'template-parts/page-hero',
		null,
		array(
			'title'  => get_the_title(),
			'kicker' => $astravita_cats ? wp_strip_all_tags( $astravita_cats ) : $astravita_kind,
			'trail'  => $astravita_trail,
			'meta'   => esc_html( get_the_date() ) . ' · ' . esc_html( get_the_author() ),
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
endwhile;

get_footer();
