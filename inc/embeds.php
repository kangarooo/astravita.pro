<?php
/**
 * Links to social posts become the posts themselves, everywhere: articles, pages, votes and BuddyPress posts.
 *
 * Paste a link alone on its line. Embeds are plain frames of the network's own embed page, so no
 * network's script runs on our pages. WordPress itself has no Facebook, Instagram or Threads.
 *
 * For plugins (check function_exists first):
 *     astravita_embed( $url )      what to show for a link, or null; asks no other server
 *     astravita_embed_find( $url ) the same, but first follows short links
 *
 * @package astravita
 */

/**
 * What to show for a link.
 *
 * @param string $url Address of a post or video.
 * @param string $ref Bluesky only: the author's DID.
 * @return array{provider:string,label:string,src:string,height:int,ratio:string}|null
 */
function astravita_embed( $url, $ref = '' ) {
	$labels = array( 'youtube' => 'YouTube', 'x' => 'X', 'facebook' => 'Facebook', 'instagram' => 'Instagram', 'threads' => 'Threads', 'tiktok' => 'TikTok', 'bluesky' => 'Bluesky', 'reddit' => 'Reddit', 'linkedin' => 'LinkedIn', 'telegram' => 'Telegram', 'vimeo' => 'Vimeo', 'spotify' => 'Spotify' );
	$p      = wp_parse_url( $url );
	$host   = strtolower( preg_replace( '~^(www|m|mobile|web)\.~i', '', $p['host'] ?? '' ) );
	$path   = $p['path'] ?? '/';
	$query  = array();
	wp_parse_str( $p['query'] ?? '', $query );
	$is  = static fn( ...$hosts ) => in_array( $host, $hosts, true );
	$out = static fn( $provider, $src, $height, $ratio = '' ) => array( 'provider' => $provider, 'label' => $labels[ $provider ], 'src' => $src, 'height' => $height, 'ratio' => $ratio );

	if ( $is( 'youtube.com', 'youtu.be', 'music.youtube.com', 'youtube-nocookie.com' ) ) {
		$id = is_string( $query['v'] ?? null ) ? $query['v'] : '';
		if ( ! $id && preg_match( '~^/(?:shorts/|live/|embed/)?([\w-]{11})(?:/|$)~', $path, $m ) ) {
			$id = $m[1];
		}
		if ( preg_match( '~^[\w-]{11}$~', $id ) ) {
			$start = (int) ( $query['t'] ?? $query['start'] ?? 0 );
			return $out( 'youtube', "https://www.youtube-nocookie.com/embed/$id" . ( $start ? "?start=$start" : '' ), 315, str_starts_with( $path, '/shorts/' ) ? '9/16' : '16/9' );
		}
	}
	if ( $is( 'x.com', 'twitter.com' ) && preg_match( '~/status(?:es)?/(\d+)~', $path, $m ) ) {
		return $out( 'x', "https://platform.twitter.com/embed/Tweet.html?dnt=true&id={$m[1]}", 560 );
	}
	if ( $is( 'instagram.com' ) && preg_match( '~/(p|reel|reels|tv)/([\w-]+)~', $path, $m ) ) {
		$kind = 'reels' === $m[1] ? 'reel' : $m[1];
		return $out( 'instagram', "https://www.instagram.com/$kind/{$m[2]}/embed/captioned/", 680 );
	}
	if ( $is( 'threads.net', 'threads.com' ) && preg_match( '~^/(@[\w.]+)/post/([\w-]+)~', $path, $m ) ) {
		return $out( 'threads', "https://www.threads.net/{$m[1]}/post/{$m[2]}/embed", 560 );
	}
	if ( $is( 'tiktok.com' ) && preg_match( '~/(?:video|photo)/(\d+)~', $path, $m ) ) {
		return $out( 'tiktok', "https://www.tiktok.com/embed/v2/{$m[1]}", 740 );
	}
	if ( $is( 'facebook.com', 'fb.watch' ) && '/' !== $path ) {
		$reel  = (bool) preg_match( '~/(reel|share/r)/~', $path );
		$video = $reel || $is( 'fb.watch' ) || preg_match( '~/(videos|watch|share/v)(/|$)~', $path );
		$post  = $video || preg_match( '~/(posts|photos|photo|photo\.php|permalink|permalink\.php|story\.php|share|groups)(/|$)~', $path );
		if ( $post ) {
			return $out( 'facebook', 'https://www.facebook.com/plugins/' . ( $video ? 'video.php?show_text=false' : 'post.php?show_text=true' ) . '&width=500&href=' . rawurlencode( $url ), $video ? 300 : 600, $video ? ( $reel ? '9/16' : '16/9' ) : '' );
		}
	}
	if ( $is( 'bsky.app' ) && preg_match( '~^/profile/([^/]+)/post/(\w+)~', $path, $m ) ) {
		$did = str_starts_with( $m[1], 'did:' ) ? $m[1] : $ref;
		if ( preg_match( '~^did:[a-z]+:[\w.:%-]+$~', $did ) ) {
			return $out( 'bluesky', "https://embed.bsky.app/embed/$did/app.bsky.feed.post/{$m[2]}?id=av", 480 );
		}
	}
	if ( $is( 'reddit.com', 'old.reddit.com', 'new.reddit.com' ) && preg_match( '~^/(r|user)/[\w-]+/comments/\w+(/[^/]*(/\w+)?)?~', $path, $m ) ) {
		return $out( 'reddit', 'https://embed.reddit.com' . rtrim( $m[0], '/' ) . '/?embed=true', 420 );
	}
	if ( $is( 'linkedin.com' ) && ( preg_match( '~urn:li:(activity|share|ugcPost):(\d+)~', rawurldecode( $path ), $m ) || preg_match( '~-(activity|share|ugcPost)-(\d+)~', $path, $m ) ) ) {
		return $out( 'linkedin', "https://www.linkedin.com/embed/feed/update/urn:li:{$m[1]}:{$m[2]}", 600 );
	}
	if ( $is( 't.me', 'telegram.me' ) && preg_match( '~^/(?:s/)?(\w+)/(\d+)~', $path, $m ) && 'c' !== $m[1] ) {
		return $out( 'telegram', "https://t.me/{$m[1]}/{$m[2]}?embed=1", 420 );
	}
	if ( $is( 'vimeo.com' ) && preg_match( '~^/(\d+)~', $path, $m ) ) {
		return $out( 'vimeo', "https://player.vimeo.com/video/{$m[1]}?dnt=1", 315, '16/9' );
	}
	if ( $is( 'open.spotify.com' ) && preg_match( '~^/(?:intl-\w+/)?(track|album|episode|show|playlist)/(\w+)~', $path, $m ) ) {
		return $out( 'spotify', "https://open.spotify.com/embed/{$m[1]}/{$m[2]}", 232 );
	}
	return null;
}

