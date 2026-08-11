<?php
/**
 * Data Table block front-end render.
 *
 * A11y contract (see docs/acr/data-table.md):
 * - A real <table> with <caption>, <th scope="col"> headers, and (optionally)
 *   <th scope="row"> first cells — never layout divs (1.3.1).
 * - Sortable columns expose a <button> in the header and aria-sort on the
 *   column; the sort change is announced via a live region without moving
 *   focus (4.1.2, 4.1.3).
 * - The table sits in a focusable, labelled scroll region so it stays operable
 *   when it must scroll horizontally on narrow screens (1.4.10, 2.1.1).
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_caption = isset( $attributes['caption'] ) ? $attributes['caption'] : '';
$ableblocks_columns = ( isset( $attributes['columns'] ) && is_array( $attributes['columns'] ) )
	? $attributes['columns']
	: array();
$ableblocks_rows = ( isset( $attributes['rows'] ) && is_array( $attributes['rows'] ) )
	? $attributes['rows']
	: array();
$ableblocks_sortable    = ! empty( $attributes['sortable'] );
$ableblocks_row_headers = ! empty( $attributes['rowHeaders'] );

$ableblocks_col_count = count( $ableblocks_columns );
if ( 0 === $ableblocks_col_count ) {
	return '';
}

$ableblocks_region_label = '' !== trim( (string) $ableblocks_caption )
	? $ableblocks_caption
	: __( 'Data table', 'rayetun-accessible-blocks' );

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-data-table' ) );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/data-table"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'sortCol' => -1,
			'sortDir' => 'none',
			'i18n'    => array(
				/* translators: %s: column name. */
				'ascending'  => __( 'Sorted by %s, ascending', 'rayetun-accessible-blocks' ),
				/* translators: %s: column name. */
				'descending' => __( 'Sorted by %s, descending', 'rayetun-accessible-blocks' ),
			),
		)
	);
	?>
>
	<div class="ableblocks-data-table__live" aria-live="polite" aria-atomic="true"></div>

	<div
		class="ableblocks-data-table__scroll"
		role="region"
		aria-label="<?php echo esc_attr( $ableblocks_region_label ); ?>"
		tabindex="0"
	>
		<table class="ableblocks-data-table__table">
			<?php if ( '' !== trim( (string) $ableblocks_caption ) ) : ?>
				<caption class="ableblocks-data-table__caption">
					<?php echo esc_html( $ableblocks_caption ); ?>
				</caption>
			<?php endif; ?>

			<thead>
				<tr>
					<?php foreach ( $ableblocks_columns as $ableblocks_i => $ableblocks_col ) : ?>
						<th
							scope="col"
							<?php echo $ableblocks_sortable ? 'aria-sort="none"' : ''; ?>
						>
							<?php if ( $ableblocks_sortable ) : ?>
								<button
									type="button"
									class="ableblocks-data-table__sort"
									data-col="<?php echo esc_attr( (string) $ableblocks_i ); ?>"
									data-wp-on--click="actions.sort"
								>
									<span class="ableblocks-data-table__sort-label"><?php echo esc_html( $ableblocks_col ); ?></span>
									<span class="ableblocks-data-table__sort-icon" aria-hidden="true"></span>
								</button>
							<?php else : ?>
								<?php echo esc_html( $ableblocks_col ); ?>
							<?php endif; ?>
						</th>
					<?php endforeach; ?>
				</tr>
			</thead>

			<tbody>
				<?php foreach ( $ableblocks_rows as $ableblocks_row ) : ?>
					<?php $ableblocks_row = is_array( $ableblocks_row ) ? $ableblocks_row : array(); ?>
					<tr>
						<?php for ( $ableblocks_c = 0; $ableblocks_c < $ableblocks_col_count; $ableblocks_c++ ) : ?>
							<?php $ableblocks_cell = isset( $ableblocks_row[ $ableblocks_c ] ) ? $ableblocks_row[ $ableblocks_c ] : ''; ?>
							<?php if ( $ableblocks_row_headers && 0 === $ableblocks_c ) : ?>
								<th scope="row"><?php echo esc_html( $ableblocks_cell ); ?></th>
							<?php else : ?>
								<td><?php echo esc_html( $ableblocks_cell ); ?></td>
							<?php endif; ?>
						<?php endfor; ?>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>
	</div>
</div>
