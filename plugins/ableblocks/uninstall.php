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
