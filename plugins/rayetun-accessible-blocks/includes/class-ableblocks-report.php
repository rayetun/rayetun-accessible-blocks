<?php
/**
 * Accessibility report export.
 *
 * Turns the stored scan into two artifacts a team can actually hand around:
 *
 *   - a self-contained, printable HTML report (View → Save as PDF), and
 *   - a CSV of the live findings for a spreadsheet.
 *
 * The report is a **coverage report, not a conformance claim**. It says so, in
 * bold, at the top: automated checks find only part of WCAG, and a page with no
 * automated issues has not been shown to be accessible (ADR-004 §7). It exists
 * to prioritise fixes and to *accompany* manual testing — never to stand in as a
 * VPAT or an audit. The document itself is built to be accessible: it would be
 * absurd for an accessibility report not to be.
 *
 * Served through admin-post (not REST) because these are whole documents a
 * browser should open or download, not JSON. Both are gated on capability and a
 * nonce.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Builds and serves the accessibility report and CSV.
 */
class AbleBlocks_Report {

	const CAP    = 'manage_options';
	const ACTION = 'ableblocks_a11y_report';
	const CSV    = 'ableblocks_a11y_csv';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'admin_post_' . self::ACTION, array( __CLASS__, 'output_html' ) );
		add_action( 'admin_post_' . self::CSV, array( __CLASS__, 'output_csv' ) );
	}

	/**
	 * A nonce-protected admin-post URL for one of our actions.
	 *
	 * @param string $action The admin-post action.
	 * @return string The URL.
	 */
	public static function url( $action ) {
		return wp_nonce_url(
			admin_url( 'admin-post.php?action=' . $action ),
			$action
		);
	}

	/**
	 * Capability + nonce gate shared by both endpoints.
	 */
	private static function guard( $action ) {
		if ( ! current_user_can( self::CAP ) ) {
			wp_die( esc_html__( 'You are not allowed to do this.', 'rayetun-accessible-blocks' ), '', array( 'response' => 403 ) );
		}
		check_admin_referer( $action );
	}

	/* ---- CSV ------------------------------------------------------------- */

	/**
	 * Stream the live findings as a CSV download.
	 */
	public static function output_csv() {
		self::guard( self::CSV );

		$filename = 'accessibility-findings-' . gmdate( 'Y-m-d' ) . '.csv';
		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="' . $filename . '"' );

		$titles = array();
		$out    = fopen( 'php://output', 'w' );
		fputcsv(
			$out,
			array(
				__( 'Page', 'rayetun-accessible-blocks' ),
				__( 'URL', 'rayetun-accessible-blocks' ),
				__( 'Source', 'rayetun-accessible-blocks' ),
				__( 'Rule', 'rayetun-accessible-blocks' ),
				__( 'Severity', 'rayetun-accessible-blocks' ),
				__( 'WCAG', 'rayetun-accessible-blocks' ),
				__( 'Message', 'rayetun-accessible-blocks' ),
				__( 'Element', 'rayetun-accessible-blocks' ),
			)
		);

		foreach ( AbleBlocks_Scan_Store::all_findings() as $f ) {
			$post_id = (int) $f['post_id'];
			if ( ! isset( $titles[ $post_id ] ) ) {
				$titles[ $post_id ] = array(
					'title' => get_the_title( $post_id ),
					'url'   => (string) get_permalink( $post_id ),
				);
			}
			fputcsv(
				$out,
				array(
					$titles[ $post_id ]['title'],
					$titles[ $post_id ]['url'],
					'axe' === $f['source'] ? 'axe-core' : 'Rayetun Accessible Blocks',
					$f['rule_id'],
					$f['severity'],
					$f['wcag'],
					$f['message'],
					// Keep the element short; the raw HTML can be long.
					mb_substr( wp_strip_all_tags( (string) $f['context'] ), 0, 300 ),
				)
			);
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- php://output stream, not a file.
		exit;
	}

	/* ---- HTML report ----------------------------------------------------- */

	/**
	 * Output the printable HTML report and stop.
	 */
	public static function output_html() {
		self::guard( self::ACTION );

		nocache_headers();
		header( 'Content-Type: text/html; charset=utf-8' );

		$totals   = AbleBlocks_Scan_Store::totals();
		$scanned  = AbleBlocks_Scan_Store::scanned_count();
		$criteria = AbleBlocks_Scan_Store::criteria_breakdown();
		$posts    = AbleBlocks_Scan_Store::report_posts();
		$capped   = count( $posts ) >= 500;

		$last = class_exists( 'AbleBlocks_Email_Report' ) ? AbleBlocks_Email_Report::last_scanned() : '';

		$site = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$sev  = array(
			'error'   => __( 'Error', 'rayetun-accessible-blocks' ),
			'warning' => __( 'Warning', 'rayetun-accessible-blocks' ),
			'notice'  => __( 'Notice', 'rayetun-accessible-blocks' ),
		);

		// From here down is a complete, self-contained document. Every dynamic
		// value is escaped at output; the static markup and CSS carry no input.
		?>
<!DOCTYPE html>
<html lang="<?php echo esc_attr( str_replace( '_', '-', get_locale() ) ); ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?php echo esc_html( sprintf( /* translators: %s: site name. */ __( 'Accessibility report — %s', 'rayetun-accessible-blocks' ), $site ) ); ?></title>
<style>
	:root { color-scheme: light; }
	* { box-sizing: border-box; }
	body { margin: 0; padding: 2rem 1rem 4rem; background: #f6f5f9; color: #1e1b2e; font: 16px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
	main { max-width: 60rem; margin: 0 auto; }
	h1 { font-size: 1.7rem; margin: 0 0 .25rem; }
	h2 { font-size: 1.25rem; margin: 2.5rem 0 .75rem; padding-block-end: .3rem; border-block-end: 2px solid #e3e0ec; }
	.sub { color: #4a4560; margin: 0 0 1.5rem; }
	.disclaimer { border: 2px solid #8a6100; background: #fdf6e7; border-radius: 10px; padding: 1rem 1.25rem; margin: 1.5rem 0; }
	.disclaimer strong { color: #6b4c00; }
	.stats { display: flex; flex-wrap: wrap; gap: .75rem; list-style: none; padding: 0; margin: 0; }
	.stats li { flex: 1 1 8rem; background: #fff; border: 1px solid #e3e0ec; border-radius: 10px; padding: .8rem 1rem; }
	.stats .n { display: block; font-size: 1.6rem; font-weight: 700; }
	.stats .l { color: #4a4560; font-size: .85rem; }
	table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e3e0ec; border-radius: 10px; overflow: hidden; }
	caption { text-align: start; color: #4a4560; padding: 0 0 .5rem; }
	th, td { text-align: start; padding: .6rem .8rem; border-block-end: 1px solid #ece9f3; vertical-align: top; }
	th { background: #f2f0f8; font-size: .8rem; text-transform: uppercase; letter-spacing: .03em; }
	tbody tr:last-child td { border-block-end: 0; }
	.tag { display: inline-block; padding: .05rem .5rem; border-radius: 999px; font-size: .8rem; font-weight: 600; }
	.tag--error { background: #fdecec; color: #9a1b20; }
	.tag--warning { background: #fbf1dc; color: #8a6100; }
	.tag--notice { background: #eef0f4; color: #3a4453; }
	.muted { color: #4a4560; }
	.actions { margin: 1rem 0 0; }
	.btn { font: inherit; font-weight: 600; padding: .5rem 1rem; border: 1px solid #5b21b6; border-radius: 8px; background: #5b21b6; color: #fff; cursor: pointer; }
	footer { margin-top: 3rem; color: #4a4560; font-size: .85rem; }
	a { color: #5b21b6; }
	@media print {
		body { background: #fff; padding: 0; }
		.actions { display: none; }
		.stats li, table { border-color: #bbb; }
	}
</style>
</head>
<body>
<main>
	<h1><?php esc_html_e( 'Accessibility coverage report', 'rayetun-accessible-blocks' ); ?></h1>
	<p class="sub">
		<?php
		echo esc_html(
			sprintf(
				/* translators: 1: site name, 2: date the report was generated. */
				__( '%1$s — generated %2$s', 'rayetun-accessible-blocks' ),
				$site,
				wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ) )
			)
		);
		?>
		· <?php echo esc_html( home_url() ); ?>
	</p>

	<div class="actions">
		<button type="button" class="btn" onclick="window.print()"><?php esc_html_e( 'Print / Save as PDF', 'rayetun-accessible-blocks' ); ?></button>
	</div>

	<div class="disclaimer">
		<p style="margin:0 0 .5rem">
			<strong><?php esc_html_e( 'This is an automated coverage report — not a statement of conformance, an audit, or a VPAT.', 'rayetun-accessible-blocks' ); ?></strong>
		</p>
		<p style="margin:0">
			<?php esc_html_e( 'It lists what Rayetun Accessible Blocks’ automated checks (axe-core plus this plugin’s block checks) found across your scanned pages. Automated testing catches only a portion of WCAG issues and cannot judge things like whether alt text is meaningful, whether the reading order makes sense, or whether a page works with a screen reader. A page with no automated issues has not been shown to be accessible. Use this to prioritise fixes and alongside manual testing — never in place of it.', 'rayetun-accessible-blocks' ); ?>
		</p>
	</div>

	<h2><?php esc_html_e( 'Overview', 'rayetun-accessible-blocks' ); ?></h2>
	<ul class="stats">
		<li><span class="n"><?php echo esc_html( number_format_i18n( $scanned ) ); ?></span><span class="l"><?php esc_html_e( 'Pages scanned', 'rayetun-accessible-blocks' ); ?></span></li>
		<li><span class="n"><?php echo esc_html( number_format_i18n( $totals['error'] ) ); ?></span><span class="l"><?php esc_html_e( 'Errors', 'rayetun-accessible-blocks' ); ?></span></li>
		<li><span class="n"><?php echo esc_html( number_format_i18n( $totals['warning'] ) ); ?></span><span class="l"><?php esc_html_e( 'Warnings', 'rayetun-accessible-blocks' ); ?></span></li>
		<li><span class="n"><?php echo esc_html( number_format_i18n( $totals['notice'] ) ); ?></span><span class="l"><?php esc_html_e( 'Notices', 'rayetun-accessible-blocks' ); ?></span></li>
		<li><span class="n"><?php echo esc_html( number_format_i18n( $totals['ignored'] ) ); ?></span><span class="l"><?php esc_html_e( 'Dismissed', 'rayetun-accessible-blocks' ); ?></span></li>
	</ul>
	<?php if ( '' !== $last ) : ?>
		<p class="muted"><?php echo esc_html( sprintf( /* translators: %s: date/time of the last scan. */ __( 'Most recent scan: %s. Standard: WCAG 2.2 Level AA.', 'rayetun-accessible-blocks' ), $last ) ); ?></p>
	<?php else : ?>
		<p class="muted"><?php esc_html_e( 'Standard: WCAG 2.2 Level AA.', 'rayetun-accessible-blocks' ); ?></p>
	<?php endif; ?>

	<h2><?php esc_html_e( 'Findings by WCAG criterion', 'rayetun-accessible-blocks' ); ?></h2>
	<?php if ( empty( $criteria ) ) : ?>
		<p><?php esc_html_e( 'No automated issues were recorded. Remember: that is not the same as conformance.', 'rayetun-accessible-blocks' ); ?></p>
	<?php else : ?>
		<table>
			<caption><?php esc_html_e( 'Each automated rule that fired, its WCAG criterion, and how widely it occurred.', 'rayetun-accessible-blocks' ); ?></caption>
			<thead>
				<tr>
					<th scope="col"><?php esc_html_e( 'WCAG', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Issue', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Type', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Occurrences', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Pages', 'rayetun-accessible-blocks' ); ?></th>
				</tr>
			</thead>
			<tbody>
				<?php foreach ( $criteria as $row ) : ?>
					<tr>
						<td><?php echo '' !== $row['wcag'] ? esc_html( $row['wcag'] ) : '<span class="muted">' . esc_html__( 'Best practice', 'rayetun-accessible-blocks' ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Both branches escape. ?></td>
						<td>
							<?php echo esc_html( $row['message'] ); ?>
							<br><span class="muted"><?php echo esc_html( ( 'axe' === $row['source'] ? 'axe-core' : 'Rayetun Accessible Blocks' ) . ' · ' . $row['rule_id'] ); ?></span>
						</td>
						<td><span class="tag tag--<?php echo esc_attr( $row['severity'] ); ?>"><?php echo esc_html( isset( $sev[ $row['severity'] ] ) ? $sev[ $row['severity'] ] : $row['severity'] ); ?></span></td>
						<td><?php echo esc_html( number_format_i18n( $row['count'] ) ); ?></td>
						<td><?php echo esc_html( number_format_i18n( $row['pages'] ) ); ?></td>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>
	<?php endif; ?>

	<h2><?php esc_html_e( 'Pages', 'rayetun-accessible-blocks' ); ?></h2>
	<?php if ( empty( $posts ) ) : ?>
		<p><?php esc_html_e( 'No pages have been scanned yet.', 'rayetun-accessible-blocks' ); ?></p>
	<?php else : ?>
		<?php if ( $capped ) : ?>
			<p class="muted"><?php esc_html_e( 'Showing the first 500 scanned pages.', 'rayetun-accessible-blocks' ); ?></p>
		<?php endif; ?>
		<table>
			<caption><?php esc_html_e( 'Automated findings per scanned page.', 'rayetun-accessible-blocks' ); ?></caption>
			<thead>
				<tr>
					<th scope="col"><?php esc_html_e( 'Page', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Type', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Errors', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Warnings', 'rayetun-accessible-blocks' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Notices', 'rayetun-accessible-blocks' ); ?></th>
				</tr>
			</thead>
			<tbody>
				<?php foreach ( $posts as $post ) : ?>
					<tr>
						<td><a href="<?php echo esc_url( $post['url'] ); ?>"><?php echo esc_html( $post['title'] ); ?></a></td>
						<td class="muted"><?php echo esc_html( $post['type'] ); ?></td>
						<td><?php echo esc_html( number_format_i18n( $post['counts']['error'] ) ); ?></td>
						<td><?php echo esc_html( number_format_i18n( $post['counts']['warning'] ) ); ?></td>
						<td><?php echo esc_html( number_format_i18n( $post['counts']['notice'] ) ); ?></td>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>
	<?php endif; ?>

	<h2><?php esc_html_e( 'How this report was produced', 'rayetun-accessible-blocks' ); ?></h2>
	<p><?php esc_html_e( 'Each scanned page was loaded and checked with axe-core (an open-source rules engine) against WCAG 2.2 Level AA, together with Rayetun Accessible Blocks’ own checks for the interactive blocks it provides. Dismissed findings are excluded. Counts reflect the most recent scan of each page.', 'rayetun-accessible-blocks' ); ?></p>
	<p><?php esc_html_e( 'What it cannot do: automated tools cannot tell whether text alternatives are accurate, whether the visual and reading order agree, whether custom widgets are operable by keyboard and screen reader, or whether content makes sense. Those need a person. Treat a clean automated result as a floor to build on, not a finish line.', 'rayetun-accessible-blocks' ); ?></p>

	<footer>
		<?php
		echo esc_html(
			sprintf(
				/* translators: %s: plugin version. */
				__( 'Generated by Rayetun Accessible Blocks %s. Rayetun Accessible Blocks makes no compliance claim on your behalf.', 'rayetun-accessible-blocks' ),
				ABLEBLOCKS_VERSION
			)
		);
		?>
	</footer>
</main>
</body>
</html>
		<?php
		exit;
	}
}
