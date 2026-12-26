/* Visual discovery inspired by interaction galleries. Labels below are Framekit's editorial tags. */
(() => {
  'use strict';
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const groups = [
    {
      name: 'Patterns',
      terms: [
        ['Product story', /product|launch|promo|checkout|commerce/],
        ['Card stack', /card.stack|stack|layered|deck/],
        ['Carousel', /carousel|slideshow|wheel|gallery|galleries/],
        ['Navigation', /navigation|menu|dock|tabs|toolbar/],
        ['Onboarding', /onboard|welcome|intro|sign.in|verification|code.input/],
        ['Feedback', /success|confirmation|reward|notification|toast|progress|status/],
        ['Audio', /audio|music|sound|voice|player|waveform/],
        ['Data', /chart|data|metric|dashboard|counter|statistic/],
        ['AI', /\bai\b|agent|assistant|chatbot/],
      ],
    },
    {
      name: 'Elements',
      terms: [
        ['Devices', /device|phone|mobile|iphone|macbook/],
        ['Typography', /type|typograph|letter|text|serif|lyric/],
        ['Cards', /card|checkout|ticket/],
        ['Buttons', /button|toggle|tap|action/],
        ['Sliders', /slider|range|volume|scrub/],
        ['Sheets', /sheet|drawer|modal|dialog/],
        ['Inputs', /input|search|form|code|combobox|typing/],
        ['Maps', /map|route|travel|journey/],
        ['Photography', /photo|image|editorial|portrait|lookbook/],
      ],
    },
    {
      name: 'Gestures',
      terms: [
        ['Tap', /tap|button|toggle|click|tabs|select/],
        ['Drag', /drag|swipe|slider|range|dock|scrub/],
        ['Swipe', /swipe|carousel|archive|stack/],
        ['Scroll', /scroll|sticky|parallax/],
        ['Hover', /hover|pointer|cursor|magnetic|tilt/],
        ['Hold', /hold|long.press/],
        ['Flip', /flip|turn|book|morph/],
        ['Type', /typing|input|search|code.input|chat/],
      ],
    },
    {
      name: 'Effects',
      terms: [
        ['3D', /\b3d\b|three\.js|dimension|spatial|chrome|metal|sphere|orb|prism|sculpture/],
        ['Liquid glass', /glass|refract|translucen|liquid/],
        ['Spring', /spring|elastic|bounce|magnetic/],
        ['Morph', /morph|transform|expand|collapse|gooey/],
        ['Glow', /glow|luminous|shine|light|aurora/],
        ['Particles', /particle|confetti|firework|star/],
        ['Reveal', /reveal|draw|refract|intro|signature|split.flap/],
        ['Spin', /spin|rotat|orbit|wheel/],
        ['Minimal', /minimal|calm|quiet|clean|restrained/],
      ],
    },
    {
      name: 'Format',
      terms: [
        ['Portrait', null],
        ['Landscape', null],
        ['Square', null],
      ],
    },
  ];
  let surface = 'templates',
    enabled = true;
  const selections = new Map();
  const selected = () => selections.get(surface) || new Set();
  const itemText = (item) =>
    [
      item.title,
      item.name,
      item.category,
      item.description,
      item.direction,
      ...(item.tags || []),
      ...(item.goodFor || []),
      ...(item.stack || []),
    ]
      .join(' ')
      .toLowerCase();
  function labels(item) {
    const text = itemText(item),
      explicit = item.exploreTags || [];
    const tags = new Set(explicit);
    if (!explicit.length)
      for (const group of groups)
        for (const [name, test] of group.terms) if (test?.test(text)) tags.add(name);
    const ratio =
      Number(item.aspect) ||
      (item.format === '9:16' ? 9 / 16 : item.format === '1:1' ? 1 : item.width / item.height) ||
      16 / 9;
    tags.add(ratio < 0.9 ? 'Portrait' : ratio > 1.15 ? 'Landscape' : 'Square');
    return tags;
  }
  function matches(item, target = surface, excluding = '') {
    if (!enabled && target === surface) return true;
    const chosen = selections.get(target) || new Set(),
      tags = labels(item);
    return groups.every(
      (group) =>
        group.name === excluding ||
        !group.terms.some(([name]) => chosen.has(name)) ||
        group.terms.some(([name]) => chosen.has(name) && tags.has(name)),
    );
  }
  function entries() {
    const candidates =
      surface === 'templates'
        ? window.FramekitApp?.getExploreCandidates
        : window.FramekitInteractions?.getFilterCandidates;
    if (candidates) return candidates();
    return surface === 'templates'
      ? window.FRAMEKIT_TEMPLATES || []
      : window.FRAMEKIT_INTERACTIONS || [];
  }
  const host = document.getElementById('explore-browser');
  if (!host) return;
  const quick = [
    '3D',
    'AI',
    'Liquid glass',
    'Card stack',
    'Typography',
    'Sheets',
    'Navigation',
    'Audio',
    'Spring',
    'Scroll',
  ];
  const countFor = (name, group) =>
    entries().filter((item) => labels(item).has(name) && matches(item, surface, group)).length;
  const mini = (name, index) =>
    `<span class="explore-art" aria-hidden="true">${window.FramekitDevices.preview(name)}</span>`;
  host.innerHTML = `<div class="explore-intro"><span class="explore-eyebrow">FOLLOW YOUR CURIOSITY</span><div><button type="button" data-explore-atlas>Browse by style <span aria-hidden="true">↗</span></button><button type="button" class="explore-rail-arrow" data-explore-scroll="-1" aria-label="Scroll filters left">←</button><button type="button" class="explore-rail-arrow" data-explore-scroll="1" aria-label="Scroll filters right">→</button><button class="explore-pause" type="button" data-explore-motion aria-pressed="false" aria-label="Pause rotating phone previews">Ⅱ <span>Pause motion</span></button></div></div><div class="explore-rail" aria-label="Quick visual filters"><button type="button" class="explore-all" data-explore-atlas><span class="explore-all-count">38</span><strong>All<br>Filters</strong><span aria-hidden="true">→</span></button>${quick.map((name, i) => `<button type="button" class="explore-tile" data-explore-tag="${name}" aria-pressed="false">${mini(name, i)}<span>${name}<small data-quick-count="${name}"></small></span></button>`).join('')}</div><div class="explore-selection"><div class="explore-chips" aria-label="Active visual filters"></div><div class="explore-result-tools"><span class="explore-match-count" role="status" aria-live="polite"></span></div></div>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'explore-dialog';
  dialog.setAttribute('aria-labelledby', 'explore-title');
  dialog.innerHTML = `<header class="explore-dialog-head"><div><span class="explore-eyebrow">THE GOOD STUFF, SORTED.</span><h2 id="explore-title">Browse by style</h2><p>Choose a pattern, gesture, or effect.</p></div><button class="explore-close" type="button" aria-label="Close visual filters">✕</button></header><label class="explore-filter-search">⌕ <input type="search" placeholder="Find a filter…" aria-label="Find a visual filter"></label><div class="explore-groups">${groups.map((group, g) => `<section class="explore-group"><h3>${group.name}</h3><div>${group.terms.map(([name], i) => `<button type="button" class="atlas-tile" data-explore-tag="${name}" data-explore-group="${group.name}" aria-pressed="false">${mini(name, g * 3 + i)}<span>${name}<small data-term-count="${name}"></small></span></button>`).join('')}</div></section>`).join('')}<p class="explore-filter-empty" hidden>No matching filters. Try another word.</p></div><footer class="explore-dialog-footer"><button type="button" data-explore-clear>Clear filters</button><p>Within a group: either. Across groups: both.</p><button type="button" class="explore-apply">Show results</button></footer>`;
  document.body.append(dialog);
  let before,
    motionPaused = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function refresh() {
    const choice = selected(),
      results = entries().filter((item) => matches(item)).length;

    const noun = surface === 'interactions' ? 'interactions' : 'originals';
    for (const b of [
      ...host.querySelectorAll('[data-explore-tag]'),
      ...dialog.querySelectorAll('[data-explore-tag]'),
    ]) {
      const name = b.dataset.exploreTag,
        group = groups.find((g) => g.terms.some(([n]) => n === name)),
        n = countFor(name, group?.name);
      b.setAttribute('aria-pressed', String(choice.has(name)));
      b.disabled = n === 0 && !choice.has(name);
      const c = b.querySelector('small');
      if (c) c.textContent = n;
    }
    host.querySelector('.explore-chips').innerHTML =
      [...choice]
        .map(
          (name) =>
            `<button type="button" data-explore-tag="${name}" aria-label="Remove ${name} filter">${name} <span aria-hidden="true">×</span></button>`,
        )
        .join('') + (choice.size ? '<button type="button" data-explore-clear>Clear all</button>' : '');
    host.querySelector('.explore-match-count').textContent = `${results} ${noun} to explore`;
    dialog.querySelector('.explore-apply').textContent = `Show ${results} ${noun}`;
    dialog.querySelector('[data-explore-clear]').disabled = !choice.size;
    const filterWord = dialog.querySelector('input').value.toLowerCase().trim();
    let visible = 0;
    for (const group of dialog.querySelectorAll('.explore-group')) {
      let n = 0;
      for (const b of group.querySelectorAll('[data-explore-tag]')) {
        b.hidden =
          filterWord &&
          !b.dataset.exploreTag.toLowerCase().includes(filterWord) &&
          !group.querySelector('h3').textContent.toLowerCase().includes(filterWord);
        if (!b.hidden) n++;
      }
      group.hidden = n === 0;
      visible += n;
    }
    dialog.querySelector('.explore-filter-empty').hidden = visible > 0;
  }
  function changed() {
    refresh();
    window.dispatchEvent(new CustomEvent('framekit:explore-change', { detail: { surface } }));
  }
  function choose(name) {
    if (!groups.some((g) => g.terms.some(([n]) => n === name))) return;
    const next = new Set(selected());
    next.has(name) ? next.delete(name) : next.add(name);
    selections.set(surface, next);
    changed();
  }
  function close() {
    dialog.close();
  }
  function click(event) {
    const tag = event.target.closest('[data-explore-tag]');
    if (tag) {
      choose(tag.dataset.exploreTag);
      return;
    }
    if (event.target.closest('[data-explore-clear]')) {
      selections.delete(surface);
      changed();
    }
    if (event.target.closest('[data-explore-atlas]')) {
      before = document.activeElement;
      dialog.querySelector('input').value = '';
      refresh();
      window.FramekitFilters?.closeAll({ immediate: true });
      dialog.showModal();
      document.body.classList.add('is-modal-open');
      dialog.querySelector('input').focus();
    }
  }
  host
    .querySelectorAll('[data-explore-scroll]')
    .forEach((button) =>
      button.addEventListener('click', () =>
        host
          .querySelector('.explore-rail')
          .scrollBy({
            left: Number(button.dataset.exploreScroll) * 400,
            behavior: reduced.matches ? 'instant' : 'smooth',
          }),
      ),
    );
  host.addEventListener('click', click);
  dialog.addEventListener('click', click);
  dialog.querySelector('.explore-close').addEventListener('click', close);
  dialog.querySelector('.explore-apply').addEventListener('click', close);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        close();
    }
  });
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('is-modal-open');
    if (before?.isConnected && !before.closest('[hidden]')) before.focus({ preventScroll: true });
  });
  dialog.querySelector('input').addEventListener('input', refresh);
  host.querySelector('[data-explore-motion]').addEventListener('click', (e) => {
    motionPaused = !motionPaused;
    document.documentElement.classList.toggle('explore-motion-paused', motionPaused);
    e.currentTarget.setAttribute('aria-pressed', String(motionPaused));
    e.currentTarget.setAttribute(
      'aria-label',
      `${motionPaused ? 'Resume' : 'Pause'} rotating phone previews`,
    );
    e.currentTarget.innerHTML = `${motionPaused ? '▷' : 'Ⅱ'} <span>${motionPaused ? 'Resume' : 'Pause'} motion</span>`;
  });
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('explore-in-view', e.isIntersecting)),
    { rootMargin: '40px' },
  );
  host.querySelectorAll('.explore-tile').forEach((el) => observer.observe(el));
  window.addEventListener('framekit:explore-change', () => {
    if (surface === 'templates') window.FramekitApp?.refreshLibrary?.();
    else window.FramekitInteractions?.refresh?.();
  });
  window.FramekitExplore = {
    groups,
    labels,
    matches,
    refresh,
    clear(target = surface) {
      selections.delete(target);
      changed();
    },
    setSurface(value, visible = true) {
      surface = value;
      enabled = visible;
      host.hidden = !enabled;
      refresh();
      if (dialog.open) close();
    },
    getSurface: () => surface,
  };
  refresh();
})();
