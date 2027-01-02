<?php
/**
 * Looks: the visitor can switch between the space, paper sketch, flowers, woven belt, amber sea, Frutiger Aero, terminal, Matrix, Linux desktop,
 * classic Windows, minimal and accessible looks.
 *
 * The look is an attribute on <html> (data-look), set by a tiny script in the
 * head before anything is painted. The choice is kept in the visitor's browser,
 * so cached pages work for everyone.
 *
 * To add another look: add it here and style it under html[data-look="name"]
 * (light looks can build on assets/css/skin.css).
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
		'space'   => __( 'Space', 'astravita' ),
		'paper'   => __( 'Paper sketch', 'astravita' ),
		'flowers' => __( 'Flowers', 'astravita' ),
		'woven'   => __( 'Woven belt', 'astravita' ),
		'amber'   => __( 'Amber sea', 'astravita' ),
		'aero'    => __( 'Frutiger Aero', 'astravita' ),
		'terminal' => __( 'Terminal', 'astravita' ),
		'matrix'  => __( 'Matrix', 'astravita' ),
		'linux'   => __( 'Linux desktop', 'astravita' ),
		'windows' => __( 'Classic Windows', 'astravita' ),
		'minimal' => __( 'Minimal', 'astravita' ),
		'access'  => __( 'Accessible', 'astravita' ),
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
 * Rest of the cookie line: the whole domain with its members' sites, and only https there.
 *
 * @return string
 */
