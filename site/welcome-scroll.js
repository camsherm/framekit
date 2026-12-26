/* Progressive scroll polish. Native scrolling and the actual film stay independent. */
(() => {
  'use strict';
  const page = document.getElementById('welcome');
  if (!page || window.FramekitWelcomeScroll) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const supported = typeof IntersectionObserver === 'function';
  const pending = new Set();
  let active = window.FramekitLanding?.active ?? document.body.classList.contains('is-welcome');
  let enabled = false,
    destroyed = false,
    started = false,
    frame = 0,
    epoch = 0,
    observer = null;
  const allowed = () =>
    !destroyed &&
    active &&
    !document.hidden &&
    !media.matches &&
    !document.querySelector('dialog[open]');
  const reveal = (node) => node.classList.add('is-welcome-revealed');
  const visible = (node) => {
    const rect = node.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < innerHeight;
  };
  function revealAnchor() {
    let anchor;
    try {
      anchor = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      return;
    }
    if (!anchor || !page.contains(anchor)) return;
    for (let node = anchor; node && node !== page; node = node.parentElement)
      if (node.hasAttribute('data-welcome-reveal')) reveal(node);
    anchor.querySelectorAll('[data-welcome-reveal]').forEach(reveal);
  }
  function tick() {
    frame = 0;
    if (!enabled || !allowed()) return;
    pending.forEach(reveal);
    pending.clear();
    for (const stage of page.querySelectorAll('[data-welcome-stage]')) {
      const rect = stage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) continue;
      const p = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight * 0.8)));
      stage.style.setProperty('--welcome-stage-scale', (0.94 + p * 0.06).toFixed(4));
      stage.style.setProperty('--welcome-stage-tilt', ((1 - p) * 3).toFixed(3) + 'deg');
      stage.style.setProperty('--welcome-stage-y', ((1 - p) * 18).toFixed(3) + 'px');
    }
  }
  function schedule() {
    if (enabled && allowed() && !frame) frame = requestAnimationFrame(tick);
  }
  function stop() {
    enabled = false;
    epoch++;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    observer = null;
    pending.clear();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    page.removeAttribute('data-welcome-scroll');
  }
  function refresh() {
    if (!supported || !allowed()) {
      stop();
      return;
    }
    if (enabled) {
      revealAnchor();
      schedule();
      return;
    }
    try {
      enabled = true;
      const current = ++epoch;
      const firstHero = !started && scrollY < 50 && (!location.hash || location.hash === '#home');
      started = true;
      const nodes = [...page.querySelectorAll('[data-welcome-reveal]')];
      page.setAttribute('data-welcome-scroll', 'on');
      nodes.forEach((node) => {
        node.classList.remove('is-welcome-revealed');
        if (visible(node)) {
          if (firstHero) pending.add(node);
          else reveal(node);
        }
      });
      revealAnchor();
      observer = new IntersectionObserver(
        (entries) => {
          if (current !== epoch || !enabled || !allowed()) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting) pending.add(entry.target);
          });
          schedule();
        },
        { threshold: 0.06, rootMargin: '0px 0px -5% 0px' },
      );
      nodes.forEach((node) => observer.observe(node));
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      schedule();
    } catch {
      stop();
    }
  }
  function onState(event) {
    active = event.detail?.active === true;
    refresh();
  }
  function onHash() {
    if (enabled) {
      revealAnchor();
      schedule();
    }
  }
  const modalObserver = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null;
  // Watch dialog state only; our class/style writes cannot feed back into this observer.
  modalObserver?.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  window.addEventListener('framekit:welcome-state', onState);
  window.addEventListener('hashchange', onHash);
  document.addEventListener('visibilitychange', refresh);
  media.addEventListener('change', refresh);
  function destroy() {
    destroyed = true;
    stop();
    modalObserver?.disconnect();
    window.removeEventListener('framekit:welcome-state', onState);
    window.removeEventListener('hashchange', onHash);
    document.removeEventListener('visibilitychange', refresh);
    media.removeEventListener('change', refresh);
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('pageshow', onPageShow);
  }
  function onPageHide(event) {
    if (event.persisted) stop();
    else destroy();
  }
  function onPageShow(event) {
    if (event.persisted) refresh();
  }
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);
  window.FramekitWelcomeScroll = Object.freeze({ refresh, destroy });
  refresh();
})();
