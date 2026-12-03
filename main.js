// Two-state theme toggle: flips to the opposite of what is showing. Picking the
// system's own scheme clears the stored choice instead of pinning it.
const KEY = 'color-scheme';
const meta = document.querySelector('meta[name="color-scheme"]');
const button = document.querySelector('.theme-toggle');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

const system = () => (systemDark.matches ? 'dark' : 'light');
const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const apply = (value) => { meta.content = value ?? 'light dark'; };

button.hidden = false;

button.addEventListener('click', () => {
  const showing = meta.content === 'light dark' ? system() : meta.content;
  const target = showing === 'dark' ? 'light' : 'dark';
  const value = target === system() ? null : target;
  try {
    if (value) localStorage.setItem(KEY, value);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the theme still changes for this page view.
  }
  apply(value);
});

addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) apply(stored());
});

// Scroll reveals: each block plays its entrance once as it comes into view (styles.css, .reveal).
// Blocks that arrive together are staggered. Nothing is hidden unless this runs.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const pending = new Set(document.querySelectorAll('main h2, .projects > li, .sites > li, .lab > li, .timeline > li, .skills > div, .mail, .elsewhere'));

  const show = (block, delay) => {
    block.style.setProperty('--d', delay);
    block.classList.add('is-in');
    pending.delete(block);
    observer.unobserve(block);
  };

  const observer = new IntersectionObserver((entries) => {
    let n = 0;
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) show(target, `${Math.min(n++, 5) * 90}ms`);
    }
    // Blocks the page skipped over (a nav link, a dragged scrollbar, a reload mid-page) land in
    // their final state at once, so scrolling back up never meets empty space still to animate.
    for (const block of pending) {
      if (block.getBoundingClientRect().bottom > 0) continue;
      show(block, '0ms');
      for (const animation of block.getAnimations({ subtree: true })) animation.finish();
    }
  }, { rootMargin: '0px 0px -12% 0px' });

  document.documentElement.classList.add('reveal');
  for (const block of pending) observer.observe(block);
}
