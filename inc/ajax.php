<?php
/**
 * Pages open without a reload (assets/js/pages.js), and open tabs take in a new version of the theme by themselves.
 *
 * @package astravita
 */

/**
 * Whether pages open without a reload here. Not on forms for logging in, joining and paying.
 *
 * @return bool
 */
function astravita_ajax_on() {
	$form = astravita_is_signup() || astravita_is_login() || is_customize_preview() || is_preview()
		|| ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() ) );
	return (bool) apply_filters( 'astravita_ajax', get_theme_mod( 'astravita_ajax', true ) && ! $form );
}

/* Before every other script: it has to see what they attach. */
add_action(
	'wp_head',
	function () {
		if ( astravita_ajax_on() ) {
			wp_print_inline_script_tag( (string) file_get_contents( get_template_directory() . '/assets/js/keep.js' ), array( 'id' => 'astravita-keep' ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- a file of the theme.
		}
	},
	0
);

add_action(
	'wp_enqueue_scripts',
	function () {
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
