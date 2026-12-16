# GEIGER CUBE — logo animation preview

Static mockup of the website with the new logo animation. Plain HTML/CSS/JS, no build step.

## Links

- **Desktop:** `index.html`
- **Mobile:** `mobile.html` (on a laptop it shows the site in a 390 × 844 phone frame; on a phone it opens the site directly)

To open it locally, run `python3 -m http.server 8000` in this folder, then go to http://localhost:8000.

## Animation

- **Hero video:** the logo transition loops muted in the centre of the home page.
  - Landscape screens get `media/announcement-16x9.mp4`, scaled so the logo ends about 2 cm (`--logo-margin`) from the left edge.
  - Portrait screens get `media/announcement-9x16.mp4` at full width.
- **Logo in the bottom bar.** Only C U B E rotate, in a wave: C, then C+U, then C+U+B, then C+U+B+E, and so on.
  - **Touch devices:** scroll only, tied to the scroll position. Scrolling down twists the letters, scrolling up untwists them, and without scrolling the logo stays still. On phones the first 200 px of scroll move GEIGER → CUBE.
  - **Mouse devices:** any activity (mouse move or scroll) rotates the letters. One 90° step takes 736 ms with no pause. Without activity the logo stays still.
  - Touch or mouse is detected from the input type, not the screen width. `index.html?touch` forces the touch rule.
- The values are at the top of `js/logo.js`.

## Files

- `index.html`: home page
- `mobile.html`: phone preview
- `css/site.css`: layout and site blue (`--c-brand: #93C0EC`, the blue of the video as browsers show it)
- `js/site.js`: header, menu and bottom bar
- `js/logo-svg.js`: GEIGER CUBE logo as SVG, one group per letter
- `js/logo.js`: logo animation
- `js/hero-video.js`: picks the 16:9 or 9:16 video
- `media/`: announcement videos
