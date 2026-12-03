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
  const observer = new IntersectionObserver((entries) => {
    let n = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      // Blocks already above the screen (a reload or a jump mid-page) show without waiting.
      if (!isIntersecting && boundingClientRect.top > 0) continue;
      if (isIntersecting) target.style.setProperty('--d', `${Math.min(n++, 5) * 90}ms`);
      target.classList.add('is-in');
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });

  document.documentElement.classList.add('reveal');
  for (const block of document.querySelectorAll('main h2, .projects > li, .sites > li, .lab > li, .timeline > li, .skills > div, .mail, .elsewhere')) {
    observer.observe(block);
  }
}
