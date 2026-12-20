<?php
/**
 * Primary menu tweaks: the logged-in member's own BuddyPress links (Profile, Activity,
 * Notifications, Settings …) are grouped under one "My account" item, so the menu stays
 * on one line. Directory links (Members, Activity) stay where they are.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Is this menu item one of the logged-in member's own links?
 *
 * @param object $item       Menu item.
 * @param string $member_url The member's profile address.
 * @return bool
 */
function astravita_is_member_link( $item, $member_url ) {
	$classes = is_array( $item->classes ) ? $item->classes : array();
	if ( in_array( 'bp-menu', $classes, true ) && ! in_array( 'bp-logout-nav', $classes, true ) ) {
		return true;
	}
	return $member_url && 0 === strpos( trailingslashit( $item->url ), $member_url );
}

/**
 * Group the member's links under "My account".
 *
 * @param array    $items Menu items.
 * @param stdClass $args  wp_nav_menu() arguments.
 * @return array
 */
function astravita_group_member_links( $items, $args ) {
	if ( empty( $args->theme_location ) || 'primary' !== $args->theme_location || ! is_user_logged_in() ) {
		return $items;
	}
	$user       = wp_get_current_user();
	$member_url = function_exists( 'bp_members_get_user_url' ) ? trailingslashit( bp_members_get_user_url( $user->ID ) ) : '';

	$mine = array();
	foreach ( $items as $item ) {
		if ( 0 === (int) $item->menu_item_parent && astravita_is_member_link( $item, $member_url ) ) {
			$mine[] = $item;
		}
	}
	if ( count( $mine ) < 2 ) {
		return $items;
	}

	$parent_id                = 987654321;
	$parent                   = new stdClass();
	$parent->ID               = $parent_id;
	$parent->db_id            = $parent_id;
	$parent->menu_item_parent = 0;
	$parent->object_id        = $parent_id;
	$parent->object           = 'custom';
	$parent->type             = 'custom';
	$parent->type_label       = '';
	$parent->title            = get_avatar( $user->ID, 24, '', '', array( 'class' => 'av-avatar' ) ) . '<span>' . esc_html__( 'My account', 'astravita' ) . '</span>';
	$parent->url              = $member_url ? $member_url : get_edit_profile_url( $user->ID );
	$parent->target           = '';
	$parent->attr_title       = '';
	$parent->description      = '';
	$parent->xfn              = '';
	$parent->status           = 'publish';
	$parent->post_parent      = 0;
	$parent->classes          = array( 'menu-item', 'menu-item-has-children', 'av-account' );
	$parent->current          = false;
	$parent->current_item_ancestor = false;
	$parent->current_item_parent   = false;

	$out      = array();
	$inserted = false;
	foreach ( $items as $item ) {
		if ( in_array( $item, $mine, true ) ) {
			if ( ! $inserted ) {
				$out[]    = $parent;
				$inserted = true;
			}
			$item->menu_item_parent = $parent_id;
			if ( ! empty( $item->current ) ) {
				$parent->classes[] = 'current-menu-ancestor';
			}
		}
		$out[] = $item;
	}
	// Children right after their parent, in their original order.
	$top      = array_values( array_filter( $out, fn( $i ) => ! in_array( $i, $mine, true ) ) );
	$position = array_search( $parent, $top, true );
	array_splice( $top, $position + 1, 0, $mine );
	foreach ( $top as $n => $item ) {
		$item->menu_order = $n + 1;
	}
	return $top;
}
add_filter( 'wp_nav_menu_objects', 'astravita_group_member_links', 10, 2 );
