<?php
/**
 * Theme pages: links that never 404, and the starter pages the theme links to.
 *
 * The starter pages (inc/starter-pages.json, built by tools/build_wxr.py) are created on theme
 * activation, or with the button in the admin notice, when a page with that address or title
 * is missing. Existing pages are never changed. Permalinks are flushed afterwards, so the new
 * addresses work at once.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Address of a published page, or the fallback when it is missing or not published.
 *
 * @param string $path     Page path, e.g. 'contact' or 'projects/smart-food'.
 * @param string $fallback Address to use instead, e.g. an anchor on the home page.
 * @return string
 */
function astravita_page_link( $path, $fallback = '' ) {
	static $cache = array();
	if ( ! isset( $cache[ $path ] ) ) {
		$page             = get_page_by_path( $path );
		$cache[ $path ] = ( $page && 'publish' === $page->post_status ) ? get_permalink( $page ) : '';
	}
	if ( '' !== $cache[ $path ] ) {
		return $cache[ $path ];
	}
	return '' !== $fallback ? $fallback : home_url( '/' );
}

/**
 * Starter pages from inc/starter-pages.json.
 *
 * @return array
 */
function astravita_starter_pages() {
	$file = get_template_directory() . '/inc/starter-pages.json';
	if ( ! is_readable( $file ) ) {
		return array();
	}
	$pages = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	return is_array( $pages ) ? apply_filters( 'astravita_starter_pages', $pages ) : array();
}

/**
 * Existing page for a starter page: same address, or same title at the same level.
 *
 * @param array $page      Starter page.
 * @param int   $parent_id Parent page ID.
 * @return WP_Post|null
 */
function astravita_find_page( $page, $parent_id ) {
	$path  = ( $page['parent'] ? $page['parent'] . '/' : '' ) . $page['slug'];
	$found = get_page_by_path( $path );
	if ( $found ) {
		return $found;
	}
	$same = get_posts(
		array(
			'post_type'      => 'page',
			'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'title'          => $page['title'],
			'post_parent'    => $parent_id,
			'posts_per_page' => 1,
		)
	);
	return $same ? $same[0] : null;
}

/**
 * Pages that are missing (would be created) and pages that exist but are not published.
 *
 * @return array { missing: string[], unpublished: WP_Post[] }
 */
function astravita_pages_status() {
	$missing     = array();
	$unpublished = array();
	$ids         = array();
	foreach ( astravita_starter_pages() as $page ) {
		$parent_id = $page['parent'] && isset( $ids[ $page['parent'] ] ) ? $ids[ $page['parent'] ] : 0;
		$found     = astravita_find_page( $page, $parent_id );
		if ( ! $found ) {
			$missing[] = $page['title'];
			continue;
		}
		$ids[ $page['slug'] ] = $found->ID;
		if ( 'publish' !== $found->post_status ) {
			$unpublished[] = $found;
		}
	}
	return array(
		'missing'     => $missing,
		'unpublished' => $unpublished,
	);
}

/**
 * Create the missing starter pages (published), then flush permalinks.
 *
 * @return string[] Titles of the pages created.
 */
function astravita_create_pages() {
	$created = array();
	$ids     = array();
	foreach ( astravita_starter_pages() as $page ) {
		$parent_id = $page['parent'] && isset( $ids[ $page['parent'] ] ) ? $ids[ $page['parent'] ] : 0;
		$found     = astravita_find_page( $page, $parent_id );
		if ( $found ) {
			$ids[ $page['slug'] ] = $found->ID;
			continue;
		}
		$content = $page['content'];
		$privacy = get_privacy_policy_url();
		if ( $privacy ) {
			$content = str_replace( 'href="/privacy-policy/"', 'href="' . esc_url( $privacy ) . '"', $content );
		}
		$content = str_replace( 'href="/', 'href="' . esc_url( home_url( '/' ) ), $content );
		$id      = wp_insert_post(
			array(
				'post_type'      => 'page',
				'post_status'    => 'publish',
				'post_title'     => $page['title'],
				'post_name'      => $page['slug'],
				'post_parent'    => $parent_id,
				'menu_order'     => (int) $page['menu_order'],
				'post_content'   => $content,
				'comment_status' => 'closed',
			),
			true
		);
		if ( ! is_wp_error( $id ) ) {
			$ids[ $page['slug'] ] = $id;
			$created[]            = $page['title'];
		}
	}
	flush_rewrite_rules();
	return $created;
}

/**
 * On theme activation: create missing pages.
 */
function astravita_pages_on_activation() {
	if ( current_user_can( 'publish_pages' ) ) {
		set_transient( 'astravita_pages_created', astravita_create_pages(), 300 );
	} else {
		flush_rewrite_rules();
	}
}
add_action( 'after_switch_theme', 'astravita_pages_on_activation' );

/**
 * Admin button: create missing pages.
 */
