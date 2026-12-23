// The menu drawer, on every page. The film script looks after closing and scrolling on the homepage.
( function () {
	var menu = document.querySelector( '.menu-sheet' );
	var button = document.querySelector( '.menu-open' );
	if ( ! menu || ! button || ! menu.showModal ) {
		return;
	}
	button.hidden = false;
	button.addEventListener( 'click', function () {
		menu.showModal();
	} );
	menu.addEventListener( 'click', function ( e ) {
		if ( e.target === menu ) {
			menu.close();
		}
	} );
} )();
