<?php
/**
 * Main plugin class: block registration, category, textdomain.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Plugin bootstrap singleton.
 */
final class AbleBlocks {

	/**
	 * Singleton instance.
	 *
	 * @var AbleBlocks|null
	 */
	private static $instance = null;

	/**
	 * Get the singleton instance.
	 *
	 * @return AbleBlocks
	 */
	public static function get_instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Wire hooks.
	 */
	private function __construct() {
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-visibility.php';
		AbleBlocks_Visibility::get_instance();

		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-motion.php';
		AbleBlocks_Motion::get_instance();

		// Static helpers for block render.php files — no instances, no hooks.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-mega-menu.php';
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-query-facets.php';
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-collection.php';

		// Table of Contents — assigns heading ids so the ToC has anchors to
		// link to (only on pages that actually use the block). See the class.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-toc.php';
		AbleBlocks_TOC::init();

		// Accessibility scan storage. Migrate the schema lazily so an updated
		// (not re-activated) install still gets it.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-scan-store.php';
		add_action( 'admin_init', array( 'AbleBlocks_Scan_Store', 'maybe_upgrade' ) );

		// Trend history — a capped log of site-wide totals per completed scan.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-scan-history.php';

		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-scan-rest.php';
		AbleBlocks_Scan_Rest::init();

		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-scan-admin.php';
		AbleBlocks_Scan_Admin::init();

		// Accessibility report / CSV export (admin-post; honest coverage report).
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-report.php';
		AbleBlocks_Report::init();

		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-scan-column.php';
		AbleBlocks_Scan_Column::init();

		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-helpers.php';
		AbleBlocks_Helpers::init();

		// Front-end in-context highlighter — loads only for logged-in editors,
		// never for visitors (it's the opposite of an overlay). See the class.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-inspector.php';
		AbleBlocks_Inspector::init();

		// REST: import a video's thumbnail into the media library (Video Popup).
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-video-thumbnail.php';
		AbleBlocks_Video_Thumbnail::init();

		// Scheduled summary of the stored scan results (off by default).
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-email-report.php';
		AbleBlocks_Email_Report::init();

		// Alt-text audit & bulk editor (dashboard) — a human editing surface,
		// never AI-guessed. See the class.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-alt-text.php';
		AbleBlocks_Alt_Text::init();

		// Statement generator — called from REST, no hooks of its own.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-statement.php';

		// Block toggles — hide individual blocks from the inserter (safe: they
		// stay registered, so existing pages keep rendering). See the class.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-block-toggles.php';
		AbleBlocks_Block_Toggles::init();

		// Starter patterns — curated layouts built from the blocks. See the class.
		require_once ABLEBLOCKS_DIR . 'includes/class-ableblocks-patterns.php';
		AbleBlocks_Patterns::init();

		add_filter( 'block_type_metadata', array( $this, 'version_block_metadata' ) );
		add_action( 'init', array( $this, 'register_blocks' ) );
		add_filter( 'block_categories_all', array( $this, 'register_block_category' ) );
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_editor_checker' ) );
	}

	/**
	 * Role options for the editor's Visibility panel.
	 *
	 * Localised because the block editor has no REST route that lists roles.
	 *
	 * @return array List of { value, label } role options.
	 */
	private function get_role_options() {
		$options = array();

		if ( ! function_exists( 'wp_roles' ) ) {
			return $options;
		}

		foreach ( wp_roles()->get_names() as $ableblocks_slug => $ableblocks_name ) {
			$options[] = array(
				'value' => $ableblocks_slug,
				'label' => translate_user_role( $ableblocks_name ),
			);
		}

		return $options;
	}

	/**
	 * Enqueue the in-editor accessibility checker (editor only).
	 *
	 * @return void
	 */
	public function enqueue_editor_checker() {
		$asset_path = ABLEBLOCKS_DIR . 'build/index.asset.php';

		if ( ! file_exists( $asset_path ) ) {
			return;
		}

		$asset = require $asset_path;

		wp_enqueue_script(
			'ableblocks-editor',
			ABLEBLOCKS_URL . 'build/index.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_set_script_translations( 'ableblocks-editor', 'rayetun-accessible-blocks' );

		// Roles for the Visibility panel (no REST route lists them).
		wp_add_inline_script(
			'ableblocks-editor',
			'window.ableblocksEditorData = ' . wp_json_encode(
				array( 'roles' => $this->get_role_options() )
			) . ';',
			'before'
		);

		$style_path = ABLEBLOCKS_DIR . 'build/index.css';
		if ( file_exists( $style_path ) ) {
			wp_enqueue_style(
				'ableblocks-editor',
				ABLEBLOCKS_URL . 'build/index.css',
				array( 'wp-components' ),
				$asset['version']
			);
		}
	}

	/**
	 * Use the plugin version as our blocks' asset version.
	 *
	 * WordPress uses block.json's "version" as the ?ver= of the block's
	 * stylesheets. Tying it to the plugin version means every update gives
	 * browsers and page caches a new URL, so nobody keeps stale block CSS.
	 *
	 * @param array $metadata Block metadata read from block.json.
	 * @return array
	 */
	public function version_block_metadata( $metadata ) {
		if ( isset( $metadata['name'] ) && 0 === strpos( $metadata['name'], 'ableblocks/' ) ) {
			$metadata['version'] = ABLEBLOCKS_VERSION;
		}

		return $metadata;
	}

	/**
	 * Register every built block from its block.json metadata.
	 *
	 * @return void
	 */
	public function register_blocks() {
		$manifests = glob( ABLEBLOCKS_DIR . 'build/blocks/*/block.json' );

		if ( empty( $manifests ) ) {
			return;
		}

		foreach ( $manifests as $manifest ) {
			register_block_type( dirname( $manifest ) );
		}
	}

	/**
	 * Add the AbleBlocks category to the inserter, ahead of the defaults.
	 *
	 * @param array $categories Existing block categories.
	 * @return array
	 */
	public function register_block_category( $categories ) {
		return array_merge(
			array(
				array(
					'slug'  => 'ableblocks',
					'title' => __( 'RayEtun Accessible Blocks', 'rayetun-accessible-blocks' ),
					'icon'  => null,
				),
			),
			$categories
		);
	}
}
