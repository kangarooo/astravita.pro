<?php
/**
 * One frame for every inner page, the same as people know from social networks:
 *
 *   left    places             the AstraVita bar plugin draws them
 *   middle  title, the page    template-parts/page-hero.php and the page itself
 *   right   where to go next   template-parts/frame-side.php; on narrow screens it comes under the page
 *
 * Every link stands once: places on the left, log in, join and share in the bar on top, about and contact at the end
 * of the right column. Only the front page and the login page have the big footer.
 *
 * Another plugin can change what goes well with a page:
 *     add_filter( 'astravita_next', fn( $slugs, $section ) => array( 'events', 'needs' ), 10, 2 );
 *     add_filter( 'astravita_next_places', fn( $all ) => $all + array( 'my-page' => array( 'Name', 'One line' ) ) );
 *
 * @package astravita
 */

/**
 * Whether this page stands in the frame.
 *
 * @return bool
 */
function astravita_framed() {
	return did_action( 'wp' ) && ! is_front_page() && ! is_404() && ! astravita_is_signup() && ! astravita_is_kid();
}

/**
 * Children have their own small world: no links out of it.
 *
 * @return bool
 */
function astravita_is_kid() {
	return class_exists( 'AVID_Kids' ) && AVID_Kids::is_kid();
}

/**
 * Whether the page was made with Elementor. Its sections are made for a wide page, so the right column goes under it.
 *
 * @param int $id Page.
 * @return bool
 */
function astravita_is_elementor( $id ) {
	$doc = class_exists( '\Elementor\Plugin' ) ? \Elementor\Plugin::$instance->documents->get( $id ) : null;
	return $doc && $doc->is_built_with_elementor();
}

/**
 * Opens the frame, before the title.
 *
 * @param bool $wide The right column goes under the page.
 */
function astravita_frame_open( $wide = false ) {
	if ( astravita_framed() ) {
		echo '<div class="frame' . ( $wide ? ' frame--wide' : '' ) . '"><div class="frame-in"><div class="frame-main">';
	}
}

/**
 * Closes it, with the right column.
 */
function astravita_frame_close() {
	if ( astravita_framed() ) {
		echo '</div>';
		get_template_part( 'template-parts/frame-side' );
		echo '</div></div>';
	}
}

/**
 * First part of the address: "voice" for /voice/ and for every vote in it.
 *
 * @return string
 */
function astravita_section() {
	global $wp;
	return sanitize_title( (string) strtok( (string) ( $wp->request ?? '' ), '/' ) );
}

/**
 * Places a page can lead to: slug => name, one line.
 *
 * @return array
 */
function astravita_places_all() {
	return (array) apply_filters(
		'astravita_next_places',
		array(
			'activity'    => array( __( 'Activity', 'astravita' ), __( 'What members are writing now', 'astravita' ) ),
			'members'     => array( __( 'Members', 'astravita' ), __( 'Find people you know', 'astravita' ) ),
			'groups'      => array( __( 'Groups', 'astravita' ), __( 'People with the same interest', 'astravita' ) ),
			'pages'       => array( __( 'Pages', 'astravita' ), __( 'Projects, parties, NGOs and businesses', 'astravita' ) ),
			'create-page' => array( __( 'Create your page', 'astravita' ), __( 'For yourself, a group or a business', 'astravita' ) ),
			'links'       => array( __( 'Link pages', 'astravita' ), __( 'All your links under one address', 'astravita' ) ),
			'websites'    => array( __( 'Websites', 'astravita' ), __( 'Your own name.astravita.pro', 'astravita' ) ),
			'talents'     => array( __( 'Talents', 'astravita' ), __( 'People for films, photos and stage', 'astravita' ) ),
			'meetzy'      => array( __( 'Meetzy', 'astravita' ), __( 'Get to know somebody through a game', 'astravita' ) ),
			'projects'    => array( __( 'Projects', 'astravita' ), __( 'Turn an idea into steps', 'astravita' ) ),
			'later'       => array( __( 'Later', 'astravita' ), __( 'Empty your head, then do one small thing', 'astravita' ) ),
			'resolutions' => array( __( 'New Year resolutions', 'astravita' ), __( 'Decide something, alone or with friends', 'astravita' ) ),
			'medals'      => array( __( 'Medals', 'astravita' ), __( 'Quests, and what they bring', 'astravita' ) ),
			'voice'       => array( __( 'Have your say', 'astravita' ), __( 'Votes, polls and nominations', 'astravita' ) ),
			'contests'    => array( __( 'Contests', 'astravita' ), __( 'Enter one, or choose a winner', 'astravita' ) ),
			'events'      => array( __( 'Events', 'astravita' ), __( 'Where to go this week', 'astravita' ) ),
			'theatre'     => array( __( 'Theatre', 'astravita' ), __( 'Life in short plays', 'astravita' ) ),
			'listings'    => array( __( 'Market', 'astravita' ), __( 'Buy, sell, rent and find', 'astravita' ) ),
			'needs'       => array( __( 'Needs', 'astravita' ), __( 'Ask for help, or give it', 'astravita' ) ),
			'ask-people'  => array( __( 'Ask people', 'astravita' ), __( 'Talk to strangers with a poll in hand', 'astravita' ) ),
			'check'       => array( __( 'Is this really AstraVita?', 'astravita' ), __( 'Check an address before you trust it', 'astravita' ) ),
			'invite'      => array( __( 'Invite', 'astravita' ), __( 'Your code for friends', 'astravita' ) ),
			'about'       => array( __( 'About', 'astravita' ), '' ),
			'contact'     => array( __( 'Contact', 'astravita' ), '' ),
		)
	);
}

/**
 * The places that exist on this site, with their addresses. Looked up once a day, so a page view asks the database nothing.
 *
 * @return array slug => address
 */
