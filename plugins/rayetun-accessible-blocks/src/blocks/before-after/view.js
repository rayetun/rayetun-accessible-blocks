import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Before/After comparison.
 *
 * The whole interaction is a native `<input type="range">`, so keyboard support
 * (arrows, Home/End, Page keys), the drag, click-to-position, and the
 * screen-reader announcement all come from the platform — we only translate the
 * slider's 0–100 value into the CSS custom property that positions the wipe.
 * `aria-valuetext` is set from a translated template passed in by the server, so
 * a screen reader hears "Showing 40% of the before image", not a bare "40".
 */
store( 'ableblocks/before-after', {
	state: {
		/** The custom property the CSS clip + divider position read from. */
		get frameStyle() {
			return `--ab-ba-pos:${ getContext().position }`;
		},
		/** A worded value for assistive tech, from the server's template. */
		get valueText() {
			const { position, valueTextTemplate } = getContext();
			return valueTextTemplate.replace( '%s', String( position ) );
		},
	},
	actions: {
		/** Mirror the range's value into context as the user moves it. */
		onInput() {
			const { ref } = getElement();
			const context = getContext();
			const value = Number( ref.value );
			if ( ! Number.isNaN( value ) ) {
				context.position = value;
			}
		},
	},
} );