/**
 * The same for short links (vm.tiktok.com, fb.watch, facebook.com/share, redd.it) and Bluesky names,
 * which need one question to that network. The answer is remembered for a month, a failure for an hour.
 *
 * @param string $url Address.
 * @return array|null As astravita_embed(), with the full address in 'url' and Bluesky's DID in 'ref'.
 */
function astravita_embed_find( $url ) {
	$short = preg_match( '~^https?://(?:(?:vm|vt)\.tiktok\.com/|(?:www\.)?tiktok\.com/t/|redd\.it/|(?:www\.)?reddit\.com/r/[^/]+/s/|(?:www\.|m\.)?facebook\.com/share/|fb\.watch/)~i', $url );
	$sky   = preg_match( '~^https?://bsky\.app/profile/([a-z0-9.-]+)/post/~i', $url, $m );
	$real  = $url;
	$ref   = '';
	if ( $short || $sky ) {
		$key  = 'av_embed_' . md5( $url );
		$kept = get_transient( $key );
		if ( ! is_array( $kept ) ) {
			$kept = array( $url, '' );
			$ok   = false;
			if ( $sky ) {
				$r       = wp_safe_remote_get( 'https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=' . rawurlencode( $m[1] ), array( 'timeout' => 5 ) );
				$kept[1] = sanitize_text_field( json_decode( (string) wp_remote_retrieve_body( $r ), true )['did'] ?? '' );
				$ok      = '' !== $kept[1];
			} else {
				$r     = wp_safe_remote_get( $url, array( 'timeout' => 5, 'redirection' => 5, 'limit_response_size' => 1024 ) );
				$final = is_wp_error( $r ) || empty( $r['http_response'] ) ? '' : (string) $r['http_response']->get_response_object()->url;
				if ( $final && $final !== $url && astravita_embed( $final ) ) {
					$kept[0] = esc_url_raw( str_contains( $final, 'facebook.com' ) ? $final : strtok( $final, '?' ) );
					$ok      = true;
				}
			}
			set_transient( $key, $kept, $ok ? MONTH_IN_SECONDS : HOUR_IN_SECONDS );
		}
		list( $real, $ref ) = $kept;
	}
	$e = astravita_embed( $real, $ref );
	return $e ? $e + array( 'url' => $real, 'ref' => $ref ) : null;
}

