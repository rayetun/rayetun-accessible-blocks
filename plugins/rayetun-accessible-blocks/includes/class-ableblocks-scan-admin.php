<?php
/**
 * The Accessibility scan admin screen.
 *
 * Registers the menu page and enqueues the scan bundle — **only here**, so
 * axe-core (~560K) never loads on any other admin screen (ADR-004 consequences).
 *
 * The markup is intentionally a mount point for now; the dashboard UI renders
 * into it next. Everything the front end needs to talk to the REST API (root,
 * nonce) is handed over via wp_localize_script rather than guessed in JS.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Owns the "Accessibility" admin page and its assets.
 */
class AbleBlocks_Scan_Admin {

	const MENU_SLUG = 'ableblocks-accessibility';
	const CAPABILITY = 'manage_options';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'register_menu' ) );
	}

	/**
	 * Add the top-level menu page.
	 */
	public static function register_menu() {
		$hook = add_menu_page(
			__( 'Accessibility', 'rayetun-accessible-blocks' ),
			__( 'Accessibility', 'rayetun-accessible-blocks' ),
			self::CAPABILITY,
			self::MENU_SLUG,
			array( __CLASS__, 'render_page' ),
			'dashicons-universal-access-alt',
			58 // Just below Appearance.
		);

		// Enqueue only on our own screen.
		add_action( 'admin_print_scripts-' . $hook, array( __CLASS__, 'enqueue' ) );

		// Keep this full-screen dashboard clean: drop other plugins'/core admin
		// notices on THIS screen only. Scoped by the page's hook suffix, so no
		// other admin page is affected. The plugin adds no notices of its own.
		add_action( 'admin_head-' . $hook, array( __CLASS__, 'hide_foreign_notices' ) );
	}

	/**
	 * Remove other plugins' and core's admin notices — on our dashboard only.
	 *
	 * WordPress prints every registered admin notice on every admin screen,
	 * which clutters this focused, app-like page with unrelated warnings (a
	 * security plugin's password nag, another plugin's review prompt, and so
	 * on). This runs on `admin_head-{hook}`, before core prints the notices in
	 * admin-header.php, and is scoped to this page's hook suffix — so every
	 * other admin screen still shows its notices normally. The plugin registers
	 * no admin notices of its own, so nothing of ours is lost.
	 */
	public static function hide_foreign_notices() {
		remove_all_actions( 'admin_notices' );
		remove_all_actions( 'all_admin_notices' );
	}

	/**
	 * Enqueue the scan bundle and hand it the REST root + nonce.
	 */
	public static function enqueue() {
		$asset_path = ABLEBLOCKS_DIR . 'build/scan-admin.asset.php';
		if ( ! file_exists( $asset_path ) ) {
			return;
		}
		$asset = require $asset_path;

		wp_enqueue_script(
			'ableblocks-scan-admin',
			ABLEBLOCKS_URL . 'build/scan-admin.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);
		wp_set_script_translations( 'ableblocks-scan-admin', 'rayetun-accessible-blocks' );

		// api-fetch needs the nonce to authenticate same-origin REST calls.
		wp_localize_script(
			'ableblocks-scan-admin',
			'ableblocksScanData',
			array(
				'restRoot'   => esc_url_raw( rest_url() ),
				'nonce'      => wp_create_nonce( 'wp_rest' ),
				// The standalone axe build, injected into each iframe by the
				// scanner. Copied to build/ by webpack (see webpack.config.js).
				'axeUrl'     => ABLEBLOCKS_URL . 'build/axe.min.js',
				// The support/donate links. Review and support are the plugin's
				// own WordPress.org pages; the donate URL is the author's,
				// overridable via the `ableblocks_donate_url` filter. An empty
				// value hides the button, so it's never a dead link.
				'reviewUrl'  => 'https://wordpress.org/support/plugin/rayetun-accessible-blocks/reviews/#new-post',
				'supportUrl' => 'https://wordpress.org/support/plugin/rayetun-accessible-blocks/',
				'donateUrl'  => esc_url_raw( apply_filters( 'ableblocks_donate_url', 'https://wise.com/pay/me/mdrayhanu2' ) ),
				// Nonce-protected export links (whole HTML/CSV documents served
				// via admin-post, so they open/download instead of returning JSON).
				'reportUrl'  => esc_url_raw( AbleBlocks_Report::url( AbleBlocks_Report::ACTION ) ),
				'csvUrl'     => esc_url_raw( AbleBlocks_Report::url( AbleBlocks_Report::CSV ) ),
			)
		);

		// wp-scripts prefixes styles imported from JS with `style-`.
		$style_path = ABLEBLOCKS_DIR . 'build/style-scan-admin.css';
		if ( file_exists( $style_path ) ) {
			wp_enqueue_style(
				'ableblocks-scan-admin',
				ABLEBLOCKS_URL . 'build/style-scan-admin.css',
				array( 'wp-components' ),
				$asset['version']
			);
		}
	}

	/**
	 * Render the page shell. The dashboard UI mounts into #ableblocks-scan-root.
	 */
	public static function render_page() {
		echo '<div class="wrap"><div id="ableblocks-scan-root"></div></div>';
	}
}
