<?php
/**
 * Footer.
 *
 * @package astravita
 */

if ( astravita_is_signup() ) {
	$astravita_form = ob_get_clean();
	get_template_part( 'template-parts/landing', null, array( 'signup' => $astravita_form ) );
}
?>
</main>

<?php get_template_part( 'template-parts/site-bottom' ); ?>

<?php wp_footer(); ?>
</body>
</html>
