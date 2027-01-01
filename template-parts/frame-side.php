<?php
/**
 * Right column of every inner page: where to go next, what is happening, and the small links.
 *
 * @package astravita
 */

$astravita_feed   = (string) apply_filters( 'astravita_wall_feed', '' );
$astravita_next   = astravita_next();
$astravita_people = array();
if ( function_exists( 'is_buddypress' ) && is_buddypress() && ! bp_is_members_directory() && function_exists( 'bp_core_get_users' ) ) {
	$astravita_found  = bp_core_get_users( array( 'type' => 'active', 'per_page' => 5, 'populate_extras' => false ) );
	$astravita_people = (array) ( $astravita_found['users'] ?? array() );
}
?>
<aside class="frame-side" aria-label="<?php esc_attr_e( 'More on Astra Vita', 'astravita' ); ?>">
	<?php if ( $astravita_next ) : ?>
		<section class="frame-box">
			<h2><?php esc_html_e( 'Goes well with this', 'astravita' ); ?></h2>
			<ul>
				<?php foreach ( $astravita_next as $astravita_place ) : ?>
					<li><a href="<?php echo esc_url( $astravita_place[2] ); ?>"><b><?php echo esc_html( $astravita_place[0] ); ?></b><small><?php echo esc_html( $astravita_place[1] ); ?></small></a></li>
				<?php endforeach; ?>
			</ul>
		</section>
	<?php endif; ?>

	<?php if ( $astravita_feed && ! ( function_exists( 'bp_is_activity_directory' ) && bp_is_activity_directory() ) ) : // There it stands above the feed. ?>
		<section class="frame-box" data-frame-now="<?php echo esc_url( $astravita_feed ); ?>" data-by="<?php /* translators: 1: kind of post, 2: name of a member */ esc_attr_e( '%1$s by %2$s', 'astravita' ); ?>" hidden>
			<h2><?php esc_html_e( 'Happening now', 'astravita' ); ?></h2>
			<ul></ul>
		</section>
	<?php endif; ?>

	<?php if ( $astravita_people ) : ?>
		<section class="frame-box">
			<h2><?php esc_html_e( 'Recently here', 'astravita' ); ?></h2>
			<ul class="frame-people">
				<?php foreach ( $astravita_people as $astravita_person ) : ?>
					<?php $astravita_name = bp_core_get_user_displayname( $astravita_person->ID ); ?>
					<li><a href="<?php echo esc_url( bp_members_get_user_url( $astravita_person->ID ) ); ?>"><?php echo get_avatar( $astravita_person->ID, 36, '', '' ); ?><b><?php echo esc_html( $astravita_name ); ?></b></a></li>
				<?php endforeach; ?>
			</ul>
		</section>
	<?php endif; ?>

	<footer class="frame-end">
		<?php foreach ( astravita_small_links() as $astravita_name => $astravita_url ) : ?>
			<a href="<?php echo esc_url( $astravita_url ); ?>"><?php echo esc_html( $astravita_name ); ?></a>
		<?php endforeach; ?>
		<span>&copy; <?php echo esc_html( wp_date( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></span>
	</footer>
</aside>
