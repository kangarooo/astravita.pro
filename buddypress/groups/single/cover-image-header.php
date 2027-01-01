<?php
/**
 * Group header, in the same form as a profile.
 * Replaces BuddyPress Nouveau's own template (version 12.0.0 of it); its hooks and buttons are all here.
 *
 * @package astravita
 */

$astravita_n = (int) groups_get_total_member_count( bp_get_group_id() );
?>
<div id="cover-image-container" class="who who--group">
	<div id="header-cover-image" class="own-look"></div>
	<div id="item-header-cover-image">
		<?php if ( ! bp_disable_group_avatar_uploads() ) : ?>
			<div id="item-header-avatar"><a href="<?php bp_group_url(); ?>"><?php bp_group_avatar(); ?></a></div>
		<?php endif; ?>
		<div id="item-header-content">
			<div class="who-name">
				<h1><?php echo esc_html( wp_specialchars_decode( bp_get_group_name(), ENT_QUOTES ) ); ?></h1>
				<?php if ( bp_nouveau_group_has_meta( 'status' ) ) : ?>
					<p class="who-at"><?php bp_nouveau_the_group_meta( array( 'keys' => 'status' ) ); ?></p>
				<?php endif; ?>
			</div>
			<?php bp_nouveau_group_header_buttons(); ?>
			<?php if ( bp_nouveau_group_has_meta( 'description' ) ) : ?>
				<div class="who-about"><?php bp_group_description(); ?></div>
			<?php endif; ?>
			<?php bp_nouveau_group_hook( 'before', 'header_meta' ); ?>
			<p class="who-facts">
				<a href="<?php echo esc_url( trailingslashit( bp_get_group_url() ) . 'members/' ); ?>"><b><?php echo esc_html( number_format_i18n( $astravita_n ) ); ?></b> <?php echo esc_html( _n( 'member', 'members', $astravita_n, 'astravita' ) ); ?></a>
				<span class="item-meta"><?php /* translators: %s: time, such as "1 hour ago" */ printf( esc_html__( 'Active %s', 'buddypress' ), esc_html( bp_get_group_last_active() ) ); // phpcs:ignore WordPress.WP.I18n.TextDomainMismatch ?></span>
			</p>
			<?php if ( bp_nouveau_group_has_meta_extra() ) : ?>
				<div class="item-meta"><?php bp_nouveau_the_group_meta( array( 'keys' => 'extra' ) ); ?></div>
			<?php endif; ?>
			<?php bp_group_type_list( bp_get_group_id(), array( 'label' => array( 'plural' => '', 'singular' => '' ), 'list_element' => 'span' ) ); ?>
		</div>
	</div>
</div>
