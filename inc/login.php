<?php
/**
 * Login page (wp-login.php) inside the Astra Vita landing, like the signup page:
 * the logo on one half of the screen, the login card on the other.
 *
 * wp-login.php prints its own page. The theme buffers everything between the
 * login_header and login_footer actions (the #login box with the form, every
 * login option the AstraVita ID plugin adds, and the links) and prints it,
 * unchanged, in the landing's card. The theme only styles it.
 *
 * @package astravita
 */

/**
 * Whether this wp-login.php screen gets the landing layout.
 *
 * Every screen that wp-login.php (or a plugin, such as AstraVita ID's
 * "Email login link") prints with login_header() gets it. Only the small
 * re-login pop-up inside the admin stays plain.
 *
 * @return bool
 */
function astravita_is_login() {
	global $pagenow;
	return 'wp-login.php' === $pagenow && ! isset( $_REQUEST['interim-login'] ); // phpcs:ignore WordPress.Security.NonceVerification
}

/**
 * Remember the title the screen passed to login_header(), for the card.
 *
 * @param string $login_title Full document title.
 * @param string $title       The screen's own title.
 * @return string
 */
function astravita_login_remember_title( $login_title, $title = '' ) {
	$GLOBALS['astravita_login_screen_title'] = $title;
	return $login_title;
}
add_filter( 'login_title', 'astravita_login_remember_title', 10, 2 );

/**
 * Card title for the current login screen: the screen's own title, with
 * friendlier words for the core log-in and register screens.
 *
 * @return string
 */
function astravita_login_title() {
	$action = isset( $_REQUEST['action'] ) ? sanitize_key( wp_unslash( $_REQUEST['action'] ) ) : 'login'; // phpcs:ignore WordPress.Security.NonceVerification
	if ( 'login' === $action ) {
		return __( 'Log in to Astra Vita', 'astravita' );
	}
	if ( 'register' === $action ) {
		return __( 'Join Astra Vita', 'astravita' );
	}
	if ( ! empty( $GLOBALS['astravita_login_screen_title'] ) ) {
		return $GLOBALS['astravita_login_screen_title'];
	}
	return __( 'Astra Vita', 'astravita' );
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
