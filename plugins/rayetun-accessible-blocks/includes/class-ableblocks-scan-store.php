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
	 * Post-meta key: numeric max-severity rank, so the list can be filtered and
	 * sorted with a plain, indexed meta query instead of unpacking the serialised
	 * counts. 3 = has an error, 2 = a warning, 1 = a notice, 0 = clean.
	 */
	const META_SEVERITY = '_ableblocks_a11y_severity';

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
		// 'ableblocks' is the id the scan runner sends for this plugin's own
		// block checks (src/admin/findings.js); the column holds 20 characters.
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
		update_post_meta( $post_id, self::META_SEVERITY, self::severity_rank( $counts ) );
		update_post_meta( $post_id, self::META_SCANNED, current_time( 'mysql', true ) );

		return $counts;
	}

	/**
	 * Numeric max-severity rank for a post's counts.
	 *
	 * @param array $counts Severity counts.
	 * @return int 3 error, 2 warning, 1 notice, 0 clean.
	 */
	public static function severity_rank( $counts ) {
		if ( (int) $counts['error'] > 0 ) {
			return 3;
		}
		if ( (int) $counts['warning'] > 0 ) {
			return 2;
		}
		if ( (int) $counts['notice'] > 0 ) {
			return 1;
		}
		return 0;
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
	 * Site-wide finding counts by severity, straight from the issues table.
	 *
	 * Uncapped and accurate — the same numbers the dashboard donut and the
	 * trend history record.
	 *
	 * @return array{error:int, warning:int, notice:int, ignored:int}
	 */
	public static function totals() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom table aggregate; there is no core API and the result isn't cacheable across scans.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT severity, ignored, COUNT(*) AS n FROM %i GROUP BY severity, ignored',
				self::table()
			)
		);

		$totals = array(
			'error'   => 0,
			'warning' => 0,
			'notice'  => 0,
			'ignored' => 0,
		);
		foreach ( $rows as $row ) {
			if ( (int) $row->ignored ) {
				$totals['ignored'] += (int) $row->n;
			} elseif ( isset( $totals[ $row->severity ] ) ) {
				$totals[ $row->severity ] += (int) $row->n;
			}
		}

		return $totals;
	}

	/**
	 * Live (non-dismissed) findings grouped by WCAG criterion and rule, for the
	 * accessibility report. One row per rule, with how many times it fired and
	 * how many pages it touched.
	 *
	 * @return array List of { wcag, rule_id, source, severity, count, pages, message }.
	 */
	public static function criteria_breakdown() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Custom-table aggregate for an admin-only report; no core API and not cacheable across scans.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT wcag, rule_id, source, severity, COUNT(*) AS n, COUNT(DISTINCT post_id) AS pages, MIN(message) AS message
				 FROM %i
				 WHERE ignored = 0
				 GROUP BY wcag, rule_id, source, severity
				 ORDER BY wcag ASC, n DESC',
				self::table()
			),
			ARRAY_A
		);

		return array_map(
			static function ( $row ) {
				return array(
					'wcag'     => (string) $row['wcag'],
					'rule_id'  => (string) $row['rule_id'],
					'source'   => (string) $row['source'],
					'severity' => (string) $row['severity'],
					'count'    => (int) $row['n'],
					'pages'    => (int) $row['pages'],
					'message'  => (string) $row['message'],
				);
			},
			$rows ? $rows : array()
		);
	}

	/**
	 * Every scanned post with its stored counts, for the report's per-page table.
	 * Capped so a very large site can't generate an unbounded document.
	 *
	 * @param int $limit Maximum posts to include.
	 * @return array List of { id, title, type, url, counts }.
	 */
	public static function report_posts( $limit = 500 ) {
		$query = new WP_Query(
			array(
				'post_type'      => 'any',
				'post_status'    => 'any',
				'posts_per_page' => (int) $limit, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page
				'no_found_rows'  => true,
				'meta_key'       => self::META_SEVERITY, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- Indexed meta, admin-only.
				'orderby'        => array(
					'meta_value_num' => 'DESC',
					'modified'       => 'DESC',
				),
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- Indexed meta, admin-only report.
				'meta_query'     => array(
					array(
						'key'     => self::META_SEVERITY,
						'compare' => 'EXISTS',
					),
				),
			)
		);

		$posts = array();
		foreach ( $query->posts as $post ) {
			$counts  = get_post_meta( $post->ID, self::META_COUNTS, true );
			$counts  = is_array( $counts ) ? $counts : array();
			$posts[] = array(
				'id'     => (int) $post->ID,
				'title'  => '' !== get_the_title( $post ) ? get_the_title( $post ) : __( '(no title)', 'rayetun-accessible-blocks' ),
				'type'   => $post->post_type,
				'url'    => (string) get_permalink( $post->ID ),
				'counts' => array(
					'error'   => isset( $counts['error'] ) ? (int) $counts['error'] : 0,
					'warning' => isset( $counts['warning'] ) ? (int) $counts['warning'] : 0,
					'notice'  => isset( $counts['notice'] ) ? (int) $counts['notice'] : 0,
					'ignored' => isset( $counts['ignored'] ) ? (int) $counts['ignored'] : 0,
				),
			);
		}

		return $posts;
	}

	/**
	 * Every live (non-dismissed) finding, flat, for the CSV export.
	 *
	 * @param int $limit Row cap.
	 * @return array List of { post_id, title, url, source, rule_id, severity, wcag, message, context }.
	 */
	public static function all_findings( $limit = 5000 ) {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- Admin-only report export from our own table.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT post_id, source, rule_id, severity, wcag, message, context
				 FROM %i
				 WHERE ignored = 0
				 ORDER BY post_id ASC, severity ASC
				 LIMIT %d',
				self::table(),
				(int) $limit
			),
			ARRAY_A
		);

		return $rows ? $rows : array();
	}

	/**
	 * How many posts have stored scan results.
	 *
	 * Every scanned post carries META_SEVERITY, so counting it counts the
	 * scanned set — accurately, whatever any capped list happens to show.
	 *
	 * @return int Number of scanned posts.
	 */
	public static function scanned_count() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.SlowDBQuery -- One indexed meta count on an admin-only screen.
		return (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = %s", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $wpdb->postmeta is a core property.
				self::META_SEVERITY
			)
		);
	}

	/**
	 * Site-wide rollup for the dashboard.
	 *
	 * Totals and the scanned count are computed across the WHOLE site, never a
	 * capped page — on a large site a capped sum would quietly under-report, the
	 * same "never hide what you didn't show" failure the scanner avoids. The
	 * post LIST is paged (offset/limit) and filterable, and returns the true
	 * matching total so the UI can say "showing X of N" and load more.
	 *
	 * @param string $filter 'attention' (has an error or warning) or 'all'.
	 * @param int    $offset List offset.
	 * @param int    $limit  Page size.
	 * @return array{posts: array, totals: array, scannedCount: int, filteredTotal: int, offset: int, limit: int}
	 */
	public static function overview( $filter = 'attention', $offset = 0, $limit = 25 ) {
		$offset = max( 0, (int) $offset );
		$limit  = max( 1, min( 200, (int) $limit ) );

		global $wpdb;

		$totals        = self::totals();
		$scanned_count = self::scanned_count();

		// The filtered, paged list. 'attention' = rank >= 2 (error or warning);
		// 'all' = any scanned post (rank exists). Worst first, then most recent.
		$meta_query = 'all' === $filter
			? array(
				array(
					'key'     => self::META_SEVERITY,
					'compare' => 'EXISTS',
				),
			)
			: array(
				array(
					'key'     => self::META_SEVERITY,
					'value'   => 2,
					'compare' => '>=',
					'type'    => 'NUMERIC',
				),
			);

		$query = new WP_Query(
			array(
				'post_type'      => 'any',
				'post_status'    => 'any',
				'posts_per_page' => $limit,
				'offset'         => $offset,
				'meta_key'       => self::META_SEVERITY, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- Indexed meta, admin-only.
				'orderby'        => array(
					'meta_value_num' => 'DESC',
					'modified'       => 'DESC',
				),
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- The dashboard's whole job; indexed meta, admin-only.
				'meta_query'     => $meta_query,
			)
		);

		$posts = array();
		foreach ( $query->posts as $post ) {
			$counts = get_post_meta( $post->ID, self::META_COUNTS, true );
			$counts = is_array( $counts ) ? $counts : array();
			$posts[] = array(
				'id'      => (int) $post->ID,
				'title'   => get_the_title( $post ) !== '' ? get_the_title( $post ) : __( '(no title)', 'rayetun-accessible-blocks' ),
				'type'    => $post->post_type,
				'status'  => (string) get_post_meta( $post->ID, self::META_STATUS, true ),
				'counts'  => array(
					'error'   => isset( $counts['error'] ) ? (int) $counts['error'] : 0,
					'warning' => isset( $counts['warning'] ) ? (int) $counts['warning'] : 0,
					'notice'  => isset( $counts['notice'] ) ? (int) $counts['notice'] : 0,
					'ignored' => isset( $counts['ignored'] ) ? (int) $counts['ignored'] : 0,
				),
				'scanned' => (string) get_post_meta( $post->ID, self::META_SCANNED, true ),
				'editUrl' => get_edit_post_link( $post->ID, 'raw' ),
			);
		}

		return array(
			'posts'         => $posts,
			'totals'        => $totals,
			'scannedCount'  => $scanned_count,
			'filteredTotal' => (int) $query->found_posts,
			'offset'        => $offset,
			'limit'         => $limit,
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
				"DELETE FROM {$wpdb->postmeta} WHERE meta_key IN (%s, %s, %s, %s)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $wpdb->postmeta is a core property.
				self::META_STATUS,
				self::META_COUNTS,
				self::META_SEVERITY,
				self::META_SCANNED
			)
		);
	}
}
