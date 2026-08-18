<?php
/**
 * The per-item accessibility status column in the admin post lists.
 *
 * Reads only the post-meta summary the scan wrote (ADR-004 §6) — never queries
 * the issues table per row — so adding it to a list screen costs nothing. It is
 * a status at a glance, and it is careful about the one word it must not imply:
 * "pass" here means "no automated findings", not "accessible".
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Adds and renders the "Accessibility" list column for every scannable type.
 */
class AbleBlocks_Scan_Column {

	const COLUMN = 'ableblocks_a11y';

	/**
	 * Hook registration — one column across every public post type.
	 */
	public static function init() {
		add_action( 'admin_init', array( __CLASS__, 'register_columns' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_styles' ) );
	}

	/**
	 * Attach the column + sorting to each scannable post type's list table.
	 */
	public static function register_columns() {
		$types = get_post_types( array( 'public' => true ), 'names' );
		unset( $types['attachment'] );

		foreach ( $types as $type ) {
			add_filter( "manage_edit-{$type}_columns", array( __CLASS__, 'add_column' ) );
			add_action( "manage_{$type}_posts_custom_column", array( __CLASS__, 'render_column' ), 10, 2 );
			add_filter( "manage_edit-{$type}_sortable_columns", array( __CLASS__, 'sortable' ) );
		}

		add_action( 'pre_get_posts', array( __CLASS__, 'orderby' ) );
	}

	/**
	 * Add our column header.
	 *
	 * @param array $columns Existing columns.
	 * @return array Columns with ours appended.
	 */
	public static function add_column( $columns ) {
		$columns[ self::COLUMN ] = __( 'Accessibility', 'rayetun-accessible-blocks' );
		return $columns;
	}

	/**
	 * Render one cell from the post's meta summary.
	 *
	 * @param string $column  Column id.
	 * @param int    $post_id Post id.
	 */
	public static function render_column( $column, $post_id ) {
		if ( self::COLUMN !== $column ) {
			return;
		}

		$status = get_post_meta( $post_id, AbleBlocks_Scan_Store::META_STATUS, true );
		$counts = get_post_meta( $post_id, AbleBlocks_Scan_Store::META_COUNTS, true );

		if ( '' === $status ) {
			printf(
				'<span class="ableblocks-a11y-badge is-unscanned">%s</span>',
				esc_html__( 'Not scanned', 'rayetun-accessible-blocks' )
			);
			return;
		}

		$errors   = isset( $counts['error'] ) ? (int) $counts['error'] : 0;
		$warnings = isset( $counts['warning'] ) ? (int) $counts['warning'] : 0;
		$notices  = isset( $counts['notice'] ) ? (int) $counts['notice'] : 0;
		$total    = $errors + $warnings + $notices;

		if ( 'pass' === $status || 0 === $total ) {
			printf(
				// "No issues found" — deliberately not "Accessible". Automated
				// checks are a floor, not a certificate (ADR-004 §7).
				'<span class="ableblocks-a11y-badge is-pass" title="%s">%s</span>',
				esc_attr__( 'No automated issues found. Automated checks cover only part of accessibility.', 'rayetun-accessible-blocks' ),
				esc_html__( 'No issues found', 'rayetun-accessible-blocks' )
			);
			return;
		}

		$parts = array();
		if ( $errors ) {
			/* translators: %d: number of errors. */
			$parts[] = sprintf( _n( '%d error', '%d errors', $errors, 'rayetun-accessible-blocks' ), $errors );
		}
		if ( $warnings ) {
			/* translators: %d: number of warnings. */
			$parts[] = sprintf( _n( '%d warning', '%d warnings', $warnings, 'rayetun-accessible-blocks' ), $warnings );
		}
		if ( $notices ) {
			/* translators: %d: number of notices. */
			$parts[] = sprintf( _n( '%d notice', '%d notices', $notices, 'rayetun-accessible-blocks' ), $notices );
		}

		$level = $errors > 0 ? 'is-error' : 'is-warning';
		printf(
			'<span class="ableblocks-a11y-badge %1$s">%2$s</span>',
			esc_attr( $level ),
			esc_html( implode( ', ', $parts ) )
		);
	}

	/**
	 * Make the column sortable.
	 *
	 * @param array $columns Sortable columns.
	 * @return array Columns with ours.
	 */
	public static function sortable( $columns ) {
		$columns[ self::COLUMN ] = self::COLUMN;
		return $columns;
	}

	/**
	 * Order the list by error count when our column is the sort.
	 *
	 * Sorting on a numeric meta value, so worst-first is genuinely useful — the
	 * pages that need attention rise to the top. Unscanned posts have no meta
	 * and fall to the end, which is the right place for "we don't know yet".
	 *
	 * @param WP_Query $query The list query.
	 */
	public static function orderby( $query ) {
		if ( ! is_admin() || ! $query->is_main_query() ) {
			return;
		}
		if ( self::COLUMN !== $query->get( 'orderby' ) ) {
			return;
		}

		$query->set( 'meta_key', AbleBlocks_Scan_Store::META_COUNTS );
		$query->set( 'orderby', 'meta_value' );
	}

	/**
	 * Minimal badge styling, attached to a registered handle via
	 * wp_add_inline_style() so it goes through the enqueue pipeline rather than a
	 * raw <style> echo. Only the post-list screen (edit.php) needs it.
	 *
	 * Colour is never the only signal — every badge carries its text (1.4.1),
	 * and the palette clears contrast on the list table's white background.
	 *
	 * @param string $hook Current admin page.
	 */
	public static function enqueue_styles( $hook ) {
		if ( 'edit.php' !== $hook ) {
			return;
		}

		$css = '.ableblocks-a11y-badge{display:inline-block;padding:2px 8px;border-radius:3px;font-size:12px;line-height:1.6;white-space:nowrap}'
			. '.ableblocks-a11y-badge.is-pass{background:#edfaef;color:#0a6b1f}'
			. '.ableblocks-a11y-badge.is-warning{background:#fcf4e4;color:#8a6100}'
			. '.ableblocks-a11y-badge.is-error{background:#fcf0f1;color:#9a1b20}'
			. '.ableblocks-a11y-badge.is-unscanned{background:#f0f0f1;color:#646970}';

		wp_register_style( 'ableblocks-scan-column', false, array(), ABLEBLOCKS_VERSION );
		wp_enqueue_style( 'ableblocks-scan-column' );
		wp_add_inline_style( 'ableblocks-scan-column', $css );
	}
}
