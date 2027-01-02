<?php
/**
 * Astra Vita theme setup.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASTRAVITA_VERSION', '1.46.0' );

require get_template_directory() . '/inc/pages.php';
require get_template_directory() . '/inc/data.php';
require get_template_directory() . '/inc/icons.php';
require get_template_directory() . '/inc/customizer.php';
require get_template_directory() . '/inc/signup.php';
require get_template_directory() . '/inc/login.php';
require get_template_directory() . '/inc/looks.php';
require get_template_directory() . '/inc/looks-count.php';
require get_template_directory() . '/inc/access.php';
require get_template_directory() . '/inc/ajax.php';
require get_template_directory() . '/inc/trail.php';
require get_template_directory() . '/inc/embeds.php';
require get_template_directory() . '/inc/wall.php';
require get_template_directory() . '/inc/frame.php';
require get_template_directory() . '/inc/social.php';
require get_template_directory() . '/inc/maintenance.php';

/**
 * Whether the AstraVita bar plugin draws the page top. Then the theme leaves out
 * its own header; with the plugin off, the header is back.
 *
 * @return bool
 */
function astravita_has_network_bar() {
	return class_exists( 'AVTP_Bar' ) && is_callable( array( 'AVTP_Bar', 'active' ) ) && AVTP_Bar::active();
}

/**
 * Body class for the spacing under the bar.
 *
 * @param array $classes Body classes.
 * @return array
 */
function astravita_network_bar_class( $classes ) {
	if ( astravita_has_network_bar() ) {
		$classes[] = 'has-network-bar';
	}
	return $classes;
}
add_filter( 'body_class', 'astravita_network_bar_class' );
add_filter( 'login_body_class', 'astravita_network_bar_class' );

/**
 * Theme supports, menus.
 */
function astravita_setup() {
	load_theme_textdomain( 'astravita', get_template_directory() . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'astravita-trail' ); // Shows the way back above the title of plugins' pages.
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 120,
			'width'       => 320,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);

	register_nav_menus(
		array(
			'primary' => __( 'Primary menu', 'astravita' ),
			'footer'  => __( 'Footer menu', 'astravita' ),
		)
	);

	set_post_thumbnail_size( 1200, 750, true );
}
add_action( 'after_setup_theme', 'astravita_setup' );

/**
 * Widget area for the newsletter form (e.g. the Hostinger Reach block).
 */
function astravita_widgets() {
	register_sidebar(
		array(
			'name'          => __( 'Newsletter', 'astravita' ),
			'id'            => 'newsletter',
			'description'   => __( 'Shown under "Get involved" on the home page. Put your subscription form block here.', 'astravita' ),
			'before_widget' => '<div id="%1$s" class="widget %2$s">',
			'after_widget'  => '</div>',
			'before_title'  => '<h3 class="widget-title">',
			'after_title'   => '</h3>',
		)
	);
}
add_action( 'widgets_init', 'astravita_widgets' );

/**
 * Styles and scripts. Everything is local: no font CDN, no third-party requests.
 */
function astravita_assets() {
	$uri = get_template_directory_uri();

	wp_enqueue_style( 'astravita', get_stylesheet_uri(), array(), ASTRAVITA_VERSION );
	wp_enqueue_script( 'astravita', $uri . '/assets/js/main.js', array(), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'astravita_assets' );

/**
 * BuddyPress pages in the theme's look (after BuddyPress's own styles).
 */
function astravita_buddypress_assets() {
	if ( function_exists( 'is_buddypress' ) && is_buddypress() ) {
		$deps = wp_style_is( 'bp-nouveau', 'registered' ) ? array( 'astravita', 'bp-nouveau' ) : array( 'astravita' );
		wp_enqueue_style( 'astravita-buddypress', get_template_directory_uri() . '/assets/css/buddypress.css', $deps, ASTRAVITA_VERSION );
		wp_enqueue_style( 'astravita-social', get_template_directory_uri() . '/assets/css/social.css', array( 'astravita-buddypress' ), ASTRAVITA_VERSION );
		wp_enqueue_style( 'astravita-people', get_template_directory_uri() . '/assets/css/people.css', array( 'astravita-social', 'astravita-finish' ), ASTRAVITA_VERSION ); // Activity and Members.
	}
}
add_action( 'wp_enqueue_scripts', 'astravita_buddypress_assets', 20 );

/**
 * Preload the two main fonts.
 */
function astravita_preload_fonts() {
	$uri = get_template_directory_uri() . '/assets/fonts/';
	foreach ( array( 'michroma-latin.woff2', 'unbounded-latin.woff2', 'manrope-latin.woff2' ) as $font ) {
		printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( $uri . $font ) );
	}
	echo '<meta name="theme-color" content="#060915">' . "\n";
}
add_action( 'wp_head', 'astravita_preload_fonts', 1 );

