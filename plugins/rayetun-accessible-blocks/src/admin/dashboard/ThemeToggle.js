/**
 * Light / dark toggle for the dashboard rail.
 *
 * Presentational: the theme state lives in App (so it can stamp `data-theme` on
 * the dashboard root); this just renders the button and the current icon. The
 * icon shows where a click will take you — a sun when you're in dark (→ light),
 * a moon when you're in light (→ dark).
 */
import { __ } from '@wordpress/i18n';

const Sun = () => (
	<svg
		viewBox="0 0 24 24"
		aria-hidden="true"
		focusable="false"
		fill="currentColor"
	>
		<circle cx="12" cy="12" r="5" />
		<g
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
		>
			<line x1="12" y1="1" x2="12" y2="3" />
			<line x1="12" y1="21" x2="12" y2="23" />
			<line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
			<line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
			<line x1="1" y1="12" x2="3" y2="12" />
			<line x1="21" y1="12" x2="23" y2="12" />
			<line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
			<line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
		</g>
	</svg>
);

const Moon = () => (
	<svg
		viewBox="0 0 24 24"
		aria-hidden="true"
		focusable="false"
		fill="currentColor"
	>
		<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
	</svg>
);

/**
 * @param {Object}   props          Props.
 * @param {boolean}  props.isDark   Whether the dashboard is currently dark.
 * @param {Function} props.onToggle Flip the theme.
 * @return {Element} The toggle button.
 */
export default function ThemeToggle( { isDark, onToggle } ) {
	return (
		<button
			type="button"
			className="ableblocks-dash__theme-toggle"
			onClick={ onToggle }
			aria-label={
				isDark
					? __( 'Switch to light theme', 'rayetun-accessible-blocks' )
					: __( 'Switch to dark theme', 'rayetun-accessible-blocks' )
			}
		>
			{ isDark ? <Sun /> : <Moon /> }
			<span>
				{ isDark
					? __( 'Light', 'rayetun-accessible-blocks' )
					: __( 'Dark', 'rayetun-accessible-blocks' ) }
			</span>
		</button>
	);
}
