<?php
/**
 * Scan trend history — a small, capped log of site-wide totals over time.
 *
 * Each completed site scan appends one snapshot (the current error / warning /
 * notice / dismissed counts and how many pages were scanned). The dashboard
 * charts these so an owner can see the trajectory — "errors 12 → 3" — rather
 * than only today's number. That is the whole feature: honest progress, from
 * data we already compute, with no new claim attached.
 *
 * Stored as one option holding a capped array (snapshots are tiny and few — one
 * per scan run — so a table and its migration would be overkill). Newest last.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Records and returns the scan trend history.
 */
class AbleBlocks_Scan_History {

	/**
	 * Option holding the capped snapshot array.
	 */
	const OPTION = 'ableblocks_scan_history';

	/**
	 * How many snapshots to keep. Enough for a long trend, small enough that the
	 * option stays tiny.
	 */
	const MAX = 90;

	/**
	 * The stored snapshots, oldest first.
	 *
	 * @return array List of { t, error, warning, notice, ignored, scanned }.
	 */
	public static function get() {
		$stored = get_option( self::OPTION, array() );
		return is_array( $stored ) ? array_values( $stored ) : array();
	}

	/**
	 * Append a snapshot of the current site-wide totals.
	 *
	 * Called when a full scan run finishes. The totals come from the store, not
	 * the client, so the record is authoritative regardless of what the browser
	 * posted. Returns the (capped) history so the caller can refresh in one trip.
	 *
	 * @return array The history after appending.
	 */
	public static function record() {
		$totals = AbleBlocks_Scan_Store::totals();

		$snapshot = array(
			't'       => gmdate( 'c' ),
			'error'   => (int) $totals['error'],
			'warning' => (int) $totals['warning'],
			'notice'  => (int) $totals['notice'],
			'ignored' => (int) $totals['ignored'],
			'scanned' => AbleBlocks_Scan_Store::scanned_count(),
		);

		$history   = self::get();
		$history[] = $snapshot;

		// Keep only the most recent MAX.
		if ( count( $history ) > self::MAX ) {
			$history = array_slice( $history, -self::MAX );
		}

		update_option( self::OPTION, $history, false );

		return $history;
	}

	/**
	 * Remove the stored history (uninstall).
	 */
	public static function uninstall() {
		delete_option( self::OPTION );
	}
}
