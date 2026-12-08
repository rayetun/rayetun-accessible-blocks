<?php
/**
 * Plugin Name:       RayEtun Accessibility Toolkit – WCAG Checker & Accessible Blocks
 * Plugin URI:        https://wordpress.org/plugins/rayetun-accessible-blocks/
 * Description:       Check and improve your whole site's accessibility: editor checks, a WCAG 2.2 site scan, a front-end inspector and reports. Plus 16 accessible blocks.
 * Version:           1.0.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            Md Rayhan Uddin
 * Author URI:        https://rayetun.com/
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       rayetun-accessible-blocks
 * Domain Path:       /languages
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ABLEBLOCKS_VERSION', '1.0.0' );
define( 'ABLEBLOCKS_FILE', __FILE__ );
define( 'ABLEBLOCKS_DIR', plugin_dir_path( __FILE__ ) );
define( 'ABLEBLOCKS_URL', plugin_dir_url( __FILE__ ) );

require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks.php';

/*
 * Create the accessibility-scan table on activation. Also migrated lazily on
 * load (AbleBlocks_Scan_Store::maybe_upgrade), so a plugin updated rather than
 * re-activated still gets the schema — activation only fires on first enable.
 */
register_activation_hook(
	ABLEBLOCKS_FILE,
	static function () {
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-scan-store.php';
		AbleBlocks_Scan_Store::install();
		update_option( AbleBlocks_Scan_Store::SCHEMA_OPTION, AbleBlocks_Scan_Store::SCHEMA_VERSION );
	}
);

/*
 * Deactivation: drop our scheduled summary email. Leaving a cron event behind
 * for a disabled plugin is how you get mystery mail from software that isn't
 * running any more.
 */
register_deactivation_hook(
	ABLEBLOCKS_FILE,
	static function () {
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-email-report.php';
		wp_clear_scheduled_hook( AbleBlocks_Email_Report::HOOK );
	}
);

AbleBlocks::get_instance();
