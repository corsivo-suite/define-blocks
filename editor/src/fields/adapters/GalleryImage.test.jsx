import { createRoot } from '@wordpress/element';
import GalleryImage from './GalleryImage';

const { act } = jest.requireActual( 'react' );
const mockMeasureImageGround = jest.fn();

jest.mock( './image-ground', () => ( {
	measureImageGround: ( image ) => mockMeasureImageGround( image ),
} ) );

describe( 'gallery image', () => {
	let container;
	let root;
	beforeEach( () => {
		window.IS_REACT_ACT_ENVIRONMENT = true;
		container = document.createElement( 'div' );
		root = createRoot( container );
	} );
	afterEach( () => act( () => root.unmount() ) );

	const load = () => act( () => container.querySelector( 'img' ).dispatchEvent( new window.Event( 'load' ) ) );

	it( 'takes the ground measured on the loaded image', () => {
		mockMeasureImageGround.mockReturnValue( 'dark' );
		act( () => root.render( <GalleryImage url="/logo.svg" label="Logo" /> ) );
		const image = container.querySelector( 'img' );
		expect( image.className ).toBe( 'defb-gallery-image' );
		load();
		expect( mockMeasureImageGround ).toHaveBeenCalledWith( image );
		expect( image.className ).toBe( 'defb-gallery-image defb-gallery-image--on-dark' );
		expect( image.alt ).toBe( 'Logo' );
	} );

	it( 'measures again when the file changes', () => {
		mockMeasureImageGround.mockReturnValueOnce( 'dark' ).mockReturnValueOnce( null );
		act( () => root.render( <GalleryImage url="/logo.svg" label="Logo" /> ) );
		load();
		act( () => root.render( <GalleryImage url="/photo.jpg" label="Photo" /> ) );
		load();
		expect( container.querySelector( 'img' ).className ).toBe( 'defb-gallery-image' );
	} );
} );
