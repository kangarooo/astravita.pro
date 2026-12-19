<?php
/**
 * The Astra Vita landing (hero, projects, seasons, principles, get involved).
 * Used by the front page and by the "Astra Vita landing" page template.
 *
 * @package astravita
 */

$astravita_projects = astravita_projects();
$astravita_live     = count( array_filter( $astravita_projects, fn( $p ) => 'live' === $p['status'] ) );
$astravita_triad    = array_values( array_filter( array_map( 'trim', explode( ',', astravita_opt( 'astravita_triad' ) ) ) ) );
$astravita_title    = astravita_opt( 'astravita_hero_title' );
$astravita_signup   = isset( $args['signup'] ) ? $args['signup'] : '';
?>

<section class="hero hero--logo<?php echo $astravita_signup ? ' hero--signup' : ''; ?>" aria-labelledby="hero-title">
	<canvas class="sky" data-constellation data-interactive aria-hidden="true"></canvas>
	<canvas class="rain" data-rain aria-hidden="true"></canvas>

	<div class="wrap hero-inner">
		<p class="sky-hint" aria-hidden="true">
			<span class="hint-fine"><?php esc_html_e( 'Click the sky to place a star', 'astravita' ); ?> <i>·</i> <?php esc_html_e( 'Double-click for a heart', 'astravita' ); ?> <i>·</i> <?php esc_html_e( 'Hover the logo to spin it', 'astravita' ); ?> <i>·</i> <?php esc_html_e( 'Move the mouse to look around', 'astravita' ); ?></span>
			<span class="hint-touch"><?php esc_html_e( 'Tap the sky for a star', 'astravita' ); ?> <i>·</i> <?php esc_html_e( 'Double-tap for a heart', 'astravita' ); ?> <i>·</i> <?php esc_html_e( 'Tap the logo to spin it', 'astravita' ); ?> <i>·</i> <?php esc_html_e( 'Tilt your phone', 'astravita' ); ?></span>
		</p>
		<?php if ( $astravita_signup ) : ?>
		<div class="hero-top">
		<?php endif; ?>
		<div class="hero-logo" data-parallax aria-hidden="true">
			<?php // Stacked layers: the browser can turn and scale each one without repainting the others. ?>
			<div class="lg-l lg-l--halo"></div>
			<div class="lg-l lg-l--rays"><?php echo astravita_svg( 'mark-rays' ); // phpcs:ignore WordPress.Security.EscapeOutput -- theme file. ?></div>
			<div class="lg-l lg-l--inf"><?php echo astravita_svg( 'mark-inf' ); // phpcs:ignore WordPress.Security.EscapeOutput -- theme file. ?></div>
			<div class="lg-l lg-l--dippers"><div class="lg-spinner"><div class="lg-boost"><?php echo astravita_svg( 'mark-dippers' ); // phpcs:ignore WordPress.Security.EscapeOutput -- theme file. ?></div></div></div>
			<div class="lg-l lg-l--star"><?php echo astravita_svg( 'mark-star' ); // phpcs:ignore WordPress.Security.EscapeOutput -- theme file. ?></div>
			<div class="lg-l lg-l--flare"></div>
		</div>
		<?php if ( $astravita_signup ) : ?>
			<div class="hero-signup" id="signup">
				<h2 class="hero-signup-title"><?php echo esc_html( isset( $args['title'] ) ? $args['title'] : astravita_signup_title() ); ?></h2>
				<?php echo $astravita_signup; // phpcs:ignore WordPress.Security.EscapeOutput -- core signup form markup. ?>
			</div>
		</div>
		<?php endif; ?>
		<span class="kicker hero-kicker"><?php echo esc_html( astravita_opt( 'astravita_hero_kicker' ) ); ?></span>
		<div class="hero-anchor" aria-hidden="true"><div class="hero-space"></div><div class="hero-beam"></div></div>
		<h1 class="hero-title" id="hero-title">
			<span class="screen-reader-text"><?php echo esc_html( $astravita_title ); ?></span>
			<?php echo astravita_split_chars( $astravita_title ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped per char. ?>
		</h1>
		<p class="hero-pro" aria-hidden="true"><i></i>pro<i></i></p>
		<p class="hero-tagline grad"><?php echo esc_html( astravita_opt( 'astravita_hero_tagline' ) ); ?></p>
		<p class="hero-sub"><?php echo esc_html( astravita_opt( 'astravita_hero_text' ) ); ?></p>
		<div class="btn-row">
			<a class="btn magnetic" href="#projects" data-warp><?php esc_html_e( 'Explore the ecosystem', 'astravita' ); ?> <span class="arrow">→</span></a>
			<a class="btn btn--ghost magnetic" href="#get-involved"><?php esc_html_e( 'Get involved', 'astravita' ); ?></a>
		</div>
		<?php if ( $astravita_triad ) : ?>
			<p class="triad" aria-label="<?php echo esc_attr( implode( ', ', $astravita_triad ) ); ?>">
				<span class="dot"></span>
				<b data-scramble="<?php echo esc_attr( wp_json_encode( $astravita_triad ) ); ?>" aria-hidden="true"><?php echo esc_html( $astravita_triad[0] ); ?></b>
				<span class="dot"></span>
			</p>
		<?php endif; ?>
	</div>
	<p class="love-note" aria-hidden="true"><?php esc_html_e( 'Love starts between stars', 'astravita' ); ?></p>
	<a class="scroll-cue" href="#about" aria-label="<?php esc_attr_e( 'Scroll down', 'astravita' ); ?>"></a>
</section>

<div class="marquee" aria-hidden="true">
	<div class="marquee-track">
		<?php for ( $astravita_k = 0; $astravita_k < 2; $astravita_k++ ) : ?>
			<?php foreach ( astravita_marquee_words() as $astravita_word ) : ?>
				<span><?php echo esc_html( $astravita_word ); ?></span>
			<?php endforeach; ?>
		<?php endfor; ?>
	</div>
</div>

<div class="josta" data-josta aria-hidden="true"><i></i></div>

<section class="section" id="about">
	<div class="wrap">
		<div class="intro-grid">
			<div class="reveal">
				<span class="kicker"><?php esc_html_e( 'What is Astra Vita', 'astravita' ); ?></span>
				<h2 class="h-lg" style="margin-top:.6em"><?php esc_html_e( 'Connected projects, shared capabilities', 'astravita' ); ?></h2>
			</div>
			<p class="scrub" data-scrub data-highlight="<?php echo esc_attr( __( 'open,ecosystem,Latvia,purpose', 'astravita' ) ); ?>"><?php echo esc_html( astravita_opt( 'astravita_intro' ) ); ?></p>
		</div>

		<div class="cards">
			<?php foreach ( astravita_pillars() as $astravita_i => $astravita_p ) : ?>
				<article class="card tilt reveal" style="--d:<?php echo esc_attr( $astravita_i * 0.12 ); ?>s">
					<div class="icon-orb"><?php echo astravita_icon( $astravita_p['icon'] ); // phpcs:ignore ?></div>
					<h3><?php echo esc_html( $astravita_p['title'] ); ?></h3>
					<p><?php echo esc_html( $astravita_p['text'] ); ?></p>
				</article>
			<?php endforeach; ?>
		</div>

		<div class="stats">
			<div class="stat reveal"><b data-count="<?php echo (int) count( $astravita_projects ); ?>">0</b><span><?php esc_html_e( 'projects in the network', 'astravita' ); ?></span></div>
			<div class="stat reveal" style="--d:.1s"><b data-count="<?php echo (int) $astravita_live; ?>">0</b><span><?php esc_html_e( 'live today', 'astravita' ); ?></span></div>
			<div class="stat reveal" style="--d:.2s"><b data-count="2">0</b><span><?php esc_html_e( 'languages: English and Latvian', 'astravita' ); ?></span></div>
			<div class="stat reveal" style="--d:.3s"><b>0</b><span><?php esc_html_e( 'lock-in: your data stays portable', 'astravita' ); ?></span></div>
		</div>
	</div>
</section>

<section class="section projects" id="projects">
	<div class="wrap">
		<div class="section-head">
			<div class="reveal">
				<span class="kicker"><?php esc_html_e( 'Ecosystem projects', 'astravita' ); ?></span>
				<h2 class="h-xl" style="margin:.4em 0 0"><?php echo esc_html( sprintf( /* translators: %d: number of projects. */ _n( '%d project, one open network', '%d projects, one open network', count( $astravita_projects ), 'astravita' ), count( $astravita_projects ) ) ); ?></h2>
			</div>
			<p class="lead reveal" style="--d:.15s"><?php esc_html_e( 'Each star is its own project with its own home. Together they form one constellation.', 'astravita' ); ?></p>
		</div>

		<div class="constellation">
			<svg class="links" aria-hidden="true"></svg>
			<div class="project-grid">
				<?php foreach ( $astravita_projects as $astravita_i => $astravita_p ) : ?>
					<a class="card project tilt reveal" style="--d:<?php echo esc_attr( ( $astravita_i % 3 ) * 0.1 ); ?>s" href="<?php echo esc_url( $astravita_p['url'] ); ?>">
						<span class="star-node" aria-hidden="true"></span>
						<span class="project-top">
							<span class="badge badge--<?php echo esc_attr( $astravita_p['status'] ); ?>"><?php echo esc_html( astravita_status_label( $astravita_p['status'] ) ); ?></span>
						</span>
						<span class="num"><?php echo esc_html( sprintf( '%02d', $astravita_i + 1 ) ); ?></span>
						<h3><?php echo esc_html( $astravita_p['title'] ); ?></h3>
						<p><?php echo esc_html( $astravita_p['text'] ); ?></p>
						<span class="go"><?php esc_html_e( 'Explore project', 'astravita' ); ?> <?php echo astravita_icon( 'arrow' ); // phpcs:ignore ?></span>
						<span class="glyph"><?php echo astravita_icon( $astravita_p['icon'] ); // phpcs:ignore ?></span>
					</a>
				<?php endforeach; ?>
			</div>
		</div>
	</div>
</section>

<section class="seasons" id="how" data-seasons>
	<div class="seasons-sticky">
		<div class="borealis" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
		<div class="wrap seasons-grid">
			<div class="seasons-sky" aria-hidden="true">
				<div class="dial">
					<span class="season-name s-0"><?php esc_html_e( 'Spring', 'astravita' ); ?></span>
					<span class="season-name s-1"><?php esc_html_e( 'Summer', 'astravita' ); ?></span>
					<span class="season-name s-2"><?php esc_html_e( 'Autumn', 'astravita' ); ?></span>
					<span class="season-name s-3"><?php esc_html_e( 'Winter', 'astravita' ); ?></span>
					<div class="dial-ring"></div>
					<div class="dial-trail"></div>
					<?php echo astravita_svg( 'dial' ); // phpcs:ignore WordPress.Security.EscapeOutput -- theme file. ?>
				</div>
			</div>
			<div class="seasons-text">
				<span class="kicker"><?php esc_html_e( 'How it connects', 'astravita' ); ?></span>
				<h2 class="h-lg" style="margin:.5em 0 .3em"><?php esc_html_e( 'From idea to real result', 'astravita' ); ?></h2>
				<p class="lead"><?php esc_html_e( 'Like the Great Dipper turning around the pole star through the year, every project moves through four seasons.', 'astravita' ); ?></p>
				<ol class="season-steps">
					<?php
					$astravita_season_names = array( __( 'Spring', 'astravita' ), __( 'Summer', 'astravita' ), __( 'Autumn', 'astravita' ), __( 'Winter', 'astravita' ) );
					foreach ( astravita_steps() as $astravita_i => $astravita_s ) :
						?>
						<li class="season-step" data-step="<?php echo (int) $astravita_i; ?>">
							<span class="ss-num"><?php echo esc_html( sprintf( '%02d', $astravita_i + 1 ) ); ?> · <?php echo esc_html( $astravita_season_names[ $astravita_i % 4 ] ); ?></span>
							<h3><?php echo esc_html( $astravita_s[0] ); ?></h3>
							<p><?php echo esc_html( $astravita_s[1] ); ?></p>
						</li>
					<?php endforeach; ?>
				</ol>
				<div class="season-bar" aria-hidden="true"><i></i></div>
			</div>
		</div>
	</div>
</section>

<section class="section" id="principles">
	<div class="wrap principles-grid">
		<div class="sticky reveal">
			<span class="kicker"><?php esc_html_e( 'Principles', 'astravita' ); ?></span>
			<h2 class="h-lg" style="margin-top:.6em"><?php esc_html_e( 'Non-negotiable operating principles', 'astravita' ); ?></h2>
			<p class="lead"><?php esc_html_e( 'AI supports human judgment. It never replaces it.', 'astravita' ); ?></p>
		</div>
		<div>
			<?php foreach ( astravita_principles() as $astravita_i => $astravita_p ) : ?>
				<div class="principle reveal reveal-blur" style="--d:<?php echo esc_attr( $astravita_i * 0.1 ); ?>s">
					<span class="n"><?php echo esc_html( sprintf( '%02d', $astravita_i + 1 ) ); ?></span>
					<div>
						<h3><?php echo esc_html( $astravita_p[0] ); ?></h3>
						<p><?php echo esc_html( $astravita_p[1] ); ?></p>
					</div>
				</div>
			<?php endforeach; ?>
		</div>
	</div>
</section>

<section class="section" id="get-involved" style="padding-top:0">
	<div class="wrap">
		<div class="cta reveal">
			<div class="josta-v" aria-hidden="true"></div>
			<svg class="orbits" viewBox="0 0 400 400" aria-hidden="true">
				<g class="o1"><circle cx="200" cy="200" r="190"/><circle cx="390" cy="200" r="5" fill="#f0c06a" stroke="none"/></g>
				<g class="o2"><circle cx="200" cy="200" r="135"/><circle cx="200" cy="65" r="6" fill="#41d99a" stroke="none"/></g>
				<g class="o3"><circle cx="200" cy="200" r="80"/><circle cx="120" cy="200" r="4" fill="#5cc8ff" stroke="none"/></g>
				<path d="M200 168 l9.4 19.2 21.2 3.1-15.3 14.9 3.6 21.1L200 216.3l-18.9 10 3.6-21.1-15.3-14.9 21.2-3.1z" fill="#ff3348" style="filter:drop-shadow(0 0 18px #ff3348)"/>
			</svg>
			<div class="cta-content">
				<span class="kicker"><?php esc_html_e( 'Get involved', 'astravita' ); ?></span>
				<h2 class="h-xl" style="margin:.4em 0 .3em"><?php esc_html_e( 'Volunteer, partner or follow along', 'astravita' ); ?></h2>
				<p class="lead"><?php esc_html_e( 'Join as a volunteer, partner with a project, or get updates from the ecosystem. A real person reads every message.', 'astravita' ); ?></p>
				<div class="btn-row" style="margin-top:28px">
					<a class="btn magnetic" href="<?php echo esc_url( astravita_opt( 'astravita_cta_volunteer' ) ); ?>"><?php esc_html_e( 'Volunteer', 'astravita' ); ?> <span class="arrow">→</span></a>
					<a class="btn btn--gold magnetic" href="<?php echo esc_url( astravita_opt( 'astravita_cta_partner' ) ); ?>"><?php esc_html_e( 'Partner with us', 'astravita' ); ?></a>
				</div>

				<div class="newsletter">
					<?php if ( is_active_sidebar( 'newsletter' ) ) : ?>
						<?php dynamic_sidebar( 'newsletter' ); ?>
					<?php else : ?>
						<h3><?php esc_html_e( 'Stay in the loop', 'astravita' ); ?></h3>
						<p style="color:var(--muted)"><?php esc_html_e( 'Write to us and ask to be added to project updates.', 'astravita' ); ?></p>
						<a class="btn btn--ghost" href="mailto:<?php echo esc_attr( antispambot( astravita_opt( 'astravita_email' ) ) ); ?>?subject=Updates"><?php echo esc_html( antispambot( astravita_opt( 'astravita_email' ) ) ); ?></a>
					<?php endif; ?>
				</div>
			</div>
		</div>
	</div>
</section>
