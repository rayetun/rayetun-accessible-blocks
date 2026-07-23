<?php
/**
 * Conditional Display — server-side evaluation and cache safety.
 *
 * Implements ADR-001 (docs/decisions/001-conditional-display-caching.md):
 *
 * - Conditions are evaluated here, at render time. Non-matching content is
 *   never emitted — not CSS-hidden, not aria-hidden, simply absent. That is
 *   what lets assistive tech, crawlers, REST and feeds all agree with what a
 *   sighted visitor sees.
 * - Caching: only the *privileged* render can leak (a logged-in response
 *   cached and replayed to anonymous visitors). So we mark the response
 *   uncacheable only when the visitor is logged in, and let anonymous renders
 *   — the logged-out state, which is exactly what anonymous visitors should
 *   get — cache normally. Full page caching survives for the ~95% of traffic
 *   that is anonymous.
 * - This is presentation control, not access control. The hidden text still
 *   lives in post_content and can surface via site search. Never marketed as
 *   security; see the author-facing notice in the editor panel.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Evaluates block visibility rules during render.
 */
final class AbleBlocks_Visibility {

	/**
	 * Block attribute holding the rule.
	 */
	const ATTRIBUTE = 'ableblocksVisibility';

	/**
	 * Singleton instance.
	 *
	 * @var AbleBlocks_Visibility|null
	 */
	private static $instance = null;

	/**
	 * Whether this response has already been marked uncacheable.
	 *
	 * @var bool
	 */
	private $cache_prevented = false;

	/**
	 * Get the singleton instance.
	 *
	 * @return AbleBlocks_Visibility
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
	/**
	 * Declare our attribute on every block type, server-side too.
	 *
	 * The editor adds `ableblocksVisibility` to every block through a JS
	 * `blocks.registerBlockType` filter. That is enough for the front end —
	 * render_block sees raw parsed attributes and never validates them — but
	 * NOT for ServerSideRender: it posts the block's attributes to the REST
	 * block-renderer, which validates them against the schema the SERVER
	 * registered and rejects anything it doesn't recognise:
	 *
	 *     rest_additional_properties_forbidden
	 *     "ableblocksVisibility is not a valid property of Object."
	 *
	 * The author then sees "Error loading block: Invalid parameter(s):
	 * attributes" where their block should be. So the two registrations have to
	 * agree — keep this shape in step with editor/visibility-panel.js.
	 *
	 * @param array $args Registered block type args.
	 * @return array Args, with our attribute declared.
	 */
	public function add_attribute( $args ) {
		if ( ! isset( $args['attributes'] ) || ! is_array( $args['attributes'] ) ) {
			$args['attributes'] = array();
		}

		$args['attributes'][ self::ATTRIBUTE ] = array(
			'type'    => 'object',
			'default' => array(
				'rule'  => '',
				'roles' => array(),
			),
		);

		return $args;
	}

	private function __construct() {
		add_filter( 'register_block_type_args', array( $this, 'add_attribute' ), 10, 1 );
		add_filter( 'render_block', array( $this, 'filter_block' ), 10, 2 );
		add_action( 'template_redirect', array( $this, 'maybe_prevent_caching_early' ) );
	}

	/**
	 * Hide a block whose rule the current visitor doesn't satisfy.
	 *
	 * @param string $content Rendered block HTML.
	 * @param array  $block   Parsed block (name, attrs, ...).
	 * @return string The content, or '' when the block is hidden.
	 */
	public function filter_block( $content, $block ) {
		$rule     = '';
		$roles    = array();
		$schedule = array();

		if ( isset( $block['attrs'][ self::ATTRIBUTE ] ) && is_array( $block['attrs'][ self::ATTRIBUTE ] ) ) {
			$visibility = $block['attrs'][ self::ATTRIBUTE ];
			$rule       = isset( $visibility['rule'] ) ? (string) $visibility['rule'] : '';
			$roles      = ( isset( $visibility['roles'] ) && is_array( $visibility['roles'] ) )
				? $visibility['roles']
				: array();
			$schedule   = ( isset( $visibility['schedule'] ) && is_array( $visibility['schedule'] ) )
				? $visibility['schedule']
				: array();
		}

		$has_schedule = ! empty( $schedule['start'] ) || ! empty( $schedule['end'] );

		// Nothing restricts this block — leave it entirely alone.
		if ( '' === $rule && ! $has_schedule ) {
			return $content;
		}

		// A condition was actually evaluated for this visitor. If they're logged
		// in, this render is the only kind that could leak an audience rule if
		// cached — refuse it. (Backstop for conditions in templates, patterns or
		// widgets, which the early check below can't see.) A schedule doesn't
		// leak between users, so it doesn't need this — its only cache concern is
		// staleness, which is bounded by the page cache's own TTL (see the
		// editor notice).
		$this->prevent_caching_if_privileged();

		$visible = $this->is_visible( $rule, $roles ) && $this->schedule_allows( $schedule );

		return $visible ? $content : '';
	}

