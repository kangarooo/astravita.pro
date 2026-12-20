<?php
/**
 * The project grid: every project from astravita_projects(). Used on the landing and on the Projects page.
 *
 * @package astravita
 */

$astravita_projects = astravita_projects();
?>
<section class="section projects" id="<?php echo esc_attr( isset( $args['id'] ) ? $args['id'] : 'projects' ); ?>">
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
