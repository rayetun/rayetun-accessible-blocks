/**
 * wp-scripts only auto-discovers block entries and src/index.js. The Motion
 * extension needs its own front-end bundle (it applies to any block, so it
 * can't live in a block's viewScriptModule), which means one extra entry.
 *
 * With --experimental-modules the default export is an array of configs
 * (classic scripts + script modules); the extra entry belongs only on the
 * classic-script one.
 */

const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const EXTRA_ENTRIES = {
	'motion-view': './src/motion/view.js',
};

const isModuleConfig = ( config ) =>
	Boolean( config.experiments?.outputModule || config.output?.module );

const withExtraEntries = ( config ) => {
	if ( isModuleConfig( config ) ) {
		return config;
	}

	const entry =
		'function' === typeof config.entry ? config.entry() : config.entry;

	return {
		...config,
		entry: { ...entry, ...EXTRA_ENTRIES },
	};
};

module.exports = Array.isArray( defaultConfig )
	? defaultConfig.map( withExtraEntries )
	: withExtraEntries( defaultConfig );
