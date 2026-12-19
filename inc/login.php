<?php
/**
 * Login page (wp-login.php) inside the Astra Vita landing, like the signup page:
 * the logo on one half of the screen, the login card on the other.
 *
 * wp-login.php prints its own page. The theme buffers everything between the
 * login_header and login_footer actions (the #login box with the form, the
 * Smart-ID button and the links) and prints it in the landing's card.
 *
 * @package astravita
 */

/**
 * Whether this wp-login.php screen gets the landing layout.
 *
 * @return bool
 */
function astravita_is_login() {
	global $pagenow;
	if ( 'wp-login.php' !== $pagenow || isset( $_REQUEST['interim-login'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return false;
	}
	$action = isset( $_REQUEST['action'] ) ? sanitize_key( wp_unslash( $_REQUEST['action'] ) ) : 'login'; // phpcs:ignore WordPress.Security.NonceVerification
	return in_array( $action, array( 'login', 'lostpassword', 'retrievepassword', 'rp', 'resetpass', 'register', 'checkemail' ), true );
}

/**
 * Card title for the current login screen.
 *
 * @return string
 */
function astravita_login_title() {
	$action = isset( $_REQUEST['action'] ) ? sanitize_key( wp_unslash( $_REQUEST['action'] ) ) : 'login'; // phpcs:ignore WordPress.Security.NonceVerification
	switch ( $action ) {
		case 'lostpassword':
		case 'retrievepassword':
		case 'checkemail':
			return __( 'Reset password', 'astravita' );
		case 'rp':
		case 'resetpass':
			return __( 'New password', 'astravita' );
		case 'register':
			return __( 'Join Astra Vita', 'astravita' );
		default:
			return __( 'Log in to Astra Vita', 'astravita' );
	}
}

/**
 * Theme styles and scripts instead of the core login stylesheet.
 */
function astravita_login_assets() {
	if ( ! astravita_is_login() ) {
		return;
	}
	wp_dequeue_style( 'login' );
	wp_enqueue_style( 'dashicons' ); // Show-password eye button.
	astravita_assets();
}
add_action( 'login_enqueue_scripts', 'astravita_login_assets', 20 );

/**
 * Font preloads and meta, as on the front end.
 */
function astravita_login_head() {
	if ( astravita_is_login() && function_exists( 'astravita_preload_fonts' ) ) {
		astravita_preload_fonts();
	}
}
add_action( 'login_head', 'astravita_login_head', 1 );

/**
 * Start capturing the #login box.
 */
function astravita_login_capture() {
	if ( astravita_is_login() ) {
		ob_start();
	}
}
add_action( 'login_header', 'astravita_login_capture', 0 );

/**
 * Print the landing with the captured login box in its card.
 */
function astravita_login_landing() {
	if ( ! astravita_is_login() ) {
		return;
	}
	$astravita_box = ob_get_clean();
	get_template_part( 'template-parts/site-top' );
	echo '<main id="main" class="site-main">';
	get_template_part(
		'template-parts/landing',
		null,
		array(
			'signup' => $astravita_box,
			'title'  => astravita_login_title(),
		)
	);
	echo '</main>';
	get_template_part( 'template-parts/site-bottom' );
}
add_action( 'login_footer', 'astravita_login_landing', 0 );

/**
 * Body class for the login landing.
 *
 * @param array $classes Body classes.
 * @return array
 */
function astravita_login_body_class( $classes ) {
	if ( astravita_is_login() ) {
		$classes[] = 'astravita-login';
		$classes[] = 'av-home';
	}
	return $classes;
}
add_filter( 'login_body_class', 'astravita_login_body_class' );
