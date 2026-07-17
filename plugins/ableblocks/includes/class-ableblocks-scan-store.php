<?php
/**
 * Accessibility scan storage.
 *
 * ADR-004 §6: issues live in a custom table (indexed, queried by post / rule /
 * severity — relational data, not serialised meta), while a small summary lives
 * in post meta so the admin list column is cheap on every row.
 *
 * An issue's identity (ADR-004 §5) is a hash of its rule and its normalised
 * element, NOT a CSS selector — a selector moves the instant anything above it
 * changes. The consequence is deliberate: editing the element re-raises the
 * issue and re-opens any dismissal, because an ignore is a human judgement
 * about a *specific* piece of content. An ignore that silently carried onto
 * different content is how a dismissed finding becomes a permanent blind spot.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Owns the issues table and the per-post meta summary.
 */
class AbleBlocks_Scan_Store {

	/**
	 * Schema version. Bump when the table structure changes; upgrade() runs
	 * dbDelta on the difference.
	 */
	const SCHEMA_VERSION = 1;

	/** Option holding the installed schema version. */
	const SCHEMA_OPTION = 'ableblocks_scan_schema';

	/** Post-meta key: overall status ('pass' | 'issues' | 'scanned' — see status_for()). */
	const META_STATUS = '_ableblocks_a11y_status';

	/** Post-meta key: counts by severity, as { error, warning, notice, ignored }. */
	const META_COUNTS = '_ableblocks_a11y_counts';

	/** Post-meta key: when the post was last scanned (MySQL datetime, UTC). */
	const META_SCANNED = '_ableblocks_a11y_scanned';

	/**
	 * The issues table name, with the site prefix.
	 *
	 * @return string Table name.
	 */
	public static function table() {
		global $wpdb;
		return $wpdb->prefix . 'ableblocks_a11y_issues';
	}

	/**
	 * Create or migrate the schema. Idempotent — safe to call on every load,
	 * cheap because it early-returns once the version matches.
	 */
	public static function maybe_upgrade() {
		if ( (int) get_option( self::SCHEMA_OPTION ) === self::SCHEMA_VERSION ) {
			return;
		}
		self::install();
		update_option( self::SCHEMA_OPTION, self::SCHEMA_VERSION );
	}

	/**
	 * Run dbDelta for the issues table.
	 *
	 * Indexed for the three queries the dashboard actually runs: everything for
	 * one post, everything of one severity, and everything for one rule. The
	 * fingerprint has its own index so an upsert can find the prior row.
	 */
	public static function install() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		$table   = self::table();
		$charset = $wpdb->get_charset_collate();

