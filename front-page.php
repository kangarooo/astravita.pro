<?php
/**
 * Front page. What it shows is set in Appearance → Customize → Astra Vita → Front page shows:
 * - landing: the Astra Vita landing for everyone;
 * - guests:  the landing for logged-out visitors, the member page for logged-in users;
 * - page:    the normal front page (Settings → Reading).
 *
 * @package astravita
 */

$astravita_view = astravita_front_view();

if ( 'member' === $astravita_view ) {
	// Show the chosen member page here, at the site address.
	$GLOBALS['wp_query']     = new WP_Query( array( 'page_id' => (int) astravita_opt( 'astravita_member_page' ) ) ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	$GLOBALS['wp_the_query'] = $GLOBALS['wp_query']; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	get_template_part( 'page' );
	return;
}

if ( 'page' === $astravita_view ) {
	get_template_part( 'page' === get_option( 'show_on_front' ) ? 'page' : 'index' );
	return;
}

get_header();
if ( astravita_front_login_on() ) {
	// Logged-out visitors: the login card next to the logo, as on wp-login.php.
	get_template_part(
		'template-parts/landing',
		null,
		array(
			'signup' => astravita_front_login_box(),
			'title'  => __( 'Log in to Astra Vita', 'astravita' ),
		)
	);
} else {
	get_template_part( 'template-parts/landing' );
}
get_footer();
