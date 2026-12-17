<?php
/**
 * Comments.
 *
 * @package astravita
 */

if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="comments-area wrap">
	<?php if ( have_comments() ) : ?>
		<h2 class="h-lg"><?php echo esc_html( sprintf( /* translators: %d: comment count. */ _n( '%d comment', '%d comments', get_comments_number(), 'astravita' ), get_comments_number() ) ); ?></h2>
		<ol class="comment-list"><?php wp_list_comments( array( 'style' => 'ol', 'short_ping' => true, 'avatar_size' => 40 ) ); ?></ol>
		<?php the_comments_navigation(); ?>
	<?php endif; ?>
	<div class="entry-content"><?php comment_form(); ?></div>
</section>
