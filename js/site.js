/* Shared header (logo bar + menu) for all pages of the mockup.
   Menu structure and wording from kbhg.ch.
   Each page sets <body data-depth="0..3" data-page="home|ausstellungen|vorschau|roth">. */
(function () {
	var page = document.body.dataset.page || 'home';

	// pages that exist in the mockup; everything else is a dead link (#)
	var L = {
		home: 'index.html',
		ausstellungen: 'ausstellungen.html',
		aktuell: '#',
		vorschau: 'vorschau.html',
		rueckschau: '#',
		roth: 'dieter-roth.html'
	};
	function cur(key) { return page === key ? ' class="current"' : ''; }
	var inAusstellungen = page === 'ausstellungen' || page === 'vorschau' || page === 'roth';

	// logo = Logo.svg, inlined by js/logo-svg.js (C U B E are separate <g data-l="…">)
	var logo = '<a class="gc-logo" href="' + L.home + '" aria-label="GEIGER CUBE">' + window.GC_LOGO_SVG + '</a>';

	var homeIcon =
		'<svg viewBox="0 0 24.219 23.042" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
		'<path d="M20.1,10.2V21.9a1.9,1.9,0,0,1-1.8,2.1H5.9a2,2,0,0,1-1.8-2.1V10.2" transform="translate(0 -1)"/>' +
		'<path d="M1.4,12.1,12.1,3l10.7,9.1" transform="translate(0 -1)"/></svg>';

	var html =
		'<div class="nav-menu" id="nav-menu"><div class="nav-menu-inner">' +
			'<div class="nav-menu1">' +
				'<div class="nav-l1' + (inAusstellungen ? ' expanded' : '') + '">' +
					'<a class="nav-title" href="' + L.ausstellungen + '"' + cur('ausstellungen') + '>Ausstellungen</a>' +
					'<div class="nav-l2-wrap">' +
						'<div class="nav-l2"><a href="' + L.aktuell + '">Aktuell</a></div>' +
						'<div class="nav-l2"><a href="' + L.vorschau + '"' + cur('vorschau') + '>Vorschau</a></div>' +
						'<div class="nav-l2"><a href="' + L.rueckschau + '">Rückschau</a></div>' +
					'</div>' +
				'</div>' +
				'<div class="nav-l1"><span class="nav-title">Besuch</span>' +
					'<div class="nav-l2-wrap">' +
						'<div class="nav-l2"><a href="#">Öffnungszeiten</a></div>' +
						'<div class="nav-l2"><a href="#">Kontakt</a></div>' +
					'</div>' +
				'</div>' +
				'<div class="nav-l1"><span class="nav-title">Über uns</span>' +
					'<div class="nav-l2-wrap">' +
						'<div class="nav-l2"><a href="#">Stiftung</a></div>' +
						'<div class="nav-l2"><a href="#">Team</a></div>' +
						'<div class="nav-l2"><a href="#">Impressum</a></div>' +
					'</div>' +
				'</div>' +
				'<div class="nav-l1 nav-search"><span class="nav-title">Suche</span></div>' +
			'</div>' +
			'<div class="nav-menu2">' +
				'<div class="nav-m2"><a href="#">Öffentliches Programm</a></div>' +
				'<div class="nav-m2"><a href="#">Media Relations</a></div>' +
				'<div class="nav-m2"><a href="#">Newsletter</a></div>' +
			'</div>' +
			'<div class="nav-filler"></div>' +
			'<div class="nav-address"><p>GEIGER CUBE<br>Spitalstrasse 18<br>4056 Basel – Schweiz<br><br>Täglich geöffnet von 11 bis 18h, ausser Dienstag</p></div>' +
			'<div class="nav-social"><a href="#">Telefon</a><a href="#">E-Mail</a><a href="#">Instagram</a><a href="#">Facebook</a></div>' +
		'</div></div>' +
		'<nav class="nav-bar">' +
			'<div class="nav-bar-left">' +
				'<a href="' + L.home + '" aria-label="Home">' + homeIcon + '</a>' +
				'<a href="#" class="active">D</a><a href="#">E</a>' +
			'</div>' +
			logo +
			'<button class="nav-ham" id="nav-ham" aria-label="Menü"><span></span></button>' +
		'</nav>';

	var header = document.getElementById('site-header');
	header.className = 'site-header';
	header.innerHTML = html;

	document.getElementById('nav-ham').addEventListener('click', function () {
		header.classList.toggle('open');
	});
	// expand / collapse sub-menus like on kbhg.ch (titles without own page)
	header.querySelectorAll('.nav-l1 > span.nav-title').forEach(function (t) {
		t.addEventListener('click', function () { t.parentNode.classList.toggle('expanded'); });
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') header.classList.remove('open');
	});
})();
