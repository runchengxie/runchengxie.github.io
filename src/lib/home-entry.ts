/** Play the silent intro once per tab, after styles have loaded. */
export function initializeHomeEntry() {
  const section = document.querySelector<HTMLElement>('#home-intro');
  const frame = section?.querySelector<SVGPathElement>('.intro-frame path');
  if (!section || !frame || !section.getAnimations) return;
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('.site-header');
  if (header) {
    const sizeCover = () => root.style.setProperty('--home-header-height', `${header.getBoundingClientRect().height}px`);
    sizeCover();
    if ('ResizeObserver' in window) new ResizeObserver(sizeCover).observe(header);
    else addEventListener('resize', sizeCover);
  }
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending = false;
  const stop = () => {
    clearTimeout(timer);
    root.removeAttribute('data-home-motion');
  };
  const play = () => {
    pending = document.hidden;
    if (preference.matches || pending) return;
    stop();
    if (location.hash || scrollY > 0 || performance.getEntriesByType('navigation').some(n => (n as PerformanceNavigationTiming).type === 'back_forward')) return;
    try {
      if (sessionStorage.getItem('home-intro-seen')) return;
      sessionStorage.setItem('home-intro-seen', '1');
    } catch { /* Storage is optional. */ }
    void section.offsetWidth;
    root.dataset.homeMotion = 'play';
    timer = setTimeout(stop, 1200);
  };
  frame.addEventListener('animationend', (event) => {
    if (event.animationName === 'intro-frame-in' &&
        !frame.getAnimations().some(animation => animation.playState === 'running')) stop();
  });
  preference.addEventListener('change', () => { if (preference.matches) stop(); });
  addEventListener('pagehide', () => { pending = false; stop(); });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (pending) play();
  });
  if (document.readyState === 'complete') play();
  else addEventListener('load', play, { once: true });
}
