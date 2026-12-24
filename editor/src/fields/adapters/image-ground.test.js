import { chooseImageGround, measureImageGround } from './image-ground';

const CLEAR = [ 0, 0, 0, 0 ];
const WHITE = [ 255, 255, 255, 255 ];
const BLACK = [ 0, 0, 0, 255 ];
const RED = [ 231, 37, 32, 255 ];
const YELLOW = [ 255, 236, 80, 255 ];
const AMBER = [ 255, 193, 7, 255 ];
const BLUE = [ 20, 60, 160, 255 ];

const paint = ( ...swatches ) =>
	Uint8ClampedArray.from( swatches.flatMap( ( [ color, count ] ) => Array( count ).fill( color ).flat() ) );

describe( 'image ground', () => {
	it( 'puts light artwork on a dark ground', () => {
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ WHITE, 20 ] ) ) ).toBe( 'dark' );
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ YELLOW, 20 ] ) ) ).toBe( 'dark' );
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ WHITE, 15 ], [ RED, 5 ] ) ) ).toBe( 'dark' );
	} );

	it( 'keeps dark and mid-tone artwork on a light ground', () => {
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ BLACK, 20 ] ) ) ).toBe( 'light' );
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ RED, 20 ] ) ) ).toBe( 'light' );
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ BLACK, 15 ], [ WHITE, 5 ] ) ) ).toBe( 'light' );
	} );

	it( 'keeps the lettering visible next to a larger coloured symbol', () => {
		expect( chooseImageGround( paint( [ CLEAR, 50 ], [ AMBER, 40 ], [ BLACK, 10 ] ) ) ).toBe( 'light' );
		expect( chooseImageGround( paint( [ CLEAR, 50 ], [ BLUE, 40 ], [ WHITE, 10 ] ) ) ).toBe( 'dark' );
		expect( chooseImageGround( paint( [ CLEAR, 80 ], [ AMBER, 20 ] ) ) ).toBe( 'dark' );
	} );

	it( 'weighs soft edges by their opacity', () => {
		const softWhite = [ 255, 255, 255, 40 ];
		expect( chooseImageGround( paint( [ CLEAR, 60 ], [ softWhite, 30 ], [ BLACK, 10 ] ) ) ).toBe( 'light' );
	} );

	it( 'leaves photographs and rounded corners alone', () => {
		expect( chooseImageGround( paint( [ WHITE, 60 ], [ RED, 40 ] ) ) ).toBeNull();
		expect( chooseImageGround( paint( [ CLEAR, 3 ], [ WHITE, 97 ] ) ) ).toBeNull();
	} );

	it( 'measures a sample of the whole image', () => {
		const image = document.createElement( 'img' );
		const drawImage = jest.fn();
		const getContext = jest.spyOn( window.HTMLCanvasElement.prototype, 'getContext' ).mockReturnValue( {
			drawImage,
			getImageData: () => ( { data: paint( [ CLEAR, 80 ], [ WHITE, 20 ] ) } ),
		} );
		expect( measureImageGround( image ) ).toBe( 'dark' );
		expect( drawImage ).toHaveBeenCalledWith( image, 0, 0, 64, 64 );
		getContext.mockRestore();
	} );

	it( 'does not choose a ground when the browser refuses to read the pixels', () => {
		const getContext = jest.spyOn( window.HTMLCanvasElement.prototype, 'getContext' ).mockReturnValue( {
			drawImage: jest.fn(),
			getImageData: () => {
				throw new Error( 'The canvas has been tainted by cross-origin data.' );
			},
		} );
		expect( measureImageGround( document.createElement( 'img' ) ) ).toBeNull();
		getContext.mockRestore();
	} );
} );