/**
 * A public BuddyPress post as a card. Posts of hidden groups and spam stay links.
 *
 * @param string $url Address.
 * @return string Empty when the link is not such a post.
 */
function astravita_embed_activity( $url ) {
	static $inside = false; // A post that links to itself.
	$p    = wp_parse_url( $url );
	$home = preg_replace( '~^www\.~', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	if ( $inside || ! function_exists( 'bp_activity_get_specific' ) || preg_replace( '~^www\.~', '', strtolower( $p['host'] ?? '' ) ) !== $home || ! preg_match( '~/activity/(?:p/)?(\d+)/?$~', $p['path'] ?? '', $m ) ) {
		return '';
	}
	$a = bp_activity_get_specific( array( 'activity_ids' => array( (int) $m[1] ), 'show_hidden' => false, 'spam' => 'ham_only' ) )['activities'][0] ?? null;
	if ( ! $a || ! empty( $a->hide_sitewide ) || ! empty( $a->is_spam ) || 'activity_comment' === $a->type ) {
		return '';
	}
	$inside = true;
	/** This filter is documented in BuddyPress: it cleans the text and embeds the links in it. */
	$text   = trim( (string) apply_filters_ref_array( 'bp_get_activity_content_body', array( $a->content, &$a ) ) );
	$inside = false;
	$who    = '' !== $text ? bp_core_get_user_displayname( $a->user_id ) : wp_strip_all_tags( $a->action );
	$when   = mysql2date( get_option( 'date_format' ), get_date_from_gmt( $a->date_recorded ) );
	return '<div class="av-post own-look sketch"><p class="av-post-by"><img src="' . esc_url( bp_core_fetch_avatar( array( 'item_id' => $a->user_id, 'type' => 'thumb', 'html' => false ) ) ) . '" alt="" width="40" height="40" loading="lazy"><span><b>' . esc_html( $who ) . '</b><small>' . esc_html( $when ) . '</small></span></p><div class="av-post-text">' . str_replace( array( "\r", "\n" ), ' ', $text ) . '</div><p class="av-post-go"><a href="' . esc_url( $url ) . '">' . esc_html__( 'Open the post', 'astravita' ) . '</a></p></div>';
}

/**
 * The finished embed: the frame and a link to the original, for posts that are private or blocked.
 *
 * @param string $url Address.
 * @return string Empty when the link is not a post we know.
 */
function astravita_embed_html( $url ) {
	$own = astravita_embed_activity( $url );
	$e   = '' === $own ? astravita_embed_find( $url ) : null;
	if ( ! $e ) {
		return $own;
	}
	return sprintf(
		'<figure class="av-embed av-embed--%1$s"%2$s><iframe src="%3$s" title="%4$s" height="%5$d" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write; web-share" allowfullscreen sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation"></iframe><figcaption><a href="%6$s" target="_blank" rel="noopener nofollow ugc">%7$s</a></figcaption></figure>',
		esc_attr( $e['provider'] ),
		$e['ratio'] ? ' style="--ratio:' . esc_attr( $e['ratio'] ) . '"' : '',
		esc_url( $e['src'] ),
		/* translators: %s: name of a social network */
		esc_attr( sprintf( __( 'Post on %s', 'astravita' ), $e['label'] ) ),
		(int) $e['height'],
		esc_url( $url ),
		/* translators: %s: name of a social network */
		esc_html( sprintf( __( 'Open on %s', 'astravita' ), $e['label'] ) )
	);
}

/**
 * WordPress asks here before its own embeds. BuddyPress uses the same list.
 */
function astravita_embed_register() {
	$home  = preg_quote( (string) preg_replace( '~^www\.~', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ), '~' );
	$hosts = 'youtube\.com|youtu\.be|youtube-nocookie\.com|x\.com|twitter\.com|instagram\.com|threads\.net|threads\.com|tiktok\.com|facebook\.com|fb\.watch|bsky\.app|reddit\.com|redd\.it|linkedin\.com|t\.me|telegram\.me|vimeo\.com|open\.spotify\.com';
	wp_embed_register_handler( 'astravita', "~^https?://(?:(?:[\w-]+\.)*(?:$hosts)/|(?:www\.)?$home(?::\d+)?/.*activity/(?:p/)?\d+/?$).*~i", fn( $m ) => astravita_embed_html( $m[0] ) ?: false, 5 ); // False: WordPress tries its own way.
}
add_action( 'init', 'astravita_embed_register', 1 );
