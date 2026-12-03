# Design

The design record for dediardiansyah.github.io. Every choice has a one-line reason. Change the reason before you change the choice.

## Design Read

Personal portfolio for recruiters and fellow developers. Editorial language with display-size type, one live 3D object as the stage.

| Dial | Value | Meaning here |
|---|---|---|
| ENERGY | 3 | A first screen that makes an impression: huge name, large moving object, big section labels |
| RHYTHM | 3 | Each section has its own shape and scale; spacing changes between sections |
| MOTION | 3 | Noticeable motion with a purpose: an opening, scroll-linked reveals and an object that keeps changing |

Feel references (not to copy): antfu.me, paco.me, leerob.com, emilkowal.ski.

The first version ran at 2 / 2 / 2. Dedi found it read like software documentation, so the dials went up, and the hero became a stage with a much bigger type scale.

ui-ux-pro-max suggested a slate and terminal-green palette and Space Grotesk / JetBrains Mono pairings. All dropped: they are the generic developer-portfolio defaults this page is trying to avoid.

## Motif: the LUT lattice

A 3D LUT (.cube file) is a lattice of RGB points: red, green and blue on three axes, every node a color. Dedi writes LUT tools and camera firmware that applies them, so the lattice is the hero object.

- The hero shows the 125 colors of a 5 × 5 × 5 LUT grid. They move between three color spaces: the RGB cube, an HSL sphere and an HSV cylinder. Moving colors from one space to another is what a LUT does.
- A tap or click on the object moves it to the next space straight away.
- It is the only multicolor thing on the page, because it literally is a color grid.
- The node-dot marks every section label and every role on the timeline.
- The accent is a lattice node, not a picked brand color (see Palette).

## Palette

Neutral paper and ink plus one accent. Written as `light-dark()` tokens.

| Token | Light | Dark | Reason |
|---|---|---|---|
| `--paper` | `#F6F5F1` | `#121211` | Warm off-white like photo paper; near-black, not pure black, to keep the lattice colors readable |
| `--ink` | `#1B1A17` | `#ECEAE4` | Body and headings; 15.95:1 and 15.58:1 |
| `--muted` | `#5C5A54` | `#A19F98` | Descriptions, secondary text and control borders; 6.32:1 and 7.08:1 |
| `--rule` | `#DAD8D1` | `#2D2C29` | Hairlines; decorative only, never the sole edge of a control |
| `--accent` | `#BF4000` | `#FF4000` | Lattice nodes (0.75, 0.25, 0) and (1, 0.25, 0): the same red-orange row, one step darker on paper; 4.88:1 and 5.34:1 |

Contrast measured with the antislop-human checker against `--paper`. The accent passes for normal text in both themes, so it can carry the focus ring and the hover states.

Accent appears only where it marks something: the node at the start of each section hairline, the current role on the timeline, the focus ring, and hover or press states (the "Email me" button, a project's number, a client site's underline, the email underline, a pressed link). Links stay ink with an underline.

## Type

| Role | Face | Reason |
|---|---|---|
| Text and headings | Schibsted Grotesk (variable, 400 to 800) | Drawn for a news publisher's sites, so it holds up both as a single column of titles and descriptions and at display size, which this page needs for the name and section labels |
| Dates, stacks and labels | Spline Sans Mono (variable, 400) | Made for Spline, a 3D design tool, which ties it to the lattice; used only at small sizes |

Both are OFL, self-hosted as latin WOFF2 from Fontsource. No Inter, Geist, Space Grotesk, JetBrains Mono or Fira Code. No wide-tracked uppercase labels.

Scale (fluid, `clamp()`):

| Step | Size | Use |
|---|---|---|
| Name (h1) | 3.25rem to 7rem, weight 800 | Hero only, always on two lines |
| Section (h2) | 2.25rem to 4.5rem, weight 750 | Section labels, sentence case |
| Project | 1.75rem to 3rem, weight 700 | Selected work titles |
| Client site | 1.5rem to 2.25rem, weight 700 | Client website names |
| Email | 1.375rem to 4rem, weight 700 | The contact address, the largest link on the page |
| Lead | 1.125rem to 1.375rem | The role line under the name |
| Title | 1.1875rem to 1.4375rem | Lab entries and roles |
| Body | 1rem to 1.0625rem, line-height 1.6 | Everything else |
| Mono | 0.8125rem | Numbers, dates, stacks, the color-space label |

Large sizes get negative tracking (-0.025em to -0.04em) so they hold together. `font-display: swap`, the text face is preloaded, and `font-size-adjust: from-font` keeps the fallback close in size.

