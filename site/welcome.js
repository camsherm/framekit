/* The introduction uses real films and the same live studies as the library. */
(() => {
  'use strict';
  const page = document.getElementById('welcome');
  if (!page) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'),
    video = document.getElementById('welcome-film'),
    pause = page.querySelector('[data-welcome-motion]'),
    demo = document.getElementById('welcome-live-preview');
  let active = document.body.classList.contains('is-welcome'),
    paused = false,
    manual = false,
    filmVisible = false,
    demoVisible = false,
    disposeDemo = null,
    demoPending = false,
    selected = 'vessel-fragrance',
    studyId = 'stack',
    playRevision = 0,
    scrollLoaded = false,
    agent = 'Claude',
    copyRevision = 0;
  page.querySelectorAll('[data-welcome-device]').forEach((el) => {
    el.innerHTML = window.FramekitDevices.preview(el.dataset.welcomeDevice);
  });
  function permitted() {
    return active && filmVisible && !document.hidden && !document.querySelector('dialog[open]');
  }
  function canPlay() {
    return permitted() && !paused && (!reduced.matches || manual);
  }
  function motionButton() {
    const playing = !video.paused;
    pause.setAttribute('aria-pressed', String(!playing));
    pause.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} preview`);
    pause.title = playing ? 'Pause preview' : 'Play preview';
  }
  function playback() {
    const revision = ++playRevision;
    if (!canPlay()) {
      if (!permitted()) manual = false;
      video.pause();
      motionButton();
      return;
    }
    if (!video.getAttribute('src')) video.src = window.FramekitMedia('media/' + selected + '.mp4');
    const failure = () => {
      if (revision !== playRevision || !permitted()) return;
      paused = true;
      manual = false;
      video.pause();
      motionButton();
    };
    try {
      Promise.resolve(video.play()).then(() => {
        if (!canPlay()) video.pause();
        if (revision === playRevision) motionButton();
      }, failure);
    } catch {
      failure();
    }
    motionButton();
  }
  function canDemo() {
    return active && demoVisible && !document.hidden && !document.querySelector('dialog[open]');
  }
  function stopDemo() {
    disposeDemo?.();
    disposeDemo = null;
  }
  async function showDemo() {
    if (!canDemo() || demoPending || disposeDemo) return;
    demoPending = true;
    try {
      const api = window.FramekitInteractions.mountPreview
        ? window.FramekitInteractions
        : await window.FramekitInteractions.prepare();
      if (canDemo()) disposeDemo = api.mountPreview(demo, studyId);
    } catch {
      if (canDemo())
        demo.innerHTML =
          '<button type="button" data-welcome-start>Preview couldn’t load. Try again ↗</button>';
    } finally {
      demoPending = false;
    }
  }
  function scrollMotion() {
    if (scrollLoaded || !active) return;
    scrollLoaded = true;
    const script = document.createElement('script');
    script.src = window.FramekitMedia('welcome-scroll.js');
    script.async = true;
    script.onerror = () => {
      scrollLoaded = false;
    };
    document.head.append(script);
  }
  function sync() {
    playback();
    if (canDemo()) showDemo();
    else stopDemo();
  }
  const landingHashes = new Set([
    '',
    '#home',
    '#about-framekit',
    '#how-it-works',
    '#whats-inside',
    '#questions',
  ]);
  window.FramekitLanding = {
    isLandingHash: (hash) => landingHashes.has(hash),
    get active() {
      return active;
    },
    setActive(value) {
      const changed = active !== value;
      active = value;
      page.hidden = !value;
      document.body.classList.toggle('is-welcome', value);
      sync();
      if (value) scrollMotion();
      else {
        manual = false;
        copyRevision++;
      }
      window.dispatchEvent(new CustomEvent('framekit:welcome-state', { detail: { active: value } }));
      document.title = value
        ? 'Framekit — Good ideas. Yours to make.'
        : 'Framekit — Motion, made yours.';
      if (value) {
        if (!location.hash || location.hash === '#home')
          window.scrollTo({ top: 0, behavior: 'instant' });
        else
          requestAnimationFrame(() => {
            if (active)
              document
                .getElementById(location.hash.slice(1))
                ?.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
          });
      }
      return changed;
    },
  };
  document.addEventListener('DOMContentLoaded', () => {
    const current = {
      studies: window.FRAMEKIT_INTERACTIONS?.length,
      originals: window.FRAMEKIT_TEMPLATES?.length,
    };
    for (const el of page.querySelectorAll('[data-welcome-count]'))
      if (current[el.dataset.welcomeCount]) el.textContent = current[el.dataset.welcomeCount];
    sync();
    scrollMotion();
  });
  pause.addEventListener('click', () => {
    if (typeof IntersectionObserver !== 'function') filmVisible = true;
    if (video.paused) {
      paused = false;
      manual = reduced.matches;
    } else {
      paused = true;
      manual = false;
    }
    playback();
  });
  video.addEventListener('play', motionButton);
  video.addEventListener('pause', motionButton);
  page.querySelectorAll('[data-welcome-film]').forEach((button) =>
    button.addEventListener('click', () => {
      if (selected === button.dataset.welcomeFilm) return;
      selected = button.dataset.welcomeFilm;
      const name = button.querySelector('span').textContent;
      playRevision++;
      video.pause();
      video.removeAttribute('src');
      video.poster = window.FramekitMedia('media/' + selected + '.webp');
      video.setAttribute('aria-label', name + ' original film preview');
      const link = document.getElementById('welcome-film-link');
      link.href = '#template/' + selected;
      document.getElementById('welcome-customize').href = link.hash;
      link.setAttribute('aria-label', 'Customize ' + name);
      page
        .querySelectorAll('[data-welcome-film]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      playback();
    }),
  );
  const hints = {
    stack: 'Swipe, or choose Next destination.',
    tabs: 'Choose a view. The selection follows.',
    theme: 'Choose day or night.',
  };
  page.querySelectorAll('[data-welcome-study]').forEach((button) =>
    button.addEventListener('click', () => {
      studyId = button.dataset.welcomeStudy;
      stopDemo();
      page
        .querySelectorAll('[data-welcome-study]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      document.getElementById('welcome-live-hint').textContent = hints[studyId];
      demo.setAttribute('aria-label', 'Live ' + button.textContent + ' study');
      showDemo();
    }),
  );
  demo.addEventListener('click', (e) => {
    if (e.target.closest('[data-welcome-start]')) {
      if (typeof IntersectionObserver !== 'function') demoVisible = true;
      showDemo();
    }
  });
  const brief = () =>
    `${agent}, adapt the attached Framekit card-stack study into a reading list. Keep the swipe, spring, and depth. Use my titles and colors. Support keyboard input and reduced motion.`;
  page.querySelectorAll('[data-welcome-agent]').forEach((button) =>
    button.addEventListener('click', () => {
      copyRevision++;
      agent = button.dataset.welcomeAgent;
      page
        .querySelectorAll('[data-welcome-agent]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      document.getElementById('welcome-brief-text').textContent = brief();
      document.getElementById('welcome-copy-status').textContent = '';
    }),
  );
  document.getElementById('welcome-copy-brief').addEventListener('click', async () => {
    const revision = ++copyRevision,
      status = document.getElementById('welcome-copy-status');
    try {
      await navigator.clipboard.writeText(brief());
      if (active && revision === copyRevision)
        status.textContent = 'Brief copied. Download a study to bring its source along.';
    } catch {
      if (active && revision === copyRevision) status.textContent = 'Select the brief above to copy it.';
    }
  });
  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(
      (items) =>
        items.forEach((item) => {
          const visible = item.isIntersecting && item.intersectionRatio >= 0.05;
          if (item.target === video) {
            filmVisible = visible;
            playback();
          } else {
            demoVisible = visible;
            if (visible) showDemo();
            else stopDemo();
          }
        }),
      { threshold: [0, 0.05] },
    );
    observer.observe(video);
    observer.observe(demo);
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => {
    manual = false;
    sync();
  });
  new MutationObserver(sync).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      active = document.body.classList.contains('is-welcome');
      sync();
    }
  });
  window.addEventListener('pagehide', () => {
    active = false;
    playRevision++;
    copyRevision++;
    video.pause();
    stopDemo();
  });
})();
