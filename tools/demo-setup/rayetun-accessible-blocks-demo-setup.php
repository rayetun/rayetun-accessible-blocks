<?php
/**
 * Plugin Name:       RayEtun Accessibility Toolkit – Demo Setup
 * Description:       One-off: builds the public demo site (landing page, posts, header with the Mega Menu, footer). Deactivate and delete it afterwards.
 * Version:           1.0.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            Md Rayhan Uddin
 * Author URI:        https://rayetun.com/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       rayetun-accessible-blocks-demo-setup
 *
 * Zip this file together with seed.php. Needs RayEtun Accessibility Toolkit
 * (rayetun-accessible-blocks) installed and active.
 *
 * @package RayEtunAccessibleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'admin_menu',
	function () {
		add_management_page(
			'Build the demo',
			'Build the demo',
			'manage_options',
			'rab-demo-setup',
			'rab_demo_setup_page'
		);
	}
);

/**
 * Run the seed for the public site. Inside a function, so the seed's
 * variables stay local.
 *
 * @return void
 */
function rab_demo_setup_run() {
	if ( ! defined( 'ABLEBLOCKS_DEMO_PUBLIC' ) ) {
		define( 'ABLEBLOCKS_DEMO_PUBLIC', true );
	}
	require __DIR__ . '/seed.php';
}

/**
 * The Tools screen: one button, and what happened.
 *
 * @return void
 */
function rab_demo_setup_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$ran = false;
	if ( isset( $_POST['rab_demo_build'] ) && check_admin_referer( 'rab_demo_build' ) ) {
		if ( ! empty( $_POST['rab_demo_rebuild'] ) ) {
			delete_option( 'ableblocks_demo_seeded' );
		}
		rab_demo_setup_run();
		$ran = true;
	}

	$active = class_exists( 'AbleBlocks' );
	$seeded = get_option( 'ableblocks_demo_seeded' );
	$page   = (int) get_option( 'ableblocks_demo_page' );
	?>
	<div class="wrap">
		<h1>Build the demo</h1>
		<?php if ( ! $active ) : ?>
			<div class="notice notice-error"><p>Install and activate RayEtun Accessibility Toolkit first.</p></div>
		<?php elseif ( $ran && $seeded ) : ?>
			<div class="notice notice-success"><p>Done. <a href="<?php echo esc_url( home_url( '/' ) ); ?>">View the demo</a>. Now deactivate and delete this plugin.</p></div>
		<?php elseif ( $ran ) : ?>
			<div class="notice notice-error"><p>The build did not finish. Check that the toolkit is active, then try again.</p></div>
		<?php endif; ?>

		<p>Creates the landing page (set as the front page), six posts in three categories, the header with the Mega Menu and the footer. Photos come from the WordPress Photo Directory (CC0). Your header and footer are only replaced if you have not edited them.</p>

		<?php if ( $seeded && $page ) : ?>
			<p>The demo was built on <?php echo esc_html( wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $seeded ) ); ?>. <a href="<?php echo esc_url( get_edit_post_link( $page ) ); ?>">Edit the landing page</a>.</p>
		<?php endif; ?>

		<?php if ( $active ) : ?>
			<form method="post">
				<?php wp_nonce_field( 'rab_demo_build' ); ?>
				<?php if ( $seeded ) : ?>
					<p><label><input type="checkbox" name="rab_demo_rebuild" value="1"> Rebuild the landing page content (existing posts, photos and menu are reused)</label></p>
				<?php endif; ?>
				<?php submit_button( $seeded ? 'Run again' : 'Build the demo', 'primary', 'rab_demo_build' ); ?>
			</form>
		<?php endif; ?>
	</div>
	<?php
}
