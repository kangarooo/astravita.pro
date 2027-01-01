<?php
/**
 * BuddyPress in this theme: one cover for everybody.
 *
 * A profile, a group and a page have a cover of the same form (3:1, kept as 1500 × 500 px). BuddyPress would print its
 * own sizes into every page, other ones for members than for groups; here only the picture itself is printed, and
 * assets/css/social.css does the rest.
 *
 * @package astravita
 */

/**
 * Size of a cover, and who prints it.
 *
 * @param array $s Settings.
 * @return array
 */
function astravita_cover_settings( $s ) {
	$s['width']    = 1500;
	$s['height']   = 500;
	$s['callback'] = 'astravita_cover_css';
	return $s;
}
add_filter( 'bp_before_members_cover_image_settings_parse_args', 'astravita_cover_settings', 20 );
add_filter( 'bp_before_groups_cover_image_settings_parse_args', 'astravita_cover_settings', 20 );

/**
 * The chosen picture.
 *
 * @param array $p Given by BuddyPress.
 * @return string
 */
function astravita_cover_css( $p = array() ) {
	$url = isset( $p['cover_image'] ) ? esc_url_raw( $p['cover_image'] ) : '';
	return $url ? '#buddypress #header-cover-image.header-cover-image,#buddypress #header-cover-image{background-image:url("' . str_replace( array( '"', '\\', ')' ), '', $url ) . '")!important}' : '';
}

/**
 * Cover of a page of AstraVita Pages: its picture, or the colours of the look.
 */
function astravita_page_cover() {
	if ( is_singular( 'avpg_page' ) ) {
		$url = get_the_post_thumbnail_url( get_queried_object_id(), 'full' );
		echo '<div class="cover own-look"' . ( $url ? ' style="background-image:url(' . esc_url( $url ) . ')"' : '' ) . '></div>';
	}
}

/**
 * The feed is never kept by a page cache: a member must not get the page of a visitor, which has no place to write.
 */
function astravita_feed_fresh() {
	if ( function_exists( 'bp_is_activity_directory' ) && bp_is_activity_directory() ) {
		defined( 'DONOTCACHEPAGE' ) || define( 'DONOTCACHEPAGE', true );
		do_action( 'litespeed_control_set_nocache', 'astravita feed' );
		nocache_headers();
	}
}
add_action( 'template_redirect', 'astravita_feed_fresh', 1 );
