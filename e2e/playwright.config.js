const { defineConfig } = require( '@playwright/test' );

module.exports = defineConfig( {
	testDir: __dirname,
	testMatch: '**/*.spec.js',
	// wp-env default front-end port.
	use: {
		baseURL: process.env.WP_BASE_URL || 'http://localhost:8888',
	},
	reporter: [ [ 'list' ] ],
} );
