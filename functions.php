<?php
/**
 * Astra Vita theme setup.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASTRAVITA_VERSION', '1.0.0' );

require get_template_directory() . '/inc/data.php';
require get_template_directory() . '/inc/icons.php';
require get_template_directory() . '/inc/customizer.php';

/**
 * Theme supports, menus.
 */
function astravita_setup() {
	load_theme_textdomain( 'astravita', get_template_directory() . '/languages' );

	add_theme_support( 'title-tag' );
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
 * Preload the two main fonts.
 */
function astravita_preload_fonts() {
	$uri = get_template_directory_uri() . '/assets/fonts/';
	foreach ( array( 'unbounded-latin.woff2', 'manrope-latin.woff2' ) as $font ) {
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
	if ( astravita_use_designed_home() ) {
		$classes[] = 'av-home';
	}
	return $classes;
}
add_filter( 'body_class', 'astravita_body_class' );

/**
 * Whether the front page should show the built-in designed homepage.
 *
 * @return bool
 */
function astravita_use_designed_home() {
	return is_front_page() && get_theme_mod( 'astravita_designed_home', true );
}

/**
 * The brand mark: constellation with the red star.
 *
 * @param string $class Extra class.
 */
function astravita_mark( $class = '' ) {
	?>
	<svg class="brand-mark <?php echo esc_attr( $class ); ?>" viewBox="0 0 40 60" aria-hidden="true" focusable="false">
		<path class="edge" d="M20 8 L36 36 L6 54 L2 26 L20 8 M2 26 L38 50" />
		<circle class="node" cx="2" cy="26" r="2.4" />
		<circle class="node" cx="36" cy="36" r="2.4" />
		<circle class="node" cx="6" cy="54" r="2.4" />
		<circle class="node" cx="38" cy="50" r="2.4" />
		<path class="star" d="M20 0 l2.35 4.8 5.3.77-3.83 3.73.9 5.27L20 12.08l-4.72 2.49.9-5.27-3.83-3.73 5.3-.77z" />
	</svg>
	<?php
}

/**
 * Fallback menu when none is assigned.
 */
function astravita_fallback_menu() {
	$items = array(
		home_url( '/' )          => __( 'Home', 'astravita' ),
		home_url( '/projects/' ) => __( 'Projects', 'astravita' ),
		home_url( '/about/' )    => __( 'About', 'astravita' ),
		home_url( '/contact/' )  => __( 'Contact', 'astravita' ),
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
