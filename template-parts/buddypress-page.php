<?php
/**
 * BuddyPress pages: a compact, productive social layout.
 *
 * Left: shortcuts (your profile, activity, members, groups, notifications, messages, settings).
 * Middle: the BuddyPress screen itself, under a small title.
 * Right: recently active members.
 * No big page title: the content starts right under the menu.
 *
 * @package astravita
 */

$astravita_uid    = get_current_user_id();
$astravita_logged = is_user_logged_in();

/**
 * Address on the logged-in member's profile, e.g. 'notifications' or 'settings'.
 *
 * @param string $chunk Profile section.
 * @return string
 */
$astravita_me = function ( $chunk = '' ) use ( $astravita_uid ) {
	if ( ! $astravita_uid ) {
		return '';
	}
	if ( function_exists( 'bp_members_get_user_url' ) ) {
		$path = ( $chunk && function_exists( 'bp_members_get_path_chunks' ) ) ? bp_members_get_path_chunks( array( $chunk ) ) : array();
		return bp_members_get_user_url( $astravita_uid, $path );
	}
	if ( function_exists( 'bp_loggedin_user_domain' ) ) {
		return trailingslashit( bp_loggedin_user_domain() ) . ( $chunk ? trailingslashit( $chunk ) : '' );
	}
	return '';
};

$astravita_active = function ( $component ) {
	return function_exists( 'bp_is_active' ) && bp_is_active( $component );
};

// Left shortcuts.
$astravita_links = array();
if ( $astravita_logged ) {
	$astravita_links[] = array(
		'url'   => $astravita_me(),
		'label' => wp_get_current_user()->display_name,
		'icon'  => get_avatar( $astravita_uid, 32 ),
		'on'    => function_exists( 'bp_is_my_profile' ) && bp_is_my_profile() && ! bp_is_current_component( 'notifications' ) && ! bp_is_current_component( 'settings' ) && ! bp_is_current_component( 'messages' ),
	);
}
if ( $astravita_active( 'activity' ) && function_exists( 'bp_get_activity_directory_permalink' ) ) {
	$astravita_links[] = array( 'url' => bp_get_activity_directory_permalink(), 'label' => __( 'Activity', 'astravita' ), 'icon' => '✦', 'on' => function_exists( 'bp_is_activity_directory' ) && bp_is_activity_directory() );
}
if ( function_exists( 'bp_get_members_directory_permalink' ) ) {
	$astravita_links[] = array( 'url' => bp_get_members_directory_permalink(), 'label' => __( 'Members', 'astravita' ), 'icon' => '◎', 'on' => function_exists( 'bp_is_members_directory' ) && bp_is_members_directory() );
}
if ( $astravita_active( 'groups' ) && function_exists( 'bp_get_groups_directory_permalink' ) ) {
	$astravita_links[] = array( 'url' => bp_get_groups_directory_permalink(), 'label' => __( 'Groups', 'astravita' ), 'icon' => '⬡', 'on' => function_exists( 'bp_is_groups_component' ) && bp_is_groups_component() );
}
if ( $astravita_logged ) {
	if ( $astravita_active( 'notifications' ) ) {
		$astravita_count   = function_exists( 'bp_notifications_get_unread_notification_count' ) ? (int) bp_notifications_get_unread_notification_count( $astravita_uid ) : 0;
		$astravita_links[] = array( 'url' => $astravita_me( 'notifications' ), 'label' => __( 'Notifications', 'astravita' ), 'icon' => '◔', 'count' => $astravita_count, 'on' => bp_is_current_component( 'notifications' ) );
	}
	if ( $astravita_active( 'messages' ) ) {
		$astravita_count   = function_exists( 'bp_get_total_unread_messages_count' ) ? (int) bp_get_total_unread_messages_count( $astravita_uid ) : 0;
		$astravita_links[] = array( 'url' => $astravita_me( 'messages' ), 'label' => __( 'Messages', 'astravita' ), 'icon' => '✉', 'count' => $astravita_count, 'on' => bp_is_current_component( 'messages' ) );
	}
	if ( $astravita_active( 'settings' ) ) {
		$astravita_links[] = array( 'url' => $astravita_me( 'settings' ), 'label' => __( 'Settings', 'astravita' ), 'icon' => '⚙', 'on' => bp_is_current_component( 'settings' ) );
	}
}

