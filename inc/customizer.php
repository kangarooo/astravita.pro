<?php
/**
 * Customizer: Appearance → Customize → Astra Vita.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Default values.
 *
 * @return array
 */
function astravita_defaults() {
	return array(
		'astravita_front_mode'      => '',
		'astravita_member_page'     => 0,
		'astravita_member_start'    => 'feed',
		'astravita_member_redirect' => false,
		'astravita_front_login'     => true,
		'astravita_hero_kicker'   => __( 'Open ecosystem · Love starts between stars', 'astravita' ),
		'astravita_hero_title'    => 'ASTRA VITA',
		'astravita_hero_tagline'  => __( 'One ecosystem for a better life.', 'astravita' ),
		'astravita_hero_text'     => __( 'Connected civic, tech, health and creative projects that share one identity while each keeps its own purpose.', 'astravita' ),
		'astravita_triad'         => __( 'Life, Knowledge, Freedom', 'astravita' ),
		'astravita_intro'         => __( 'Astra Vita is an umbrella brand and open ecosystem from Latvia. Projects share identity, teams, events, commerce, safety and AI, while each keeps its own purpose and site.', 'astravita' ),
		'astravita_email'         => 'info@astravita.pro',
		'astravita_phone'         => '',
		'astravita_facebook'      => '',
		'astravita_instagram'     => '',
		'astravita_tiktok'        => '',
		'astravita_cta_volunteer' => astravita_page_link( 'contact', home_url( '/#get-involved' ) ),
		'astravita_cta_partner'   => astravita_page_link( 'contact', home_url( '/#get-involved' ) ),
	);
}

/**
 * Get a theme option with its default.
 *
 * @param string $key Key.
 * @return mixed
 */
function astravita_opt( $key ) {
	$d = astravita_defaults();
	return get_theme_mod( $key, isset( $d[ $key ] ) ? $d[ $key ] : '' );
}

/**
 * Register settings.
 *
 * @param WP_Customize_Manager $wp_customize Manager.
 */
