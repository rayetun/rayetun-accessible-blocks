/**
 * Motion extension — editor.
 *
 * Adds a Motion panel to every block. Effects are applied on the front end
 * (src/motion/view.js); the editor canvas stays still on purpose — animating
 * blocks while someone is trying to edit them is hostile.
 */

import { addFilter } from '@wordpress/hooks';
import {
	createHigherOrderComponent,
	useReducedMotion,
} from '@wordpress/compose';
import { InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	Notice,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import {
	MOTION_ATTRIBUTE,
	DEFAULTS,
	ANIMATIONS,
	animationOptions,
	hasMotion,
} from './motion';

function addAttribute( settings ) {
	if ( ! settings?.attributes ) {
		return settings;
	}
	return {
		...settings,
		attributes: {
			...settings.attributes,
			[ MOTION_ATTRIBUTE ]: { type: 'object', default: { ...DEFAULTS } },
		},
	};
}

/**
 * The Motion inspector panel.
 *
 * @param {Object}   props           Panel props.
 * @param {Object}   props.motion    Current motion attribute.
 * @param {Function} props.setMotion Setter.
 */
function MotionPanel( { motion, setMotion } ) {
	const current = { ...DEFAULTS, ...( motion || {} ) };
	const update = ( changes ) => setMotion( { ...current, ...changes } );
	const animating = ANIMATIONS.includes( current.animation );
	const parallaxing = 0 !== Number( current.parallax || 0 );

	/*
	 * An author whose own system asks for reduced motion sets an animation,
	 * sees nothing, and reasonably concludes the feature is broken — sticky
	 * keeps working, which makes it look even more like a bug. It isn't: it's
	 * 2.3.3 doing its job. Say so, or the correct behaviour reads as a defect.
	 *
	 * Core's hook rather than our own matchMedia: it's reactive, so flipping
	 * the OS setting with the editor open updates this instead of going stale.
	 */
	const authorPrefersReducedMotion = useReducedMotion();

	return (
		<InspectorControls>
			<PanelBody
				title={ __( 'Motion', 'rayetun-accessible-blocks' ) }
				initialOpen={ false }
			>
				{ authorPrefersReducedMotion &&
					( animating || parallaxing ) && (
						<Notice status="info" isDismissible={ false }>
							{ __(
								'Your system asks for reduced motion, so you won’t see these effects yourself — here or on the front end. They still run for visitors who haven’t asked to reduce motion. Sticky is unaffected: it isn’t animation.',
								'rayetun-accessible-blocks'
							) }
						</Notice>
					) }

				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __(
						'Entrance animation',
						'rayetun-accessible-blocks'
					) }
					help={ __(
						'Plays once when the block scrolls into view.',
						'rayetun-accessible-blocks'
					) }
					value={ current.animation }
					options={ animationOptions() }
					onChange={ ( animation ) => update( { animation } ) }
				/>

				{ animating && (
					<>
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Duration (ms)',
								'rayetun-accessible-blocks'
							) }
							min={ 100 }
							max={ 2000 }
							step={ 50 }
							value={ current.duration }
							onChange={ ( duration ) =>
								update( { duration: duration || 600 } )
							}
						/>
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Delay (ms)',
								'rayetun-accessible-blocks'
							) }
							min={ 0 }
							max={ 2000 }
							step={ 50 }
							value={ current.delay }
							onChange={ ( delay ) =>
								update( { delay: delay || 0 } )
							}
						/>
					</>
				) }

				<RangeControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Parallax', 'rayetun-accessible-blocks' ) }
					help={ __(
						'Drifts the block as the page scrolls. 0 turns it off; negative reverses the direction.',
						'rayetun-accessible-blocks'
					) }
					min={ -50 }
					max={ 50 }
					step={ 5 }
					value={ current.parallax }
					onChange={ ( parallax ) =>
						update( { parallax: parallax || 0 } )
					}
				/>

				<ToggleControl
					__nextHasNoMarginBottom
					label={ __(
						'Stick on scroll',
						'rayetun-accessible-blocks'
					) }
					help={ __(
						'Keeps the block in view as the page scrolls. Its height is reserved automatically so keyboard focus never lands behind it.',
						'rayetun-accessible-blocks'
					) }
					checked={ current.sticky }
					onChange={ ( sticky ) => update( { sticky } ) }
				/>

				{ current.sticky && (
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Stick below (px)',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Leave room for a fixed admin bar or site header.',
							'rayetun-accessible-blocks'
						) }
						min={ 0 }
						max={ 400 }
						step={ 4 }
						value={ current.stickyOffset }
						onChange={ ( stickyOffset ) =>
							update( { stickyOffset: stickyOffset || 0 } )
						}
					/>
				) }

				{ /* The notice above already covers this, more specifically. */ }
				{ ! authorPrefersReducedMotion && hasMotion( current ) && (
					<Notice status="info" isDismissible={ false }>
						{ __(
							'Animation and parallax are skipped entirely for visitors who ask their system for reduced motion — they see the finished state right away. Sticky still applies, since it doesn’t move.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
				) }
			</PanelBody>
		</InspectorControls>
	);
}

const withMotionPanel = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		const supported =
			props.attributes &&
			Object.prototype.hasOwnProperty.call(
				props.attributes,
				MOTION_ATTRIBUTE
			);

		if ( ! supported ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<BlockEdit { ...props } />
				<MotionPanel
					motion={ props.attributes[ MOTION_ATTRIBUTE ] }
					setMotion={ ( value ) =>
						props.setAttributes( { [ MOTION_ATTRIBUTE ]: value } )
					}
				/>
			</>
		);
	},
	'withMotionPanel'
);

/**
 * Register the Motion editor extension.
 *
 * @return {void}
 */
export function registerMotionExtension() {
	addFilter(
		'blocks.registerBlockType',
		'ableblocks/motion-attribute',
		addAttribute
	);
	addFilter( 'editor.BlockEdit', 'ableblocks/motion-panel', withMotionPanel );
}
