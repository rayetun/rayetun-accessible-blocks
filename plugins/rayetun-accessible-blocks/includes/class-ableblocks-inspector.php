<?php
/**
 * The front-end accessibility inspector (admin-only in-context highlighter).
 *
 * This is the front-end complement to the editor's Accessibility check panel and
 * the site-scan dashboard: it runs axe against the *live rendered page* and draws
 * outlines and an explanation on each flagged element, where it actually sits.
 *
 * The single line that keeps this honest — and on the right side of the overlay
 * divide — is the capability gate. It loads ONLY for logged-in users who can edit
 * content, and it never changes what a visitor sees. It highlights problems for
 * the person who can fix them; it is not a widget bolted onto the site for the
 * public. That is the exact opposite of an accessibility overlay (see
 * docs/plans/competitive-landscape.md), and the difference is enforced here.
 *
 * Nothing is persisted: the inspector is a pure client-side read of the current
 * page. It shares axe.min.js and the findings normaliser with the scanner, so
 * there is one engine, not two.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueues the front-end inspector for capable, logged-in users.
 */
class AbleBlocks_Inspector {

	/**
	 * The capability a user must have to see the inspector.
	 *
	 * `edit_posts` — an editor/author, i.e. someone who can act on what it finds.
	 * Deliberately not `manage_options`: a contributor fixing their own content
	 * benefits from it, and it exposes nothing a logged-in editor couldn't
	 * already see by viewing source.
	 */
	const CAPABILITY = 'edit_posts';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
	}

	/**
	 * Should the inspector load on this request?
	 *
	 * Front end only, a logged-in user who can edit, and not inside the customizer
	 * preview or a feed (contexts where a floating dev tool would be noise or
	 * break output). Site owners can force it off with the filter — an install
	 * that never wants it pays nothing, because the assets are only enqueued when
	 * this returns true.
	 *
	 * @return bool
	 */
	public static function is_enabled() {
		$enabled = ! is_admin()
			&& is_user_logged_in()
			&& current_user_can( self::CAPABILITY )
			&& ! is_customize_preview()
			&& ! is_feed();

		/**
		 * Filter whether the front-end inspector loads for the current request.
		 *
		 * @param bool $enabled Whether the inspector is enabled.
		 */
		return (bool) apply_filters( 'ableblocks_inspector_enabled', $enabled );
	}

	/**
	 * Enqueue the inspector bundle and hand it the axe URL.
	 */
	public static function enqueue() {
		if ( ! self::is_enabled() ) {
			return;
		}

		$asset_path = ABLEBLOCKS_DIR . 'build/inspector.asset.php';
		if ( ! file_exists( $asset_path ) ) {
			return;
		}
		$asset = require $asset_path;

		wp_enqueue_script(
			'ableblocks-inspector',
			ABLEBLOCKS_URL . 'build/inspector.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);
		wp_set_script_translations( 'ableblocks-inspector', 'rayetun-accessible-blocks' );

		wp_localize_script(
			'ableblocks-inspector',
			'ableblocksInspectorData',
			array(
				// The standalone axe build, shared with the scanner. Copied to
				// build/ by webpack (see webpack.config.js). Here it is loaded
				// into the page itself, not an iframe — the page already has real
				// layout, so contrast checks resolve without one.
				'axeUrl' => ABLEBLOCKS_URL . 'build/axe.min.js',
			)
		);

		$style_path = ABLEBLOCKS_DIR . 'build/style-inspector.css';
		if ( file_exists( $style_path ) ) {
			wp_enqueue_style(
				'ableblocks-inspector',
				ABLEBLOCKS_URL . 'build/style-inspector.css',
				array(),
				$asset['version']
			);
		}
	}
}
