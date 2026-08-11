<?php
/**
 * Mega Menu block front-end render.
 *
 * A11y contract (see docs/acr/mega-menu.md):
 * - The panel is CONTENT, not a menu. No role="menu"/"menuitem": those roles
 *   promise application-menu keyboard semantics (arrow-key roving, type-ahead)
 *   that a panel of links and images cannot honour, and a screen reader would
 *   announce behaviour that isn't there. It is a plain container inside an APG
 *   disclosure — Tab moves through it, Escape closes it (ADR-006).
 * - Toggle is a real <button> with aria-expanded + aria-controls (4.1.2).
 * - The panel is hidden with the `hidden` attribute, so assistive tech always
 *   matches the visual state (1.4.13).
 * - Markup mirrors core/navigation-submenu's classes so the user's existing
 *   Navigation styles apply to our item for free.
 *
 * Directives bind to `context.*`, never `state.*`: WP's server-side directive
 * processing can resolve context but not JS-only getters, and an unresolvable
 * binding makes it strip the static attribute entirely — which is how the old
 * Menu block shipped submenus that were open to screen readers on load.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (the panel content).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_label = isset( $attributes['label'] ) ? trim( wp_strip_all_tags( $attributes['label'] ) ) : '';

// An unlabelled toggle is unusable by name — render nothing rather than ship a
// button a screen reader can only announce as "button".
if ( '' === $ableblocks_label ) {
	return '';
}

$ableblocks_url         = isset( $attributes['url'] ) ? $attributes['url'] : '';
$ableblocks_new_tab     = ! empty( $attributes['opensInNewTab'] );
$ableblocks_description = isset( $attributes['description'] ) ? trim( wp_strip_all_tags( $attributes['description'] ) ) : '';
$ableblocks_badge       = isset( $attributes['badgeText'] ) ? trim( wp_strip_all_tags( $attributes['badgeText'] ) ) : '';
$ableblocks_panel_id    = wp_unique_id( 'ableblocks-mega-panel-' );

// Panel geometry. Clamped to known values — never interpolate raw attributes.
$ableblocks_widths = array( 'content', 'nav', 'wide', 'full' );
$ableblocks_width  = in_array( isset( $attributes['panelWidth'] ) ? $attributes['panelWidth'] : '', $ableblocks_widths, true )
	? $attributes['panelWidth']
	: 'content';

$ableblocks_aligns = array( 'start', 'center', 'end' );
$ableblocks_align  = in_array( isset( $attributes['panelAlign'] ) ? $attributes['panelAlign'] : '', $ableblocks_aligns, true )
	? $attributes['panelAlign']
	: 'start';

$ableblocks_animations = array( 'none', 'fade', 'slide' );
$ableblocks_animation  = in_array( isset( $attributes['openAnimation'] ) ? $attributes['openAnimation'] : '', $ableblocks_animations, true )
	? $attributes['openAnimation']
	: 'fade';

$ableblocks_max_width = isset( $attributes['panelMaxWidth'] ) ? absint( $attributes['panelMaxWidth'] ) : 0;
$ableblocks_max_width = ( $ableblocks_max_width > 0 && $ableblocks_max_width <= 2400 ) ? $ableblocks_max_width : 0;

/*
 * Trigger. 'inherit' follows the Navigation block's own "Open on click"
 * setting, so our item behaves like its neighbours instead of arguing with
 * them. Hover is only ever an ENHANCEMENT: the button is a real button and
 * click/Enter/Space always work, whatever this says. Hover-only navigation is
 * the failure this plugin exists to fix — it is not reachable from here.
 */
$ableblocks_open_on_click = ! empty( $block->context['openSubmenusOnClick'] );
$ableblocks_trigger       = isset( $attributes['trigger'] ) ? $attributes['trigger'] : 'inherit';
if ( ! in_array( $ableblocks_trigger, array( 'inherit', 'click', 'hover' ), true ) ) {
	$ableblocks_trigger = 'inherit';
}
if ( 'inherit' === $ableblocks_trigger ) {
	$ableblocks_trigger = $ableblocks_open_on_click ? 'click' : 'hover';
}

// The Navigation block's own submenu-icon setting, unless the item opts out.
$ableblocks_show_icon = ! empty( $attributes['showIcon'] );
if ( isset( $block->context['showSubmenuIcon'] ) && ! $block->context['showSubmenuIcon'] ) {
	$ableblocks_show_icon = false;
}

$ableblocks_layout = isset( $attributes['layout'] ) && 'rail' === $attributes['layout'] ? 'rail' : 'panel';

$ableblocks_classes = array(
	'wp-block-navigation-item',
	'ableblocks-mega-menu',
	'has-child',
	'is-panel-' . $ableblocks_width,
	'is-align-' . $ableblocks_align,
	'is-anim-' . $ableblocks_animation,
	'is-layout-' . $ableblocks_layout,
);

$ableblocks_wrapper = get_block_wrapper_attributes(
	array( 'class' => implode( ' ', $ableblocks_classes ) )
);

$ableblocks_context = wp_json_encode(
	array(
		'isOpen'  => false,
		'trigger' => $ableblocks_trigger,
	)
);

$ableblocks_style = $ableblocks_max_width ? ' style="--ableblocks-mega-max-width:' . absint( $ableblocks_max_width ) . 'px"' : '';

$ableblocks_icon = '<span class="wp-block-navigation__submenu-icon ableblocks-mega-menu__icon" aria-hidden="true">'
	. '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none" focusable="false"><path d="M1.5 4L6 8.5L10.5 4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>'
	. '</span>';

$ableblocks_badge_html = '' !== $ableblocks_badge
	? '<span class="ableblocks-mega-menu__badge">' . esc_html( $ableblocks_badge ) . '</span>'
	: '';

