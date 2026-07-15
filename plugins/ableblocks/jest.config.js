// Inline babel transform (rather than a root babel.config) so this jest setup
// never interferes with the wp-scripts webpack build's own babel pipeline.
module.exports = {
	preset: '@wordpress/jest-preset-default',
	testMatch: [ '<rootDir>/src/**/*.test.js' ],
	transform: {
		'\\.[jt]sx?$': [
			'babel-jest',
			{ presets: [ '@wordpress/babel-preset-default' ] },
		],
	},
};