/**
 * Editor gets the same fonts and dark canvas.
 */
function astravita_editor_styles() {
	add_editor_style( 'style.css' );
}
add_action( 'admin_init', 'astravita_editor_styles' );

/**
 * Elementor: register theme locations so Elementor Pro headers/footers can replace ours.
 *
 * @param object $manager Elementor theme location manager.
 */
function astravita_elementor_locations( $manager ) {
	$manager->register_all_core_location();
}
add_action( 'elementor/theme/register_locations', 'astravita_elementor_locations' );

/**
 * Body classes.
 *
 * @param array $classes Classes.
 * @return array
 */
function astravita_body_class( $classes ) {
	if ( astravita_use_designed_home() || astravita_is_signup() ) {
		$classes[] = 'av-home';
	}
	if ( astravita_is_signup() ) {
		$classes[] = 'av-signup';
	}
	return $classes;
}
add_filter( 'body_class', 'astravita_body_class' );

/**
 * On the designed pages (landing, signup) drop Elementor's site-kit class, so
 * the kit's global fonts and heading sizes do not override the theme design.
 *
 * @param array $classes Classes.
 * @return array
 */
function astravita_drop_elementor_kit( $classes ) {
	if ( in_array( 'av-home', $classes, true ) ) {
		$classes = array_values( preg_grep( '/^elementor-kit-\d+$/', $classes, PREG_GREP_INVERT ) );
	}
	return $classes;
}
add_filter( 'body_class', 'astravita_drop_elementor_kit', 99 );

/**
 * The theme draws the designed main page itself, so Elementor never prints its settings there, yet its scripts are
 * still queued for the page behind it and stop with "elementorFrontendConfig is not defined". Leave them out then.
 * When an Elementor header or footer is shown, the settings are there and the scripts stay.
 */
function astravita_drop_idle_elementor() {
	if ( ! astravita_use_designed_home() || ! wp_script_is( 'elementor-frontend' ) ) {
		return;
	}
	$before = implode( '', array_filter( (array) wp_scripts()->get_data( 'elementor-frontend', 'before' ) ) );
	if ( false === strpos( $before, 'elementorFrontendConfig' ) ) {
		wp_dequeue_script( 'elementor-frontend' );
	}
}
add_action( 'wp_footer', 'astravita_drop_idle_elementor', 19 );

/**
 * Front page mode: landing | guests | page.
 *
 * @return string
 */
function astravita_front_mode() {
	$mode = get_theme_mod( 'astravita_front_mode', '' );
	if ( ! $mode ) { // Older setting from 1.0: a checkbox.
		$mode = get_theme_mod( 'astravita_designed_home', true ) ? 'landing' : 'page';
	}
	return in_array( $mode, array( 'landing', 'guests', 'page' ), true ) ? $mode : 'landing';
}

/**
 * What the front page shows to this visitor: landing | member | page.
 *
 * @return string
 */
function astravita_front_view() {
	$mode = astravita_front_mode();
	if ( 'guests' === $mode ) {
		if ( ! is_user_logged_in() ) {
			return 'landing';
		}
		$member = (int) astravita_opt( 'astravita_member_page' );
		return ( $member && 'publish' === get_post_status( $member ) ) ? 'member' : 'page';
	}
	return $mode;
}

/**
 * Whether this request shows the landing design.
 *
 * @return bool
 */
function astravita_use_designed_home() {
	if ( is_page_template( 'page-templates/landing.php' ) ) {
		return true;
	}
	return is_front_page() && 'landing' === astravita_front_view();
}

/**
 * Logged-in users: optionally redirect from the site address to the member page
 * (use this for BuddyPress/BuddyBoss pages, which need their own address).
 */
