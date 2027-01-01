<?php
/**
 * Accessibility options: a panel that opens from the logo in the corner (inc/looks.php), in every look.
 * What they do is in assets/js/access.js. Choices are kept in the visitor's browser, nothing is sent anywhere.
 *
 * @package astravita
 */

/**
 * Print the panel.
 */
function astravita_access_panel() {
	if ( 'login_footer' === current_action() && ! astravita_is_login() ) {
		return;
	}
	$groups = array(
		'size'     => array( __( 'Text size', 'astravita' ), array( '' => __( 'Normal', 'astravita' ), '125' => '125%', '150' => '150%', '200' => '200%' ) ),
		'contrast' => array( __( 'Colours', 'astravita' ), array( '' => __( 'As in the design', 'astravita' ), 'light' => __( 'Black on white', 'astravita' ), 'dark' => __( 'White on black', 'astravita' ), 'yellow' => __( 'Yellow on black', 'astravita' ) ) ),
		'sound'    => array( __( 'Sounds for clicks', 'astravita' ), array( '' => __( 'Off', 'astravita' ), 'quiet' => __( 'Quiet', 'astravita' ), 'loud' => __( 'Loud', 'astravita' ) ) ),
	);
	if ( ! astravita_look_switch_on() ) {
		unset( $groups['contrast'] ); // These colours belong to the "Accessible" look.
	}
	$checks = array(
		'calm'   => array( 'on', __( 'Stop everything that moves', 'astravita' ) ),
		'font'   => array( 'easy', __( 'Letters that are easier to tell apart (dyslexia)', 'astravita' ) ),
		'space'  => array( 'on', __( 'More space between letters and lines', 'astravita' ) ),
		'links'  => array( 'on', __( 'Outline every link and button', 'astravita' ) ),
		'line'   => array( 'on', __( 'Reading line that follows the mouse', 'astravita' ) ),
		'cursor' => array( 'big', __( 'Large mouse pointer', 'astravita' ) ),
		'images' => array( 'off', __( 'Hide pictures', 'astravita' ) ),
		'grey'   => array( 'on', __( 'No colours, only grey', 'astravita' ) ),
	);
	?>
<section class="a-panel" id="a-panel" role="dialog" aria-labelledby="a-title" hidden>
	<header><h2 id="a-title" tabindex="-1"><?php esc_html_e( 'Accessibility options', 'astravita' ); ?></h2><button type="button" data-a-close><?php esc_html_e( 'Close', 'astravita' ); ?></button></header>
	<div class="a-body">
		<button type="button" class="a-read" data-a-read data-stop="<?php esc_attr_e( 'Stop reading', 'astravita' ); ?>" hidden><?php esc_html_e( 'Read this page aloud', 'astravita' ); ?></button>
		<?php foreach ( $groups as $key => $group ) : ?>
		<fieldset>
			<legend><?php echo esc_html( $group[0] ); ?></legend>
			<div class="a-row">
			<?php foreach ( $group[1] as $value => $label ) : ?>
				<label><input type="radio" name="a-<?php echo esc_attr( $key ); ?>" data-a="<?php echo esc_attr( $key ); ?>" value="<?php echo esc_attr( $value ); ?>"<?php echo '' === $value ? ' checked' : ''; ?>> <?php echo esc_html( $label ); ?></label>
			<?php endforeach; ?>
			</div>
			<?php if ( 'contrast' === $key ) : ?>
			<p><?php esc_html_e( 'These three use the Accessible design.', 'astravita' ); ?></p>
			<?php endif; ?>
		</fieldset>
		<?php endforeach; ?>
		<fieldset>
			<legend><?php esc_html_e( 'Reading and pointing', 'astravita' ); ?></legend>
			<?php foreach ( $checks as $key => $check ) : ?>
			<label><input type="checkbox" data-a="<?php echo esc_attr( $key ); ?>" value="<?php echo esc_attr( $check[0] ); ?>"> <?php echo esc_html( $check[1] ); ?></label>
			<?php endforeach; ?>
		</fieldset>
		<button type="button" data-a-reset><?php esc_html_e( 'Back to normal', 'astravita' ); ?></button>
	</div>
</section>
<div class="a-line" aria-hidden="true"></div>
	<?php
}
add_action( 'wp_body_open', 'astravita_access_panel', 99 ); // Early, so the keyboard reaches it soon.
add_action( 'login_footer', 'astravita_access_panel', 4 );
