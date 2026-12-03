# dediardiansyah.github.io

Source for https://dediardiansyah.github.io, the portfolio of Dedi Ardiansyah, a full-stack developer in Bandung.

The site is one static page with no framework, no build step and no third-party requests. GitHub Pages serves the files as they are in this repository.

## Files

| File | What it holds |
|---|---|
| `index.html` | All page content, the search and share metadata (canonical, Open Graph, schema.org `ProfilePage`), and the inline script that applies a stored theme before first paint |
| `styles.css` | Color tokens, layout and motion |
| `main.js` | The light and dark theme toggle, and the observer that plays each block's entrance as it scrolls into view |
| `hero3d.js` | Draws the lattice on a canvas: the opening turn, the slow turn, the move between color spaces every few seconds or on a tap, and the Pause button |
| `lattice.js` | The 125 colors of the 5 × 5 × 5 LUT grid placed as an RGB cube, an HSL sphere and an HSV cylinder, plus the projection. Shared by `hero3d.js` and the poster script |
| `assets/lattice.svg` | Static poster of the RGB cube, generated from `lattice.js` |
| `scripts/poster.mjs` | Regenerates `assets/lattice.svg` |
| `assets/og.png` | The 1200 × 630 link preview shown by LinkedIn, WhatsApp and X |
| `scripts/og-image.html` | Source of `assets/og.png`. After changing it, serve the site locally and capture it with any Chromium browser: `msedge --headless=new --window-size=1200,630 --force-device-scale-factor=1 --screenshot=assets/og.png http://localhost:8000/scripts/og-image.html` |
| `fonts/` | Schibsted Grotesk and Spline Sans Mono (latin subsets from Fontsource 5.3.0) with their OFL licenses |
| `assets/favicon.svg` | "DA" drawn from Schibsted Grotesk outlines |
| `DESIGN.md` | Palette, type, layout and motion choices, each with its reason |

## Run it locally

Any static file server works. With Python:

```sh
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk does not load the scripts, because browsers block ES modules on `file://` URLs.

## Add or change an entry

Edit `index.html` directly. Each section uses its own markup:

- Selected work: an `<li>` in `ol.projects` with an `<h3>`, a description `<p>` and a `p.stack` line.
- Client websites: an `<li>` in `ul.sites`, the name as a link followed by a `span.stack`.
- Lab: an `<li>` in `ul.lab` with an `<h3>`, a `p.stack` line and a description `<p>`.
- Experience: an `<li>` in `ol.timeline`, with dates in `<time datetime="YYYY-MM">`.
- A new section: wrap its label text in a span, as in `<h2><span>Lab</span></h2>`. The span is what rises into place on scroll.
- Search engines read the entries from the `application/ld+json` block in `<head>`, which lists each one again. When you add, rename or remove an entry, make the same change there.

Links that leave the site get the `↗` mark from CSS automatically. Give them `rel="noopener noreferrer"`.

## Change the lattice

The lattice has two renderings that have to match: the SVG poster in `assets/lattice.svg`, which shows on first paint and stays for visitors with reduced motion or no JavaScript, and the canvas that replaces it as soon as the script runs. Both come from `lattice.js`. After changing the grid, the RGB cube arrangement, the resting pose (`POSE`) or the projection, regenerate the poster:

```sh
node scripts/poster.mjs
```

The script needs Node 22 or later. `index.html` shows the poster through `<use href="assets/lattice.svg#lattice">`, so its line color follows the theme.

## Before publishing a change

- Check the page at phone, tablet and desktop widths, in both themes.
- Search the files for em and en dashes; the copy uses neither.
- Read `DESIGN.md` before changing a color, typeface or animation, and update the reason there if the choice changes.
