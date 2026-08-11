import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * The block root for a given element, so we can reach its dialog and player.
 *
 * @param {HTMLElement} ref An element inside the block.
 * @return {HTMLElement|null} The interactive root.
 */
function getRoot( ref ) {
	return ref.closest( '[data-wp-interactive="ableblocks/video-popup"]' );
}

/**
 * Build the player element from the block context.
 *
 * The player is created here, on open — never in the server markup — so nothing
 * is requested from YouTube/Vimeo (or a self-hosted file) until the visitor
 * chooses to watch. The iframe/video carries the video's title as its accessible
 * name (4.1.2).
 *
 * @param {Object} context The block context.
 * @return {HTMLElement} The iframe or video element.
 */
function buildMedia( context ) {
	if ( 'file' === context.provider ) {
		const video = document.createElement( 'video' );
		video.className = 'ableblocks-video-popup__media';
		video.src = context.embedUrl;
		video.controls = true;
		video.setAttribute( 'playsinline', '' );
		if ( context.autoplay ) {
			video.autoplay = true;
		}
		if ( context.title ) {
			video.setAttribute( 'aria-label', context.title );
		}
		return video;
	}

	const iframe = document.createElement( 'iframe' );
	iframe.className = 'ableblocks-video-popup__media';
	iframe.src = context.embedUrl;
	// The frame's accessible name. Without it a screen reader announces only
	// "frame", so a titled video is not optional here.
	iframe.title = context.title || '';
	iframe.setAttribute(
		'allow',
		'autoplay; encrypted-media; picture-in-picture; fullscreen'
	);
	iframe.setAttribute( 'allowfullscreen', '' );
	iframe.setAttribute( 'frameborder', '0' );
	return iframe;
}

store( 'ableblocks/video-popup', {
	actions: {
		open() {
			const { ref } = getElement();
			const root = getRoot( ref );
			if ( ! root ) {
				return;
			}
			const dialog = root.querySelector(
				'.ableblocks-video-popup__dialog'
			);
			const player = root.querySelector(
				'.ableblocks-video-popup__player'
			);
			if ( ! dialog || ! player || dialog.open ) {
				return;
			}

			const context = getContext();
			player.replaceChildren( buildMedia( context ) );
			// showModal() = modality, focus containment, Escape, background inert,
			// and focus restore to the trigger — all native (2.1.2, 2.4.3).
			dialog.showModal();
			context.isOpen = true;
		},

		close() {
			const { ref } = getElement();
			const root = getRoot( ref );
			const dialog = root
				? root.querySelector( '.ableblocks-video-popup__dialog' )
				: null;
			if ( dialog && dialog.open ) {
				dialog.close();
			}
		},

		onDialogClick( event ) {
			const context = getContext();
			// A backdrop click targets the <dialog> itself; content clicks target
			// its descendants.
			if (
				context.closeOnBackdrop &&
				event.target === event.currentTarget
			) {
				event.currentTarget.close();
			}
		},

		onNativeClose() {
			const context = getContext();
			const { ref } = getElement();
			const root = getRoot( ref );
			const player = root
				? root.querySelector( '.ableblocks-video-popup__player' )
				: null;
			// Removing the media on every close path (Escape, close button,
			// backdrop) is what actually stops playback and network — the reason
			// this block exists. A hidden-but-present iframe keeps playing audio.
			if ( player ) {
				player.replaceChildren();
			}
			context.isOpen = false;
		},
	},
} );
