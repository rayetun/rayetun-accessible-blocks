import {
	hasRule,
	hasAudienceRule,
	hasSchedule,
	describeRule,
	RULES,
	ruleOptions,
} from './visibility';

describe( 'hasAudienceRule', () => {
	it( 'is false for no setting, an empty rule, or "Everyone"', () => {
		expect( hasAudienceRule( undefined ) ).toBe( false );
		expect( hasAudienceRule( {} ) ).toBe( false );
		expect( hasAudienceRule( { rule: RULES.ALL } ) ).toBe( false );
	} );

	it( 'is true for login-state rules', () => {
		expect( hasAudienceRule( { rule: RULES.LOGGED_IN } ) ).toBe( true );
		expect( hasAudienceRule( { rule: RULES.LOGGED_OUT } ) ).toBe( true );
	} );

	it( 'treats "roles" with nothing ticked as no restriction', () => {
		// Otherwise a half-configured rule would hide the block from everyone.
		expect( hasAudienceRule( { rule: RULES.ROLES, roles: [] } ) ).toBe(
			false
		);
		expect( hasAudienceRule( { rule: RULES.ROLES } ) ).toBe( false );
	} );

	it( 'is true for "roles" once a role is chosen', () => {
		expect(
			hasAudienceRule( { rule: RULES.ROLES, roles: [ 'editor' ] } )
		).toBe( true );
	} );
} );

describe( 'hasSchedule', () => {
	it( 'is false with no schedule or empty bounds', () => {
		expect( hasSchedule( {} ) ).toBe( false );
		expect( hasSchedule( { schedule: {} } ) ).toBe( false );
		expect( hasSchedule( { schedule: { start: '', end: '' } } ) ).toBe(
			false
		);
	} );

	it( 'is true when either bound is set', () => {
		expect(
			hasSchedule( { schedule: { start: '2030-01-01T00:00:00' } } )
		).toBe( true );
		expect(
			hasSchedule( { schedule: { end: '2030-01-01T00:00:00' } } )
		).toBe( true );
	} );
} );

describe( 'hasRule', () => {
	it( 'is false when neither audience nor schedule restricts', () => {
		expect( hasRule( undefined ) ).toBe( false );
		expect( hasRule( { rule: RULES.ROLES, roles: [] } ) ).toBe( false );
	} );

	it( 'is true for an audience rule alone', () => {
		expect( hasRule( { rule: RULES.LOGGED_IN } ) ).toBe( true );
	} );

	it( 'is true for a schedule alone', () => {
		expect( hasRule( { schedule: { end: '2030-01-01T00:00:00' } } ) ).toBe(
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

	it( 'notes a schedule, on its own or with an audience rule', () => {
		expect(
			describeRule( { schedule: { start: '2030-01-01T00:00:00' } } )
		).toMatch( /schedule/i );
		const both = describeRule( {
			rule: RULES.LOGGED_IN,
			schedule: { end: '2030-01-01T00:00:00' },
		} );
		expect( both ).toMatch( /logged-in/i );
		expect( both ).toMatch( /schedule/i );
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