function astravita_customize( $wp_customize ) {
	$d = astravita_defaults();

	$wp_customize->add_section(
		'astravita',
		array(
			'title'    => __( 'Astra Vita', 'astravita' ),
			'priority' => 30,
		)
	);

	$wp_customize->add_setting(
		'astravita_front_mode',
		array(
			'default'           => astravita_front_mode(),
			'sanitize_callback' => fn( $v ) => in_array( $v, array( 'landing', 'guests', 'page' ), true ) ? $v : 'landing',
		)
	);
	$wp_customize->add_control(
		'astravita_front_mode',
		array(
			'section'     => 'astravita',
			'type'        => 'select',
			'label'       => __( 'Front page shows', 'astravita' ),
			'description' => __( 'To show the landing on another page, edit that page and pick the template "Astra Vita landing".', 'astravita' ),
			'choices'     => array(
				'landing' => __( 'Astra Vita landing, for everyone', 'astravita' ),
				'guests'  => __( 'Landing for logged-out visitors, member page for logged-in users', 'astravita' ),
				'page'    => __( 'Normal front page (Settings → Reading)', 'astravita' ),
			),
		)
	);

	$wp_customize->add_setting(
		'astravita_member_page',
		array(
			'default'           => 0,
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		'astravita_member_page',
		array(
			'section'         => 'astravita',
			'type'            => 'dropdown-pages',
			'label'           => __( 'Member page (for logged-in users)', 'astravita' ),
			'description'     => __( 'For example your social network or activity page. Empty: logged-in users see the normal front page.', 'astravita' ),
			'active_callback' => fn( $control ) => 'guests' === $control->manager->get_setting( 'astravita_front_mode' )->value(),
		)
	);

	$wp_customize->add_setting(
		'astravita_member_start',
		array(
			'default'           => 'feed',
			'sanitize_callback' => static fn( $v ) => 'landing' === $v ? 'landing' : 'feed',
		)
	);
	$wp_customize->add_control(
		'astravita_member_start',
		array(
			'section'     => 'astravita',
			'type'        => 'select',
			'label'       => __( 'Logged-in members start at', 'astravita' ),
			'description' => __( 'When no member page is chosen. The landing is always at /?welcome.', 'astravita' ),
			'choices'     => array(
				'feed'    => __( 'The feed: what people write and what is happening', 'astravita' ),
				'landing' => __( 'The same page as visitors', 'astravita' ),
			),
		)
	);

	$wp_customize->add_setting(
		'astravita_member_redirect',
		array(
			'default'           => false,
			'sanitize_callback' => 'wp_validate_boolean',
		)
	);
	$wp_customize->add_control(
		'astravita_member_redirect',
		array(
			'section'         => 'astravita',
			'type'            => 'checkbox',
			'label'           => __( 'Send logged-in users to the member page address', 'astravita' ),
			'description'     => __( 'Turn on for BuddyPress or BuddyBoss pages. Off: the member page is shown at the site address.', 'astravita' ),
			'active_callback' => fn( $control ) => 'guests' === $control->manager->get_setting( 'astravita_front_mode' )->value(),
		)
	);

	$wp_customize->add_setting(
		'astravita_front_login',
		array(
			'default'           => true,
			'sanitize_callback' => 'wp_validate_boolean',
		)
	);
	$wp_customize->add_control(
		'astravita_front_login',
		array(
			'section'     => 'astravita',
			'type'        => 'checkbox',
			'label'       => __( 'Login card on the front page', 'astravita' ),
			'description' => __( 'Logged-out visitors see the login card next to the logo, with every login option of the AstraVita ID plugin. It sends them to wp-login.php, which looks the same.', 'astravita' ),
		)
	);

	$text = array(
		'astravita_hero_kicker'  => array( __( 'Hero: small line above the title', 'astravita' ), 'text' ),
		'astravita_hero_title'   => array( __( 'Hero: title', 'astravita' ), 'text' ),
		'astravita_hero_tagline' => array( __( 'Hero: tagline', 'astravita' ), 'text' ),
		'astravita_hero_text'    => array( __( 'Hero: text', 'astravita' ), 'textarea' ),
		'astravita_triad'        => array( __( 'Hero: rotating words (comma separated)', 'astravita' ), 'text' ),
		'astravita_intro'        => array( __( 'Intro paragraph (lights up word by word)', 'astravita' ), 'textarea' ),
		'astravita_email'        => array( __( 'Contact e-mail', 'astravita' ), 'email' ),
		'astravita_phone'        => array( __( 'Contact phone (empty hides it)', 'astravita' ), 'text' ),
	);
	foreach ( $text as $key => $c ) {
		$wp_customize->add_setting(
			$key,
			array(
				'default'           => $d[ $key ],
				'sanitize_callback' => 'textarea' === $c[1] ? 'sanitize_textarea_field' : ( 'email' === $c[1] ? 'sanitize_email' : 'sanitize_text_field' ),
			)
		);
		$wp_customize->add_control(
			$key,
			array(
				'section' => 'astravita',
				'label'   => $c[0],
				'type'    => $c[1],
			)
		);
	}

	$urls = array(
		'astravita_cta_volunteer' => __( 'Volunteer link', 'astravita' ),
		'astravita_cta_partner'   => __( 'Partner link', 'astravita' ),
		'astravita_facebook'      => 'Facebook URL',
		'astravita_instagram'     => 'Instagram URL',
		'astravita_tiktok'        => 'TikTok URL',
	);
	foreach ( $urls as $key => $label ) {
		$wp_customize->add_setting(
			$key,
			array(
				'default'           => $d[ $key ],
				'sanitize_callback' => 'esc_url_raw',
			)
		);
		$wp_customize->add_control(
			$key,
			array(
				'section' => 'astravita',
				'label'   => $label,
				'type'    => 'url',
			)
		);
	}
}
add_action( 'customize_register', 'astravita_customize' );
