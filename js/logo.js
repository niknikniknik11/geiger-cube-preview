/* GEIGER CUBE — logo animation
   Only C U B E rotate, 90° per step. GEIGER never rotates.
   Rotation pattern "wave" (from the After Effects timeline):
     step 1: C · step 2: C+U · step 3: C+U+B · step 4: C+U+B+E · then U+B+E, B+E, E
     (every letter makes 4 × 90° = one full turn, then the cycle starts again)

   Which rule is used depends on the input type, not on the screen width:
   - TOUCH (phone, tablet): driven by scroll only, tied to the scroll position.
       Scroll down = it moves and twists, scroll up = it untwists, no scroll = still.
       On phones (< 600 px, one word only) the first 200 px of scrolling move
       GEIGER out to the left letter by letter while CUBE comes in from the right,
       then the rest of the page twists CUBE (top → bottom of the page = one full cycle).
   - MOUSE (laptop, desktop): any activity (mouse move or scroll) runs the rotation
       step by step; no activity = still (the step that is running finishes, so no
       letter stays half-turned).
       In a narrow window (< 600 px) activity first moves GEIGER → CUBE, and after
       1.5 s without activity it moves back to GEIGER.
   index.html?touch forces the touch rule (used by mobile.html, the phone preview). */
(function () {
	var STEPS = 4;                                  // 90° steps per letter (4 = full turn)
	var DURATION = 736;                             // ms for one 90° step
	var PAUSE = 0;                                  // ms rest after each step
	var EASING = 'cubic-bezier(0.2, 0, 0, 1)';      // fast start, soft landing
	var IDLE = 120;                                 // ms without events = "stopped"
	var TICKER_PX = 200;                            // touch, phone: px of scrolling for GEIGER → CUBE
	var MOVE = 900;                                 // mouse, narrow: ms for GEIGER → CUBE
	var MOVE_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
	var RETURN = 1500;                              // mouse, narrow: ms without activity → back to GEIGER

	var CUBE = ['C', 'U', 'B', 'E'];
	var CYCLE = STEPS + CUBE.length - 1;            // steps in one wave cycle
	var WINDOW_HALF = 238;                          // ticker window, half width in SVG units (fits the AE frames)
	var WORD_GAP = 50;                              // SVG units between R and C in Logo.svg

	var touch = /[?&]touch/.test(location.search) ||
		window.matchMedia('(hover: none) and (pointer: coarse)').matches;

	var svg = document.querySelector('.gc-logo .gc-svg');
	var strip = svg.querySelector('.gc-strip');
	var wordEl = { geiger: svg.querySelector('[data-word=geiger]'), cube: svg.querySelector('[data-word=cube]') };
	var letters = {}, angle = { C: 0, U: 0, B: 0, E: 0 };
	var beat = 0, busy = false, lastActivity = -1e9, timer = null;
	CUBE.forEach(function (l) { letters[l] = svg.querySelector('[data-l="' + l + '"]'); });

	/* ---------- rotation ---------- */
	function lettersForBeat(b) {
		return CUBE.filter(function (l, i) { return b >= i && b < i + STEPS; });
	}
	function setAngle(l, deg, animate) {
		angle[l] = deg;
		letters[l].style.transition = animate ? 'transform ' + DURATION + 'ms ' + EASING : 'none';
		letters[l].style.transform = 'rotate(' + deg + 'deg)';
	}
	function step() {
		busy = true;
		lettersForBeat(beat).forEach(function (l) { setAngle(l, angle[l] + 90, true); });
		beat = (beat + 1) % CYCLE;
		timer = setTimeout(function () {
			busy = false;
			if (performance.now() - lastActivity < IDLE) step();   // still active → next step, else stop
		}, DURATION + PAUSE);
	}
	function resetRotation() {
		clearTimeout(timer); busy = false; beat = 0;
		CUBE.forEach(function (l) { setAngle(l, 0, false); });
	}

	/* ---------- touch: rotation tied to the scroll position ---------- */
	function scrubAngle(l, t) {
		var n = Math.floor(t / CYCLE), r = t - n * CYCLE, i = CUBE.indexOf(l);
		return 90 * (n * STEPS + Math.max(0, Math.min(STEPS, r - i)));
	}
	function scrub() {
		var y = Math.max(0, window.scrollY), rotY = y;
		if (narrow) {
			var p = Math.max(0, Math.min(1, y / TICKER_PX));
			var c = center('geiger') + (center('cube') - center('geiger')) * p;
			setOffsets(0); setStrip(c, 0);
			if (p <= 0) showOnly('geiger'); else if (p >= 1) showOnly('cube'); else showWindow(c, 0);
			word = p < 0.5 ? 'geiger' : 'cube';
			rotY = Math.max(0, y - TICKER_PX);
		}
		var total = document.documentElement.scrollHeight - window.innerHeight - (narrow ? TICKER_PX : 0);
		var t = Math.min(1, rotY / Math.max(1, total)) * CYCLE;   // top → bottom of the page = one cycle
		CUBE.forEach(function (l) { setAngle(l, scrubAngle(l, t), false); });
	}

	/* ---------- narrow screens: one word, GEIGER ↔ CUBE ticker ---------- */
	var mq = window.matchMedia('(max-width: 599px)');
	var narrow = false, word = 'geiger', ticking = false, token = 0, returnTimer = null;
	var chars = [], span = {};

	function measure() {
		chars = []; span = {};
		svg.querySelectorAll('.gc-ch').forEach(function (el) {
			var w = el.parentNode.dataset.word, b = el.getBBox();
			chars.push({ el: el, word: w, x0: b.x, x1: b.x + b.width });
			if (!span[w]) span[w] = { x0: b.x, x1: b.x + b.width };
			span[w].x0 = Math.min(span[w].x0, b.x); span[w].x1 = Math.max(span[w].x1, b.x + b.width);
		});
	}
	function center(w, off) { return (span[w].x0 + span[w].x1) / 2 + (off || 0); }
	function later(ms, fn) { var t = token; return setTimeout(function () { if (t === token) fn(); }, ms); }
	function setOffsets(offGeiger) {
		wordEl.geiger.style.transform = offGeiger ? 'translateX(' + offGeiger + 'px)' : '';
		wordEl.cube.style.transform = '';
	}
	function setStrip(c) {
		strip.style.transition = 'none';
		strip.style.transform = 'translateX(' + (-c) + 'px)';
	}
	function showOnly(w) {
		chars.forEach(function (ch) { ch.el.style.visibility = ch.word === w ? '' : 'hidden'; });
	}
	// a letter is visible while its centre is inside the window
	function showWindow(c, offG) {
		chars.forEach(function (ch) {
			var m = (ch.x0 + ch.x1) / 2 + (ch.word === 'geiger' ? offG : 0);
			ch.el.style.visibility = Math.min(m - (c - WINDOW_HALF), (c + WINDOW_HALF) - m) >= 0 ? '' : 'hidden';
		});
	}
	function easingFn(str) {
		var v = /cubic-bezier\(([^)]+)\)/.exec(str)[1].split(',').map(Number);
		function bz(t, a, b) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
		return function (x) {
			if (x <= 0) return 0; if (x >= 1) return 1;
			var lo = 0, hi = 1, t = x;
			for (var i = 0; i < 30; i++) { t = (lo + hi) / 2; if (bz(t, v[0], v[2]) < x) lo = t; else hi = t; }
			return bz(t, v[1], v[3]);
		};
	}
	// mouse, narrow: smooth GEIGER ↔ CUBE move (GEIGER comes back from the right)
	function ticker(to, done) {
		var from = word;
		if (from === to || ticking) return;
		ticking = true;
		var offG = from === 'cube' ? span.cube.x1 + WORD_GAP - span.geiger.x0 : 0;
		setOffsets(offG);
		var c0 = center(from, from === 'geiger' ? offG : 0), c1 = center(to, to === 'geiger' ? offG : 0);
		var ease = easingFn(MOVE_EASE), t0 = performance.now(), tok = token, ended = false;
		function frame() {
			if (tok !== token || ended) return;
			var p = Math.min(1, (performance.now() - t0) / MOVE), c = c0 + (c1 - c0) * ease(p);
			setStrip(c);
			if (p < 1) { showWindow(c, offG); requestAnimationFrame(frame); setTimeout(frame, 40); return; }
			ended = true; showOnly(to);
			if (to === 'geiger') { setOffsets(0); setStrip(center('geiger')); resetRotation(); }
			word = to; ticking = false;
			if (done) done();
		}
		frame();
	}
	function narrowActivity() {
		lastActivity = performance.now();
		clearTimeout(returnTimer);
		returnTimer = later(RETURN, tryReturn);
		if (ticking) return;
		if (word === 'geiger') ticker('cube', function () { if (performance.now() - lastActivity < IDLE) step(); });
		else if (!busy) step();
	}
	function tryReturn() {
		if (ticking || busy) { returnTimer = later(100, tryReturn); return; }
		if (word === 'cube') ticker('geiger');
	}

	function narrowStart() {
		token++; clearTimeout(returnTimer); resetRotation(); ticking = false;
		measure();
		var vb = svg.viewBox.baseVal;   // viewBox = ticker window centred on 0; the strip moves inside it
		svg.setAttribute('viewBox', (-WINDOW_HALF) + ' ' + vb.y + ' ' + (2 * WINDOW_HALF) + ' ' + vb.height);
		word = 'geiger';
		setOffsets(0); setStrip(center('geiger')); showOnly('geiger');
	}
	function narrowStop() {
		token++; clearTimeout(returnTimer); resetRotation(); ticking = false;
		svg.setAttribute('viewBox', '92 580 938 96');
		setOffsets(0);
		strip.style.transition = 'none'; strip.style.transform = '';
		chars.forEach(function (ch) { ch.el.style.visibility = ''; });
		word = 'geiger';
	}
	function applyLayout() {
		if (mq.matches) { narrow = true; narrowStart(); }
		else if (narrow) { narrow = false; narrowStop(); }
		if (touch) scrub();
	}

	/* ---------- input ---------- */
	function activity() {
		if (narrow) { narrowActivity(); return; }
		lastActivity = performance.now();
		if (!busy) step();
	}
	if (touch) {
		window.addEventListener('scroll', scrub, { passive: true });
		window.addEventListener('resize', scrub);
	} else {
		window.addEventListener('scroll', activity, { passive: true });
		window.addEventListener('mousemove', activity, { passive: true });
	}
	if (mq.addEventListener) mq.addEventListener('change', applyLayout); else mq.addListener(applyLayout);

	applyLayout();
})();
