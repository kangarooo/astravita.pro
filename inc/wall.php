<?php
/**
 * The front page wall: real things from the network float beside the logo. On a computer about five at once, on a phone one.
 *
 * What floats is chosen in AstraVita Promo (filter "astravita_wall_feed" gives the address of the list).
 * How it looks and moves is here: assets/js/wall.js, assets/css/wall.css.
 *
 * @package astravita
 */

/**
 * Address of the list, or '' without a wall.
 *
 * @return string
 */
function astravita_wall_feed() {
	if ( is_customize_preview() || ( ! astravita_use_designed_home() && ! astravita_wall_idle() ) ) {
		return '';
	}
	return (string) apply_filters( 'astravita_wall_feed', '' );
}

/**
 * After how many quiet seconds the bubbles come on this page; 0: never. Not while somebody pays, writes or edits.
 *
 * @return int
 */
function astravita_wall_idle() {
	$busy = is_404() || ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() ) ) || ( function_exists( 'bp_is_user' ) && ( bp_is_user_messages() || bp_is_user_settings() || bp_is_register_page() || bp_is_activation_page() ) );
	return astravita_framed() && ! $busy ? (int) apply_filters( 'astravita_wall_idle', 40 ) : 0;
}

/**
 * Files of the wall, only where it is shown.
 */
function astravita_wall_assets() {
	$feed = astravita_wall_feed();
	if ( ! $feed ) {
		return;
	}
	$uri = get_template_directory_uri();
	wp_enqueue_style( 'astravita-wall', $uri . '/assets/css/wall.css', array( 'astravita-kit' ), ASTRAVITA_VERSION );
	wp_enqueue_script( 'astravita-wall', $uri . '/assets/js/wall.js', array( 'astravita-looks' ), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	add_filter( 'avsp_needed', '__return_true' ); // The cards use the share box of AstraVita Spread.
	wp_add_inline_script(
		'astravita-wall',
		'window.astravitaWall=' . wp_json_encode(
			array(
				'feed'  => esc_url_raw( $feed ),
				'idle'  => astravita_use_designed_home() ? 0 : astravita_wall_idle(),
				'nonce' => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
				't'     => array(
					'wall'    => __( 'Happening on Astra Vita', 'astravita' ),
					'example' => __( 'Example', 'astravita' ),
					/* translators: 1: member's name, 2: resolution */
					'has'     => __( '%1$s has a New Year resolution:', 'astravita' ),
					'some'    => __( 'New Year resolution:', 'astravita' ),
					/* translators: %s: number of people */
					'person'  => __( '%s person does it', 'astravita' ),
					/* translators: %s: number of people */
					'people'  => __( '%s people do it', 'astravita' ),
					'metoo'   => __( 'Me too', 'astravita' ),
					'own'     => __( 'or write your own…', 'astravita' ),
					'add'     => __( 'For me', 'astravita' ),
					'friend'  => __( 'For a friend', 'astravita' ),
					'ask'     => __( 'What does your friend want to do?', 'astravita' ),
					'askhelp' => __( 'Ask your friend, write it here, and press “For a friend” again. You get a QR code for them.', 'astravita' ),
					'next'    => __( 'Saved. Write the next one…', 'astravita' ),
					'list'    => __( 'My resolutions', 'astravita' ),
					'joined'  => __( 'It is in your resolutions now.', 'astravita' ),
					'guest'   => __( 'Kept in this browser. Log in or join to save it.', 'astravita' ),
					'login'   => __( 'Save it', 'astravita' ),
					'vote'    => __( 'Vote', 'astravita' ),
					'open'    => __( 'Open', 'astravita' ),
					'share'   => __( 'Share', 'astravita' ),
					'close'   => __( 'Close', 'astravita' ),
					'hide'    => __( 'Hide the cards', 'astravita' ),
					'show'    => __( 'Show what is happening', 'astravita' ),
					'error'   => __( 'Something went wrong. Try again.', 'astravita' ),
				),
			),
			JSON_HEX_TAG | JSON_HEX_AMP
		) . ';',
		'before'
	);
}
add_action( 'wp_enqueue_scripts', 'astravita_wall_assets', 30 );
