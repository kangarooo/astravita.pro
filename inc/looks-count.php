<?php
/**
 * Which looks people like: how many times each was tried, and how many times somebody stayed with it.
 * One number per look and month. Nothing about the person is saved. Shown in Appearance → Looks people like.
 *
 * @package astravita
 */

add_action(
	'rest_api_init',
	static function () {
		register_rest_route(
			'astravita/v1',
			'/look',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => 'astravita_look_count',
			)
		);
	}
);

/**
 * Adds one to the numbers. The same browser counts once in ten minutes.
 *
 * @param WP_REST_Request $r tried: list of looks, kept: one look.
 * @return WP_REST_Response
 */
function astravita_look_count( $r ) {
	global $wpdb;
	$out  = new WP_REST_Response( null, 204 );
	$all  = array_keys( astravita_looks() );
	$seen = 'astravita_look_' . substr( wp_hash( ( $_SERVER['REMOTE_ADDR'] ?? '' ) . ( $_SERVER['HTTP_USER_AGENT'] ?? '' ) . gmdate( 'Y-m-d' ) ), 0, 20 ); // phpcs:ignore -- hashed, kept for ten minutes.
	if ( ! is_array( $r['tried'] ) || get_transient( $seen ) ) {
		return $out;
	}
	set_transient( $seen, 1, 10 * MINUTE_IN_SECONDS );
	$add = array_map( static fn( $l ) => "tried_$l", array_intersect( $all, array_filter( $r['tried'], 'is_string' ) ) );
	if ( in_array( $r['kept'], $all, true ) ) {
		$add[] = 'kept_' . $r['kept'];
	}
	foreach ( $add as $key ) { // In the database itself, so two visitors at once are both counted.
		$wpdb->query( $wpdb->prepare( "INSERT INTO $wpdb->options (option_name, option_value, autoload) VALUES (%s, '1', 'off') ON DUPLICATE KEY UPDATE option_value = option_value + 1", 'astravita_looks_' . gmdate( 'Y-m' ) . "_$key" ) ); // phpcs:ignore WordPress.DB
	}
	return $out;
}

/**
 * The numbers: look => array( tried, kept ), of one month or of all.
 *
 * @param string $month Such as 2027-01, or '' for all.
 * @return array
 */
function astravita_look_numbers( $month = '' ) {
	global $wpdb;
	$out  = array_fill_keys( array_keys( astravita_looks() ), array( 'tried' => 0, 'kept' => 0 ) );
	$rows = $wpdb->get_results( $wpdb->prepare( "SELECT option_name AS n, option_value AS v FROM $wpdb->options WHERE option_name LIKE %s", $wpdb->esc_like( 'astravita_looks_' . $month ) . '%' ) ); // phpcs:ignore WordPress.DB
	foreach ( $rows as $row ) {
		if ( preg_match( '/^astravita_looks_\d{4}-\d\d_(tried|kept)_([a-z]+)$/', $row->n, $m ) && isset( $out[ $m[2] ] ) ) {
			$out[ $m[2] ][ $m[1] ] += (int) $row->v;
		}
	}
	uasort( $out, static fn( $a, $b ) => $b['kept'] <=> $a['kept'] );
	return $out;
}

add_action(
	'admin_menu',
	static function () {
		add_theme_page( __( 'Looks people like', 'astravita' ), __( 'Looks people like', 'astravita' ), 'edit_theme_options', 'astravita-looks', 'astravita_look_page' );
	}
);

/** The page in Appearance. */
function astravita_look_page() {
	echo '<div class="wrap"><h1>' . esc_html__( 'Looks people like', 'astravita' ) . '</h1><p>' . esc_html__( 'Tried: somebody changed to this look. Stayed: it was the last one, and they kept it for at least 20 seconds or until they left the page. Only numbers are saved, nothing about the person.', 'astravita' ) . '</p>';
	foreach ( array( gmdate( 'Y-m' ) => __( 'This month', 'astravita' ), '' => __( 'All time', 'astravita' ) ) as $month => $title ) {
		echo '<h2>' . esc_html( $title ) . '</h2><table class="widefat striped" style="max-width:40rem"><thead><tr><th>' . esc_html__( 'Look', 'astravita' ) . '</th><th>' . esc_html__( 'Tried', 'astravita' ) . '</th><th>' . esc_html__( 'Stayed', 'astravita' ) . '</th><th>' . esc_html__( 'Stayed after trying', 'astravita' ) . '</th></tr></thead><tbody>';
		foreach ( astravita_look_numbers( (string) $month ) as $look => $n ) {
			echo '<tr><td>' . esc_html( astravita_looks()[ $look ] ) . '</td><td>' . (int) $n['tried'] . '</td><td>' . (int) $n['kept'] . '</td><td>' . ( $n['tried'] ? (int) round( 100 * min( 1, $n['kept'] / $n['tried'] ) ) . '%' : '–' ) . '</td></tr>';
		}
		echo '</tbody></table>';
	}
	echo '</div>';
}
