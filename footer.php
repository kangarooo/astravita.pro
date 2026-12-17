<?php
/**
 * Footer.
 *
 * @package astravita
 */

$astravita_email = astravita_opt( 'astravita_email' );
$astravita_phone = astravita_opt( 'astravita_phone' );
$astravita_socials = array_filter(
	array(
		'Facebook'  => astravita_opt( 'astravita_facebook' ),
		'Instagram' => astravita_opt( 'astravita_instagram' ),
		'TikTok'    => astravita_opt( 'astravita_tiktok' ),
		'GitHub'    => astravita_opt( 'astravita_github' ),
	)
);
?>
</main>

<?php if ( ! function_exists( 'elementor_theme_do_location' ) || ! elementor_theme_do_location( 'footer' ) ) : ?>
<footer class="site-footer">
	<div class="wrap">
		<p class="footer-word" aria-hidden="true">ASTRA VITA</p>

		<div class="footer-grid">
			<div class="footer-about">
				<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php astravita_mark(); ?><span><?php bloginfo( 'name' ); ?></span></a>
				<p style="margin-top:1em"><?php echo esc_html( get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : __( 'One ecosystem for a better life.', 'astravita' ) ); ?></p>
			</div>

			<div>
				<h4><?php esc_html_e( 'Menu', 'astravita' ); ?></h4>
				<?php
				wp_nav_menu(
					array(
						'theme_location' => has_nav_menu( 'footer' ) ? 'footer' : 'primary',
						'container'      => false,
						'depth'          => 1,
						'fallback_cb'    => 'astravita_fallback_menu',
					)
				);
				?>
			</div>

			<div>
				<h4><?php esc_html_e( 'Network', 'astravita' ); ?></h4>
				<ul>
					<?php foreach ( astravita_network_links() as $astravita_label => $astravita_url ) : ?>
						<li><a href="<?php echo esc_url( $astravita_url ); ?>"><?php echo esc_html( $astravita_label ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>

			<div>
				<h4><?php esc_html_e( 'Contact', 'astravita' ); ?></h4>
				<ul>
					<?php if ( $astravita_email ) : ?>
						<li><a href="mailto:<?php echo esc_attr( antispambot( $astravita_email ) ); ?>"><?php echo esc_html( antispambot( $astravita_email ) ); ?></a></li>
					<?php endif; ?>
					<?php if ( $astravita_phone ) : ?>
						<li><a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', $astravita_phone ) ); ?>"><?php echo esc_html( $astravita_phone ); ?></a></li>
					<?php endif; ?>
					<?php foreach ( $astravita_socials as $astravita_name => $astravita_url ) : ?>
						<li><a href="<?php echo esc_url( $astravita_url ); ?>" rel="noopener"><?php echo esc_html( $astravita_name ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>

		<div class="footer-bottom">
			<span>&copy; <?php echo esc_html( wp_date( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?> · <?php esc_html_e( 'Made in Rīga, Latvia', 'astravita' ); ?></span>
			<button class="to-top" type="button"><?php esc_html_e( 'Back to the stars ↑', 'astravita' ); ?></button>
		</div>
	</div>
</footer>
<?php endif; ?>

<?php wp_footer(); ?>
</body>
</html>
