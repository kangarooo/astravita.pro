<?php
/**
 * Signup pages (wp-signup.php, wp-activate.php) inside the Astra Vita landing.
 *
 * WordPress prints the signup form between get_header() and get_footer().
 * header.php starts an output buffer on these pages and footer.php hands the
 * captured form to the landing, which shows it in a card next to the logo.
 *
 * @package astravita
 */

/**
 * Whether the current request is the network signup or activation screen.
 *
 * @return bool
 */
function astravita_is_signup() {
	global $pagenow;
	return in_array( $pagenow, array( 'wp-signup.php', 'wp-activate.php' ), true );
}

/**
 * Title of the signup card.
 *
 * @return string
 */
function astravita_signup_title() {
	global $pagenow;
	return 'wp-activate.php' === $pagenow ? __( 'Activate your account', 'astravita' ) : __( 'Join Astra Vita', 'astravita' );
}

/**
 * Drop the core signup stylesheet; the theme styles the form itself.
 */
function astravita_signup_styles() {
	remove_action( 'wp_head', 'wpmu_signup_stylesheet' );
	remove_action( 'wp_head', 'wpmu_activate_stylesheet' );
}
// Core adds its stylesheet after before_signup_header, so remove it when wp_head starts.
add_action(
	'wp_head',
	function () {
		if ( astravita_is_signup() ) {
			astravita_signup_styles();
		}
	},
	0
);