## Layout and spacing

- Max width 76rem. Side gutters 16px on phones, 24px from 34rem, 40px from 64rem. Paragraphs cap their own measure (42ch to 56ch).
- Sections sit 6rem apart on phones and 9rem from 48rem.
- Each section has its own shape: numbered rows (Selected work), large names that wrap (Client websites), a two-column grid (Lab), a timeline with a line and nodes (Experience), label and value rows (Skills), one huge link (Contact).
- No cards, bento, terminal windows, logo bars, stats or testimonials.

Width states, set where the content breaks:

| Width | Change |
|---|---|
| Narrow | The name and intro come first; the lattice sits below them, as wide as the screen up to 36rem |
| From about 48rem | Lab goes to two columns; roles and skills get a label column |
| From about 52rem | The hero splits: text left, lattice right at up to 30rem, filling the first screen. Below this the name would not fit beside the lattice |
| From about 56rem | Project rows go to three columns: number, description, stack |

## Motion

Only `transform` and `opacity` animate in CSS. All of it is opt-in under `prefers-reduced-motion: no-preference`; with it off, everything sits in its final state and the lattice stays a still poster of the RGB cube. Color transitions stay on for everyone.

| Motion | Duration | Purpose |
|---|---|---|
| The name rises line by line from behind a clip, then the role, intro and links settle in | 900ms, 90ms stagger | Guides the first read and gives the first screen its entrance |
| The lattice makes one full turn when the page opens | 1.6s | Shows at once that the object is 3D and alive |
| The lattice turns slowly, and every 3.2s its points move to the next color space | 1.6s per move | The page's one live element; the move is the LUT idea itself |
| A tap or click starts the next move at once, even mid-move: all points go together, start fast, and the space name changes straight away | 1.6s, ease-out | Lets visitors play with it. With the slow cycle's trailing points and ease-in, taps felt ignored |
| The lattice tilts toward the cursor and turns further with scroll | Eased | Ties the object to the visitor's input |
| Leaving the first screen, the lattice shrinks back and fades; beside it, the intro trails the scroll and fades | Tied to scroll | Hands the screen over to the work. The intro stays put when stacked, where it would slide over the lattice |
| A section label's node pops, its hairline draws out, and the words rise from behind a clip like the name | 0.5s, 1.2s, 1s, once on entry | Marks where a new section starts, in the same voice as the opening |
| A project row draws its hairline, then its number and title, description and stack come up one after another | 0.9s each, 120ms apart, once on entry | Gives each project its own entrance and a reading order |
| Client sites, lab entries, roles, skill rows and the contact lines land from 2.5rem below | 0.9s, once on entry; blocks arriving together 90ms apart | Keeps the lower sections in step with the rows above |
| The experience line grows down the roles as they scroll past, and each role's node pops as it arrives | Line tied to scroll; node 0.5s on entry | Reads as time passing |
| A project title steps 0.5rem toward the reader on hover and focus | 220ms | Shows the row is a link |

Entrances play once, on their own clock, when a block is 12% of the way up the screen: an IntersectionObserver in `main.js` marks it, and CSS holds each animation on its first frame until then. The first version tied them to the scroll position. The text then moved slower than the page, which read as lag, and the motion was too faint to notice. Only things that lengthen or leave stay tied to scroll: the experience line and the hero on exit. Blocks the page skips over (a nav link, a dragged scrollbar, a reload mid-page) land in their final state at once; otherwise scrolling back up met empty space that filled in late and felt stuck.

Body text never moves after it lands. Without JavaScript nothing is held back. Browsers without scroll-driven animations show the experience line and the hero exit in their final state.

## Lattice rules

- An SVG poster of the RGB cube (`assets/lattice.svg`, generated from `lattice.js`) holds a fixed-size slot from the first paint. It stays for no JS, reduced motion and any failure. The canvas replaces it only after drawing a frame that matches the poster exactly.
- The canvas keeps moving while it is on screen, so it has a Pause button, as anything moving for more than five seconds must. Pausing stops the turn and the color-space cycle; a tap still finishes the move it starts.
- Never draws while the slot is off screen or the tab is hidden. Device pixel ratio capped at 2. Line color follows the theme.
- The tap target is a native button over the lattice, hidden until the canvas runs, so it is never a dead control.

## Theme

Follows the system by default. A two-state toggle in the header flips to the opposite of what is showing; picking the system's own scheme clears the stored choice. Kept because the audience includes developers, who expect it.

## Links and icons

- `↗` marks only links that leave the site.
- Favicon: "DA" in Schibsted Grotesk. No drawn logo, no photo.
