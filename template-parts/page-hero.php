<?php
/**
 * Starfield header for inner pages.
 *
 * @package astravita
 *
 * @var array $args title, kicker, meta, trail (list of label and address, shown instead of the kicker).
 */

$astravita_args = wp_parse_args( $args ?? array(), array( 'title' => '', 'kicker' => '', 'meta' => '', 'trail' => array() ) );
?>
<header class="page-hero">
	<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
	<canvas class="sky" data-constellation data-density="0.6" aria-hidden="true"></canvas>
	<div class="wrap">
		<?php if ( $astravita_args['trail'] ) : ?>
			<nav class="trail reveal" aria-label="<?php esc_attr_e( 'You are here', 'astravita' ); ?>"><ol>
				<?php foreach ( $astravita_args['trail'] as $astravita_step ) : ?>
					<li><a href="<?php echo esc_url( $astravita_step[1] ); ?>"><?php echo esc_html( $astravita_step[0] ); ?></a></li>
				<?php endforeach; ?>
				<li class="trail-now"><span aria-current="page"><?php echo esc_html( wp_strip_all_tags( $astravita_args['title'] ) ); ?></span></li>
			</ol></nav>
		<?php elseif ( $astravita_args['kicker'] ) : ?>
			<span class="kicker reveal"><?php echo esc_html( $astravita_args['kicker'] ); ?></span>
		<?php endif; ?>
		<h1 class="reveal" style="--d:.08s"><?php echo wp_kses_post( $astravita_args['title'] ); ?></h1>
		<?php if ( $astravita_args['meta'] ) : ?>
			<p class="meta reveal" style="--d:.16s"><?php echo wp_kses_post( $astravita_args['meta'] ); ?></p>
		<?php endif; ?>
		<?php do_action( 'astravita_title_end' ); // Invite and Share of AstraVita Spread. ?>
	</div>
	<div class="josta josta--dark josta--thin" data-josta aria-hidden="true"><i></i></div>
</header>
