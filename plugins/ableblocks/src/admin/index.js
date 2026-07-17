/**
 * Accessibility scan — admin entry.
 *
 * For now this only exposes the scan runner on `window.ableblocksScan` so the
 * engine can be driven and verified. The dashboard UI mounts here next; when it
 * does, this exposure stays useful for e2e but the UI becomes the real surface.
 */

import apiFetch from '@wordpress/api-fetch';

import { runScan, scanPost, fetchAllItems } from './scan-runner';

// Point api-fetch at this site's REST root and authenticate with the nonce the
// PHP side localised. Without the nonce middleware, every write gets a
// rest_cookie_invalid_nonce 403.
if ( window.ableblocksScanData ) {
	apiFetch.use(
		apiFetch.createRootURLMiddleware( window.ableblocksScanData.restRoot )
	);
	apiFetch.use(
		apiFetch.createNonceMiddleware( window.ableblocksScanData.nonce )
	);
}

window.ableblocksScan = { runScan, scanPost, fetchAllItems };
