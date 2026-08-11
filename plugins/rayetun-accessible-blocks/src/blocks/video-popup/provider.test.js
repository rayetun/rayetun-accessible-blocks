import { detectProvider } from './provider';

describe( 'detectProvider', () => {
	it( 'recognises YouTube in its various URL shapes', () => {
		expect( detectProvider( 'https://youtu.be/dQw4w9WgXcQ' ) ).toBe(
			'youtube'
		);
		expect(
			detectProvider( 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' )
		).toBe( 'youtube' );
		expect(
			detectProvider(
				'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s'
			)
		).toBe( 'youtube' );
		expect(
			detectProvider( 'https://www.youtube.com/embed/dQw4w9WgXcQ' )
		).toBe( 'youtube' );
		expect(
			detectProvider( 'https://www.youtube.com/shorts/dQw4w9WgXcQ' )
		).toBe( 'youtube' );
	} );

	it( 'recognises Vimeo', () => {
		expect( detectProvider( 'https://vimeo.com/123456789' ) ).toBe(
			'vimeo'
		);
		expect(
			detectProvider( 'https://player.vimeo.com/video/123456789' )
		).toBe( 'vimeo' );
	} );

	it( 'recognises self-hosted video files', () => {
		expect( detectProvider( 'https://example.com/clip.mp4' ) ).toBe(
			'file'
		);
		expect( detectProvider( 'https://example.com/clip.webm?v=2' ) ).toBe(
			'file'
		);
	} );

	it( 'returns null for anything unrecognised or empty', () => {
		expect( detectProvider( '' ) ).toBeNull();
		expect( detectProvider( 'https://example.com/page' ) ).toBeNull();
		expect( detectProvider( 'not a url' ) ).toBeNull();
		// A bare 11-char string is not a YouTube URL.
		expect( detectProvider( 'dQw4w9WgXcQ' ) ).toBeNull();
	} );
} );
