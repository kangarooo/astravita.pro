<?php
/**
 * Maintenance page: puts the theme's maintenance.php into wp-content, where WordPress looks for it.
 *
 * A button on the Themes and Updates screens installs it. A page made by someone else is never
 * replaced. Once installed, it is kept the same as the theme's copy after theme updates.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * State of wp-content/maintenance.php.
 *
 * @return string none | current | old | other (a page that is not ours)
 */
function astravita_maintenance_state() {
	$there = WP_CONTENT_DIR . '/maintenance.php';
	if ( ! file_exists( $there ) ) {
		return 'none';
	}
	$text = (string) file_get_contents( $there ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	if ( false === strpos( $text, 'Astra Vita maintenance drop-in' ) ) {
		return 'other';
	}
	return md5( $text ) === md5_file( get_template_directory() . '/maintenance.php' ) ? 'current' : 'old';
}

/**
 * May this user install it? wp-content is shared by the whole network, so there only network admins.
 *
 * @return bool
 */
function astravita_maintenance_allowed() {
	return wp_is_file_mod_allowed( 'astravita_maintenance' ) && current_user_can( is_multisite() ? 'manage_network_themes' : 'update_themes' );
}

/**
 * Copy the page into wp-content, unless someone else's page is there.
 *
 * @return bool
 */
function astravita_maintenance_install() {
	if ( 'other' === astravita_maintenance_state() ) {
		return false;
	}
	return @copy( get_template_directory() . '/maintenance.php', WP_CONTENT_DIR . '/maintenance.php' ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
}

/**
 * The button.
 */
function astravita_maintenance_action() {
	if ( ! astravita_maintenance_allowed() ) {
		wp_die( esc_html__( 'You cannot install the maintenance page.', 'astravita' ) );
	}
	check_admin_referer( 'astravita_maintenance' );
	$back = wp_get_referer() ? wp_get_referer() : admin_url( 'themes.php' );
	wp_safe_redirect( add_query_arg( 'astravita-maintenance', astravita_maintenance_install() ? 'done' : 'failed', $back ) );
	exit;
}
add_action( 'admin_post_astravita_maintenance', 'astravita_maintenance_action' );

/**
 * Notice with the button, on the Themes and Updates screens.
 */
function astravita_maintenance_notice() {
	$screen = get_current_screen();
	if ( ! $screen || ! in_array( $screen->id, array( 'themes', 'update-core', 'themes-network', 'update-core-network' ), true ) || ! astravita_maintenance_allowed() ) {
		return;
	}
	$state = astravita_maintenance_state();
	if ( 'old' === $state && astravita_maintenance_install() ) {
		$state = 'current';
	}
	$result  = isset( $_GET['astravita-maintenance'] ) ? sanitize_key( $_GET['astravita-maintenance'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$preview = ' <a href="' . esc_url( get_template_directory_uri() . '/maintenance.php' ) . '" target="_blank" rel="noopener">' . esc_html__( 'See the page', 'astravita' ) . '</a>';
	if ( 'failed' === $result && 'current' !== $state ) {
		echo '<div class="notice notice-error"><p>' . esc_html__( 'Astra Vita could not copy the maintenance page. Copy maintenance.php from the theme folder into wp-content yourself.', 'astravita' ) . '</p></div>';
	} elseif ( 'done' === $result && 'current' === $state ) {
		echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'The Astra Vita maintenance page is installed. Visitors see it while WordPress updates.', 'astravita' ) . $preview . '</p></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	} elseif ( 'none' === $state ) {
		$url = wp_nonce_url( admin_url( 'admin-post.php?action=astravita_maintenance' ), 'astravita_maintenance' );
		echo '<div class="notice notice-info"><p>' . esc_html__( 'Astra Vita has its own page for visitors to see while WordPress updates.', 'astravita' ) . ' <a class="button button-primary" href="' . esc_url( $url ) . '">' . esc_html__( 'Install maintenance page', 'astravita' ) . '</a>' . $preview . '</p></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
}
add_action( 'admin_notices', 'astravita_maintenance_notice' );
add_action( 'network_admin_notices', 'astravita_maintenance_notice' );
