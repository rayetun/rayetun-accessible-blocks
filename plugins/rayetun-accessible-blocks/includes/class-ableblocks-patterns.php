<?php
/**
 * Block patterns — a small, curated set of starter layouts built from the
 * AbleBlocks blocks, so a block that's intimidating when empty (a Slider, a
 * Pricing Table) can be dropped in already filled and then edited.
 *
 * WordPress auto-registers a `patterns/` directory for *themes* only; a plugin
 * has to register its own. This loader mirrors the theme convention so each
 * pattern stays in its own file with header comments (Title / Slug / Categories
 * / Block Types) and readable block markup — no giant PHP strings.
 *
 * The patterns are deliberately text- and layout-driven: no bundled photos, so
 * nothing here carries an image-licensing question, and they read the same in
 * any theme. `Block Types` ties a pattern to its block so it also surfaces in
 * that block's context, not only the inserter's Patterns tab.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the AbleBlocks pattern category and loads the pattern files.
 */
class AbleBlocks_Patterns {

	const CATEGORY = 'ableblocks';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
	}

	/**
	 * Register the category and every pattern file in patterns/.
	 */
	public static function register() {
		if ( ! function_exists( 'register_block_pattern' ) ) {
			return;
		}

		register_block_pattern_category(
			self::CATEGORY,
			array( 'label' => __( 'Rayetun Accessible Blocks', 'rayetun-accessible-blocks' ) )
		);

		$files = glob( ABLEBLOCKS_DIR . 'patterns/*.php' );
		if ( empty( $files ) ) {
			return;
		}

		foreach ( $files as $file ) {
			self::register_file( $file );
		}
	}

	/**
	 * Parse one pattern file's headers and body and register it.
	 *
	 * The body is captured by including the file, so a pattern may use PHP (for
	 * translation or escaping) if it ever needs to — today they're static markup.
	 *
	 * @param string $file Absolute path to the pattern file.
	 */
	private static function register_file( $file ) {
		$headers = get_file_data(
			$file,
			array(
				'title'       => 'Title',
				'slug'        => 'Slug',
				'description' => 'Description',
				'categories'  => 'Categories',
				'blockTypes'  => 'Block Types',
				'keywords'    => 'Keywords',
				'viewportW'   => 'Viewport Width',
			)
		);

		if ( empty( $headers['title'] ) || empty( $headers['slug'] ) ) {
			return;
		}

		ob_start();
		include $file;
		$content = ob_get_clean();

		if ( '' === trim( $content ) ) {
			return;
		}

		$args = array(
			'title'      => $headers['title'],
			'content'    => $content,
			'categories' => self::split( $headers['categories'], array( self::CATEGORY ) ),
		);

		if ( '' !== $headers['description'] ) {
			$args['description'] = $headers['description'];
		}
		$block_types = self::split( $headers['blockTypes'], array() );
		if ( ! empty( $block_types ) ) {
			$args['blockTypes'] = $block_types;
		}
		$keywords = self::split( $headers['keywords'], array() );
		if ( ! empty( $keywords ) ) {
			$args['keywords'] = $keywords;
		}
		if ( '' !== $headers['viewportW'] ) {
			$args['viewportWidth'] = (int) $headers['viewportW'];
		}

		register_block_pattern( $headers['slug'], $args );
	}

	/**
	 * Split a comma-separated header into a trimmed list.
	 *
	 * @param string $value    The raw header value.
	 * @param array  $fallback Value when the header is empty.
	 * @return array
	 */
	private static function split( $value, $fallback ) {
		$value = trim( (string) $value );
		if ( '' === $value ) {
			return $fallback;
		}
		return array_values( array_filter( array_map( 'trim', explode( ',', $value ) ) ) );
	}
}
