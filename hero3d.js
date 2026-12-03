import { edges, colors, project, POSE, SHAPES } from './lattice.js';

const slot = document.querySelector('.lattice');
const toggle = document.querySelector('.spin-toggle');
const reshape = document.querySelector('.reshape');
const label = document.querySelector('.space');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');

const TURN = 0.3;    // idle turn, radians per second
const WHIRL = 1600;  // the opening full turn, in ms
const HOLD = 3200;   // time each color space stays still, in ms
const MORPH = 1600;  // time the points take to move to the next space, in ms
const LAG = 0.35;    // share of the move by which the lightest points trail the darkest

// Runs only with motion allowed. Otherwise the SVG poster of the RGB cube stays and nothing moves.
if (slot && toggle && reshape && label && ctx && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const pose = { ...POSE };
  const pointer = { x: 0, y: 0 };
  let frame = 0, onScreen = true, playing = true, nudged = false;
  let turnClock = 0, whirl = 0, last = 0, began = 0;
  // The current move runs from `from` to SHAPES[target]; it has arrived once moveClock reaches MORPH.
  let target = 0, from = SHAPES[0].points, moveClock = MORPH, holdClock = 0, tapped = false;
  let points = from;

  const ease = (t) => 1 - (1 - t) ** 3;
  const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  // Starts the move to the next color space from wherever the points are now, even mid-move.
  const next = (byTap) => {
    from = points;
    target = (target + 1) % SHAPES.length;
    moveClock = holdClock = 0;
    tapped = byTap;
  };

  // In the slow cycle the lightest points trail the darkest. A tap moves them all at once and
  // starts fast, so the change answers the tap straight away.
  const place = () => {
    const k = moveClock / MORPH;
    return from.map((a, i) => {
      const b = SHAPES[target].points[i];
      const lag = ((a[1] / Math.sqrt(3) + 1) / 2) * LAG;
      const t = tapped ? ease(k) : easeInOut(Math.min(Math.max((k - lag) / (1 - LAG), 0), 1));
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    });
  };

  const resize = () => {
    const size = slot.clientWidth;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const draw = () => {
    const size = slot.clientWidth;
    const ink = getComputedStyle(slot).color;
    const screen = project(points, { spin: pose.spin + whirl, tilt: pose.tilt }, size);
    ctx.clearRect(0, 0, size, size);
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(screen[a].x, screen[a].y);
      ctx.lineTo(screen[b].x, screen[b].y);
    }
    ctx.stroke();
    const order = screen.map((_, i) => i).sort((a, b) => screen[a].z - screen[b].z);
    for (const i of order) {
      const p = screen[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.stroke();
    }
  };

  const step = (now) => {
    frame = 0;
    began ||= now;
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (playing) turnClock += dt;
    // A tapped move finishes even while paused; the person asked for it.
    if (moveClock < MORPH) {
      if (playing || nudged) moveClock = Math.min(moveClock + dt, MORPH);
    } else {
      nudged = false;
      if (playing && (holdClock += dt) >= HOLD) next(false);
    }

    // A full turn lands on the same pose, so the opening starts and ends exactly on the poster's view.
    const t = Math.min((now - began) / WHIRL, 1);
    whirl = t < 1 ? ease(t) * Math.PI * 2 : 0;

    points = moveClock < MORPH ? place() : SHAPES[target].points;
    const name = SHAPES[target].name;
    // A tap names its target at once; the slow cycle renames halfway through the move.
    if ((tapped || moveClock >= MORPH / 2) && label.textContent !== name) label.textContent = name;

    const spin = POSE.spin + (turnClock / 1000) * TURN + pointer.x * 0.6 + scrollY * 0.003;
    const tilt = POSE.tilt + pointer.y * 0.4;
    pose.spin += (spin - pose.spin) * 0.12;
    pose.tilt += (tilt - pose.tilt) * 0.12;
    draw();

    const settled = Math.abs(spin - pose.spin) + Math.abs(tilt - pose.tilt) < 1e-4;
    if (playing || nudged || t < 1 || !settled) kick();
    else last = 0;
  };

  const kick = () => {
    if (frame) return;
    if (!onScreen) { last = 0; return; }
    frame = requestAnimationFrame(step);
  };

  canvas.setAttribute('aria-hidden', 'true');
  slot.append(canvas);
  resize();
  draw();
  slot.classList.add('is-live');
  slot.setAttribute('aria-label', 'The 125 colors of a 3D LUT grid, moving between an RGB cube, an HSL sphere and an HSV cylinder');
  label.hidden = false;
  document.querySelector('.hint').hidden = false;

  // Tap or click: move to the next color space now, from wherever the points are.
  reshape.hidden = false;
  reshape.addEventListener('click', () => {
    next(true);
    nudged = true;
    kick();
  });

  // Motion that runs longer than five seconds gets a pause control.
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    playing = !playing;
    toggle.classList.toggle('is-paused', !playing);
    toggle.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} the color animation`);
    kick();
  });

  addEventListener('pointermove', (event) => {
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
    kick();
  }, { passive: true });

  addEventListener('scroll', kick, { passive: true });

  addEventListener('resize', () => { resize(); draw(); });

  // Stops drawing while the slot is off screen (content-visibility: auto in styles.css).
  slot.addEventListener('contentvisibilityautostatechange', (event) => {
    onScreen = !event.skipped;
    kick();
  });

  // Redraw in the new ink color when the theme changes while paused.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  new MutationObserver(draw).observe(document.querySelector('meta[name="color-scheme"]'), { attributes: true });

  kick();
}
