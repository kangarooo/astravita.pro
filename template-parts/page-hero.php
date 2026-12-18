<?php
/**
 * Starfield header for inner pages.
 *
 * @package astravita
 *
 * @var array $args title, kicker, meta.
 */

$astravita_args = wp_parse_args( $args ?? array(), array( 'title' => '', 'kicker' => '', 'meta' => '' ) );
?>
<header class="page-hero">
	<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
	<canvas class="sky" data-constellation data-density="0.6" aria-hidden="true"></canvas>
	<div class="wrap">
		<?php if ( $astravita_args['kicker'] ) : ?>
			<span class="kicker reveal"><?php echo esc_html( $astravita_args['kicker'] ); ?></span>
		<?php endif; ?>
		<h1 class="reveal" style="--d:.08s;margin-top:.4em"><?php echo wp_kses_post( $astravita_args['title'] ); ?></h1>
		<?php if ( $astravita_args['meta'] ) : ?>
			<p class="meta reveal" style="--d:.16s"><?php echo wp_kses_post( $astravita_args['meta'] ); ?></p>
		<?php endif; ?>
	</div>
	<div class="josta josta--dark josta--thin" data-josta aria-hidden="true"><i></i></div>
</header>
