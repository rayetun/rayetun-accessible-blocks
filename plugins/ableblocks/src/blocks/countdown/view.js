import { store, getContext } from '@wordpress/interactivity';

/**
 * Two-digit pad for hours/minutes/seconds.
 *
 * @param {number} n A value 0–59 (or 0–23).
 * @return {string} Zero-padded to two digits.
 */
const pad = ( n ) => String( n ).padStart( 2, '0' );

store( 'ableblocks/countdown', {
	state: {
		// The digits and the end message are mutually exclusive; both derive
		// from the same `isEnded` flag so they can't both show.
		get timerHidden() {
			return getContext().isEnded;
		},
		get messageHidden() {
			return ! getContext().isEnded;
		},
	},
	callbacks: {
		/**
		 * Start ticking on hydration. Writes the split values into context each
		 * second; the digit spans are bound with `data-wp-text`, and the whole
		 * timer is `aria-hidden`, so these per-second writes never reach a
		 * screen reader. When the target passes, we flip `isEnded` once (which
		 * reveals the polite end message) and stop.
		 */
		init() {
			const context = getContext();
			let timer;

			const tick = () => {
				const remaining = context.targetTs - Date.now();

				if ( remaining <= 0 ) {
					context.days = '0';
					context.hours = '00';
					context.minutes = '00';
					context.seconds = '00';
					context.isEnded = true;
					if ( timer ) {
						clearInterval( timer );
					}
					return;
				}

				const total = Math.floor( remaining / 1000 );
				context.days = String( Math.floor( total / 86400 ) );
				context.hours = pad( Math.floor( ( total % 86400 ) / 3600 ) );
				context.minutes = pad( Math.floor( ( total % 3600 ) / 60 ) );
				context.seconds = pad( total % 60 );
				context.isEnded = false;
			};

			tick();
			if ( ! context.isEnded ) {
				timer = setInterval( tick, 1000 );
			}
		},
	},
} );
