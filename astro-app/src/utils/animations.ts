/**
 * Scroll reveal for elements marked with `data-animation` (and an optional
 * `data-delay` in seconds). When an element enters the viewport it fades in.
 *
 * This is a plain CSS transition. The previous Motion version only ever
 * animated opacity (the `y`/`scale` targets matched the starting values), and
 * its result depended on the animation library finishing cleanly; here the
 * element always ends up visible.
 */

/** Fade duration in seconds. */
const DURATION_S = 0.7;
/** `fadeInScale` elements fade a little slower. */
const DURATION_SCALE_S = 0.8;
/** Motion's `easeOut`, which the previous animations ended up using. */
const EASING = 'cubic-bezier(0, 0, 0.58, 1)';

let observer: IntersectionObserver | undefined;

function show(element: HTMLElement) {
  element.classList.remove('opacity-0');
  element.style.opacity = '';
}

function fadeIn(element: HTMLElement) {
  const duration = element.dataset.animation === 'fadeInScale' ? DURATION_SCALE_S : DURATION_S;
  const delay = Number(element.dataset.delay ?? 0);

  // Commit the hidden start state, then transition to the stylesheet's opacity.
  element.style.opacity = '0';
  element.classList.remove('opacity-0');
  element.getBoundingClientRect();
  element.style.transition = `opacity ${duration}s ${EASING} ${delay}s`;
  element.style.opacity = '';
  element.addEventListener('transitionend', () => (element.style.transition = ''), {
    once: true,
  });
}

declare global {
  interface Window {
    __scrollRevealReady?: boolean;
  }
}

/** Watches every `[data-animation]` element on the current page. */
function setupAnimations() {
  observer?.disconnect();
  const elements = document.querySelectorAll<HTMLElement>('[data-animation]');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach(show);
    return;
  }

  observer = new IntersectionObserver((entries, self) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      self.unobserve(entry.target);
      fadeIn(entry.target as HTMLElement);
    }
  });
  elements.forEach((element) => observer!.observe(element));
}

/**
 * Runs the reveal on every page. `astro:page-load` fires on the first load and
 * after each client-side navigation. Astro may re-run the calling inline
 * script on navigation, so the listener is registered only once.
 */
export function initAnimations() {
  if (window.__scrollRevealReady) return;
  window.__scrollRevealReady = true;
  document.addEventListener('astro:page-load', setupAnimations);
}