// Right: recently active members.
$astravita_people = array();
if ( function_exists( 'bp_core_get_users' ) ) {
	$astravita_found = bp_core_get_users( array( 'type' => 'active', 'per_page' => 8, 'populate_extras' => false ) );
	if ( ! empty( $astravita_found['users'] ) ) {
		$astravita_people = $astravita_found['users'];
	}
}
?>
<div class="bp-shell">
	<aside class="bp-side bp-side--left" aria-label="<?php esc_attr_e( 'Shortcuts', 'astravita' ); ?>">
		<nav class="bp-shortcuts">
			<?php foreach ( $astravita_links as $astravita_link ) : ?>
				<?php if ( empty( $astravita_link['url'] ) ) { continue; } ?>
				<a class="bp-shortcut<?php echo ! empty( $astravita_link['on'] ) ? ' is-on' : ''; ?>" href="<?php echo esc_url( $astravita_link['url'] ); ?>"<?php echo ! empty( $astravita_link['on'] ) ? ' aria-current="page"' : ''; ?>>
					<span class="bp-shortcut-icon" aria-hidden="true"><?php echo wp_kses_post( $astravita_link['icon'] ); ?></span>
					<span class="bp-shortcut-label"><?php echo esc_html( $astravita_link['label'] ); ?></span>
					<?php if ( ! empty( $astravita_link['count'] ) ) : ?>
						<span class="bp-shortcut-count"><?php echo (int) $astravita_link['count']; ?></span>
					<?php endif; ?>
				</a>
			<?php endforeach; ?>
			<?php if ( ! $astravita_logged ) : ?>
				<a class="bp-shortcut bp-shortcut--cta" href="<?php echo esc_url( wp_login_url( get_permalink() ) ); ?>"><span class="bp-shortcut-icon" aria-hidden="true">→</span><span class="bp-shortcut-label"><?php esc_html_e( 'Log in', 'astravita' ); ?></span></a>
				<?php if ( get_option( 'users_can_register' ) || ( is_multisite() && in_array( get_site_option( 'registration' ), array( 'user', 'all' ), true ) ) ) : ?>
					<a class="bp-shortcut" href="<?php echo esc_url( wp_registration_url() ); ?>"><span class="bp-shortcut-icon" aria-hidden="true">+</span><span class="bp-shortcut-label"><?php esc_html_e( 'Join', 'astravita' ); ?></span></a>
				<?php endif; ?>
			<?php endif; ?>
		</nav>
	</aside>

	<div class="bp-main">
		<h1 class="bp-title"><?php the_title(); ?></h1>
		<?php do_action( 'astravita_title_end' ); // Invite and Share of AstraVita Spread. ?>
		<div class="bp-content">
			<?php the_content(); ?>
		</div>
	</div>

	<aside class="bp-side bp-side--right" aria-label="<?php esc_attr_e( 'Recently active', 'astravita' ); ?>">
		<?php if ( $astravita_people ) : ?>
			<section class="bp-panel">
				<h2 class="bp-panel-title"><?php esc_html_e( 'Recently active', 'astravita' ); ?></h2>
				<ul class="bp-people">
					<?php foreach ( $astravita_people as $astravita_person ) : ?>
						<?php
						$astravita_pid  = (int) $astravita_person->ID;
						$astravita_purl = function_exists( 'bp_members_get_user_url' ) ? bp_members_get_user_url( $astravita_pid ) : ( function_exists( 'bp_core_get_user_domain' ) ? bp_core_get_user_domain( $astravita_pid ) : '' );
						$astravita_name = function_exists( 'bp_core_get_user_displayname' ) ? bp_core_get_user_displayname( $astravita_pid ) : $astravita_person->display_name;
						?>
						<li>
							<a href="<?php echo esc_url( $astravita_purl ); ?>">
								<?php echo get_avatar( $astravita_pid, 36 ); ?>
								<span class="bp-person-name"><?php echo esc_html( $astravita_name ); ?></span>
							</a>
						</li>
					<?php endforeach; ?>
				</ul>
			</section>
		<?php endif; ?>
		<section class="bp-panel bp-panel--about">
			<h2 class="bp-panel-title"><?php bloginfo( 'name' ); ?></h2>
			<p><?php echo esc_html( get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : __( 'One ecosystem for a better life.', 'astravita' ) ); ?></p>
		</section>
	</aside>
</div>
