/* GEIGER CUBE: announcement video in the home hero.
   landscape hero -> 16:9 video, portrait hero (phones) -> 9:16 story video.
   The video box is sized to the video (no letterbox inside it) and its edges are
   feathered in css, so it melts into the blue around it (--c-brand). */
(function () {
	var v = document.querySelector('.hero-video');
	if (!v) return;
	var hero = v.parentNode;
	var current = '';

	function pick() {
		var r = hero.getBoundingClientRect();
		var tall = r.width / Math.max(1, r.height) < 1;
		var src = tall ? v.dataset.tall : v.dataset.wide;
		hero.classList.toggle('is-tall', tall);
		if (src === current) return;
		current = src;
		v.src = src;
		var p = v.play();
		if (p && p.catch) p.catch(function () {});
	}

	var t;
	window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(pick, 150); });
	pick();
	window.GeigerCubeHero = { video: v };
})();