function astravita_places_urls() {
	$all  = array_keys( astravita_places_all() );
	$have = get_option( 'astravita_places' ); // Autoloaded with the other settings.
	$key  = md5( implode( ',', $all ) . home_url() );
	if ( is_array( $have ) && ( $have['key'] ?? '' ) === $key && ( $have['time'] ?? 0 ) > time() - DAY_IN_SECONDS ) {
		return $have['urls'];
	}
	$urls  = array();
	$found = get_posts(
		array(
			'post_type'        => array( 'page', 'buddypress' ), // BuddyPress keeps its own pages apart.
			'post_status'      => 'publish',
			'post_name__in'    => $all,
			'post_parent'      => 0,
			'numberposts'      => 100,
			'suppress_filters' => false,
		)
	);
	foreach ( $found as $p ) {
		if ( ! $p->post_password ) {
			$urls[ $p->post_name ] = 'page' === $p->post_type ? get_permalink( $p ) : home_url( user_trailingslashit( $p->post_name ) );
		}
	}
	update_option( 'astravita_places', array( 'key' => $key, 'time' => time(), 'urls' => $urls ), true );
	return $urls;
}

/**
 * A page was made, renamed or removed: look again.
 *
 * @param int     $id   Post.
 * @param WP_Post $post Post.
 */
function astravita_places_forget( $id, $post = null ) {
	$post = $post ? $post : get_post( $id );
	if ( $post && in_array( $post->post_type, array( 'page', 'buddypress' ), true ) ) {
		delete_option( 'astravita_places' );
	}
}
add_action( 'save_post', 'astravita_places_forget', 10, 2 );
add_action( 'trashed_post', 'astravita_places_forget' );
add_action( 'before_delete_post', 'astravita_places_forget' );

/**
 * Up to three places that go well with this one and are not in the menu on the left: array( array( name, line, address ), … ).
 *
 * @return array
 */
function astravita_next() {
	$map     = array(
		'activity'    => 'ask-people,resolutions,create-page',
		'members'     => 'invite,ask-people,create-page',
		'groups'      => 'resolutions,create-page,invite',
		'pages'       => 'create-page,ask-people,later',
		'create-page' => 'invite,ask-people,later',
		'links'       => 'create-page,invite,ask-people',
		'websites'    => 'create-page,later,invite',
		'talents'     => 'create-page,ask-people,resolutions',
		'meetzy'      => 'ask-people,invite,resolutions',
		'projects'    => 'later,resolutions,ask-people',
		'later'       => 'resolutions,projects,medals',
		'resolutions' => 'later,invite,medals',
		'medals'      => 'resolutions,later,invite',
		'voice'       => 'ask-people,create-page,invite',
		'contests'    => 'ask-people,create-page,invite',
		'events'      => 'invite,ask-people,resolutions',
		'theatre'     => 'resolutions,later,ask-people',
		'listings'    => 'create-page,ask-people,later',
		'needs'       => 'later,ask-people,create-page',
		'ask-people'  => 'later,invite,voice',
		'check'       => 'invite,ask-people,later',
		'invite'      => 'resolutions,ask-people,create-page',
		'about'       => 'ask-people,later,resolutions',
		'contact'     => 'ask-people,later,create-page',
	);
	$section = astravita_section();
	$slugs   = (array) apply_filters( 'astravita_next', explode( ',', $map[ $section ] ?? 'later,resolutions,ask-people' ), $section );
	$all     = astravita_places_all();
	$urls    = astravita_places_urls();
	$out     = array();
	$left    = is_callable( array( 'AVTP_Sides', 'left_urls' ) ) ? array_map( 'untrailingslashit', AVTP_Sides::left_urls() ) : array();
	foreach ( array_unique( $slugs ) as $slug ) {
		if ( count( $out ) < 3 && $slug !== $section && isset( $urls[ $slug ], $all[ $slug ] ) && ! in_array( untrailingslashit( $urls[ $slug ] ), $left, true ) ) {
			$out[] = array( $all[ $slug ][0], $all[ $slug ][1], $urls[ $slug ] );
		}
	}
	return $out;
}

/**
 * The end of the right column: what other sites keep in a footer.
 *
 * @return array name => address
 */
function astravita_small_links() {
	$urls = astravita_places_urls();
	$all  = astravita_places_all();
	$out  = array();
	foreach ( array( 'about', 'contact', 'check' ) as $slug ) {
		if ( isset( $urls[ $slug ] ) && astravita_section() !== $slug ) {
			$out[ $all[ $slug ][0] ] = $urls[ $slug ];
		}
	}
	$privacy = get_privacy_policy_url();
	if ( $privacy ) {
		$out[ __( 'Privacy', 'astravita' ) ] = $privacy;
	}
	foreach ( array( 'Facebook', 'Instagram', 'TikTok' ) as $name ) {
		$url = (string) astravita_opt( 'astravita_' . strtolower( $name ) );
		if ( $url ) {
			$out[ $name ] = $url;
		}
	}
	return $out;
}

/**
 * Files of the frame.
 */
function astravita_frame_assets() {
	if ( ! astravita_framed() ) {
		return;
	}
	$uri = get_template_directory_uri();
	wp_enqueue_style( 'astravita-frame', $uri . '/assets/css/frame.css', array( 'astravita', 'astravita-kit' ), ASTRAVITA_VERSION );
	$feed = (string) apply_filters( 'astravita_wall_feed', '' ); // The same list as on the front page wall, which waits in a cache.
	if ( $feed ) {
		wp_enqueue_script( 'astravita-frame', $uri . '/assets/js/frame.js', array(), ASTRAVITA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
}
add_action( 'wp_enqueue_scripts', 'astravita_frame_assets', 30 );
