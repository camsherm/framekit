/* A visible, draggable page scrollbar; native wheel, touch, and keyboard scrolling stay intact. */
(() => {
  'use strict';
  const rail = document.createElement('div');
  rail.className = 'page-scroll-rail';
  rail.tabIndex = 0;
  for (const [key, value] of Object.entries({
    role: 'scrollbar',
    'aria-label': 'Page scroll',
    'aria-controls': 'main',
    'aria-orientation': 'vertical',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': '0',
  }))
    rail.setAttribute(key, value);
  rail.innerHTML = '<span class="page-scroll-thumb"></span>';
  document.body.append(rail);
  const thumb = rail.firstElementChild,
    clamp = (n, max) => Math.min(max, Math.max(0, n));
  let pending = 0,
    offset = 0,
    dragging = false,
    travel = 1,
    maxScroll = 0;
  function sync() {
    pending = 0;
    document.body.classList.toggle('page-has-scrolled', scrollY > 80);
    maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    rail.hidden = maxScroll < 2;
    const top = (document.querySelector('.header')?.getBoundingClientRect().height || 72) + 12;
    rail.style.top = top + 'px';
    const height = rail.clientHeight;
    const size = Math.min(height, Math.max(48, (height * innerHeight) / (maxScroll + innerHeight)));
    travel = Math.max(1, height - size);
    thumb.style.height = size + 'px';
    thumb.style.transform = `translateY(${travel * (maxScroll ? scrollY / maxScroll : 0)}px)`;
    const value = Math.round(maxScroll ? (100 * scrollY) / maxScroll : 0);
    rail.setAttribute('aria-valuenow', String(value));
    rail.setAttribute('aria-valuetext', `${value}% down the page`);
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(sync);
  }
  function move(event) {
    const pos = event.clientY - rail.getBoundingClientRect().top - offset;
    window.scrollTo({ top: (clamp(pos, travel) / travel) * maxScroll, behavior: 'instant' });
  }
  rail.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    sync();
    dragging = true;
    offset =
      event.target === thumb
        ? event.clientY - thumb.getBoundingClientRect().top
        : thumb.clientHeight / 2;
    rail.setPointerCapture(event.pointerId);
    rail.classList.add('is-dragging');
    move(event);
    event.preventDefault();
  });
  rail.addEventListener('pointermove', (event) => {
    if (dragging) move(event);
  });
  const end = () => {
    dragging = false;
    rail.classList.remove('is-dragging');
  };
  rail.addEventListener('pointerup', end);
  rail.addEventListener('pointercancel', end);
  rail.addEventListener('lostpointercapture', end);
  rail.addEventListener('keydown', (event) => {
    const targets = {
      ArrowDown: scrollY + 80,
      ArrowUp: scrollY - 80,
      PageDown: scrollY + innerHeight * 0.85,
      PageUp: scrollY - innerHeight * 0.85,
      Home: 0,
      End: maxScroll,
    };
    if (Object.hasOwn(targets, event.key)) {
      event.preventDefault();
      window.scrollTo({ top: clamp(targets[event.key], maxScroll), behavior: 'instant' });
    }
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  new ResizeObserver(schedule).observe(document.body);
  sync();
})();
