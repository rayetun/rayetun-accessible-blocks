import { hasRule, describeRule, RULES, ruleOptions } from './visibility';

describe( 'hasRule', () => {
	it( 'is false for no setting, an empty rule, or "Everyone"', () => {
		expect( hasRule( undefined ) ).toBe( false );
		expect( hasRule( {} ) ).toBe( false );
		expect( hasRule( { rule: RULES.ALL } ) ).toBe( false );
	} );

	it( 'is true for login-state rules', () => {
		expect( hasRule( { rule: RULES.LOGGED_IN } ) ).toBe( true );
		expect( hasRule( { rule: RULES.LOGGED_OUT } ) ).toBe( true );
	} );

	it( 'treats "roles" with nothing ticked as no restriction', () => {
		// Otherwise a half-configured rule would hide the block from everyone.
		expect( hasRule( { rule: RULES.ROLES, roles: [] } ) ).toBe( false );
		expect( hasRule( { rule: RULES.ROLES } ) ).toBe( false );
	} );

	it( 'is true for "roles" once a role is chosen', () => {
		expect( hasRule( { rule: RULES.ROLES, roles: [ 'editor' ] } ) ).toBe(
			true
		);
	} );
} );

describe( 'describeRule', () => {
	it( 'returns an empty summary when nothing is restricted', () => {
		expect( describeRule( {} ) ).toBe( '' );
		expect( describeRule( { rule: RULES.ROLES, roles: [] } ) ).toBe( '' );
	} );

	it( 'summarises login-state rules', () => {
		expect( describeRule( { rule: RULES.LOGGED_IN } ) ).toMatch(
			/logged-in/i
		);
		expect( describeRule( { rule: RULES.LOGGED_OUT } ) ).toMatch(
			/logged-out/i
		);
	} );

	it( 'lists role labels, falling back to the slug', () => {
		const summary = describeRule(
			{ rule: RULES.ROLES, roles: [ 'administrator', 'shop_manager' ] },
			{ administrator: 'Administrator' }
		);
		expect( summary ).toContain( 'Administrator' );
		expect( summary ).toContain( 'shop_manager' );
	} );
} );

describe( 'ruleOptions', () => {
	it( 'offers Everyone first so the default reads as unrestricted', () => {
		const options = ruleOptions();
		expect( options[ 0 ].value ).toBe( RULES.ALL );
		expect( options.map( ( o ) => o.value ) ).toEqual( [
			'',
			'loggedIn',
			'loggedOut',
			'roles',
		] );
	} );
} );
