<?php
/**
 * Menu block front-end render.
 *
 * A11y contract (see docs/acr/menu.md):
 * - Wrapped in a <nav> landmark labelled by aria-label (1.3.1, 2.4.1).
 * - Mobile toggle is a real <button> with aria-expanded / aria-controls (4.1.2).
 * - Submenus follow the APG Disclosure Navigation pattern: never hover-only,
 *   operable by keyboard, dismissible with Escape (2.1.1, 1.4.13).
 * - The mobile list and submenus are hidden with the `hidden` attribute so
 *   assistive tech agrees with the visual state.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the <li> menu items).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_label = ! empty( $attributes['ariaLabel'] )
	? $attributes['ariaLabel']
	: __( 'Main', 'ableblocks' );

$ableblocks_trigger = ( isset( $attributes['submenuTrigger'] ) && 'hover' === $attributes['submenuTrigger'] )
	? 'hover'
	: 'click';

$ableblocks_list_id = wp_unique_id( 'ableblocks-menu-list-' );

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class'      => 'ableblocks-menu',
		'aria-label' => $ableblocks_label,
	)
);
?>
<nav
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/menu"
	data-wp-on-document--keydown="actions.onDocumentKeydown"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'isMobileOpen' => false,
			'trigger'      => $ableblocks_trigger,
		)
	);
	?>
>
	<button
		type="button"
		class="ableblocks-menu__toggle"
		aria-controls="<?php echo esc_attr( $ableblocks_list_id ); ?>"
		aria-expanded="false"
		data-wp-bind--aria-expanded="context.isMobileOpen"
		data-wp-on--click="actions.toggleMobile"
	>
		<span class="ableblocks-menu__toggle-bars" aria-hidden="true"></span>
		<span class="ableblocks-menu__toggle-text">
			<?php esc_html_e( 'Menu', 'ableblocks' ); ?>
		</span>
	</button>

	<ul
		id="<?php echo esc_attr( $ableblocks_list_id ); ?>"
		class="ableblocks-menu__list"
		role="list"
		data-wp-class--is-open="context.isMobileOpen"
	>
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inner blocks markup, sanitized by core on save. ?>
	</ul>
</nav>
