<?php
/**
 * Accessibility statement generator.
 *
 * EAA and ADA practice expect a published accessibility statement, and almost no
 * free tool offers a good one — which makes this a genuinely useful, uniquely
 * on-brand feature for an honesty-first plugin.
 *
 * The whole point is that it does NOT over-claim. It follows the W3C conformance
 * wording (fully / partially / non-conformant), defaults to "partially" (the
 * honest status for almost every real site), states known limitations plainly,
 * gives a feedback route, and closes by saying outright that no site is ever
 * "finished" and automated tools catch only part of what matters. A statement
 * that lies is worse than none — it's the paper version of the overlay problem.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Stores the statement inputs and builds/publishes the page.
 */
class AbleBlocks_Statement {

	const OPTION = 'ableblocks_statement';

	/**
	 * Default inputs.
	 *
	 * @return array Defaults.
	 */
	public static function defaults() {
		return array(
			'orgName'       => get_bloginfo( 'name' ),
			'contactEmail'  => get_bloginfo( 'admin_email' ),
			'contactPhone'  => '',
			'conformance'   => 'partial',
			'limitations'   => '',
			'methods'       => array( 'self', 'automated' ),
			'responseDays'  => 5,
			'pageId'        => 0,
		);
	}

	/**
	 * Saved inputs, merged over defaults.
	 *
	 * @return array Inputs.
	 */
	public static function get() {
		$saved = get_option( self::OPTION, array() );
		$saved = is_array( $saved ) ? $saved : array();
		return array_merge( self::defaults(), $saved );
	}

	/**
	 * Sanitise raw inputs from the request.
	 *
	 * @param array $input Raw input.
	 * @return array Clean inputs (without pageId — that's managed internally).
	 */
	public static function sanitize( $input ) {
		$input   = is_array( $input ) ? $input : array();
		$methods = isset( $input['methods'] ) && is_array( $input['methods'] ) ? $input['methods'] : array();
		$allowed = array( 'self', 'automated', 'thirdparty' );

		return array(
			'orgName'      => isset( $input['orgName'] ) ? sanitize_text_field( $input['orgName'] ) : '',
			'contactEmail' => isset( $input['contactEmail'] ) ? sanitize_email( $input['contactEmail'] ) : '',
			'contactPhone' => isset( $input['contactPhone'] ) ? sanitize_text_field( $input['contactPhone'] ) : '',
			'conformance'  => in_array( ( $input['conformance'] ?? '' ), array( 'full', 'partial', 'none' ), true )
				? $input['conformance']
				: 'partial',
			'limitations'  => isset( $input['limitations'] ) ? sanitize_textarea_field( $input['limitations'] ) : '',
			'methods'      => array_values( array_intersect( $allowed, array_map( 'sanitize_key', $methods ) ) ),
			'responseDays' => isset( $input['responseDays'] ) ? max( 1, min( 90, absint( $input['responseDays'] ) ) ) : 5,
		);
	}

	/**
	 * Save inputs and create or update the statement page.
	 *
	 * @param array $input Raw inputs.
	 * @return array{pageId:int, url:string, editUrl:string}
	 */
	public static function save_and_publish( $input ) {
		$clean   = self::sanitize( $input );
		$current = self::get();
		$page_id = (int) $current['pageId'];

		$content = self::build_content( $clean );
		$title   = __( 'Accessibility Statement', 'rayetun-accessible-blocks' );

		if ( $page_id && get_post( $page_id ) ) {
			wp_update_post(
				array(
					'ID'           => $page_id,
					'post_title'   => $title,
					'post_content' => $content,
				)
			);
		} else {
			$page_id = wp_insert_post(
				array(
					'post_title'   => $title,
					'post_content' => $content,
					'post_status'  => 'publish',
					'post_type'    => 'page',
				)
			);
		}

		$clean['pageId'] = (int) $page_id;
		update_option( self::OPTION, $clean );

		return array(
			'pageId'  => (int) $page_id,
			'url'     => (string) get_permalink( $page_id ),
			'editUrl' => (string) get_edit_post_link( $page_id, 'raw' ),
		);
	}

	/**
	 * Build the statement as block markup.
	 *
	 * @param array $in Clean inputs.
	 * @return string Block markup.
	 */
	public static function build_content( $in ) {
		$org  = '' !== $in['orgName'] ? $in['orgName'] : get_bloginfo( 'name' );
		$site = get_bloginfo( 'name' );

		$blocks = array();

		$blocks[] = self::heading( 2, __( 'Our commitment', 'rayetun-accessible-blocks' ) );
		$blocks[] = self::para(
			sprintf(
				/* translators: 1: organisation, 2: site name. */
				__( '%1$s is committed to making %2$s accessible to as many people as possible, including people with disabilities. Accessibility is an ongoing effort, and we are always working to improve.', 'rayetun-accessible-blocks' ),
				$org,
				$site
			)
		);

		$blocks[] = self::heading( 2, __( 'Conformance status', 'rayetun-accessible-blocks' ) );
		$blocks[] = self::para(
			__( 'The Web Content Accessibility Guidelines (WCAG) define requirements for making content accessible. This site aims to meet WCAG 2.2 at Level AA.', 'rayetun-accessible-blocks' )
		);
		$blocks[] = self::para( self::conformance_sentence( $in['conformance'] ) );

		$blocks[] = self::heading( 2, __( 'How we assess this site', 'rayetun-accessible-blocks' ) );
		$blocks[] = self::para( self::methods_sentence( $in['methods'] ) );
		$blocks[] = self::para(
			sprintf(
				/* translators: %s: date. */
				__( 'This statement was last reviewed on %s.', 'rayetun-accessible-blocks' ),
				date_i18n( get_option( 'date_format' ), current_time( 'timestamp' ) ) // phpcs:ignore WordPress.DateTime.CurrentTimeTimestamp.Requested -- Display date for the statement.
			)
		);

		$blocks[] = self::heading( 2, __( 'Known limitations', 'rayetun-accessible-blocks' ) );
		if ( '' !== trim( $in['limitations'] ) ) {
			$blocks[] = self::para(
				__( 'Despite our efforts, some content may not yet be fully accessible. We are aware of the following:', 'rayetun-accessible-blocks' )
			);
			$blocks[] = self::list_from_lines( $in['limitations'] );
		} else {
			$blocks[] = self::para(
				__( 'We are not currently aware of specific accessibility limitations. If you encounter one, please tell us using the contact details below.', 'rayetun-accessible-blocks' )
			);
		}

		$blocks[] = self::heading( 2, __( 'Tell us about a problem', 'rayetun-accessible-blocks' ) );
		$blocks[] = self::para( self::contact_sentence( $in ) );

		$blocks[] = self::heading( 2, __( 'What this statement is — and isn’t', 'rayetun-accessible-blocks' ) );
		$blocks[] = self::para(
			__( 'No website is ever “finished” being accessible, and automated checks catch only a portion of what matters — the rest depends on content and design decisions made every day. This statement reflects our honest current status and commitment. It is not a legal guarantee that every page meets every requirement.', 'rayetun-accessible-blocks' )
		);

		return implode( "\n\n", $blocks );
	}

