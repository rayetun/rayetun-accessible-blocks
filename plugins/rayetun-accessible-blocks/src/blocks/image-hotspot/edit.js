/**
 * Editor UI for the Image Hotspot block.
 *
 * Pins are placed by clicking the image (after pressing "Add hotspot"),
 * repositioned by dragging (pointer capture + percent math) or nudged with the
 * arrow keys, and edited in the sidebar. Each pin is a real <button> here too,
 * so the authoring surface is keyboard-operable.
 */
import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	MediaPlaceholder,
	MediaReplaceFlow,
	BlockControls,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	ToolbarButton,
	Notice,
	PanelBody,
	SelectControl,
	ToggleControl,
	RangeControl,
	TextControl,
} from '@wordpress/components';
import { useState, useRef } from '@wordpress/element';

import HotspotInspector from './components/hotspot-inspector';
import HotspotList from './components/hotspot-list';

const clampPct = ( value ) =>
	Math.min( 100, Math.max( 0, Math.round( value * 100 ) / 100 ) );

const DRAG_THRESHOLD_PX = 3;

const markerGlyph = ( style, number ) => {
	switch ( style ) {
		case 'dot':
			return '';
		case 'plus':
			return '+';
		case 'info':
			return 'i';
		case 'question':
			return '?';
		default:
			return String( number );
	}
};

