import { useState } from '@wordpress/element';
import { measureImageGround } from './image-ground';

export default function GalleryImage( { url, label } ) {
	const [ ground, setGround ] = useState( null );

	return (
		<img
			className={ ground ? `defb-gallery-image defb-gallery-image--on-${ ground }` : 'defb-gallery-image' }
			src={ url }
			alt={ label }
			onLoad={ ( event ) => setGround( measureImageGround( event.currentTarget ) ) }
		/>
	);
}
