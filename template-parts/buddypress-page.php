<?php
/**
 * BuddyPress pages: a small title and the BuddyPress screen, in the frame of inc/frame.php.
 * Places, messages, notifications and settings are in the AstraVita bar, so they are not repeated here.
 *
 * @package astravita
 */

?>
<div class="bp-main">
	<h1 class="bp-title"><?php the_title(); ?></h1>
	<?php do_action( 'astravita_title_end' ); // Invite and Share of AstraVita Spread. ?>
	<div class="bp-content">
		<?php the_content(); ?>
	</div>
</div>
