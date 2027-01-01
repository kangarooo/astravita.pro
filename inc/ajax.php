<?php
/**
 * Pages open without a reload (assets/js/pages.js), and open tabs take in a new version of the theme by themselves.
 *
 * @package astravita
 */

/**
 * Whether pages open without a reload here. Also on the pages for logging in, joining, the cart and the account;
 * not where somebody pays, confirms an account or sets a new password.
 *
 * @return bool
 */
function astravita_ajax_on() {
	if ( astravita_is_login() ) {
		$action = isset( $_REQUEST['action'] ) ? sanitize_key( wp_unslash( $_REQUEST['action'] ) ) : 'login'; // phpcs:ignore WordPress.Security.NonceVerification -- only which screen this is.
		$own    = ! in_array( $action, array( 'login', 'lostpassword', 'retrievepassword', 'register' ), true );
	} elseif ( astravita_is_signup() ) {
		$own = 'wp-signup.php' !== $GLOBALS['pagenow'];
	} else {
		$own = is_customize_preview() || is_preview()
			|| ( function_exists( 'is_checkout' ) && ( is_checkout() || ( function_exists( 'is_add_payment_method_page' ) && is_add_payment_method_page() ) ) );
	}
	return (bool) apply_filters( 'astravita_ajax', get_theme_mod( 'astravita_ajax', true ) && ! $own );
}

/**
 * Before every other script: it has to see what they attach.
 */
function astravita_ajax_keep() {
	if ( astravita_ajax_on() ) {
		wp_print_inline_script_tag( (string) file_get_contents( get_template_directory() . '/assets/js/keep.js' ), array( 'id' => 'astravita-keep' ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- a file of the theme.
	}
}
add_action( 'wp_head', 'astravita_ajax_keep', 0 );

/**
 * The script that opens the pages.
 */
function astravita_ajax_assets() {
	if ( ! astravita_ajax_on() ) {
		return;
	}
	wp_add_inline_script( 'jquery-core', 'window.astravitaKeep&&astravitaKeep.jq();' );
	wp_enqueue_script( 'astravita-pages', get_template_directory_uri() . '/assets/js/pages.js', array( 'astravita', 'astravita-looks' ), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_add_inline_script(
		'astravita-pages',
		'window.astravitaPages=' . wp_json_encode(
			array(
				'home'    => home_url( '/' ),
				'version' => rest_url( 'astravita/v1/version' ),
			),
			JSON_HEX_TAG | JSON_HEX_AMP
		) . ';',
		'before'
	);
}
add_action( 'wp_enqueue_scripts', 'astravita_ajax_assets', 40 );

/* The login page has hooks of its own, and its scripts are printed before login_head: both at once there. */
add_action(
	'login_enqueue_scripts',
	function () {
		astravita_ajax_keep();
		astravita_ajax_assets();
	},
	40
);

/* The version that is installed now: an open tab compares it with its own. Never from a cache. */
add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'astravita/v1',
			'/version',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => function () {
					$answer = new WP_REST_Response( array( 'version' => ASTRAVITA_VERSION ) );
					$answer->header( 'Cache-Control', 'no-store, max-age=0' );
					$answer->header( 'X-LiteSpeed-Cache-Control', 'no-cache' );
					return $answer;
				},
			)
		);
	}
);

/* On/off in Appearance > Customize > Astra Vita. */
add_action(
	'customize_register',
	function ( $wp_customize ) {
		$wp_customize->add_setting(
			'astravita_ajax',
			array(
				'default'           => true,
				'sanitize_callback' => 'wp_validate_boolean',
			)
		);
		$wp_customize->add_control(
			'astravita_ajax',
			array(
				'section'  => 'astravita',
				'type'     => 'checkbox',
				'priority' => 4,
				'label'    => __( 'Open pages without a reload', 'astravita' ),
			)
		);
	},
	20
);
