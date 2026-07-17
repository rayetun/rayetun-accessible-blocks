/**
 * Accessibility scan — admin entry.
 *
 * Configures api-fetch, mounts the dashboard, and keeps the runner on
 * `window.ableblocksScan` (the dashboard drives it, and e2e drives it directly).
 */

import apiFetch from '@wordpress/api-fetch';
import { createRoot } from '@wordpress/element';

import { runScan, scanPost, fetchAllItems } from './scan-runner';
import App from './dashboard/App';
import './dashboard/style.scss';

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

const mount = document.getElementById( 'ableblocks-scan-root' );
if ( mount ) {
	createRoot( mount ).render( <App /> );
}
