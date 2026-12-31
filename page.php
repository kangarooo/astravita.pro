<?php
/**
 * Pages.
 *
 * @package astravita
 */

get_header();

while ( have_posts() ) :
	the_post();

	// BuddyPress screens: compact social layout, no big page title.
	if ( function_exists( 'is_buddypress' ) && is_buddypress() ) {
		get_template_part( 'template-parts/buddypress-page' );
		continue;
	}

	$astravita_elementor = class_exists( '\Elementor\Plugin' ) && \Elementor\Plugin::$instance->documents->get( get_the_ID() ) && \Elementor\Plugin::$instance->documents->get( get_the_ID() )->is_built_with_elementor();

	if ( ! $astravita_elementor ) {
		get_template_part( 'template-parts/page-hero', null, array( 'title' => astravita_screen_title( get_the_ID() ), 'trail' => astravita_trail( get_the_ID() ) ) );
	}
	?>
	<article id="post-<?php the_ID(); ?>" <?php post_class( $astravita_elementor ? '' : 'entry' ); ?>>
		<div class="<?php echo $astravita_elementor ? '' : 'wrap'; ?>">
			<div class="<?php echo $astravita_elementor ? '' : 'entry-content'; ?>">
				<?php
				the_content();
				wp_link_pages();
				?>
			</div>
		</div>
	</article>
	<?php
	if ( comments_open() || get_comments_number() ) {
		comments_template();
	}
endwhile;

get_footer();
