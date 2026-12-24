const SAMPLE_SIZE = 64;
const VISIBLE_ALPHA = 16;
const TRANSPARENT_SHARE = 0.05;
const INVISIBLE_CONTRAST = 1.3;
const READABLE_CONTRAST = 2;
const FAINT_LOSS = 0.05;
const LIGHT_GROUND_LUMINANCE = 1;
const DARK_GROUND_LUMINANCE = 0.013;

function getLinearChannel( channel ) {
	const share = channel / 255;
	return share <= 0.04045 ? share / 12.92 : ( ( share + 0.055 ) / 1.055 ) ** 2.4;
}

function getLuminance( red, green, blue ) {
	return (
		0.2126 * getLinearChannel( red ) +
		0.7152 * getLinearChannel( green ) +
		0.0722 * getLinearChannel( blue )
	);
}

function getLossOn( groundLuminance, luminance ) {
	const lighter = Math.max( groundLuminance, luminance );
	const darker = Math.min( groundLuminance, luminance );
	const contrast = ( lighter + 0.05 ) / ( darker + 0.05 );

	if ( contrast < INVISIBLE_CONTRAST ) {
		return 1;
	}

	return contrast < READABLE_CONTRAST ? FAINT_LOSS : 0;
}

export function chooseImageGround( pixels ) {
	let transparentPixels = 0;
	let lostOnLight = 0;
	let lostOnDark = 0;

	for ( let index = 0; index < pixels.length; index += 4 ) {
		const alpha = pixels[ index + 3 ];
		if ( alpha < VISIBLE_ALPHA ) {
			transparentPixels++;
			continue;
		}

		const luminance = getLuminance( pixels[ index ], pixels[ index + 1 ], pixels[ index + 2 ] );
		lostOnLight += alpha * getLossOn( LIGHT_GROUND_LUMINANCE, luminance );
		lostOnDark += alpha * getLossOn( DARK_GROUND_LUMINANCE, luminance );
	}

	if ( transparentPixels / ( pixels.length / 4 ) < TRANSPARENT_SHARE ) {
		return null;
	}

	return lostOnLight > lostOnDark ? 'dark' : 'light';
}

export function measureImageGround( image ) {
	const canvas = document.createElement( 'canvas' );
	canvas.width = SAMPLE_SIZE;
	canvas.height = SAMPLE_SIZE;

	try {
		const context = canvas.getContext( '2d', { willReadFrequently: true } );
		context.imageSmoothingQuality = 'high';
		context.drawImage( image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE );
		return chooseImageGround( context.getImageData( 0, 0, SAMPLE_SIZE, SAMPLE_SIZE ).data );
	} catch {
		return null;
	}
}
