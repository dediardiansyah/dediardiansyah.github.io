// The 5 × 5 × 5 RGB grid a .cube LUT samples, and the same 125 colors placed in two other
// color spaces. Shared by hero3d.js and scripts/poster.mjs, so the poster and the canvas match.
export const STEPS = 5;
export const edges = [];
export const colors = [];
const rgb = [];

for (let r = 0; r < STEPS; r++) {
  for (let g = 0; g < STEPS; g++) {
    for (let b = 0; b < STEPS; b++) {
      const i = rgb.length;
      const color = [r, g, b].map((v) => v / (STEPS - 1));
      rgb.push(color);
      colors.push('#' + color.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join(''));
      if (b) edges.push([i - 1, i]);
      if (g) edges.push([i - STEPS, i]);
      if (r) edges.push([i - STEPS * STEPS, i]);
    }
  }
}

// Resting pose: spin turns the shape around its dark-to-light axis, tilt leans it toward the viewer.
export const POSE = { spin: 0.35, tilt: 0.32 };

const STAND = Math.atan(Math.SQRT2); // stands the cube on its black corner, white on top
const R = Math.sqrt(3);              // half the cube's diagonal: every shape gets the same height
const DISTANCE = 6;

function rotY([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}

function rotX([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}

// Hue (0 to 1), plus the max, min and chroma of an RGB color.
function hue([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h / 6 + 1) % 1, max, min, d };
}

// A point at angle h around the vertical axis, radius rad, height y.
const around = (h, rad, y) => [rad * Math.cos(h * 2 * Math.PI), y, rad * Math.sin(h * 2 * Math.PI)];

// All three are upright: y runs from dark at the bottom to light at the top.
export const SHAPES = [
  {
    name: 'RGB cube',
    points: rgb.map((c) => rotX(rotY(c.map((v) => (v - 0.5) * 2), -Math.PI / 4), -STAND)),
  },
  {
    name: 'HSL sphere',
    points: rgb.map((c) => {
      const { h, max, min, d } = hue(c);
      const l = (max + min) / 2, y = 2 * l - 1;
      const s = d ? d / (1 - Math.abs(y)) : 0;
      return around(h, s * Math.sqrt(1 - y * y) * R, y * R);
    }),
  },
  {
    name: 'HSV cylinder',
    points: rgb.map((c) => {
      const { h, max, d } = hue(c);
      const s = max ? d / max : 0;
      return around(h, s * R * 0.75, (2 * max - 1) * R * 0.8);
    }),
  },
];

// Returns screen points ({ x, y, z, r }) of upright 3D points for a square of `size` CSS px.
export function project(points, { spin, tilt }, size) {
  const scale = size * 0.25; // the widest pose then reaches about 0.46 of the way to the edge
  return points.map((point) => {
    const p = rotX(rotY(point, spin), tilt);
    const depth = DISTANCE / (DISTANCE - p[2]);
    return {
      x: size / 2 + p[0] * scale * depth,
      y: size / 2 - p[1] * scale * depth,
      z: p[2],
      r: size * 0.0105 * depth * depth,
    };
  });
}