$ableblocks_description_html = '' !== $ableblocks_description
	? '<span class="wp-block-navigation-item__description">' . esc_html( $ableblocks_description ) . '</span>'
	: '';

/* translators: %s: the menu item's label. */
$ableblocks_toggle_label = sprintf( __( 'Show submenu for %s', 'rayetun-accessible-blocks' ), $ableblocks_label );

/*
 * The rail is built by AbleBlocks_Mega_Menu, not here: render.php is included
 * once per block render, so a function declared in it fatals with "cannot
 * redeclare" as soon as a page has two mega menus.
 */
$ableblocks_rail = array(
	'tabs'  => '',
	'panes' => $content,
	'count' => 0,
);
if ( 'rail' === $ableblocks_layout ) {
	$ableblocks_rail = AbleBlocks_Mega_Menu::build_rail(
		$block,
		$content,
		str_replace( 'ableblocks-mega-panel-', 'ableblocks-mega-', $ableblocks_panel_id )
	);
}

$ableblocks_rail_title    = isset( $attributes['railTitle'] ) ? trim( wp_strip_all_tags( $attributes['railTitle'] ) ) : '';
$ableblocks_rail_title_id = $ableblocks_panel_id . '-rail-title';
?>
<li
	<?php echo wp_kses_data( $ableblocks_wrapper ); ?>
	<?php echo $ableblocks_style; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from absint() above. ?>
	data-wp-interactive="ableblocks/mega-menu"
	data-wp-context='<?php echo esc_attr( $ableblocks_context ); ?>'
	data-wp-class--is-open="context.isOpen"
	data-wp-on--focusout="actions.onFocusout"
	data-wp-on--keydown="actions.onKeydown"
	data-wp-on--mouseenter="actions.onMouseenter"
	data-wp-on--mouseleave="actions.onMouseleave"
>
	<?php if ( '' !== $ableblocks_url ) : ?>
		<?php
		/*
		 * With a URL the label stays a real link (so the section is reachable
		 * and crawlable) and the disclosure gets its own button — exactly what
		 * core/navigation-submenu does. Two controls, two jobs, both keyboard
		 * reachable.
		 */
		?>
		<a
			class="wp-block-navigation-item__content ableblocks-mega-menu__link"
			href="<?php echo esc_url( $ableblocks_url ); ?>"
			<?php echo $ableblocks_new_tab ? 'target="_blank" rel="noreferrer noopener"' : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static string. ?>
		>
			<span class="wp-block-navigation-item__label"><?php echo esc_html( $ableblocks_label ); ?></span>
			<?php echo $ableblocks_badge_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
			<?php echo $ableblocks_description_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
		</a>
		<button
			class="ableblocks-mega-menu__toggle is-icon-only"
			aria-label="<?php echo esc_attr( $ableblocks_toggle_label ); ?>"
			aria-expanded="false"
			aria-controls="<?php echo esc_attr( $ableblocks_panel_id ); ?>"
			data-wp-bind--aria-expanded="context.isOpen"
			data-wp-on--click="actions.toggle"
		>
			<?php echo $ableblocks_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		</button>
	<?php else : ?>
		<button
			class="wp-block-navigation-item__content ableblocks-mega-menu__toggle"
			aria-expanded="false"
			aria-controls="<?php echo esc_attr( $ableblocks_panel_id ); ?>"
			data-wp-bind--aria-expanded="context.isOpen"
			data-wp-on--click="actions.toggle"
		>
			<span class="wp-block-navigation-item__label"><?php echo esc_html( $ableblocks_label ); ?></span>
			<?php echo $ableblocks_badge_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
			<?php echo $ableblocks_description_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
			<?php echo $ableblocks_show_icon ? $ableblocks_icon : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		</button>
	<?php endif; ?>

	<div
		id="<?php echo esc_attr( $ableblocks_panel_id ); ?>"
		class="ableblocks-mega-menu__panel"
		hidden
		data-wp-bind--hidden="!context.isOpen"
	>
		<?php if ( 'rail' === $ableblocks_layout && $ableblocks_rail['count'] > 0 ) : ?>
			<div class="ableblocks-mega-menu__panel-inner ableblocks-mega-menu__rail-layout">
				<div class="ableblocks-mega-menu__rail-column">
					<?php if ( '' !== $ableblocks_rail_title ) : ?>
						<p class="ableblocks-mega-menu__rail-title" id="<?php echo esc_attr( $ableblocks_rail_title_id ); ?>">
							<?php echo esc_html( $ableblocks_rail_title ); ?>
						</p>
					<?php endif; ?>
					<?php
					/*
					 * The tablist needs a name of its own — with several mega
					 * items in one nav, "tab list" three times over tells a
					 * screen-reader user nothing about which is which.
					 */
					?>
					<div
						class="ableblocks-mega-menu__rail"
						role="tablist"
						aria-orientation="vertical"
						<?php if ( '' !== $ableblocks_rail_title ) : ?>
							aria-labelledby="<?php echo esc_attr( $ableblocks_rail_title_id ); ?>"
						<?php else : ?>
							aria-label="<?php echo esc_attr( $ableblocks_label ); ?>"
						<?php endif; ?>
						data-wp-on--keydown="actions.onRailKeydown"
					>
						<?php echo $ableblocks_rail['tabs']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped in ableblocks_mega_menu_build_rail(). ?>
					</div>
				</div>
				<div class="ableblocks-mega-menu__panes">
					<?php echo $ableblocks_rail['panes']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- inner blocks, already rendered by core. ?>
				</div>
			</div>
		<?php else : ?>
			<div class="ableblocks-mega-menu__panel-inner">
				<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- inner blocks, already rendered by core. ?>
			</div>
		<?php endif; ?>
	</div>
</li>