function astravita_member_redirect() {
	if ( is_front_page() && is_user_logged_in() && 'page' !== astravita_front_mode() && ! astravita_opt( 'astravita_member_page' ) && 'feed' === astravita_opt( 'astravita_member_start' ) && ! isset( $_GET['welcome'] ) && ! is_customize_preview() && 'GET' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) { // phpcs:ignore WordPress.Security.NonceVerification -- only looks. Members know the landing already: their home is the feed. /?welcome shows it.
		$feed = function_exists( 'bp_is_active' ) && bp_is_active( 'activity' ) && function_exists( 'bp_get_activity_directory_permalink' ) ? bp_get_activity_directory_permalink() : '';
		$feed = (string) apply_filters( 'astravita_member_home', $feed );
		if ( $feed && untrailingslashit( $feed ) !== untrailingslashit( home_url() ) ) {
			nocache_headers();
			wp_safe_redirect( $feed, 302 );
			exit;
		}
	}
	if ( ! is_front_page() || 'member' !== astravita_front_view() || ! astravita_opt( 'astravita_member_redirect' ) ) {
		return;
	}
	$url = get_permalink( (int) astravita_opt( 'astravita_member_page' ) );
	if ( $url && untrailingslashit( $url ) !== untrailingslashit( home_url() ) ) {
		wp_safe_redirect( $url, 302 );
		exit;
	}
}
add_action( 'template_redirect', 'astravita_member_redirect' );

/**
 * Inline one of the theme's own SVG files (assets/img/NAME.svg).
 *
 * @param string $name File name without extension.
 * @return string
 */
function astravita_svg( $name ) {
	static $cache = array();
	if ( ! isset( $cache[ $name ] ) ) {
		$file           = get_template_directory() . '/assets/img/' . sanitize_file_name( $name ) . '.svg';
		$cache[ $name ] = is_readable( $file ) ? (string) file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions
	}
	return $cache[ $name ];
}

/**
 * The small brand mark: Auseklis with the Big Dipper in its four seasons.
 *
 * @param string $class Extra class.
 */
function astravita_mark( $class = '' ) {
	echo '<span class="brand-mark ' . esc_attr( $class ) . '" aria-hidden="true">' . astravita_svg( 'mark-simple' ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput -- theme file.
}

/**
 * Favicon and social image fallbacks (only when WordPress or an SEO plugin does not set them).
 */
function astravita_head_meta() {
	$img = get_template_directory_uri() . '/assets/img/';
	if ( ! has_site_icon() ) {
		printf( '<link rel="icon" href="%s" type="image/svg+xml">' . "\n", esc_url( $img . 'favicon.svg' ) );
	}
	if ( ! defined( 'WPSEO_VERSION' ) && ! defined( 'RANK_MATH_VERSION' ) && ! class_exists( 'All_in_One_SEO_Pack' ) && ! defined( 'AIOSEO_VERSION' ) ) {
		printf( '<meta property="og:image" content="%s">' . "\n", esc_url( $img . 'og-image.jpg' ) );
		echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
	}
}
add_action( 'wp_head', 'astravita_head_meta', 2 );

/**
 * Fallback menu when none is assigned.
 */
function astravita_fallback_menu() {
	$items = array(
		home_url( '/' )                                                        => __( 'Home', 'astravita' ),
		astravita_page_link( 'projects', home_url( '/#projects' ) )           => __( 'Projects', 'astravita' ),
		astravita_page_link( 'about', home_url( '/#about' ) )                 => __( 'About', 'astravita' ),
		astravita_page_link( 'contact', home_url( '/#get-involved' ) )        => __( 'Contact', 'astravita' ),
	);
	echo '<ul>';
	foreach ( $items as $url => $label ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( $url ), esc_html( $label ) );
	}
	echo '</ul>';
}

/**
 * Split a string into word/char spans for the hero letter animation.
 *
 * @param string $text Text.
 * @return string HTML.
 */
function astravita_split_chars( $text ) {
	$out = '';
	$i   = 0;
	foreach ( preg_split( '/\s+/u', trim( $text ) ) as $word ) {
		$out .= '<span class="word" aria-hidden="true">';
		foreach ( preg_split( '//u', $word, -1, PREG_SPLIT_NO_EMPTY ) as $ch ) {
			$out .= '<span class="ch" style="--i:' . (int) $i . '">' . esc_html( $ch ) . '</span>';
			++$i;
		}
		$out .= '</span>';
	}
	return $out;
}

/**
 * Excerpt length / more.
 */
add_filter( 'excerpt_length', fn() => 24 );
add_filter( 'excerpt_more', fn() => '…' );
