<?php
/**
 * Looks: the visitor can switch between the space look and the paper sketch look.
 *
 * The look is an attribute on <html> (data-look), set by a tiny script in the
 * head before anything is painted. The choice is kept in the visitor's browser,
 * so cached pages work for everyone.
 *
 * To add another look: add it here and style it under html[data-look="name"].
 *
 * @package astravita
 */

/**
 * All looks: key => label.
 *
 * @return array
 */
function astravita_looks() {
	return array(
		'space' => __( 'Space', 'astravita' ),
		'paper' => __( 'Paper sketch', 'astravita' ),
	);
}

/**
 * The look for visitors who have not chosen one.
 *
 * @return string
 */
function astravita_default_look() {
	$look = get_theme_mod( 'astravita_look', 'space' );
	return array_key_exists( $look, astravita_looks() ) ? $look : 'space';
}

/**
 * Whether visitors get the switch button.
 *
 * @return bool
 */
function astravita_look_switch_on() {
	return (bool) get_theme_mod( 'astravita_look_switch', true );
}

/**
 * Set the look before the page paints. ?look=paper in the address also works.
 */
function astravita_look_head() {
	// In the Customizer, and with the switch off, everyone sees the default.
	$choice = astravita_look_switch_on() && ! is_customize_preview();
	$js     = sprintf(
		'(function(d,all,pick){var l=d.dataset.look=%s;if(!pick)return;try{var q=new URLSearchParams(location.search).get("look"),s=all.indexOf(q)>-1?q:localStorage.getItem("astravita-look");if(all.indexOf(s)>-1){l=s;localStorage.setItem("astravita-look",s)}}catch(e){}d.dataset.look=l})(document.documentElement,%s,%s);',
		wp_json_encode( astravita_default_look() ),
		wp_json_encode( array_keys( astravita_looks() ) ),
		$choice ? 'true' : 'false'
	);
	// Page optimisers must not delay this one, or the wrong look flashes first.
	wp_print_inline_script_tag(
		$js,
		array(
			'data-no-optimize' => '1',
			'data-no-defer'    => '1',
			'data-cfasync'     => 'false',
		)
	);
}
add_action( 'wp_head', 'astravita_look_head', 0 );
add_action( 'login_head', 'astravita_look_head', 0 );

/**
 * Styles and script of the looks.
 */
function astravita_look_assets() {
	$uri = get_template_directory_uri();
	wp_enqueue_style( 'astravita-paper', $uri . '/assets/css/paper.css', array( 'astravita' ), ASTRAVITA_VERSION );
	wp_enqueue_script( 'astravita-looks', $uri . '/assets/js/looks.js', array(), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
}
add_action( 'wp_enqueue_scripts', 'astravita_look_assets', 30 );
add_action( 'login_enqueue_scripts', 'astravita_look_assets', 30 );

/**
 * The switch button, in the bottom corner of every page.
 */
function astravita_look_switch() {
	if ( ! astravita_look_switch_on() || ( 'login_footer' === current_action() && ! astravita_is_login() ) ) {
		return;
	}
	?>
<button class="look-switch" type="button" data-look-switch>
	<span class="ls-paper"><i aria-hidden="true">✎</i> <?php esc_html_e( 'Paper look', 'astravita' ); ?></span>
	<span class="ls-space"><i aria-hidden="true">✦</i> <?php esc_html_e( 'Space look', 'astravita' ); ?></span>
</button>
	<?php
}
add_action( 'wp_footer', 'astravita_look_switch' );
add_action( 'login_footer', 'astravita_look_switch', 5 );

/**
 * Customizer: default look and the switch.
 *
 * @param WP_Customize_Manager $wp_customize Manager.
 */
function astravita_look_customize( $wp_customize ) {
	$wp_customize->add_setting(
		'astravita_look',
		array(
			'default'           => 'space',
			'sanitize_callback' => fn( $v ) => array_key_exists( $v, astravita_looks() ) ? $v : 'space',
		)
	);
	$wp_customize->add_control(
		'astravita_look',
		array(
			'section'     => 'astravita',
			'type'        => 'select',
			'priority'    => 1,
			'label'       => __( 'Look', 'astravita' ),
			'description' => __( 'What visitors see until they pick a look themselves.', 'astravita' ),
			'choices'     => astravita_looks(),
		)
	);
	$wp_customize->add_setting(
		'astravita_look_switch',
		array(
			'default'           => true,
			'sanitize_callback' => 'wp_validate_boolean',
		)
	);
	$wp_customize->add_control(
		'astravita_look_switch',
		array(
			'section'  => 'astravita',
			'type'     => 'checkbox',
			'priority' => 2,
			'label'    => __( 'Visitors can switch the look (button in the corner)', 'astravita' ),
		)
	);
}
add_action( 'customize_register', 'astravita_look_customize', 20 );
