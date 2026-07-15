module.exports = {
	preset: '@wordpress/jest-preset-default',
	testEnvironment: 'jsdom',
	rootDir: __dirname,
	testMatch: [ '<rootDir>/src/**/__tests__/**/*.test.js' ],
};
