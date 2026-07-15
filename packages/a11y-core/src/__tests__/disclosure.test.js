import { createDisclosure } from '../disclosure.js';

describe( 'createDisclosure', () => {
	let button;
	let panel;
	let controller;

	beforeEach( () => {
		button = document.createElement( 'button' );
		panel = document.createElement( 'div' );
		document.body.append( button, panel );
		controller = createDisclosure( button, panel );
	} );

	afterEach( () => {
		controller.destroy();
		button.remove();
		panel.remove();
	} );

	it( 'initializes closed with correct ARIA wiring', () => {
		expect( button.getAttribute( 'aria-expanded' ) ).toBe( 'false' );
		expect( button.getAttribute( 'aria-controls' ) ).toBe( panel.id );
		expect( panel.hidden ).toBe( true );
	} );

	it( 'toggles open and closed on click', () => {
		button.click();
		expect( button.getAttribute( 'aria-expanded' ) ).toBe( 'true' );
		expect( panel.hidden ).toBe( false );

		button.click();
		expect( button.getAttribute( 'aria-expanded' ) ).toBe( 'false' );
		expect( panel.hidden ).toBe( true );
	} );

	it( 'closes on Escape inside the panel and returns focus to the button', () => {
		controller.open();
		panel.dispatchEvent(
			new window.KeyboardEvent( 'keydown', {
				key: 'Escape',
				bubbles: true,
			} )
		);
		expect( panel.hidden ).toBe( true );
		expect( document.activeElement ).toBe( button );
	} );

	it( 'reports state via isOpen and fires onToggle', () => {
		const seen = [];
		controller.destroy();
		controller = createDisclosure( button, panel, {
			onToggle: ( open ) => seen.push( open ),
		} );

		controller.open();
		controller.close();
		expect( seen ).toEqual( [ true, false ] );
		expect( controller.isOpen() ).toBe( false );
	} );
} );