function astravita_look_domain() {
	$host = (string) preg_replace( '/^www\./', '', (string) wp_parse_url( network_home_url(), PHP_URL_HOST ) );
	return ( str_contains( $host, '.' ) && ! filter_var( $host, FILTER_VALIDATE_IP ) ? ';domain=.' . $host : '' ) . ( is_ssl() ? ';secure' : '' );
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
 * Whether a first visit starts with a short demo of all looks.
 * Not on the login and sign-up pages: people are there to fill in a form.
 *
 * @return bool
 */
function astravita_look_demo_on() {
	return get_theme_mod( 'astravita_look_demo', true ) && 'wp_head' === current_action()
		&& ! in_array( $GLOBALS['pagenow'] ?? '', array( 'wp-signup.php', 'wp-activate.php', 'wp-login.php' ), true );
}

/**
 * Set the look before the page paints. ?look=paper in the address also works.
 */
function astravita_look_head() {
	// In the Customizer, and with the switch off, everyone sees the default.
	$choice = astravita_look_switch_on() && ! is_customize_preview();
	// The choice is also a cookie for the whole domain, so members' sites and the menu there wear the same look.
	// astravita_look_from: the look of the friend whose link was opened. Only until the visitor chooses an own one.
	$js     = 'window.astravitaLookKeep=function(l){document.cookie="astravita_look="+l+";path=/;max-age=34560000;samesite=lax' . esc_js( astravita_look_domain() ) . '"};';
	$js    .= sprintf(
		'(function(d,all,pick){var l=d.dataset.look=%s;if(!pick)return;try{var q=new URLSearchParams(location.search).get("look"),c=function(n){return(new RegExp("(?:^|; )"+n+"=([a-z]+)").exec(document.cookie)||[])[1]},o=localStorage.getItem("astravita-look"),k=c("astravita_look"),s=all.indexOf(q)>-1?q:all.indexOf(k)>-1?k:o;if(all.indexOf(s)>-1){l=s;localStorage.setItem("astravita-look",s);if(s!==k)window.astravitaLookKeep(s)}else if(all.indexOf(c("astravita_look_from"))>-1)l=c("astravita_look_from")}catch(e){}d.dataset.look=l})(document.documentElement,%s,%s);',
		wp_json_encode( astravita_default_look() ),
		wp_json_encode( array_keys( astravita_looks() ) ),
		$choice ? 'true' : 'false'
	);
	// Accessibility choices (inc/access.php), before the page paints. They work in every look.
	$js .= '(function(d){try{var a=JSON.parse(localStorage.getItem("astravita-access")||"{}");for(var k in a)if(/^[a-z]+$/.test(k)&&/^[a-z0-9]+$/.test(a[k]))d.setAttribute("data-a-"+k,a[k])}catch(e){}})(document.documentElement);';
	// Quality level (assets/css/fx.css). The main page always opens with all effects and is measured only after
	// its presentation (assets/js/main.js). Other pages start with what this device managed there, for a day.
	// ?fx=full, light or still in the address is the visitor's own choice and is kept; ?fx=auto ends it.
	$opening = is_front_page() || in_array( $GLOBALS['pagenow'] ?? '', array( 'wp-login.php', 'wp-signup.php', 'wp-activate.php' ), true );
	$js     .= '(function(d,n,opening){var all=["full","light","still"],l="full",k="astravita-fx2";try{var q=(/[?&]fx=(\\w+)/.exec(location.search)||[])[1];localStorage.removeItem("astravita-fx");if(q==="auto")localStorage.removeItem(k);else if(all.indexOf(q)>-1)localStorage.setItem(k,JSON.stringify({l:q,mine:1}));var s=JSON.parse(localStorage.getItem(k)||"null");if(s&&all.indexOf(s.l)>-1&&(s.mine||(!opening&&Date.now()-s.t<864e5))){l=s.l;if(s.mine)d.dataset.fxFixed="1"}else if(n.connection&&n.connection.saveData)l="light"}catch(e){}d.dataset.fx=l;if(opening)d.dataset.fxOpening="1";if(d.hasAttribute("data-a-calm")){d.dataset.fx="still";d.dataset.fxFixed="1"}})(document.documentElement,navigator,' . ( $opening ? 'true' : 'false' ) . ');';
	if ( $choice && astravita_look_demo_on() ) {
		// First visit: assets/js/looks.js shows all looks. The search menu of the AstraVita bar also
		// presents itself on a first visit, so its start is held until the demo calls astravitaLooksDone().
		// ?look-demo in the address plays the demo again.
		$js .= '(function(d){try{if(localStorage.getItem("astravita-look-demo")&&!/[?&]look-demo\b/.test(location.search))return}catch(e){return}d.dataset.lookDemo="1";var add=window.addEventListener,held=[],hold=function(t,f,o){var s=document.currentScript;if(t==="load"&&s&&s.id==="avtp-search-js"){held.push(f);return}return add.call(this||window,t,f,o)};window.addEventListener=hold;window.astravitaLooksDone=function(){if(window.addEventListener===hold)window.addEventListener=add;held.splice(0).forEach(function(f){f.call(window)})};add.call(window,"load",function(){setTimeout(window.astravitaLooksDone,60000)})})(document.documentElement);';
	}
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
	wp_enqueue_style( 'astravita-kit', $uri . '/assets/css/kit.css', array( 'astravita' ), ASTRAVITA_VERSION ); // The design that plugins use.
	wp_enqueue_style( 'astravita-looks', $uri . '/assets/css/looks.css', array( 'astravita' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-flowers', $uri . '/assets/css/flowers.css', array( 'astravita' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-paper', $uri . '/assets/css/paper.css', array( 'astravita' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-skin', $uri . '/assets/css/skin.css', array( 'astravita' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-woven', $uri . '/assets/css/woven.css', array( 'astravita-skin' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-amber', $uri . '/assets/css/amber.css', array( 'astravita-skin' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-aero', $uri . '/assets/css/aero.css', array( 'astravita-skin' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-plain', $uri . '/assets/css/plain.css', array( 'astravita-skin' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-minimal', $uri . '/assets/css/minimal.css', array( 'astravita-plain' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-access', $uri . '/assets/css/access.css', array( 'astravita-minimal' ), ASTRAVITA_VERSION );
	wp_enqueue_style( 'astravita-computer', $uri . '/assets/css/computer.css', array( 'astravita-plain' ), ASTRAVITA_VERSION ); // Terminal, Matrix, Linux desktop, Classic Windows.
	wp_enqueue_style( 'astravita-fx', $uri . '/assets/css/fx.css', array( 'astravita', 'astravita-paper', 'astravita-flowers', 'astravita-woven', 'astravita-amber', 'astravita-aero', 'astravita-access', 'astravita-computer' ), ASTRAVITA_VERSION );
	wp_enqueue_script( 'astravita-access', $uri . '/assets/js/access.js', array(), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_enqueue_style( 'astravita-bar', $uri . '/assets/css/bar.css', array( 'astravita-skin', 'astravita-paper', 'astravita-flowers' ), ASTRAVITA_VERSION ); // The menu in every look.
	wp_enqueue_style( 'astravita-finish', $uri . '/assets/css/finish.css', array( 'astravita-fx', 'astravita-bar' ), ASTRAVITA_VERSION ); // Type, cards, the old Elementor pages and motion, in every look.
	wp_enqueue_style( 'astravita-buttons', $uri . '/assets/css/buttons.css', array( 'astravita-finish' ), ASTRAVITA_VERSION ); // Every look has its own buttons.
	wp_enqueue_style( 'astravita-scenes', $uri . '/assets/css/scenes.css', array( 'astravita-buttons' ), ASTRAVITA_VERSION ); // … and its own way to build the part under the first screen.
	wp_enqueue_script( 'astravita-looks', $uri . '/assets/js/looks.js', array(), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
}
add_action( 'wp_enqueue_scripts', 'astravita_look_assets', 30 );
add_action( 'login_enqueue_scripts', 'astravita_look_assets', 30 );

/**
 * The site's menu in the bottom corner: a palette. It opens the list of looks, full screen and the accessibility options.
 * Printed early in the page, so the keyboard reaches it soon. Without the looks (Customizer) the other two stay.
 */
function astravita_look_switch() {
	if ( 'login_footer' === current_action() && ! astravita_is_login() ) {
		return;
	}
	$astravita_icons = array(
		'space'   => '✦',
		'paper'   => '✎',
		'flowers' => '✿',
		'woven'   => '✚',
		'amber'   => '≈',
		'aero'    => '◉',
		'terminal' => '>_',
		'matrix'  => '▚',
		'linux'   => '▣',
		'windows' => '⊞',
		'minimal' => '○',
		'access'  => 'Aa',
	);
	?>
<div class="look-switch" role="group" aria-label="<?php esc_attr_e( 'Design, full screen and accessibility', 'astravita' ); ?>" data-look-switch data-count="<?php echo esc_url( rest_url( 'astravita/v1/look' ) ); ?>"
	data-title="<?php esc_attr_e( 'Change the look here', 'astravita' ); ?>"
	data-end="<?php esc_attr_e( 'Pick the one you like, any time.', 'astravita' ); ?>"
	data-deep="<?php esc_attr_e( 'Deep thinking', 'astravita' ); ?>"
	data-deep-text="<?php esc_attr_e( 'One thing at a time. Type D and press Enter.', 'astravita' ); ?>"
	data-skip="<?php esc_attr_e( 'Skip', 'astravita' ); ?>">
	<button type="button" data-look-open aria-expanded="false" aria-controls="look-menu" aria-label="<?php esc_attr_e( 'Design, full screen and accessibility', 'astravita' ); ?>" title="<?php esc_attr_e( 'Design, full screen and accessibility', 'astravita' ); ?>"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M12 2.800a9.200 9.200 0 1 0 0 18.400c1.700 0 2.300-1.200 1.900-2.500-.5-1.500.4-2.900 2-2.900h2.300c1.700 0 3-1.400 3-3.200 0-5.500-4.100-9.800-9.200-9.800z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/><circle cx="6.900" cy="12.600" r="1.700" fill="#d8323c"/><circle cx="8.700" cy="8" r="1.700" fill="#e0a01e"/><circle cx="13.300" cy="6.500" r="1.700" fill="#2f9a4c"/><circle cx="17.300" cy="9.600" r="1.700" fill="#2f86d8"/></svg></button>
	<div class="look-menu" id="look-menu">
		<?php if ( astravita_look_switch_on() ) : ?>
		<div class="look-arrows">
			<button type="button" data-look-step="-1" aria-label="<?php esc_attr_e( 'Previous look', 'astravita' ); ?>">▲</button>
			<button type="button" data-look-step="1" aria-label="<?php esc_attr_e( 'Next look', 'astravita' ); ?>">▼</button>
		</div>
		<div class="look-wheel">
			<?php foreach ( astravita_looks() as $astravita_key => $astravita_name ) : ?>
			<button type="button" data-look-to="<?php echo esc_attr( $astravita_key ); ?>" title="<?php echo esc_attr( $astravita_name ); ?>"><i aria-hidden="true"><?php echo esc_html( $astravita_icons[ $astravita_key ] ?? '●' ); ?></i><span><?php echo esc_html( $astravita_name ); ?></span></button>
			<?php endforeach; ?>
		</div>
		<span class="screen-reader-text" data-look-name aria-live="polite"></span>
		<?php endif; ?>
		<div class="look-tools">
			<button type="button" data-look-full aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span data-off="<?php esc_attr_e( 'Show menus', 'astravita' ); ?>"><?php esc_html_e( 'Full screen', 'astravita' ); ?></span></button>
			<button type="button" data-a-open aria-expanded="false" aria-controls="a-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.500" r="1.700"/><path d="M4.500 8.500 12 10l7.500-1.500M12 10v4.500M8.500 21l3.500-6.500 3.500 6.500"/></svg><span><?php esc_html_e( 'Accessibility', 'astravita' ); ?></span></button>
		</div>
	</div>
	<p class="look-note" role="status" data-text="<?php esc_attr_e( 'Press Esc or this button to bring the menus back', 'astravita' ); ?>"></p>
</div>
	<?php
}
add_action( 'wp_body_open', 'astravita_look_switch', 98 );
add_action( 'login_footer', 'astravita_look_switch', 3 );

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
			'label'    => __( 'Visitors can switch the look (the palette in the corner)', 'astravita' ),
		)
	);
	$wp_customize->add_setting(
		'astravita_look_demo',
		array(
			'default'           => true,
			'sanitize_callback' => 'wp_validate_boolean',
		)
	);
	$wp_customize->add_control(
		'astravita_look_demo',
		array(
			'section'  => 'astravita',
			'type'     => 'checkbox',
			'priority' => 3,
			'label'    => __( 'Show all looks once, on the first visit', 'astravita' ),
		)
	);
}
add_action( 'customize_register', 'astravita_look_customize', 20 );