function astravita_pages_action() {
	if ( ! current_user_can( 'publish_pages' ) ) {
		wp_die( esc_html__( 'You cannot create pages.', 'astravita' ) );
	}
	check_admin_referer( 'astravita_create_pages' );
	set_transient( 'astravita_pages_created', astravita_create_pages(), 300 );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=page' ) );
	exit;
}
add_action( 'admin_post_astravita_create_pages', 'astravita_pages_action' );

/**
 * Admin notice on the dashboard, Pages and Themes screens.
 */
function astravita_pages_notice() {
	if ( ! current_user_can( 'publish_pages' ) ) {
		return;
	}
	$screen = get_current_screen();
	if ( ! $screen || ! in_array( $screen->id, array( 'dashboard', 'edit-page', 'themes' ), true ) ) {
		return;
	}
	$created = get_transient( 'astravita_pages_created' );
	if ( false !== $created ) {
		delete_transient( 'astravita_pages_created' );
		echo '<div class="notice notice-success is-dismissible"><p>';
		echo $created
			? esc_html( sprintf( /* translators: %s: page titles */ __( 'Astra Vita created these pages: %s. Permalinks were refreshed.', 'astravita' ), implode( ', ', $created ) ) )
			: esc_html__( 'Astra Vita: all theme pages already exist. Permalinks were refreshed.', 'astravita' );
		echo '</p></div>';
	}
	$status = astravita_pages_status();
	if ( $status['missing'] ) {
		$url = wp_nonce_url( admin_url( 'admin-post.php?action=astravita_create_pages' ), 'astravita_create_pages' );
		echo '<div class="notice notice-warning"><p>';
		echo esc_html( sprintf( /* translators: %s: page titles */ __( 'Astra Vita links to pages this site does not have yet: %s.', 'astravita' ), implode( ', ', $status['missing'] ) ) );
		echo ' <a class="button button-primary" href="' . esc_url( $url ) . '">' . esc_html__( 'Create missing pages', 'astravita' ) . '</a></p></div>';
	}
	if ( $status['unpublished'] ) {
		$links = array();
		foreach ( $status['unpublished'] as $post ) {
			$links[] = '<a href="' . esc_url( get_edit_post_link( $post->ID ) ) . '">' . esc_html( get_the_title( $post ) ) . '</a> (' . esc_html( $post->post_status ) . ')';
		}
		echo '<div class="notice notice-info"><p>';
		echo esc_html__( 'Astra Vita: these pages exist but are not published, so visitors cannot open them:', 'astravita' ) . ' ' . wp_kses_post( implode( ', ', $links ) );
		echo '</p></div>';
	}
}
add_action( 'admin_notices', 'astravita_pages_notice' );

/**
 * Is this the Projects page?
 *
 * @return bool
 */
function astravita_is_projects_page() {
	return is_page() && 'projects' === get_post_field( 'post_name', get_queried_object_id() ) && 0 === (int) wp_get_post_parent_id( get_queried_object_id() );
}

/**
 * Projects page always lists every project from the theme.
 *
 * An Elementor page with its own list (the section with id "full-project-matrix", as the
 * Hostinger AI page has) gets the theme grid in that place, and its old list is hidden.
 * Other content gets the grid at the end, unless it already names every project.
 *
 * @param string $content Page content.
 * @return string
 */
function astravita_projects_page_grid( $content ) {
	static $done = false;
	if ( $done || ! astravita_is_projects_page() || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	ob_start();
	get_template_part( 'template-parts/projects-grid', null, array( 'id' => 'all-projects' ) );
	$grid = ob_get_clean();

	$marker = strpos( $content, 'id="full-project-matrix"' );
	if ( false !== $marker ) {
		$start = strrpos( substr( $content, 0, $marker ), '<div' );
		if ( false !== $start ) {
			$done = true;
			return substr( $content, 0, $start ) . $grid . substr( $content, $start );
		}
	}
	foreach ( astravita_projects() as $project ) {
		if ( false === strpos( wp_strip_all_tags( $content ), $project['title'] ) ) {
			$done = true;
			return $content . $grid;
		}
	}
	return $content;
}
add_filter( 'the_content', 'astravita_projects_page_grid', 20 );

/**
 * Old project addresses from the Hostinger AI pages go to the theme's project pages.
 */
function astravita_old_project_redirects() {
	if ( ! is_404() ) {
		return;
	}
	$old  = array(
		'projects/life-game' => 'projects/life-game-projectsphere',
		'projects/linux'     => 'projects/astra-vita-linux',
		'projects/civic'     => 'projects/civic-ngos',
		'projects/news'      => 'projects/news-media',
	);
	$path = trim( (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH ), '/' ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
	$home = trim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
	if ( $home && 0 === strpos( $path, $home . '/' ) ) {
		$path = substr( $path, strlen( $home ) + 1 );
	}
	if ( isset( $old[ $path ] ) ) {
		$url = astravita_page_link( $old[ $path ], '' );
		if ( $url && home_url( '/' ) !== $url ) {
			wp_safe_redirect( $url, 301 );
			exit;
		}
	}
}
add_action( 'template_redirect', 'astravita_old_project_redirects' );
