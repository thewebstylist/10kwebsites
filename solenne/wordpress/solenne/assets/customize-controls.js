// Opening a scene in the panel moves the preview to that scene.
( function ( api, chapters ) {
	api.bind( 'ready', function () {
		Object.keys( chapters ).forEach( function ( id ) {
			api.section( id, function ( section ) {
				section.expanded.bind( function ( open ) {
					if ( open ) {
						api.previewer.send( 'solenne-go', chapters[ id ] );
					}
				} );
			} );
		} );
	} );
} )( wp.customize, window.solenneChapters || {} );
