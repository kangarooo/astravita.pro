<?php
/**
 * The way back above the title: AstraVita › Have your say, over the title "Make a vote".
 *
 * It is not shown when it has nothing to add: the page itself is the title right below, and the logo leads to the
 * front page. So a page straight under the front page has no path at all.
 *
 * The theme builds and shows it. Plugins only add their own steps, and may name the screen:
 *
 *     add_filter( 'astravita_trail', fn( $steps, $id ) => array( array( 'Label', 'https://…' ) ), 10, 2 );
 *     add_filter( 'astravita_screen_title', fn( $title, $id ) => 'Make a vote', 10, 2 );
 *
 * Name of the first link and width of the pages: Appearance → Customize → Astra Vita.
 *
 * @package astravita
 */

/**
 * Name of the first link.
 *
 * @return string
 */
function astravita_home_label() {
	$label = trim( (string) get_theme_mod( 'astravita_home_label', '' ) );
	return '' !== $label ? $label : ( is_main_site() ? 'AstraVita' : wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) );
}

/**
 * Steps from the front page to this one: array( array( label, address ), … ). The page itself is not in it.
 *
 * @param int $id Post or page, 0 on archives and search.
 * @return array
 */
function astravita_trail( $id = 0 ) {
	if ( is_front_page() ) {
		return array();
	}
	$steps = array();
	if ( $id ) {
		foreach ( array_reverse( get_post_ancestors( $id ) ) as $parent ) {
			$steps[] = array( get_the_title( $parent ), get_permalink( $parent ) );
		}
		if ( 'post' === get_post_type( $id ) ) {
			$news  = (int) get_option( 'page_for_posts' );
			$cats  = get_the_category( $id );
			$steps = $news ? array( array( get_the_title( $news ), get_permalink( $news ) ) ) : array();
			if ( $cats && (int) get_option( 'default_category' ) !== $cats[0]->term_id ) {
				$steps[] = array( $cats[0]->name, get_category_link( $cats[0] ) );
			}
		}
	}
	$steps = (array) apply_filters( 'astravita_trail', $steps, $id );
	if ( ! $steps ) {
		return array();
	}
	array_unshift( $steps, array( astravita_home_label(), home_url( '/' ) ) );
	return $steps;
}

/**
 * Title of the screen: the page's own, or the one a plugin gives, such as "Make a vote".
 *
 * @param int $id Post or page.
 * @return string
 */
function astravita_screen_title( $id ) {
	return (string) apply_filters( 'astravita_screen_title', get_the_title( $id ), $id );
}

/**
 * Width of inner pages, in pixels.
 *
 * @param mixed $v Value.
 * @return int
 */
function astravita_page_width( $v ) {
	return min( 2400, max( 900, (int) $v ? (int) $v : 1600 ) );
}

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_add_inline_style( 'astravita', ':root{--page-wrap:' . astravita_page_width( get_theme_mod( 'astravita_page_width', 1600 ) ) . 'px}' );
	},
	40
);

add_action(
	'customize_register',
	function ( $c ) {
		$c->add_setting( 'astravita_home_label', array( 'default' => '', 'sanitize_callback' => 'sanitize_text_field' ) );
		$c->add_control(
			'astravita_home_label',
			array(
				'section'     => 'astravita',
				'priority'    => 4,
				'type'        => 'text',
				'label'       => __( 'First link of the path above page titles', 'astravita' ),
				'description' => __( 'It leads to the front page. Empty: AstraVita.', 'astravita' ),
				'input_attrs' => array( 'placeholder' => 'AstraVita' ),
			)
		);
		$c->add_setting( 'astravita_page_width', array( 'default' => 1600, 'sanitize_callback' => 'astravita_page_width' ) );
		$c->add_control(
			'astravita_page_width',
			array(
				'section'     => 'astravita',
				'priority'    => 5,
				'type'        => 'number',
				'label'       => __( 'Width of inner pages, in pixels', 'astravita' ),
				'description' => __( 'A bigger number leaves less empty space at the sides. The landing page keeps its own width.', 'astravita' ),
				'input_attrs' => array( 'min' => 900, 'max' => 2400, 'step' => 20 ),
			)
		);
	},
	20
);
