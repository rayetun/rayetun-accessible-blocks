<?php
/**
 * Mega Menu rail construction.
 *
 * Lives here, not in the block's render.php, because render.php is included
 * once per block render: declaring a function there fatals with "cannot
 * redeclare" the moment a page has two mega menus, or the content is rendered
 * twice (an excerpt, an SEO description). No other block's render.php declares
 * a function; this one shouldn't either.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Builds the category rail's tabs and turns rendered sections into tabpanels.
 */
class AbleBlocks_Mega_Menu {

	/**
	 * Build the rail's tab buttons and pair them with their panes.
	 *
	 * The rail is an APG Tabs widget, and that is a deliberate, narrow claim.
	 * Unlike role="menu" — which we refuse everywhere, because it promises
	 * menubar semantics a panel of links can't honour — role="tab" promises
	 * exactly what we implement: arrow keys move between categories, the
	 * selected one is announced, and Tab moves into the revealed pane. We only
	 * claim it because we deliver it.
	 *
	 * The initial selected state is rendered STATICALLY rather than bound to a
	 * `state.*` getter, and view.js takes over imperatively. Server-side
	 * directive processing can't resolve JS-only getters and strips the
	 * attributes it can't evaluate — which once shipped a submenu that was open
	 * to screen readers on load.
	 *
	 * @param WP_Block $block   The mega menu block.
	 * @param string   $content Rendered inner blocks (the panes).
	 * @param string   $base_id Unique id prefix.
	 * @return array{tabs:string, panes:string, count:int}
	 */
	public static function build_rail( $block, $content, $base_id ) {
		$tabs  = '';
		$index = 0;

		foreach ( $block->inner_blocks as $inner ) {
			if ( 'ableblocks/mega-section' !== $inner->name ) {
				continue;
			}
			$index++;
			$tabs .= self::build_tab( $inner->attributes, $base_id, $index );
		}

		return array(
			'tabs'  => $tabs,
			'panes' => self::build_panes( $content, $base_id, $index ),
			'count' => $index,
		);
	}

	/**
	 * One rail button.
	 *
	 * @param array  $attrs   The section's attributes.
	 * @param string $base_id Unique id prefix.
	 * @param int    $index   1-based position in the rail.
	 * @return string Button HTML.
	 */
	private static function build_tab( $attrs, $base_id, $index ) {
		$label = isset( $attrs['label'] ) ? trim( wp_strip_all_tags( $attrs['label'] ) ) : '';
		if ( '' === $label ) {
			/*
			 * A nameless tab is announced as just "tab". The editor's checker
			 * flags this as an error, but a published page still has to say
			 * something, so fall back to the position rather than nothing.
			 */
			/* translators: %d: the category's position in the rail. */
			$label = sprintf( __( 'Category %d', 'rayetun-accessible-blocks' ), $index );
		}

		$desc     = isset( $attrs['description'] ) ? trim( wp_strip_all_tags( $attrs['description'] ) ) : '';
		$badge    = isset( $attrs['badgeText'] ) ? trim( wp_strip_all_tags( $attrs['badgeText'] ) ) : '';
		$icon_url = isset( $attrs['iconUrl'] ) ? $attrs['iconUrl'] : '';
		$selected = ( 1 === $index );

		$html = sprintf(
			'<button type="button" role="tab" id="%1$s" class="ableblocks-mega-menu__rail-item%2$s" aria-controls="%3$s" aria-selected="%4$s" tabindex="%5$s" data-wp-on--click="actions.selectTab" data-wp-on--mouseenter="actions.selectTabOnHover" data-wp-on--focus="actions.selectTab">',
			esc_attr( $base_id . '-tab-' . $index ),
			$selected ? ' is-active' : '',
			esc_attr( $base_id . '-pane-' . $index ),
			$selected ? 'true' : 'false',
			$selected ? '0' : '-1'
		);

		if ( '' !== $icon_url ) {
			// Decorative: the label carries the meaning, so the icon is
			// empty-alt and aria-hidden rather than read out alongside it.
			$html .= '<img class="ableblocks-mega-menu__rail-icon" src="' . esc_url( $icon_url )
				. '" alt="" aria-hidden="true" loading="lazy" decoding="async" width="24" height="24" />';
		}

		$html .= '<span class="ableblocks-mega-menu__rail-text">';
		$html .= '<span class="ableblocks-mega-menu__rail-label">' . esc_html( $label );
		if ( '' !== $badge ) {
			$html .= '<span class="ableblocks-mega-menu__badge">' . esc_html( $badge ) . '</span>';
		}
		$html .= '</span>';
		if ( '' !== $desc ) {
			$html .= '<span class="ableblocks-mega-menu__rail-desc">' . esc_html( $desc ) . '</span>';
		}
		$html .= '</span>';
		$html .= '<span class="ableblocks-mega-menu__rail-chevron" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" focusable="false"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></span>';
		$html .= '</button>';

		return $html;
	}

	/**
	 * Turn each rendered section wrapper into its tabpanel, in order.
	 *
	 * Injecting attributes beats re-rendering `$block->inner_blocks`: that would
	 * run every render_block filter (Motion, Conditional Display) a second time.
	 *
	 * @param string $content Rendered inner blocks.
	 * @param string $base_id Unique id prefix.
	 * @param int    $count   Number of sections found.
	 * @return string Content with tabpanel attributes applied.
	 */
	private static function build_panes( $content, $base_id, $count ) {
		if ( $count < 1 || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
			return $content;
		}

		$processor = new WP_HTML_Tag_Processor( $content );
		$i         = 0;
		while ( $processor->next_tag( array( 'class_name' => 'ableblocks-mega-menu__pane' ) ) ) {
			$i++;
			$processor->set_attribute( 'id', $base_id . '-pane-' . $i );
			$processor->set_attribute( 'role', 'tabpanel' );
			$processor->set_attribute( 'aria-labelledby', $base_id . '-tab-' . $i );
			// Only the first category is open on arrival; the rest match their
			// tabs' aria-selected="false".
			if ( 1 !== $i ) {
				$processor->set_attribute( 'hidden', true );
			}
		}

		return $processor->get_updated_html();
	}
}
