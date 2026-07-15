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
		add_action( 'init', array( $this, 'register_blocks' ) );
		add_filter( 'block_categories_all', array( $this, 'register_block_category' ) );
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
					'title' => __( 'AbleBlocks', 'ableblocks' ),
					'icon'  => null,
				),
			),
			$categories
		);
	}
}
