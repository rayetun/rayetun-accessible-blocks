/**
 * Which video provider a URL points at — for editor feedback only.
 *
 * The front end re-parses the URL in render.php and builds a canonical embed
 * from an allowlist; this JS copy just tells the author, while editing, whether
 * their link will work and which player it will use. Kept pure and tiny.
 *
 * @param {string} url A video URL.
 * @return {('youtube'|'vimeo'|'file'|null)} The provider, or null if unrecognised.
 */
export function detectProvider( url ) {
	const value = String( url || '' ).trim();
	if ( ! value ) {
		return null;
	}
	if (
		/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)[\w-]{11}/i.test(
			value
		)
	) {
		return 'youtube';
	}
	if ( /vimeo\.com\/(?:video\/)?\d+/i.test( value ) ) {
		return 'vimeo';
	}
	if ( /\.(mp4|webm|ogv)(\?.*)?$/i.test( value ) ) {
		return 'file';
	}
	return null;
}
