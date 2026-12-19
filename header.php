<?php
/**
 * Header.
 *
 * @package astravita
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php get_template_part( 'template-parts/site-top' ); ?>

<main id="main" class="site-main">
<?php
if ( astravita_is_signup() ) {
	ob_start(); // The signup form; footer.php places it in the landing.
}
?>
