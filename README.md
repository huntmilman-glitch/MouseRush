# Cursor Rush

A mouse-controlled survival game. Choose one of six speeds and five obstacle counts, then click the field or play button. Keep the black circle away from gray balls for as long as possible. Walls are safe. Click again after a collision to retry.

Personal bests for all 30 combinations and the sound preference are stored locally in the browser. Leaving the window or switching tabs interrupts a run. The layout scales to small screens, but gameplay requires a mouse.

## Run locally

From the repository root, run `python3 -m http.server 3000 --bind 127.0.0.1` (on Windows use `py -m http.server 3000 --bind 127.0.0.1`). Open http://127.0.0.1:3000/ in a modern browser. Serve the files over HTTP so native modules and audio loading work.

## Project layout

- `index.html` contains the controls, Canvas playfield, instructions and native dialog.
- `style.css` defines the responsive layout and focus styles.
- `js/engine.js` handles seeded spawning, continuous collision detection and scoring.
- `js/main.js` handles Pointer Events, animation frames, Canvas rendering and local storage.
- `js/audio.js` loads and plays the collision sound with Web Audio.
- `assets/` contains the favicon and MP3 extracted from the original HTML.

The original single file has been split into static files with relative URLs. Sound loads on demand. The engine reuses its obstacle array and the input handler reads the canvas bounds once per event. The start button supports keyboard activation. The original playing field, mode values and storage keys are preserved. Records are scoped to the browser origin.

## GitHub Pages

In Settings → Pages, select **Deploy from a branch**, choose **main** and **/(root)**, then save. Check the Pages deployment in Actions. The project URL is https://huntmilman-glitch.github.io/MouseRush/. No build step or npm dependencies are required.

## Credits and rights

The original Cursor Rush information dialog credits [mouse-dash.net](https://mouse-dash.net/) as the inspiration. The SVG artwork and MP3 came from the supplied Cursor-Rush-mouse.html. The audio metadata identifies the encoder only. Authorship and separate redistribution terms for these assets are unverified. Fonts use the system stack. No project license has been assigned.
