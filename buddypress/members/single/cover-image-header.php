<?php
/**
 * Profile header: cover, face over its edge, name, and the numbers that lead somewhere.
 * Replaces BuddyPress Nouveau's own template (version 12.0.0 of it); its hooks and buttons are all here.
 *
 * @package astravita
 */

$astravita_id    = bp_displayed_user_id();
$astravita_url   = bp_members_get_user_url( $astravita_id );
$astravita_facts = array();
if ( bp_is_active( 'friends' ) ) {
	$astravita_n                               = (int) friends_get_total_friend_count( $astravita_id );
	$astravita_facts[ bp_get_friends_slug() ]  = array( $astravita_n, _n( 'friend', 'friends', $astravita_n, 'astravita' ) );
}
if ( bp_is_active( 'groups' ) ) {
	$astravita_n                              = (int) bp_get_total_group_count_for_user( $astravita_id );
	$astravita_facts[ bp_get_groups_slug() ]  = array( $astravita_n, _n( 'group', 'groups', $astravita_n, 'astravita' ) );
}
?>
<div id="cover-image-container" class="who">
	<div id="header-cover-image" class="own-look"></div>
	<?php if ( bp_is_my_profile() && bp_displayed_user_use_cover_image_header() && ! bp_is_user_change_cover_image() ) : ?>
		<a class="who-cover own-look" href="<?php echo esc_url( trailingslashit( $astravita_url ) . bp_get_profile_slug() . '/change-cover-image/' ); ?>"><?php esc_html_e( 'Change cover', 'astravita' ); ?></a>
	<?php endif; ?>
	<div id="item-header-cover-image">
		<div id="item-header-avatar"><a href="<?php bp_displayed_user_link(); ?>"><?php bp_displayed_user_avatar( 'type=full' ); ?></a></div>
		<div id="item-header-content">
			<div class="who-name">
				<h1><?php echo esc_html( bp_get_displayed_user_fullname() ); ?></h1>
				<p class="who-at"><?php echo bp_is_active( 'activity' ) && bp_activity_do_mentions() ? '@' . esc_html( bp_get_displayed_user_mentionname() ) : ''; ?></p>
			</div>
			<?php bp_nouveau_member_header_buttons( array( 'container_classes' => array( 'member-header-actions' ) ) ); ?>
			<?php bp_nouveau_member_hook( 'before', 'header_meta' ); ?>
			<p class="who-facts">
				<?php foreach ( $astravita_facts as $astravita_slug => $astravita_f ) : ?>
					<a href="<?php echo esc_url( trailingslashit( $astravita_url ) . $astravita_slug . '/' ); ?>"><b><?php echo esc_html( number_format_i18n( $astravita_f[0] ) ); ?></b> <?php echo esc_html( $astravita_f[1] ); ?></a>
				<?php endforeach; ?>
				<?php if ( bp_nouveau_member_has_meta() ) : ?>
					<span class="item-meta"><?php bp_nouveau_member_meta(); ?></span>
				<?php endif; ?>
			</p>
			<?php bp_member_type_list( $astravita_id, array( 'label' => array( 'plural' => '', 'singular' => '' ), 'list_element' => 'span' ) ); ?>
		</div>
	</div>
</div>
