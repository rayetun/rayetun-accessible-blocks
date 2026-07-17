<?php
/**
 * Query Grid facets — reading facet state out of the URL, safely.
 *
 * ADR-005: facet state lives in query args, the server renders the results, and
 * the URL is the API. This class is the boundary where a request becomes a
 * query, so it is the one place an attacker gets to speak to `WP_Query`.
 *
 * The rule that shapes all of it: **which fields may be queried comes from the
 * block's own attributes, never from the request.** The request supplies values
 * only. An arbitrary taxonomy or meta key lifted from a query arg is an
 * injection surface, and "the URL said so" is not a permission.
 *
 * In includes/ rather than the block's render.php because render.php is
 * included once per block render — a function declared there fatals with
 * "cannot redeclare" as soon as a page has two grids.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Parses, sanitises and applies Query Grid facet state.
 */
class AbleBlocks_Query_Facets {

	/**
	 * Query-arg prefix for one grid.
	 *
	 * Namespaced per instance, following core's `query-{id}-page` convention,
	 * so two grids on a page don't filter each other.
	 *
	 * @param int $grid_id The grid's instance id.
	 * @return string Prefix, e.g. "ab-1-".
	 */
	public static function prefix( $grid_id ) {
		return 'ab-' . absint( $grid_id ) . '-';
	}

	/**
	 * The taxonomies this grid is allowed to facet on.
	 *
	 * The allowlist. Comes from the block's attributes and is intersected with
	 * taxonomies that actually exist — so a stale attribute can't reach
	 * WP_Query either.
	 *
	 * @param array $attributes Block attributes.
	 * @return string[] Taxonomy slugs.
	 */
	public static function allowed_taxonomies( $attributes ) {
		$raw = isset( $attributes['facetTaxonomies'] ) && is_array( $attributes['facetTaxonomies'] )
			? $attributes['facetTaxonomies']
			: array();

		$out = array();
		foreach ( $raw as $taxonomy ) {
			$taxonomy = sanitize_key( $taxonomy );
			if ( '' !== $taxonomy && taxonomy_exists( $taxonomy ) ) {
				$out[] = $taxonomy;
			}
		}

		return array_values( array_unique( $out ) );
	}

	/**
	 * Read this grid's facet state from the request.
	 *
	 * No nonce, deliberately: this is a public, read-only, shareable filter on
	 * public content — the same category of request as a search form or an
	 * archive URL. A nonce would break bookmarking and caching and protect
	 * nothing, since there is no state change to forge.
	 *
	 * @param array $attributes Block attributes.
	 * @param int   $grid_id    The grid's instance id.
	 * @return array{terms: array<string, string[]>, search: string, page: int}
	 */
	public static function get_state( $attributes, $grid_id ) {
		$prefix = self::prefix( $grid_id );
		$state  = array(
			'terms'  => array(),
			'search' => '',
			'page'   => 1,
		);

		foreach ( self::allowed_taxonomies( $attributes ) as $taxonomy ) {
			$key = $prefix . $taxonomy;
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public read-only filter on public content; see the docblock.
			if ( ! isset( $_GET[ $key ] ) ) {
				continue;
			}
			/*
			 * A facet arrives as an array (`ab-1-category[]=news&...=events`),
			 * so this can't be a single sanitize_* call — each value is
			 * sanitised individually just below, which is why the sniff can't
			 * see it here.
			 */
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Each value is passed through sanitize_title() in the loop below.
			$raw    = wp_unslash( $_GET[ $key ] );
			$values = is_array( $raw ) ? $raw : array( $raw );
			$slugs  = array();

			foreach ( $values as $value ) {
				if ( ! is_scalar( $value ) ) {
					continue;
				}
				// The actual sanitisation: anything that isn't a term slug
				// becomes one, and a slug that matches no term simply returns
				// nothing. WP_Query prepares the SQL from there.
				$slug = sanitize_title( (string) $value );
				if ( '' !== $slug ) {
					$slugs[] = $slug;
				}
			}

			if ( $slugs ) {
				$state['terms'][ $taxonomy ] = array_values( array_unique( $slugs ) );
			}
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- As above.
		if ( isset( $_GET[ $prefix . 's' ] ) ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- As above.
			$state['search'] = sanitize_text_field( wp_unslash( $_GET[ $prefix . 's' ] ) );
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- As above.
		if ( isset( $_GET[ $prefix . 'page' ] ) ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- As above.
			$state['page'] = max( 1, absint( wp_unslash( $_GET[ $prefix . 'page' ] ) ) );
		}

		return $state;
	}

	/**
	 * Whether any facet is currently applied.
	 *
	 * @param array $state Facet state.
	 * @return bool True when the grid is filtered.
	 */
	public static function is_filtered( $state ) {
		return ! empty( $state['terms'] ) || '' !== $state['search'];
	}

	/**
	 * Merge facet state into WP_Query arguments.
	 *
	 * Every taxonomy here has already passed the allowlist, and every slug has
	 * been through sanitize_title(). WP_Query prepares the SQL itself; our job
	 * is making sure only vetted field names ever reach it.
	 *
	 * @param array $base  Base query args.
	 * @param array $state Facet state.
	 * @return array Query args.
	 */
	public static function query_args( $base, $state ) {
		$args = $base;

		if ( ! empty( $state['terms'] ) ) {
			// AND across facets, IN within one: ticking two categories widens
			// that facet, adding a tag narrows the result. That's what the
			// checkbox groups look like they do, so it's what they must do.
			$tax_query = array( 'relation' => 'AND' );
			foreach ( $state['terms'] as $taxonomy => $slugs ) {
				$tax_query[] = array(
					'taxonomy' => $taxonomy,
					'field'    => 'slug',
					'terms'    => $slugs,
					'operator' => 'IN',
				);
			}
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- The whole point of the block; taxonomies are allowlisted above.
			$args['tax_query'] = $tax_query;
		}

		if ( '' !== $state['search'] ) {
			$args['s'] = $state['search'];
		}

		$args['paged'] = max( 1, (int) $state['page'] );

		// We need the total to announce a count and to know if there's a next
		// page, so the no_found_rows optimisation can't apply here.
		$args['no_found_rows'] = false;

		return $args;
	}

	/**
	 * The current URL with this grid's facet args replaced.
	 *
	 * Other query args on the page are preserved: another grid's facets, a
	 * campaign parameter, anything. Filtering one grid must not silently drop
	 * the rest of the URL.
	 *
	 * @param int   $grid_id The grid's instance id.
	 * @param array $args    Facet args to set (already prefixed), or empty to clear.
	 * @return string URL.
	 */
	public static function build_url( $grid_id, $args = array() ) {
		$prefix = self::prefix( $grid_id );
		$base   = home_url( add_query_arg( array() ) );
		$parts  = wp_parse_url( $base );
		$path   = isset( $parts['path'] ) ? $parts['path'] : '/';

		$existing = array();
		if ( ! empty( $parts['query'] ) ) {
			wp_parse_str( $parts['query'], $existing );
		}

		// Drop only OUR args, keep everyone else's.
		foreach ( array_keys( $existing ) as $key ) {
			if ( 0 === strpos( $key, $prefix ) ) {
				unset( $existing[ $key ] );
			}
		}

		$merged = array_merge( $existing, $args );

		return empty( $merged ) ? $path : $path . '?' . http_build_query( $merged );
	}
}