const markerClassName = ( hotspot, extra = '' ) =>
	[
		'ableblocks-hotspot__marker',
		`is-style-${ hotspot.markerStyle || 'number' }`,
		`is-size-${ hotspot.markerSize || 'medium' }`,
		extra,
	]
		.filter( Boolean )
		.join( ' ' );

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const {
		imageId,
		imageUrl,
		imageAlt,
		hotspots,
		globalTrigger,
		globalTheme,
		tooltipWidth,
		showList,
		listHeading,
	} = attributes;
	const [ isPlacing, setIsPlacing ] = useState( false );
	const [ selectedId, setSelectedId ] = useState( null );
	const [ drag, setDrag ] = useState( null );
	const canvasRef = useRef( null );

	const blockProps = useBlockProps( {
		className: `ableblocks-hotspot is-theme-${ globalTheme }${
			isPlacing ? ' is-placing' : ''
		}`,
	} );

	const selectedHotspot = hotspots.find( ( h ) => h.id === selectedId );

	const onSelectImage = ( media ) => {
		if ( ! media || ! media.url ) {
			return;
		}
		setAttributes( {
			imageId: media.id,
			imageUrl: media.url,
			imageAlt: media.alt || '',
			imageWidth: media.width,
			imageHeight: media.height,
		} );
	};

	const updateHotspot = ( id, changes ) =>
		setAttributes( {
			hotspots: hotspots.map( ( h ) =>
				h.id === id ? { ...h, ...changes } : h
			),
		} );

	const removeHotspot = ( id ) => {
		setAttributes( { hotspots: hotspots.filter( ( h ) => h.id !== id ) } );
		if ( selectedId === id ) {
			setSelectedId( null );
		}
	};

	const pointFromEvent = ( event ) => {
		const rect = canvasRef.current.getBoundingClientRect();
		return {
			x: clampPct( ( ( event.clientX - rect.left ) / rect.width ) * 100 ),
			y: clampPct( ( ( event.clientY - rect.top ) / rect.height ) * 100 ),
		};
	};

	const onCanvasClick = ( event ) => {
		if ( ! isPlacing ) {
			setSelectedId( null );
			return;
		}
		const point = pointFromEvent( event );
		const id = `hs-${ Date.now().toString( 36 ) }-${ hotspots.length }`;
		setAttributes( {
			hotspots: [
				...hotspots,
				{ id, ...point, title: '', description: '' },
			],
		} );
		setSelectedId( id );
		setIsPlacing( false );
	};

	// --- Drag to reposition (pointer capture on the marker button). ---
	const onMarkerPointerDown = ( hotspot ) => ( event ) => {
		if ( isPlacing ) {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		event.currentTarget.setPointerCapture( event.pointerId );
		setDrag( {
			id: hotspot.id,
			x: hotspot.x,
			y: hotspot.y,
			startX: event.clientX,
			startY: event.clientY,
			moved: false,
		} );
	};

	const onMarkerPointerMove = ( hotspot ) => ( event ) => {
		if ( ! drag || drag.id !== hotspot.id ) {
			return;
		}
		const moved =
			drag.moved ||
			Math.abs( event.clientX - drag.startX ) > DRAG_THRESHOLD_PX ||
			Math.abs( event.clientY - drag.startY ) > DRAG_THRESHOLD_PX;
		if ( ! moved ) {
			return;
		}
		setDrag( { ...drag, ...pointFromEvent( event ), moved: true } );
	};

	const onMarkerPointerUp = ( hotspot ) => () => {
		if ( ! drag || drag.id !== hotspot.id ) {
			return;
		}
		if ( drag.moved ) {
			updateHotspot( hotspot.id, { x: drag.x, y: drag.y } );
		}
		setSelectedId( hotspot.id );
		setIsPlacing( false );
		setDrag( null );
	};

	// Arrow keys nudge by 0.5% (2% with Shift).
	const onMarkerKeyDown = ( hotspot ) => ( event ) => {
		const step = event.shiftKey ? 2 : 0.5;
		const deltas = {
			ArrowLeft: [ -step, 0 ],
			ArrowRight: [ step, 0 ],
			ArrowUp: [ 0, -step ],
			ArrowDown: [ 0, step ],
		};
		const delta = deltas[ event.key ];
		if ( ! delta ) {
			return;
		}
		event.preventDefault();
		updateHotspot( hotspot.id, {
			x: clampPct( hotspot.x + delta[ 0 ] ),
			y: clampPct( hotspot.y + delta[ 1 ] ),
		} );
	};

	if ( ! imageUrl ) {
		return (
			<div { ...blockProps }>
				<MediaPlaceholder
					icon="location"
					labels={ {
						title: __(
							'Image Hotspot',
							'rayetun-accessible-blocks'
						),
						instructions: __(
							'Upload or choose the image you want to annotate with hotspots.',
							'rayetun-accessible-blocks'
						),
					} }
					accept="image/*"
					allowedTypes={ [ 'image' ] }
					onSelect={ onSelectImage }
				/>
			</div>
		);
	}

	return (
		<>
			<BlockControls group="other">
				<MediaReplaceFlow
					mediaId={ imageId }
					mediaURL={ imageUrl }
					accept="image/*"
					allowedTypes={ [ 'image' ] }
					onSelect={ onSelectImage }
					name={ __( 'Replace image', 'rayetun-accessible-blocks' ) }
				/>
				<ToolbarButton
					icon="plus-alt2"
					label={ __( 'Add hotspot', 'rayetun-accessible-blocks' ) }
					isPressed={ isPlacing }
					onClick={ () => setIsPlacing( ! isPlacing ) }
				/>
			</BlockControls>

			<InspectorControls>
				{ selectedHotspot && (
					<HotspotInspector
						hotspot={ selectedHotspot }
						number={ hotspots.indexOf( selectedHotspot ) + 1 }
						onChange={ ( changes ) =>
							updateHotspot( selectedHotspot.id, changes )
						}
						onRemove={ () => removeHotspot( selectedHotspot.id ) }
					/>
				) }
				<HotspotList
					hotspots={ hotspots }
					selectedId={ selectedId }
					onSelect={ setSelectedId }
					onChange={ ( next ) => setAttributes( { hotspots: next } ) }
				/>
				<PanelBody
					title={ __( 'Display', 'rayetun-accessible-blocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Open tooltips on',
							'rayetun-accessible-blocks'
						) }
						value={ globalTrigger }
						options={ [
							{
								label: __(
									'Click',
									'rayetun-accessible-blocks'
								),
								value: 'click',
							},
							{
								label: __(
									'Hover / focus',
									'rayetun-accessible-blocks'
								),
								value: 'hover',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { globalTrigger: value } )
						}
						help={ __(
							'Click is the most robust. Hover tooltips also open on keyboard focus and stay dismissible with Escape.',
							'rayetun-accessible-blocks'
						) }
					/>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Tooltip theme',
							'rayetun-accessible-blocks'
						) }
						value={ globalTheme }
						options={ [
							{
								label: __(
									'Light',
									'rayetun-accessible-blocks'
								),
								value: 'light',
							},
							{
								label: __(
									'Dark',
									'rayetun-accessible-blocks'
								),
								value: 'dark',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { globalTheme: value } )
						}
					/>
					<RangeControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Tooltip width (px)',
							'rayetun-accessible-blocks'
						) }
						value={ tooltipWidth }
						min={ 180 }
						max={ 480 }
						step={ 10 }
						onChange={ ( value ) =>
							setAttributes( { tooltipWidth: value ?? 280 } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show hotspot list below image',
							'rayetun-accessible-blocks'
						) }
						checked={ !! showList }
						onChange={ ( value ) =>
							setAttributes( { showList: value } )
						}
						help={ __(
							'A plain, readable list of every hotspot — the positional-independent path for screen readers and keyboards. On by default.',
							'rayetun-accessible-blocks'
						) }
					/>
					{ showList && (
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'List heading',
								'rayetun-accessible-blocks'
							) }
							value={ listHeading || '' }
							placeholder={ __(
								'On this image',
								'rayetun-accessible-blocks'
							) }
							onChange={ ( value ) =>
								setAttributes( { listHeading: value } )
							}
						/>
					) }
				</PanelBody>
			</InspectorControls>

			<figure { ...blockProps }>
				{ isSelected && isPlacing && (
					<Notice
						status="info"
						isDismissible={ false }
						className="ableblocks-hotspot__placing-notice"
					>
						{ __(
							'Click anywhere on the image to place the hotspot.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
				) }
				{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */ }
				<div
					className="ableblocks-hotspot__canvas"
					onClick={ onCanvasClick }
					role="application"
					aria-label={ __(
						'Hotspot placement canvas',
						'rayetun-accessible-blocks'
					) }
					ref={ canvasRef }
				>
					<img
						className="ableblocks-hotspot__image"
						src={ imageUrl }
						alt={ imageAlt }
					/>
					{ hotspots.map( ( hotspot, index ) => {
						const isDraggingThis =
							drag && drag.id === hotspot.id && drag.moved;
						const x = isDraggingThis ? drag.x : hotspot.x;
						const y = isDraggingThis ? drag.y : hotspot.y;
						return (
							<button
								key={ hotspot.id }
								type="button"
								className={ markerClassName(
									hotspot,
									( hotspot.id === selectedId
										? 'is-selected '
										: '' ) +
										( isDraggingThis ? 'is-dragging' : '' )
								) }
								style={ {
									position: 'absolute',
									left: `${ x }%`,
									top: `${ y }%`,
									transform: 'translate(-50%, -50%)',
									...( hotspot.markerColor
										? {
												'--ab-hotspot-marker-color':
													hotspot.markerColor,
										  }
										: {} ),
								} }
								aria-label={
									hotspot.title ||
									sprintf(
										/* translators: %d: hotspot number. */
										__(
											'Hotspot %d',
											'rayetun-accessible-blocks'
										),
										index + 1
									)
								}
								aria-pressed={ hotspot.id === selectedId }
								onClick={ ( event ) => event.stopPropagation() }
								onPointerDown={ onMarkerPointerDown( hotspot ) }
								onPointerMove={ onMarkerPointerMove( hotspot ) }
								onPointerUp={ onMarkerPointerUp( hotspot ) }
								onKeyDown={ onMarkerKeyDown( hotspot ) }
							>
								<span aria-hidden="true">
									{ markerGlyph(
										hotspot.markerStyle,
										index + 1
									) }
								</span>
							</button>
						);
					} ) }
				</div>
			</figure>
		</>
	);
}
