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

/* ------------------------------------------------------------ front page */

/**
 * Whether the front page shows the login card (logged-out visitors, landing
 * view, switched on in the Customizer).
 *
 * @return bool
 */
function astravita_front_login_on() {
	return is_front_page() && ! is_user_logged_in() && astravita_opt( 'astravita_front_login' )
		&& 'landing' === astravita_front_view();
}

/**
 * The login box for the front page. Same markup as wp-login.php's #login box
 * and it fires the same login_form action, so the AstraVita ID plugin (or any
 * other login plugin) adds its options here exactly as on wp-login.php.
 * The form posts to wp-login.php; errors and next steps show there.
 *
 * @return string
 */
function astravita_front_login_box() {
	$redirect = home_url( '/' );
	ob_start();
	?>
	<div id="login">
		<form name="loginform" id="loginform" action="<?php echo esc_url( wp_login_url() ); ?>" method="post">
			<p>
				<label for="user_login"><?php esc_html_e( 'Username or Email Address', 'astravita' ); ?></label>
				<input type="text" name="log" id="user_login" class="input" value="" size="20" autocapitalize="off" autocomplete="username" required>
			</p>
			<div class="user-pass-wrap">
				<label for="user_pass"><?php esc_html_e( 'Password', 'astravita' ); ?></label>
				<div class="wp-pwd">
					<input type="password" name="pwd" id="user_pass" class="input password-input" value="" size="20" autocomplete="current-password" spellcheck="false" required>
				</div>
			</div>
			<?php do_action( 'login_form' ); // Login plugins add their options here, as on wp-login.php. ?>
			<p class="forgetmenot"><input name="rememberme" type="checkbox" id="rememberme" value="forever"> <label for="rememberme"><?php esc_html_e( 'Remember Me', 'astravita' ); ?></label></p>
			<p class="submit">
				<input type="submit" name="wp-submit" id="wp-submit" class="button button-primary button-large" value="<?php esc_attr_e( 'Log In', 'astravita' ); ?>">
				<input type="hidden" name="redirect_to" value="<?php echo esc_url( $redirect ); ?>">
			</p>
		</form>
		<p id="nav">
			<?php
			$astravita_register = wp_register( '', '', false );
			if ( $astravita_register ) {
				echo $astravita_register . ' | '; // phpcs:ignore WordPress.Security.EscapeOutput -- core link markup.
			}
			?>
			<a href="<?php echo esc_url( wp_lostpassword_url() ); ?>"><?php esc_html_e( 'Lost your password?', 'astravita' ); ?></a>
		</p>
	</div>
	<?php
	return (string) ob_get_clean();
}

/**
 * Front page with the login card: the login plugin's own login-page styles
 * (button layout, hiding the password form when it is switched off), and a
 * short page-cache time, because the plugin's Smart-ID and social links carry
 * WordPress security codes that are only valid for 12 to 24 hours.
 */
function astravita_front_login_head() {
	if ( ! astravita_front_login_on() ) {
		return;
	}
	if ( is_callable( array( 'AVID_Auth_Flow', 'login_style' ) ) ) {
		AVID_Auth_Flow::login_style();
	}
	if ( is_callable( array( 'AVID_Method_Guard', 'hide_password_form' ) ) ) {
		AVID_Method_Guard::hide_password_form();
	}
}
add_action( 'wp_head', 'astravita_front_login_head', 20 );

/**
 * Keep cached copies of the front page with the login card for an hour at most.
 */
function astravita_front_login_cache() {
	if ( ! astravita_front_login_on() ) {
		return;
	}
	do_action( 'litespeed_control_set_ttl', 3600 ); // LiteSpeed Cache (Hostinger).
	header( 'Cache-Control: public, max-age=0, s-maxage=3600' );
}
add_action( 'template_redirect', 'astravita_front_login_cache' );
