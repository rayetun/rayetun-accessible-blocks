/**
 * Extend the default @wordpress/scripts script build to add one extra entry —
 * the editor-wide accessibility checker (src/index.js) — alongside the block
 * entries that wp-scripts derives from each block.json.
 *
 * With `--experimental-modules`, wp-scripts exports an array of configs
 * [ scriptConfig, moduleConfig ]. The extra entry belongs only in the script
 * config; the module config builds the Interactivity API `viewScriptModule`
 * files and must stay untouched.
 */
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

function addIndexEntry( config ) {
	const baseEntry = config.entry;
	return {
		...config,
		entry() {
			const entries =
				typeof baseEntry === 'function' ? baseEntry() : baseEntry;
			return {
				...entries,
				index: './src/index.js',
			};
		},
	};
}

const isModuleConfig = ( config ) =>
	Boolean( config.experiments && config.experiments.outputModule );

module.exports = Array.isArray( defaultConfig )
	? defaultConfig.map( ( config ) =>
			isModuleConfig( config ) ? config : addIndexEntry( config )
	  )
	: addIndexEntry( defaultConfig );
