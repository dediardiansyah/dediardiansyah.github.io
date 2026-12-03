// Writes assets/lattice.svg, the static poster of the lattice, from lattice.js.
// Run after changing the lattice or its resting pose: node scripts/poster.mjs
import { writeFile } from 'node:fs/promises';
import { edges, colors, project, POSE, SHAPES } from '../lattice.js';

const SIZE = 280;
const n = (v) => Math.round(v * 10) / 10;

const points = project(SHAPES[0].points, POSE, SIZE);
const lines = edges
  .map(([a, b]) => `M${n(points[a].x)} ${n(points[a].y)}L${n(points[b].x)} ${n(points[b].y)}`)
  .join('');
const dots = points
  .map((p, i) => ({ p, i }))
  .sort((a, b) => a.p.z - b.p.z)
  .map(({ p, i }) => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(p.r)}" fill="${colors[i]}"/>`)
  .join('');

// index.html shows this through <use href="assets/lattice.svg#lattice">, so currentColor follows the theme.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}"><g id="lattice">`
  + `<path d="${lines}" fill="none" stroke="currentColor" stroke-opacity=".2" vector-effect="non-scaling-stroke"/>`
  + `<g stroke="currentColor" stroke-opacity=".35">${dots}</g></g></svg>\n`;

await writeFile(new URL('../assets/lattice.svg', import.meta.url), svg);
console.log(`assets/lattice.svg: ${svg.length} bytes`);
