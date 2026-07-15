<?php
/**
 * Plugin Name:       AbleBlocks – Accessible Blocks for the Block Editor
 * Plugin URI:        https://wordpress.org/plugins/ableblocks/
 * Description:       Interactive blocks built accessible-by-default to WCAG 2.2 AA — modal, mega menu, slider, and more.
 * Version:           0.1.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            Rayetun
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       ableblocks
 * Domain Path:       /languages
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ABLEBLOCKS_VERSION', '0.1.0' );
define( 'ABLEBLOCKS_FILE', __FILE__ );
define( 'ABLEBLOCKS_DIR', plugin_dir_path( __FILE__ ) );
define( 'ABLEBLOCKS_URL', plugin_dir_url( __FILE__ ) );

require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks.php';

AbleBlocks::get_instance();