	/**
	 * The conformance sentence, in W3C's own wording.
	 *
	 * @param string $level 'full' | 'partial' | 'none'.
	 * @return string Sentence.
	 */
	private static function conformance_sentence( $level ) {
		if ( 'full' === $level ) {
			return __( 'This site is fully conformant with WCAG 2.2 Level AA: the content fully conforms without known exceptions. (Conformance of this kind is best supported by a formal audit.)', 'rayetun-accessible-blocks' );
		}
		if ( 'none' === $level ) {
			return __( 'This site is not yet conformant with WCAG 2.2 Level AA. We are actively working toward it.', 'rayetun-accessible-blocks' );
		}
		return __( 'This site is partially conformant with WCAG 2.2 Level AA: most of the content conforms, but some parts do not yet fully meet the standard.', 'rayetun-accessible-blocks' );
	}

	/**
	 * The assessment-methods sentence.
	 *
	 * @param array $methods Method keys.
	 * @return string Sentence.
	 */
	private static function methods_sentence( $methods ) {
		$parts = array();
		if ( in_array( 'self', $methods, true ) ) {
			$parts[] = __( 'our own review', 'rayetun-accessible-blocks' );
		}
		if ( in_array( 'automated', $methods, true ) ) {
			$parts[] = __( 'automated testing tools', 'rayetun-accessible-blocks' );
		}
		if ( in_array( 'thirdparty', $methods, true ) ) {
			$parts[] = __( 'an external accessibility audit', 'rayetun-accessible-blocks' );
		}
		if ( empty( $parts ) ) {
			return __( 'We assess this site as part of our ongoing work.', 'rayetun-accessible-blocks' );
		}

		return sprintf(
			/* translators: %s: list of assessment methods. */
			__( 'We assess this site using %s.', 'rayetun-accessible-blocks' ),
			wp_sprintf_l( '%l', $parts )
		);
	}

	/**
	 * The contact sentence with an email link and optional phone.
	 *
	 * @param array $in Inputs.
	 * @return string Sentence (with markup).
	 */
	private static function contact_sentence( $in ) {
		$email = $in['contactEmail'];
		$phone = $in['contactPhone'];
		$days  = (int) $in['responseDays'];

		$contact = '' !== $email
			? sprintf(
				/* translators: %s: email address (already a link). */
				__( 'email us at %s', 'rayetun-accessible-blocks' ),
				'<a href="mailto:' . esc_attr( $email ) . '">' . esc_html( $email ) . '</a>'
			)
			: __( 'get in touch', 'rayetun-accessible-blocks' );

		if ( '' !== $phone ) {
			$contact .= ' ' . sprintf(
				/* translators: %s: phone number. */
				__( 'or call %s', 'rayetun-accessible-blocks' ),
				esc_html( $phone )
			);
		}

		return sprintf(
			/* translators: 1: contact clause, 2: number of business days. */
			__( 'If you find something you can’t access, please %1$s. We read every message and aim to respond within %2$d business days.', 'rayetun-accessible-blocks' ),
			$contact,
			$days
		);
	}

	/**
	 * A heading block.
	 *
	 * @param int    $level Heading level.
	 * @param string $text  Text.
	 * @return string Block markup.
	 */
	private static function heading( $level, $text ) {
		return sprintf(
			'<!-- wp:heading {"level":%1$d} --><h%1$d class="wp-block-heading">%2$s</h%1$d><!-- /wp:heading -->',
			$level,
			esc_html( $text )
		);
	}

	/**
	 * A paragraph block. Text may contain a pre-escaped anchor (contact).
	 *
	 * @param string $html Paragraph HTML.
	 * @return string Block markup.
	 */
	private static function para( $html ) {
		return '<!-- wp:paragraph --><p>' . wp_kses_post( $html ) . '</p><!-- /wp:paragraph -->';
	}

	/**
	 * A list block from newline-separated lines.
	 *
	 * @param string $text Multiline text.
	 * @return string Block markup.
	 */
	private static function list_from_lines( $text ) {
		$lines = array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n/', $text ) ) );
		$items = '';
		foreach ( $lines as $line ) {
			$items .= '<!-- wp:list-item --><li>' . esc_html( $line ) . '</li><!-- /wp:list-item -->';
		}
		return '<!-- wp:list --><ul class="wp-block-list">' . $items . '</ul><!-- /wp:list -->';
	}
}