		// dbDelta is exacting about formatting: two spaces after PRIMARY KEY,
		// lowercase types, one field per line. Do not "tidy" this.
		$sql = "CREATE TABLE {$table} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			post_id bigint(20) unsigned NOT NULL,
			fingerprint char(64) NOT NULL,
			source varchar(20) NOT NULL,
			rule_id varchar(100) NOT NULL,
			severity varchar(20) NOT NULL,
			wcag varchar(60) NOT NULL DEFAULT '',
			message text NOT NULL,
			context text NOT NULL,
			ignored tinyint(1) NOT NULL DEFAULT 0,
			ignored_by bigint(20) unsigned NOT NULL DEFAULT 0,
			ignored_at datetime DEFAULT NULL,
			ignore_note text NOT NULL,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY post_id (post_id),
			KEY severity (severity),
			KEY rule_id (rule_id),
			UNIQUE KEY post_fingerprint (post_id, fingerprint)
		) {$charset};";

		dbDelta( $sql );
	}

	/**
	 * Fingerprint an issue: stable across re-scans, changes when the element
	 * changes. rule + normalised element, hashed. (ADR-004 §5.)
	 *
	 * @param string $rule_id The rule that fired.
	 * @param string $element The offending element's outer HTML (or our block
	 *                        context for AbleBlocks findings).
	 * @return string 64-char hex.
	 */
	public static function fingerprint( $rule_id, $element ) {
		$normalised = preg_replace( '/\s+/', ' ', trim( (string) $element ) );
		return hash( 'sha256', $rule_id . '|' . $normalised );
	}

	/**
	 * Replace a post's findings with a fresh scan, preserving dismissals.
	 *
	 * The whole method runs so that a re-scan never silently loses an ignore:
	 * we read the existing dismissals keyed by fingerprint, delete the post's
	 * rows, insert the new findings, and carry each dismissal forward ONLY onto
	 * a finding whose fingerprint still matches. A finding that changed gets a
	 * new fingerprint and therefore no dismissal — correct, per ADR-004 §5.
	 *
	 * @param int   $post_id  The post scanned.
	 * @param array $findings List of findings; see save_finding() for the shape.
	 * @return array Summary counts written to meta.
	 */
	public static function replace_for_post( $post_id, array $findings ) {
		global $wpdb;
		$post_id = absint( $post_id );

		// %i is the identifier placeholder (WP 6.7+, our minimum) — the table
		// name goes through prepare() rather than being interpolated, which is
		// both correct and what the linters want to see.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table; no core API, and results aren't cacheable across the write below.
		$prior = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT fingerprint, ignored, ignored_by, ignored_at, ignore_note FROM %i WHERE post_id = %d AND ignored = 1',
				self::table(),
				$post_id
			),
			OBJECT_K
		);

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table.
		$wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE post_id = %d', self::table(), $post_id ) );

		$now = current_time( 'mysql', true );
		foreach ( $findings as $finding ) {
			$fp        = self::fingerprint(
				isset( $finding['rule_id'] ) ? $finding['rule_id'] : '',
				isset( $finding['element'] ) ? $finding['element'] : ''
			);
			$carried   = isset( $prior[ $fp ] ) ? $prior[ $fp ] : null;
			self::insert_finding( $post_id, $fp, $finding, $carried, $now );
		}

		return self::refresh_summary( $post_id );
	}

	/**
	 * Insert one finding row.
	 *
	 * @param int         $post_id The post.
	 * @param string      $fp      Fingerprint.
	 * @param array       $finding Finding data.
	 * @param object|null $carried A preserved dismissal, or null.
	 * @param string      $now     UTC datetime.
	 */
	private static function insert_finding( $post_id, $fp, array $finding, $carried, $now ) {
		global $wpdb;

		$severity = in_array( ( $finding['severity'] ?? '' ), array( 'error', 'warning', 'notice' ), true )
			? $finding['severity']
			: 'notice';
		$source = in_array( ( $finding['source'] ?? '' ), array( 'axe', 'ableblocks' ), true )
			? $finding['source']
			: 'axe';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table.
		$wpdb->insert(
			self::table(),
			array(
				'post_id'     => $post_id,
				'fingerprint' => $fp,
				'source'      => $source,
				'rule_id'     => (string) ( $finding['rule_id'] ?? '' ),
				'severity'    => $severity,
				'wcag'        => (string) ( $finding['wcag'] ?? '' ),
				'message'     => (string) ( $finding['message'] ?? '' ),
				'context'     => (string) ( $finding['element'] ?? '' ),
				'ignored'     => $carried ? 1 : 0,
				'ignored_by'  => $carried ? (int) $carried->ignored_by : 0,
				'ignored_at'  => $carried ? $carried->ignored_at : null,
				'ignore_note' => $carried ? (string) $carried->ignore_note : '',
				'created_at'  => $now,
			),
			array( '%d', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%d', '%d', '%s', '%s', '%s' )
		);
	}

	/**
	 * Set or clear a dismissal, recording who and when (ADR-004 §6, audit trail).
	 *
	 * @param int    $issue_id The issue row.
	 * @param bool   $ignore   True to dismiss, false to restore.
	 * @param string $note     The reason (stored, never required to be unique).
	 * @param int    $user_id  Who did it.
	 * @return bool Whether a row changed.
	 */
	public static function set_ignored( $issue_id, $ignore, $note, $user_id ) {
		global $wpdb;
		$issue_id = absint( $issue_id );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table.
		$row = $wpdb->get_row(
			$wpdb->prepare( 'SELECT post_id FROM %i WHERE id = %d', self::table(), $issue_id )
		);
		if ( ! $row ) {
			return false;
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table.
		$updated = $wpdb->update(
			self::table(),
			$ignore
				? array(
					'ignored'     => 1,
					'ignored_by'  => absint( $user_id ),
					'ignored_at'  => current_time( 'mysql', true ),
					'ignore_note' => (string) $note,
				)
				: array(
					'ignored'     => 0,
					'ignored_by'  => 0,
					'ignored_at'  => null,
					'ignore_note' => '',
				),
			array( 'id' => $issue_id ),
			$ignore ? array( '%d', '%d', '%s', '%s' ) : array( '%d', '%d', '%s', '%s' ),
			array( '%d' )
		);

		self::refresh_summary( (int) $row->post_id );
		return false !== $updated;
	}

	/**
	 * All issues for a post, dismissed ones last.
	 *
	 * @param int $post_id The post.
	 * @return array Rows.
	 */
	public static function issues_for_post( $post_id ) {
		global $wpdb;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table.
		return $wpdb->get_results(
			$wpdb->prepare(
				'SELECT * FROM %i WHERE post_id = %d ORDER BY ignored ASC, FIELD(severity, %s, %s, %s), rule_id ASC',
				self::table(),
				absint( $post_id ),
				'error',
				'warning',
				'notice'
			)
		);
	}

	/**
	 * Recompute a post's meta summary from its rows.
	 *
	 * Dismissed findings are counted separately, never folded into the live
	 * totals — a dismissal is "a human looked and decided", not "gone".
	 *
	 * @param int $post_id The post.
	 * @return array The counts written.
	 */
	public static function refresh_summary( $post_id ) {
		global $wpdb;
		$post_id = absint( $post_id );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT severity, ignored, COUNT(*) AS n FROM %i WHERE post_id = %d GROUP BY severity, ignored',
				self::table(),
				$post_id
			)
		);

		$counts = array(
			'error'   => 0,
			'warning' => 0,
			'notice'  => 0,
			'ignored' => 0,
		);
		foreach ( $rows as $row ) {
			if ( (int) $row->ignored ) {
				$counts['ignored'] += (int) $row->n;
			} elseif ( isset( $counts[ $row->severity ] ) ) {
				$counts[ $row->severity ] += (int) $row->n;
			}
		}

		update_post_meta( $post_id, self::META_COUNTS, $counts );
		update_post_meta( $post_id, self::META_STATUS, self::status_for( $counts ) );
		update_post_meta( $post_id, self::META_SCANNED, current_time( 'mysql', true ) );

		return $counts;
	}

	/**
	 * Derive the at-a-glance status from counts.
	 *
	 * 'issues'  — one or more live errors/warnings/notices.
	 * 'pass'    — scanned, nothing live (dismissed-only still counts as pass:
	 *             a human cleared them). Note this is "no automated findings",
	 *             NOT "accessible" — the UI must never conflate the two.
	 *
	 * @param array $counts Severity counts.
	 * @return string Status.
	 */
	public static function status_for( $counts ) {
		$live = (int) $counts['error'] + (int) $counts['warning'] + (int) $counts['notice'];
		return $live > 0 ? 'issues' : 'pass';
	}

	/**
	 * Site-wide rollup for the dashboard: every post that has been scanned,
	 * newest issues first, plus totals.
	 *
	 * Reads the meta summary, not the issues table, so it stays cheap even on a
	 * big site — one meta_query, no per-post work.
	 *
	 * @return array{posts: array, totals: array, scannedCount: int}
	 */
	public static function overview() {
		$scanned = get_posts(
			array(
				'post_type'      => 'any',
				'post_status'    => 'any',
				'posts_per_page' => 500,
				'meta_key'       => self::META_STATUS, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- Indexed meta, admin-only dashboard.
				'orderby'        => 'modified',
				'order'          => 'DESC',
				'no_found_rows'  => true,
			)
		);

		$totals = array(
			'error'   => 0,
			'warning' => 0,
			'notice'  => 0,
			'ignored' => 0,
		);
		$posts = array();

		foreach ( $scanned as $post ) {
			$counts = get_post_meta( $post->ID, self::META_COUNTS, true );
			$counts = is_array( $counts ) ? $counts : array();
			foreach ( array_keys( $totals ) as $k ) {
				$totals[ $k ] += isset( $counts[ $k ] ) ? (int) $counts[ $k ] : 0;
			}

			$posts[] = array(
				'id'        => (int) $post->ID,
				'title'     => get_the_title( $post ) !== '' ? get_the_title( $post ) : __( '(no title)', 'ableblocks' ),
				'type'      => $post->post_type,
				'status'    => (string) get_post_meta( $post->ID, self::META_STATUS, true ),
				'counts'    => array(
					'error'   => isset( $counts['error'] ) ? (int) $counts['error'] : 0,
					'warning' => isset( $counts['warning'] ) ? (int) $counts['warning'] : 0,
					'notice'  => isset( $counts['notice'] ) ? (int) $counts['notice'] : 0,
					'ignored' => isset( $counts['ignored'] ) ? (int) $counts['ignored'] : 0,
				),
				'scanned'   => (string) get_post_meta( $post->ID, self::META_SCANNED, true ),
				'editUrl'   => get_edit_post_link( $post->ID, 'raw' ),
			);
		}

		return array(
			'posts'        => $posts,
			'totals'       => $totals,
			'scannedCount' => count( $scanned ),
		);
	}

	/**
	 * Drop everything this feature stored. Called from uninstall.php.
	 */
	public static function uninstall() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- DROP on our own table at uninstall.
		$wpdb->query( $wpdb->prepare( 'DROP TABLE IF EXISTS %i', self::table() ) );
		delete_option( self::SCHEMA_OPTION );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.SlowDBQuery -- One-time uninstall cleanup on our own meta keys.
		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$wpdb->postmeta} WHERE meta_key IN (%s, %s, %s)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $wpdb->postmeta is a core property.
				self::META_STATUS,
				self::META_COUNTS,
				self::META_SCANNED
			)
		);
	}
}
