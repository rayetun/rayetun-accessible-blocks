<?php
/**
 * Scheduled accessibility summary email.
 *
 * Emails a digest of the *stored* scan results on a schedule. The one thing the
 * copy must never blur: this does NOT run a new scan. Scanning happens in a
 * browser (axe needs real layout — ADR-004), so a cron job can only report what
 * the last scan found. The email says so, and says when that scan was, rather
 * than implying the numbers are fresh.
 *
 * Off by default. The site owner turns it on, picks the address, and can turn it
 * off again from the same screen — the email repeats where.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Owns the report option, its cron schedule, and the email itself.
 */
class AbleBlocks_Email_Report {

	const OPTION = 'ableblocks_email_report';
	const HOOK   = 'ableblocks_email_report_send';

	/** Our own monthly recurrence (WordPress ships hourly/daily/weekly only). */
	const MONTHLY = 'ableblocks_monthly';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_filter( 'cron_schedules', array( __CLASS__, 'add_schedule' ) ); // phpcs:ignore WordPress.WP.CronInterval.ChangeDetected -- Adds a monthly interval; nothing sub-hourly.
		add_action( self::HOOK, array( __CLASS__, 'send' ) );
		// Keep the scheduled event in step with the setting (e.g. after an update
		// or if the event was lost).
		add_action( 'admin_init', array( __CLASS__, 'ensure_scheduled' ) );
	}

	/**
	 * Register the monthly recurrence.
	 *
	 * @param array $schedules Existing schedules.
	 * @return array
	 */
	public static function add_schedule( $schedules ) {
		if ( ! isset( $schedules[ self::MONTHLY ] ) ) {
			$schedules[ self::MONTHLY ] = array(
				'interval' => 30 * DAY_IN_SECONDS,
				'display'  => __( 'Once a month', 'rayetun-accessible-blocks' ),
			);
		}
		return $schedules;
	}

	/**
	 * Default settings — off, to the site admin, weekly.
	 *
	 * @return array
	 */
	public static function defaults() {
		return array(
			'enabled'   => false,
			'frequency' => 'weekly',
			'recipient' => (string) get_option( 'admin_email' ),
		);
	}

	/**
	 * Current settings.
	 *
	 * @return array
	 */
	public static function get() {
		$saved = get_option( self::OPTION, array() );
		return wp_parse_args( is_array( $saved ) ? $saved : array(), self::defaults() );
	}

	/**
	 * Clean incoming settings.
	 *
	 * @param array $input Raw input.
	 * @return array
	 */
	public static function sanitize( $input ) {
		$defaults  = self::defaults();
		$frequency = isset( $input['frequency'] ) && in_array( $input['frequency'], array( 'weekly', 'monthly' ), true )
			? $input['frequency']
			: $defaults['frequency'];
		$recipient = isset( $input['recipient'] ) ? sanitize_email( (string) $input['recipient'] ) : '';

		return array(
			'enabled'   => ! empty( $input['enabled'] ),
			'frequency' => $frequency,
			'recipient' => is_email( $recipient ) ? $recipient : $defaults['recipient'],
		);
	}

	/**
	 * Save settings and re-arm the schedule to match.
	 *
	 * @param array $input Raw input.
	 * @return array The saved settings.
	 */
	public static function update( $input ) {
		$clean = self::sanitize( $input );
		update_option( self::OPTION, $clean );
		self::reschedule( $clean );
		return $clean;
	}

	/**
	 * Recurrence slug for a frequency.
	 *
	 * @param string $frequency 'weekly' or 'monthly'.
	 * @return string
	 */
	private static function recurrence( $frequency ) {
		return 'monthly' === $frequency ? self::MONTHLY : 'weekly';
	}

	/**
	 * Clear any existing event and schedule a fresh one when enabled.
	 *
	 * The first email lands one full period out, so switching it on doesn't
	 * immediately mail anybody.
	 *
	 * @param array|null $settings Settings, or null to read them.
	 */
	public static function reschedule( $settings = null ) {
		$settings = null === $settings ? self::get() : $settings;

		$existing = wp_next_scheduled( self::HOOK );
		if ( $existing ) {
			wp_unschedule_event( $existing, self::HOOK );
		}

		if ( empty( $settings['enabled'] ) ) {
			return;
		}

		$recurrence = self::recurrence( $settings['frequency'] );
		$interval   = 'monthly' === $settings['frequency'] ? 30 * DAY_IN_SECONDS : WEEK_IN_SECONDS;
		wp_schedule_event( time() + $interval, $recurrence, self::HOOK );
	}

	/**
	 * Make the scheduled event match the setting.
	 */
	public static function ensure_scheduled() {
		$settings = self::get();
		$has      = (bool) wp_next_scheduled( self::HOOK );

		if ( ( ! empty( $settings['enabled'] ) && ! $has ) || ( empty( $settings['enabled'] ) && $has ) ) {
			self::reschedule( $settings );
		}
	}

	/**
	 * When the most recent scan wrote its results, or '' if nothing is scanned.
	 *
	 * @return string A localised date/time, or ''.
	 */
	public static function last_scanned() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.SlowDBQuery -- One indexed meta max, run from cron.
		$latest = $wpdb->get_var(
			$wpdb->prepare(
				"SELECT MAX(meta_value) FROM {$wpdb->postmeta} WHERE meta_key = %s", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- core property.
				AbleBlocks_Scan_Store::META_SCANNED
			)
		);

		if ( ! $latest ) {
			return '';
		}
		$time = strtotime( (string) $latest );
		return $time
			? wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $time )
			: '';
	}

	/**
	 * Build the summary email body.
	 *
	 * Plain text on purpose: it renders everywhere, can't break, and needs no
	 * styling to be readable — which is the point of an accessibility plugin.
	 *
	 * @param array $overview AbleBlocks_Scan_Store::overview() output.
	 * @return string
	 */
	public static function build_body( $overview ) {
		$totals  = isset( $overview['totals'] ) ? $overview['totals'] : array();
		$errors  = isset( $totals['error'] ) ? (int) $totals['error'] : 0;
		$warns   = isset( $totals['warning'] ) ? (int) $totals['warning'] : 0;
		$ignored = isset( $totals['ignored'] ) ? (int) $totals['ignored'] : 0;
		$scanned = isset( $overview['scannedCount'] ) ? (int) $overview['scannedCount'] : 0;
		$posts   = isset( $overview['posts'] ) ? (array) $overview['posts'] : array();

		$lines = array();

		$lines[] = sprintf(
			/* translators: %s: site name. */
			__( 'Accessibility summary for %s', 'rayetun-accessible-blocks' ),
			wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES )
		);
		$lines[] = '';

		if ( 0 === $scanned ) {
			$lines[] = __( 'No pages have been scanned yet, so there is nothing to report. Open the dashboard and run a scan to get started.', 'rayetun-accessible-blocks' );
		} else {
			$when = self::last_scanned();
			$lines[] = '' !== $when
				/* translators: %s: date and time of the last scan. */
				? sprintf( __( 'Based on your last scan, run on %s.', 'rayetun-accessible-blocks' ), $when )
				: __( 'Based on your most recent stored scan.', 'rayetun-accessible-blocks' );
			$lines[] = '';
			/* translators: %d: number of pages. */
			$lines[] = sprintf( __( 'Pages scanned: %d', 'rayetun-accessible-blocks' ), $scanned );
			/* translators: %d: number of errors. */
			$lines[] = sprintf( __( 'Errors: %d', 'rayetun-accessible-blocks' ), $errors );
			/* translators: %d: number of warnings. */
			$lines[] = sprintf( __( 'Warnings: %d', 'rayetun-accessible-blocks' ), $warns );
			/* translators: %d: number of dismissed findings. */
			$lines[] = sprintf( __( 'Dismissed: %d', 'rayetun-accessible-blocks' ), $ignored );
			$lines[] = '';

			/*
			 * Only name a page if it actually has something on it. The stored
			 * per-post severity can outlive the findings it summarised (a
			 * cleared table, a bulk dismissal), and a list headed "needing
			 * attention" whose every row reads "0 errors, 0 warnings" is worse
			 * than no list at all.
			 */
			$listed = array();
			foreach ( $posts as $post ) {
				$counts    = isset( $post['counts'] ) ? $post['counts'] : array();
				$p_errors  = isset( $counts['error'] ) ? (int) $counts['error'] : 0;
				$p_warns   = isset( $counts['warning'] ) ? (int) $counts['warning'] : 0;
				if ( 0 === $p_errors && 0 === $p_warns ) {
					continue;
				}
				$listed[] = sprintf(
					/* translators: 1: page title, 2: error count, 3: warning count. */
					__( '- %1$s — %2$d errors, %3$d warnings', 'rayetun-accessible-blocks' ),
					isset( $post['title'] ) ? $post['title'] : '',
					$p_errors,
					$p_warns
				);
			}

			if ( ! empty( $listed ) ) {
				$lines[] = __( 'Pages needing attention:', 'rayetun-accessible-blocks' );
				$lines   = array_merge( $lines, $listed );
			} else {
				$lines[] = __( 'No pages currently need attention.', 'rayetun-accessible-blocks' );
			}
			$lines[] = '';
		}

		$lines[] = __( 'Open the dashboard:', 'rayetun-accessible-blocks' );
		$lines[] = admin_url( 'admin.php?page=ableblocks-accessibility' );
		$lines[] = '';
		$lines[] = __( 'Note: this summary reports your last stored scan — it does not run a new one. Scans run in your browser from the dashboard.', 'rayetun-accessible-blocks' );
		$lines[] = __( 'Automated checks are a floor, not a certificate. They catch only part of WCAG; a clean scan does not mean a page is accessible.', 'rayetun-accessible-blocks' );
		$lines[] = '';
		$lines[] = __( 'To change or stop these emails: wp-admin → Accessibility → Email reports.', 'rayetun-accessible-blocks' );

		return implode( "\n", $lines );
	}

	/**
	 * The cron callback: mail the summary.
	 */
	public static function send() {
		$settings = self::get();
		if ( empty( $settings['enabled'] ) ) {
			return;
		}

		$recipient = is_email( $settings['recipient'] ) ? $settings['recipient'] : get_option( 'admin_email' );
		if ( ! is_email( $recipient ) ) {
			return;
		}

		$overview = AbleBlocks_Scan_Store::overview( 'attention', 0, 8 );

		$subject = sprintf(
			/* translators: %s: site name. */
			__( '[%s] Accessibility summary', 'rayetun-accessible-blocks' ),
			wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES )
		);

		wp_mail( $recipient, $subject, self::build_body( $overview ) );
	}
}
