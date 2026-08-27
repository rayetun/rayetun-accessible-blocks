import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	TextControl,
	Button,
} from '@wordpress/components';
import { trash } from '@wordpress/icons';

export default function Edit( { attributes, setAttributes } ) {
	const { caption, columns, rows, sortable, rowHeaders } = attributes;
	const blockProps = useBlockProps( { className: 'ableblocks-data-table' } );

	const setColumn = ( index, value ) => {
		const next = [ ...columns ];
		next[ index ] = value;
		setAttributes( { columns: next } );
	};

	const setCell = ( rowIndex, colIndex, value ) => {
		const next = rows.map( ( row ) => [ ...row ] );
		next[ rowIndex ][ colIndex ] = value;
		setAttributes( { rows: next } );
	};

	const addColumn = () => {
		setAttributes( {
			columns: [
				...columns,
				sprintf(
					/* translators: %d: column number. */
					__( 'Column %d', 'rayetun-accessible-blocks' ),
					columns.length + 1
				),
			],
			rows: rows.map( ( row ) => [ ...row, '' ] ),
		} );
	};

	const removeColumn = ( index ) => {
		if ( columns.length <= 1 ) {
			return;
		}
		setAttributes( {
			columns: columns.filter( ( _, i ) => i !== index ),
			rows: rows.map( ( row ) => row.filter( ( _, i ) => i !== index ) ),
		} );
	};

	const addRow = () => {
		setAttributes( { rows: [ ...rows, columns.map( () => '' ) ] } );
	};

	const removeRow = ( index ) => {
		setAttributes( { rows: rows.filter( ( _, i ) => i !== index ) } );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __(
						'Table settings',
						'rayetun-accessible-blocks'
					) }
				>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Sortable columns',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Adds a sort button to each column header, with the sort state announced to screen readers.',
							'rayetun-accessible-blocks'
						) }
						checked={ sortable }
						onChange={ ( value ) =>
							setAttributes( { sortable: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'First column is a row header',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Marks the first cell of each row as a header so screen readers associate the row with it.',
							'rayetun-accessible-blocks'
						) }
						checked={ rowHeaders }
						onChange={ ( value ) =>
							setAttributes( { rowHeaders: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<TextControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Caption', 'rayetun-accessible-blocks' ) }
					help={ __(
						'Describes the table. Shown to everyone and announced to screen-reader users.',
						'rayetun-accessible-blocks'
					) }
					value={ caption }
					onChange={ ( value ) =>
						setAttributes( { caption: value } )
					}
				/>

				<div className="ableblocks-data-table__editor-scroll">
					<table className="ableblocks-data-table__editor">
						<thead>
							<tr>
								{ columns.map( ( col, c ) => (
									<th key={ c } scope="col">
										<input
											type="text"
											className="ableblocks-data-table__editor-input"
											aria-label={ sprintf(
												/* translators: %d: column number. */
												__(
													'Column %d header',
													'rayetun-accessible-blocks'
												),
												c + 1
											) }
											value={ col }
											onChange={ ( e ) =>
												setColumn( c, e.target.value )
											}
										/>
										<Button
											icon={ trash }
											size="small"
											label={ sprintf(
												/* translators: %d: column number. */
												__(
													'Remove column %d',
													'rayetun-accessible-blocks'
												),
												c + 1
											) }
											onClick={ () => removeColumn( c ) }
											disabled={ columns.length <= 1 }
										/>
									</th>
								) ) }
								<th className="ableblocks-data-table__editor-add">
									<Button
										variant="secondary"
										size="small"
										onClick={ addColumn }
									>
										{ __(
											'+ Column',
											'rayetun-accessible-blocks'
										) }
									</Button>
								</th>
							</tr>
						</thead>
						<tbody>
							{ rows.map( ( row, r ) => (
								<tr key={ r }>
									{ row.map( ( cell, c ) => (
										<td key={ c }>
											<input
												type="text"
												className="ableblocks-data-table__editor-input"
												aria-label={ sprintf(
													/* translators: 1: row number, 2: column number. */
													__(
														'Row %1$d, column %2$d',
														'rayetun-accessible-blocks'
													),
													r + 1,
													c + 1
												) }
												value={ cell }
												onChange={ ( e ) =>
													setCell(
														r,
														c,
														e.target.value
													)
												}
											/>
										</td>
									) ) }
									<td className="ableblocks-data-table__editor-add">
										<Button
											icon={ trash }
											size="small"
											label={ sprintf(
												/* translators: %d: row number. */
												__(
													'Remove row %d',
													'rayetun-accessible-blocks'
												),
												r + 1
											) }
											onClick={ () => removeRow( r ) }
										/>
									</td>
								</tr>
							) ) }
							<tr>
								<td
									colSpan={ columns.length + 1 }
									className="ableblocks-data-table__editor-add"
								>
									<Button
										variant="secondary"
										size="small"
										onClick={ addRow }
									>
										{ __(
											'+ Row',
											'rayetun-accessible-blocks'
										) }
									</Button>
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</>
	);
}
