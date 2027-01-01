<?php
/**
 * BuddyPress pages: a small title and the BuddyPress screen, in the frame of inc/frame.php.
 * Places, messages, notifications and settings are in the AstraVita bar, so they are not repeated here.
 * The feed is the home of members, so what is happening stands above it; a profile and a group have their name in their own header.
 *
 * @package astravita
 */

$astravita_who  = bp_is_user() || bp_is_group();
$astravita_home = bp_is_activity_directory();
$astravita_feed = $astravita_home ? (string) apply_filters( 'astravita_wall_feed', '' ) : '';
?>
<div class="bp-main<?php echo $astravita_home ? ' bp-main--home' : ''; ?>">
	<?php if ( ! $astravita_who ) : ?>
		<h1 class="bp-title<?php echo $astravita_home ? ' screen-reader-text' : ''; ?>"><?php the_title(); ?></h1>
	<?php endif; ?>
	<?php do_action( 'astravita_title_end' ); // Invite and Share of AstraVita Spread. ?>
	<?php if ( $astravita_home && ! is_user_logged_in() ) : // The place to write is there for visitors too, and says what it needs. ?>
		<a class="feed-login" href="<?php echo esc_url( wp_login_url( bp_get_activity_directory_permalink() ) ); ?>"><span><?php esc_html_e( 'What’s new?', 'astravita' ); ?></span><b><?php esc_html_e( 'Log in to write', 'astravita' ); ?></b></a>
	<?php endif; ?>
	<?php if ( $astravita_feed ) : ?>
		<section class="feed-now own-look" data-frame-now="<?php echo esc_url( $astravita_feed ); ?>" data-max="8" data-by="<?php /* translators: 1: kind of post, 2: name of a member */ esc_attr_e( '%1$s by %2$s', 'astravita' ); ?>" aria-label="<?php esc_attr_e( 'Happening now', 'astravita' ); ?>" hidden><ul></ul></section>
	<?php endif; ?>
	<div class="bp-content">
		<?php the_content(); ?>
	</div>
</div>
