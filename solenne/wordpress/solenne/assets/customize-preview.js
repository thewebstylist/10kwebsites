( function ( api ) {
	api.bind( 'preview-ready', function () {
		api.preview.bind( 'solenne-go', function ( id ) {
			window.dispatchEvent( new CustomEvent( 'solenne:go', { detail: id } ) );
		} );
	} );
} )( wp.customize );
