<?php
/**
 * Uninstall cleanup. Runs on plugin deletion, not deactivation.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'ableblocks_settings' );
delete_option( 'ableblocks_helpers' );

// Drop the accessibility-scan table, its schema option, and the per-post
// summary meta. Deleting the plugin should leave nothing behind.
require_once plugin_dir_path( __FILE__ ) . 'includes/class-ableblocks-scan-store.php';
AbleBlocks_Scan_Store::uninstall();
