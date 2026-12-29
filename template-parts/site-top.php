<?php
/**
 * Site top: skip link, progress bar, cursor glow and the site header with the menu.
 * Used by header.php and by the login page (wp-login.php).
 *
 * @package astravita
 */
?>
<a class="skip-link screen-reader-text" href="#main"><?php esc_html_e( 'Skip to content', 'astravita' ); ?></a>
<div class="progress" aria-hidden="true"></div>
<div class="cursor-glow" aria-hidden="true"></div>

<?php if ( ! astravita_has_network_bar() && ( ! function_exists( 'elementor_theme_do_location' ) || ! elementor_theme_do_location( 'header' ) ) ) : ?>
<header class="site-header" id="top">
	<div class="wrap header-inner">
		<?php // Always the theme's own animated logo (an uploaded Site Identity logo is not used). ?>
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
			<?php astravita_mark(); ?>
			<span class="brand-name"><?php bloginfo( 'name' ); ?><small>pro</small></span>
		</a>

		<nav class="main-nav" id="main-nav" aria-label="<?php esc_attr_e( 'Primary', 'astravita' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'depth'          => 1,
					'fallback_cb'    => 'astravita_fallback_menu',
				)
			);
			?>
		</nav>

		<div class="header-cta">
			<a class="btn btn--ghost magnetic" href="<?php echo esc_url( astravita_opt( 'astravita_cta_volunteer' ) ); ?>"><?php esc_html_e( 'Get involved', 'astravita' ); ?></a>
			<button class="menu-toggle" aria-controls="main-nav" aria-expanded="false">
				<span></span><span></span><span></span>
				<b class="screen-reader-text"><?php esc_html_e( 'Menu', 'astravita' ); ?></b>
			</button>
		</div>
	</div>
</header>
<?php endif; ?>
