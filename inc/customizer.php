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
		'astravita_designed_home' => true,
		'astravita_hero_kicker'   => __( 'Open ecosystem · Love starts between stars', 'astravita' ),
		'astravita_hero_title'    => 'ASTRA VITA',
		'astravita_hero_tagline'  => __( 'One ecosystem for a better life.', 'astravita' ),
		'astravita_hero_text'     => __( 'Connected civic, tech, health and creative projects that share one identity while each keeps its own purpose.', 'astravita' ),
		'astravita_triad'         => __( 'Life, Knowledge, Freedom', 'astravita' ),
		'astravita_intro'         => __( 'Astra Vita is an umbrella brand and open ecosystem from Riga, Latvia. Projects share identity, teams, events, commerce, safety and AI, while each keeps its own purpose and site.', 'astravita' ),
		'astravita_email'         => 'info@astravita.pro',
		'astravita_phone'         => '',
		'astravita_facebook'      => '',
		'astravita_instagram'     => '',
		'astravita_tiktok'        => '',
		'astravita_github'        => 'https://github.com/kangarooo',
		'astravita_cta_volunteer' => home_url( '/contact/' ),
		'astravita_cta_partner'   => home_url( '/contact/' ),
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
		'astravita_designed_home',
		array(
			'default'           => true,
			'sanitize_callback' => 'wp_validate_boolean',
		)
	);
	$wp_customize->add_control(
		'astravita_designed_home',
		array(
			'section'     => 'astravita',
			'type'        => 'checkbox',
			'label'       => __( 'Use the designed home page', 'astravita' ),
			'description' => __( 'Off: the front page shows its own page content (for example an Elementor layout).', 'astravita' ),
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
		'astravita_github'        => 'GitHub URL',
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
