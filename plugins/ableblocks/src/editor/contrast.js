/**
 * WCAG contrast utilities.
 *
 * Pure and DOM-free so the editor checker can use them and they can be
 * unit-tested directly. Alpha is ignored (WCAG contrast assumes solid colors);
 * unparseable input returns null so callers can treat "unknown" as "don't warn"
 * rather than a false positive.
 */

/**
 * Parse a hex (#rgb, #rgba, #rrggbb, #rrggbbaa) or rgb()/rgba() string.
 *
 * @param {string} input Color string.
 * @return {?{r:number,g:number,b:number}} Channels 0–255, or null.
 */
function parseColor( input ) {
	if ( typeof input !== 'string' ) {
		return null;
	}
	const value = input.trim().toLowerCase();

	const hex = value.match( /^#([0-9a-f]{3,8})$/ );
	if ( hex ) {
		let h = hex[ 1 ];
		if ( h.length === 3 || h.length === 4 ) {
			h = h
				.split( '' )
				.map( ( c ) => c + c )
				.join( '' );
		}
		if ( h.length === 6 || h.length === 8 ) {
			return {
				r: parseInt( h.slice( 0, 2 ), 16 ),
				g: parseInt( h.slice( 2, 4 ), 16 ),
				b: parseInt( h.slice( 4, 6 ), 16 ),
			};
		}
		return null;
	}

	const rgb = value.match(
		/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/
	);
	if ( rgb ) {
		return {
			r: Number( rgb[ 1 ] ),
			g: Number( rgb[ 2 ] ),
			b: Number( rgb[ 3 ] ),
		};
	}

	return null;
}

function channelLuminance( c ) {
	const s = c / 255;
	return s <= 0.03928 ? s / 12.92 : Math.pow( ( s + 0.055 ) / 1.055, 2.4 );
}

function relativeLuminance( { r, g, b } ) {
	return (
		0.2126 * channelLuminance( r ) +
		0.7152 * channelLuminance( g ) +
		0.0722 * channelLuminance( b )
	);
}

/**
 * Contrast ratio between two colors (1–21), or null if either is unparseable.
 *
 * @param {string} colorA First color.
 * @param {string} colorB Second color.
 * @return {?number} Ratio, or null.
 */
export function contrastRatio( colorA, colorB ) {
	const a = parseColor( colorA );
	const b = parseColor( colorB );
	if ( ! a || ! b ) {
		return null;
	}
	const la = relativeLuminance( a );
	const lb = relativeLuminance( b );
	const lighter = Math.max( la, lb );
	const darker = Math.min( la, lb );
	return ( lighter + 0.05 ) / ( darker + 0.05 );
}

/** WCAG 1.4.11 non-text (UI component / graphical object) contrast minimum. */
export const NON_TEXT_CONTRAST_MIN = 3;

/**
 * WCAG 1.4.3 minimum for normal-size body text at Level AA.
 *
 * Large text (>=24px, or >=18.66px bold) is allowed 3:1, but we can't know the
 * rendered size from attributes alone, so the checks apply the stricter figure.
 * Over-reporting a real threshold beats quietly passing unreadable text.
 */
export const TEXT_CONTRAST_MIN = 4.5;
