<?php
/**
 * 404.
 *
 * @package astravita
 */

get_header();
?>
<section class="hero error-404">
	<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
	<canvas class="sky" data-constellation aria-hidden="true"></canvas>
	<div class="wrap">
		<p class="big grad">404</p>
		<h1 class="h-lg"><?php esc_html_e( 'This star is not on our map', 'astravita' ); ?></h1>
		<p class="lead" style="margin-inline:auto"><?php esc_html_e( 'The page may have moved. Head home or search the site.', 'astravita' ); ?></p>
		<div class="btn-row" style="justify-content:center;margin-top:24px">
			<a class="btn magnetic" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back home', 'astravita' ); ?> <span class="arrow">→</span></a>
		</div>
	</div>
</section>
<?php
get_footer();
