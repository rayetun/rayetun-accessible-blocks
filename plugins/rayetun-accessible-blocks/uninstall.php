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
// The statement page is the user's own published content — we remove our
// settings, never their page.
delete_option( 'ableblocks_statement' );

// The email-report settings, and the cron event they arm. Deactivation clears
// the event too, but deletion can happen from a state where it never ran.
delete_option( 'ableblocks_email_report' );
wp_clear_scheduled_hook( 'ableblocks_email_report_send' );

// Drop the accessibility-scan table, its schema option, and the per-post
// summary meta. Deleting the plugin should leave nothing behind.
require_once plugin_dir_path( __FILE__ ) . 'includes/class-ableblocks-scan-store.php';
AbleBlocks_Scan_Store::uninstall();

// The scan trend history (a single option).
require_once plugin_dir_path( __FILE__ ) . 'includes/class-ableblocks-scan-history.php';
AbleBlocks_Scan_History::uninstall();