	/**
	 * Whether the current moment falls within a block's schedule window.
	 *
	 * Both bounds are optional and resolved in the site's timezone (so "9am"
	 * means 9am where the site lives, for everyone). An unparseable date fails
	 * open — a typo should never silently blank content.
	 *
	 * @param array $schedule { start?: string, end?: string } in site-local time.
	 * @return bool Whether the block may show now.
	 */
	private function schedule_allows( $schedule ) {
		if ( empty( $schedule ) || ! is_array( $schedule ) ) {
			return true;
		}
		$start = isset( $schedule['start'] ) ? trim( (string) $schedule['start'] ) : '';
		$end   = isset( $schedule['end'] ) ? trim( (string) $schedule['end'] ) : '';
		if ( '' === $start && '' === $end ) {
			return true;
		}

		try {
			$tz  = wp_timezone();
			$now = current_datetime();
			if ( '' !== $start ) {
				$start_dt = new DateTimeImmutable( $start, $tz );
				if ( $now < $start_dt ) {
					return false;
				}
			}
			if ( '' !== $end ) {
				$end_dt = new DateTimeImmutable( $end, $tz );
				if ( $now > $end_dt ) {
					return false;
				}
			}
		} catch ( Exception $e ) {
			return true;
		}

		return true;
	}

	/**
	 * Evaluate a rule for the current visitor.
	 *
	 * @param string $rule  Rule slug.
	 * @param array  $roles Role slugs (for the 'roles' rule).
	 * @return bool Whether the block should render.
	 */
	public function is_visible( $rule, $roles = array() ) {
		switch ( $rule ) {
			case 'loggedIn':
				return is_user_logged_in();

			case 'loggedOut':
				return ! is_user_logged_in();

			case 'roles':
				// A half-configured rule (no roles ticked) restricts nobody —
				// hiding the block from everyone is never what an author means.
				// Mirrors hasRule() in editor/visibility.js.
				if ( empty( $roles ) ) {
					return true;
				}
				if ( ! is_user_logged_in() ) {
					return false;
				}
				$user = wp_get_current_user();
				return (bool) array_intersect( (array) $user->roles, array_map( 'strval', $roles ) );

			default:
				// Unknown rule: fail open rather than silently blanking
				// content (e.g. an attribute written by a newer version).
				return true;
		}
	}

	/**
	 * Before any output, refuse to cache a logged-in response whose post uses
	 * a visibility rule.
	 *
	 * A cheap `strpos` rather than a full parse: this runs on every front-end
	 * request from a logged-in visitor, and the attribute name only appears in
	 * post_content when a rule was actually set. Running before render means
	 * the no-cache headers can still be sent for CDNs.
	 *
	 * @return void
	 */
	public function maybe_prevent_caching_early() {
		if ( is_admin() || ! is_user_logged_in() ) {
			return;
		}

		$post = get_post();
		if ( $post instanceof WP_Post && false !== strpos( (string) $post->post_content, self::ATTRIBUTE ) ) {
			$this->prevent_caching_if_privileged();
		}
	}

	/**
	 * Mark the response uncacheable — but only for logged-in visitors.
	 *
	 * Anonymous renders are left cacheable on purpose: the anonymous render is
	 * the logged-out state, which is exactly what should be stored and replayed
	 * to anonymous visitors (ADR-001).
	 *
	 * @return void
	 */
	private function prevent_caching_if_privileged() {
		if ( $this->cache_prevented || ! is_user_logged_in() ) {
			return;
		}
		$this->cache_prevented = true;

		/*
		 * DONOTCACHEPAGE is the de-facto contract every major page cache reads
		 * (WP Super Cache, W3TC, WP Rocket, LiteSpeed, Batcache). It is
		 * deliberately unprefixed: those plugins look for this exact name, so
		 * an ableblocks_ prefix would silently do nothing and the privileged
		 * render would be cacheable — the leak ADR-001 exists to prevent.
		 */
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- Ecosystem-standard constant; see above.
		}

		// For CDNs. Only possible before output starts — the early check above
		// is what usually gets us here in time.
		if ( ! headers_sent() ) {
			nocache_headers();
		}
	}
}
