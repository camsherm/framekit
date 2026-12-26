(() => {
  'use strict';
  const mediaURL = window.FramekitMedia || ((path) => path);
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const icons = {
    bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    cursor: '<path d="m5 3 15 9-7 2-3 7zM13 14l4 6"/>',
    motion: '<path d="M4 7h4M3 12h3M4 17h4M10 5l10 7-10 7z"/>',
    play: '<path d="m9 5 11 7-11 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4M11 19h2"/>',
    launch:
      '<path d="m9 15-4 4M15 9l4-4M7 10l-4 2 5 2 2 5 2-4M8 14C10 6 15 3 21 3c0 6-3 11-11 13"/><circle cx="16" cy="8" r="1.5"/>',
    type: '<path d="M4 5V3h16v2M12 3v18M8 21h8"/>',
    social: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m10 8 6 4-6 4z"/>',
    spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    browser: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h20M5 6h.01M8 6h.01"/>',
    sliders:
      '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    folder: '<path d="M3 7V4h6l2 3h10v14H3z"/>',
    restart: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
  };
  const icon = (name) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.grid}</svg>`;
  const hydrateIcons = (root = document) =>
    $$('[data-icon]', root).forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const getStored = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(`framekit:local:${key}`)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const setStored = (key, value) => {
    try {
      localStorage.setItem(`framekit:local:${key}`, JSON.stringify(value));
    } catch {}
  };
  const templates = window.FRAMEKIT_TEMPLATES || [];
  const categories = ['All templates', 'App promos', 'Product launches', 'Typography', 'Logo reveals'];
  const categoryIcons = ['grid', 'phone', 'launch', 'type', 'spark'];
  const collections = [
    {
      id: 'films',
      name: 'The film collection',
      subtitle: 'Our selected original films.',
      ids: templates.filter((t) => t.collection === 'Films').map((t) => t.id),
      number: '01 / SELECTED',
    },
    {
      id: 'launch',
      name: 'Launch',
      subtitle: 'Introduce your next idea.',
      categories: ['App promos', 'Product launches'],
      number: '02 / THE LAUNCH EDIT',
      count: 0,
    },
    {
      id: 'scroll',
      name: 'Attention',
      subtitle: 'Type, rhythm, and quick cuts.',
      categories: ['Typography', 'Social ads'],
      number: '03 / THE ATTENTION EDIT',
      count: 0,
    },
    {
      id: 'identity',
      name: 'Identity',
      subtitle: 'Put your brand in motion.',
      categories: ['Logo reveals', 'Website showcases'],
      number: '04 / THE BRAND EDIT',
      count: 0,
    },
  ];
  const featuredIds = [
    'vessel-fragrance',
    'prism-material',
    'meridian-watch',
    'edition-reel',
    'aura-device',
    'flux-identity',
    'specimen-type',
    'titan-card',
    'daylight-calendar',
  ];
  const savedRaw = getStored('saved', []);
  const saved = new Set(
    (Array.isArray(savedRaw) ? savedRaw : []).filter((id) => templates.some((t) => t.id === id)),
  );
  const prefs = getStored('preferences', {});
  const reduceMedia = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    view: 'all',
    originalScope: 'films',
    category: 'All templates',
    query: '',
    sort: 'curated',
    format: 'all',
    collection: null,
    topics: new Set(),
    surface: 'templates',
    savedMode: false,
    motion: typeof prefs.motion === 'boolean' ? prefs.motion : !reduceMedia.matches,
    active: null,
    agent: 'Claude',
    accent: '#b7a4ed',
    playing: false,
    time: 0,
    lastTime: 0,
  };
  const topicNames = ['Product UI', 'Devices', 'Kinetic type', 'Shapes', 'Editorial'];
  function topicsFor(t) {
    if (t.topics) return t.topics;
    const tags = (t.tags || []).join(' ').toLowerCase();
    return topicNames.filter((name) =>
      name === 'Product UI'
        ? ['App promos', 'Website showcases'].includes(t.category) || /product ui/.test(tags)
        : name === 'Devices'
          ? t.category === 'App promos' || /phone/.test(tags)
          : name === 'Kinetic type'
            ? t.category === 'Typography'
            : name === 'Charts'
              ? /charts|dashboard/.test(tags)
              : name === 'Shapes'
                ? t.category === 'Logo reveals' || /shapes|3d style|cards|pills/.test(tags)
                : /editorial|serif|portfolio/.test(tags),
    );
  }
  // Keep each real search input and its listeners; place the active one beside navigation.
  const searchFields = { templates: $('#search').closest('label') };
  if (window.FramekitInteractions) searchFields.interactions = window.FramekitInteractions.searchField;
  Object.values(searchFields).forEach((field) => $('#browse-search-slot').append(field));
  const filterButtons = { templates: $('#filter-toggle') };
  if (window.FramekitInteractions) filterButtons.interactions = window.FramekitInteractions.filterButton;
  Object.values(filterButtons).forEach((button) => $('#browse-filter-slot').append(button));
  const originalFilters = window.FramekitFilters?.attach($('#filter-toggle'), $('#filter-panel'));
  let activeCard = null,
    toastTimer,
    searchTimer,
    animationFrame,
    previousFocus,
    previousCardFocus,
    suppressHash = false;
  let promptCopyRevision = 0;
  let promptEdited = false,
    templateReturnHash = '#library',
    previewRequest = 0;
  const drafts = new Map();
  const draftStorageKey = 'framekit:local:drafts:v1';
  let draftTimer,
    draftStorageAvailable = true,
    undoDraft = null;
  function validDraft(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    if (
      typeof value.product !== 'string' ||
      typeof value.tagline !== 'string' ||
      !/^#[a-f\d]{6}$/i.test(value.accent || '') ||
      !['16:9', '9:16', '1:1'].includes(value.aspect) ||
      !['Claude', 'Codex'].includes(value.agent)
    )
      return null;
    return {
      product: value.product.slice(0, 36),
      tagline: value.tagline.slice(0, 72),
      accent: value.accent,
      aspect: value.aspect,
      agent: value.agent,
      prompt: typeof value.prompt === 'string' ? value.prompt : '',
      promptEdited: value.promptEdited === true,
      updatedAt: Number.isFinite(value.updatedAt) ? value.updatedAt : Date.now(),
    };
  }
  function originalSettings(t) {
    return {
      product: t.brand || 'Your brand',
      tagline: (t.headline || t.subline || '').replace(/\s*\n\s*/g, ' '),
      accent: t.color || '#b7a4ed',
      aspect: t.format || '16:9',
      agent: 'Claude',
    };
  }
  function isModified(t, value) {
    const original = originalSettings(t);
    return (
      Object.keys(original).some((key) => value[key] !== original[key]) ||
      (value.promptEdited && value.prompt !== window.FramekitBundles?.prompt(t, value))
    );
  }
  try {
    const stored = JSON.parse(localStorage.getItem(draftStorageKey) || 'null');
    if (stored?.version === 1 && stored.items && typeof stored.items === 'object')
      for (const t of templates) {
        const draft = validDraft(stored.items[t.id]);
        if (draft && isModified(t, draft)) drafts.set(t.id, draft);
      }
  } catch {}
  const dialog = $('#template-dialog');
  const canvas = $('#detail-canvas');
  const previewShell = $('.detail-canvas-wrap');
  const previewPoster = document.createElement('img');
  previewPoster.className = 'preview-loading-poster';
  previewPoster.alt = '';
  previewPoster.hidden = true;
  previewShell.append(previewPoster);
  const previewStatus = document.createElement('div');
  previewStatus.className = 'preview-loading-status';
  previewStatus.hidden = true;
  previewStatus.innerHTML =
    '<span role="status" aria-live="polite">Preparing preview…</span><button type="button" id="preview-retry" hidden>Try again</button>';
  previewShell.append(previewStatus);
  const mobileStoryboard = document.createElement('details');
  mobileStoryboard.className = 'mobile-storyboard';
  $('.timeline-row').after(mobileStoryboard);
  const assetCredits = document.createElement('details');
  assetCredits.className = 'asset-credits';
  assetCredits.hidden = true;
  mobileStoryboard.after(assetCredits);
  const draftControls = document.createElement('div');
  draftControls.className = 'detail-draft-controls';
  draftControls.innerHTML =
    '<span id="draft-status" role="status" aria-live="polite">Original</span><div><button type="button" id="reset-customization">Reset</button><button type="button" id="undo-customization" hidden>Undo reset</button></div>';
  $('#customize-form').after(draftControls);
  $('#detail-title').tabIndex = -1;
  const timeString = (sec) =>
    `0:${String(Math.floor(Number.isFinite(Number(sec)) ? Math.max(0, Number(sec)) : 0)).padStart(2, '0')}`;

  function notify(message) {
    const toast = $('#toast');
    const openDialogs = $$('dialog[open]');
    const parent = openDialogs[openDialogs.length - 1] || document.body;
    if (toast.parentElement !== parent) parent.append(toast);
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  document.addEventListener(
    'close',
    (event) => {
      const toast = $('#toast');
      if (event.target.tagName === 'DIALOG' && event.target.contains(toast)) {
        toast.classList.remove('show');
        document.body.append(toast);
      }
    },
    true,
  );
  function clickedBackdrop(event, element) {
    if (event.target !== element) return false;
    const rect = element.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }
  function updateSaved() {
    setStored('saved', [...saved]);
    updateSavedCount();
    $$('.card-save').forEach((button) => {
      const on = saved.has(button.dataset.id);
      button.classList.toggle('is-saved', on);
      button.setAttribute('aria-pressed', on);
      button.setAttribute(
        'aria-label',
        `${on ? 'Unsave' : 'Save'} ${templates.find((t) => t.id === button.dataset.id)?.name || 'template'}`,
      );
    });
    if (state.active) {
      $('#save-detail').classList.toggle('is-saved', saved.has(state.active.id));
      $('#save-detail').setAttribute('aria-pressed', saved.has(state.active.id));
      $('#save-detail').setAttribute(
        'aria-label',
        saved.has(state.active.id) ? 'Unsave template' : 'Save template',
      );
    }
  }
  function updateSavedCount() {
    $('#saved-count').textContent = saved.size;
    $('#saved-count').hidden = !saved.size;
    $('#saved-originals-count').textContent = saved.size;
  }
  function setSavedMode(enabled) {
    state.savedMode = Boolean(enabled);
    $('#browse').hidden = state.savedMode;
    $('#saved-hub').hidden = !state.savedMode;
    $('.hero-copy h1').textContent = state.savedMode ? 'Saved' : 'Library';

    $$('[data-saved-entry]').forEach((button) => {
      button.classList.toggle('active', state.savedMode);
      button.setAttribute('aria-pressed', String(state.savedMode));
    });
  }
  function setSavedView(scroll = true) {
    setView('saved', false);
    if (scroll) {
      history.replaceState(null, '', '#saved/originals');
      $('#saved-hub').scrollIntoView({ behavior: reduceMedia.matches ? 'instant' : 'smooth' });
    }
  }
  function toggleSaved(id) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    updateSaved();
    if (state.view === 'saved') renderLibrary();
    notify(saved.has(id) ? 'Template saved.' : 'Removed from saved templates.');
  }

  function cardHTML(t, featured = false, index = 0) {
    return `<article class="template-card" data-template="${esc(t.id)}" style="animation-delay:${Math.min(index * 18, 180)}ms"><button class="card-media" data-open="${esc(t.id)}" aria-label="${drafts.has(t.id) ? 'Continue editing' : 'Preview and customize'} ${esc(t.name)}"><img src="${esc(mediaURL(t.poster.replace(/\.jpg$/, '.webp')))}" alt="${esc(t.name)} motion template preview" ${featured || index < 4 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="768" height="432"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="${esc(mediaURL(t.video))}"></video><span class="card-overlay"></span>${featured ? `<span class="featured-tag">${esc(t.category)}</span>` : ''}<span class="preview-badge">${icon('play')}${drafts.has(t.id) ? 'Continue editing' : 'Make this yours'}</span><span class="card-progress"></span></button><button class="card-save${saved.has(t.id) ? ' is-saved' : ''}" data-save="${esc(t.id)}" data-id="${esc(t.id)}" aria-pressed="${saved.has(t.id)}" aria-label="${saved.has(t.id) ? 'Unsave' : 'Save'} ${esc(t.name)}">${icon('bookmark')}</button><div class="card-meta"><div><h3 class="card-title"><button class="card-title-button" data-open="${esc(t.id)}">${esc(t.name)}</button>${drafts.has(t.id) ? '<span class="draft-tag">Draft</span>' : t.isNew ? '<span class="new-tag">New</span>' : ''}</h3><div class="card-subline"><span>${esc(t.category)}</span><span class="dot"></span><span>${esc(t.format)}</span></div></div><span class="card-duration">${timeString(t.duration)}</span></div></article>`;
  }
  const cardObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && activeCard === entry.target) stopCard(activeCard);
      }
    },
    { threshold: 0.1 },
  );
  function bindCards(root) {
    $$('.template-card', root).forEach((card) => {
      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') playCard(card);
      });
      card.addEventListener('pointerleave', () => stopCard(card));
      card.addEventListener('focusin', (e) => {
        if (e.target.matches('.card-media')) playCard(card);
      });
      card.addEventListener('focusout', (e) => {
        if (!card.contains(e.relatedTarget)) stopCard(card);
      });
      cardObserver.observe(card);
    });
  }
  function playCard(card) {
    if (!state.motion || document.querySelector('dialog[open]') || document.hidden) return;
    if (activeCard && activeCard !== card) stopCard(activeCard);
    const video = $('video', card);
    if (!video) return;
    activeCard = card;
    if (!video.src) {
      video.src = video.dataset.src;
      video.addEventListener('timeupdate', () => {
        $('.card-progress', card).style.transform =
          `scaleX(${video.currentTime / (video.duration || 1)})`;
      });
      video.addEventListener('error', () => {
        card.classList.remove('is-playing');
      });
    }
    const request = video.play();
    if (request)
      request
        .then(() => {
          if (activeCard === card) card.classList.add('is-playing');
          else video.pause();
        })
        .catch(() => card.classList.remove('is-playing'));
  }
  function stopCard(card) {
    if (!card) return;
    const video = $('video', card);
    video?.pause();
    card.classList.remove('is-playing');
    if (activeCard === card) activeCard = null;
  }
  function originalSelection() {
    return state.view === 'all' && state.originalScope !== 'all'
      ? templates.filter((t) => t.collection === 'Films')
      : templates;
  }
  function originalsHash() {
    return state.view === 'saved'
      ? '#saved/originals'
      : state.view === 'all'
        ? state.originalScope === 'all'
          ? '#originals/all'
          : '#originals'
        : `#${state.view}`;
  }
  function getExploreCandidates() {
    const collection = collections.find((c) => c.id === state.collection),
      words = state.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return originalSelection().filter(
      (t) =>
        (state.view !== 'saved' || saved.has(t.id)) &&
        (state.category === 'All templates' || t.category === state.category) &&
        (!collection ||
          (collection.ids
            ? collection.ids.includes(t.id)
            : collection.categories.includes(t.category))) &&
        (state.format === 'all' || t.format === state.format) &&
        [...state.topics].every((topic) => topicsFor(t).includes(topic)) &&
        words.every((word) =>
          `${t.name} ${t.category} ${t.description} ${(t.tags || []).join(' ')} ${topicsFor(t).join(' ')} ${t.format}`
            .toLowerCase()
            .includes(word),
        ),
    );
  }
  function renderLibrary() {
    const focused = document.activeElement;
    const oldCards = $$('#template-grid .template-card');
    const focusedCard = focused?.closest('#template-grid .template-card');
    const focusContext = focusedCard
      ? {
          id: focusedCard.dataset.template,
          index: oldCards.indexOf(focusedCard),
          save: focused.matches('[data-save]'),
        }
      : null;
    if (activeCard) stopCard(activeCard);
    $$('#template-grid .template-card').forEach((c) => cardObserver.unobserve(c));
    const collection = collections.find((c) => c.id === state.collection);
    const selection = originalSelection();
    let result = selection.filter(
      (t) =>
        (!window.FramekitExplore || window.FramekitExplore.matches(t, 'templates')) &&
        (state.view !== 'saved' || saved.has(t.id)) &&
        (state.category === 'All templates' || t.category === state.category) &&
        (!collection ||
          (collection.ids
            ? collection.ids.includes(t.id)
            : collection.categories.includes(t.category))) &&
        (state.format === 'all' || t.format === state.format) &&
        [...state.topics].every((topic) => topicsFor(t).includes(topic)),
    );
    const words = state.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (words.length)
      result = result.filter((t) =>
        words.every((word) =>
          `${t.name} ${t.category} ${t.description} ${(t.tags || []).join(' ')} ${topicsFor(t).join(' ')} ${t.format}`
            .toLowerCase()
            .includes(word),
        ),
      );
    const rank = (t) =>
      featuredIds.includes(t.id) ? featuredIds.indexOf(t.id) : 1000 + templates.indexOf(t);
    if (state.sort === 'curated') result.sort((a, b) => rank(a) - rank(b));
    if (state.sort === 'newest')
      result.sort((a, b) => Number(b.isNew) - Number(a.isNew) || rank(a) - rank(b));
    if (state.sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    window.FramekitExplore?.refresh();
    $('#template-grid').innerHTML = result.map((t, i) => cardHTML(t, false, i)).join('');
    $('#empty-state').hidden = !!result.length;
    $('#library-end').hidden = !result.length;
    if (state.view === 'saved' && !result.length && !saved.size) {
      $('#empty-state h3').textContent = 'Your saved templates';
      $('#empty-state p').textContent = 'Save a template to find it here.';
    } else {
      $('#empty-state h3').textContent = 'No templates found.';
      $('#empty-state p').textContent = 'Try another search or clear your filters.';
    }
    $('#result-count').innerHTML =
      `<strong>${result.length}</strong> ${result.length === 1 ? 'template' : 'templates'}`;
    $$('.category-tab').forEach((b) => {
      const active = b.dataset.category === state.category;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active);
    });
    if (!$('#content-filters').children.length)
      $('#content-filters').innerHTML = topicNames
        .map(
          (topic) =>
            `<button data-topic="${esc(topic)}" aria-pressed="false">${esc(topic)} <span></span></button>`,
        )
        .join('');
    $$('[data-topic]').forEach((button) => {
      button.setAttribute('aria-pressed', state.topics.has(button.dataset.topic));
      $('span', button).textContent = selection.filter((t) =>
        topicsFor(t).includes(button.dataset.topic),
      ).length;
    });
    $('#original-scope-control').hidden =
      state.view !== 'all' || templates.every((t) => t.collection === 'Films');
    $('#original-scope').value = state.originalScope;
    $('#clear-content').hidden = !(
      state.topics.size ||
      state.category !== 'All templates' ||
      state.query ||
      state.format !== 'all' ||
      state.collection
    );
    const filterCount =
      state.topics.size +
      Number(state.category !== 'All templates') +
      Number(state.format !== 'all') +
      Number(!!state.collection);
    $('#filter-count').textContent = filterCount;
    $('#filter-count').hidden = !filterCount;
    $('#result-count').hidden = !(
      words.length ||
      filterCount ||
      state.originalScope === 'all' ||
      state.view === 'collections'
    );
    bindCards($('#template-grid'));
    if (focusContext && !dialog.open) restoreCardFocus(focusContext);
  }
  function restoreCardFocus(context) {
    const cards = $$('#template-grid .template-card');
    const card =
      cards.find((item) => item.dataset.template === context?.id) ||
      cards[Math.min(context?.index || 0, cards.length - 1)];
    const target = card?.querySelector(context?.save ? '[data-save]' : '[data-open]') || $('#search');
    if (!$('#library').hidden) target?.focus({ preventScroll: true });
  }
  function setSurface(surface, scroll = false) {
    window.FramekitLanding?.setActive(false);
    window.FramekitFilters?.closeAll({ immediate: true });
    if (surface !== 'templates') stopCard(activeCard);
    state.surface = surface;
    window.FramekitExplore?.setSurface(surface, !state.savedMode);
    window.FramekitInteractions?.setActive(surface === 'interactions');
    Object.entries(searchFields).forEach(([key, field]) => (field.hidden = key !== surface));
    Object.entries(filterButtons).forEach(([key, button]) => (button.hidden = key !== surface));
    if (!state.savedMode) {
      $('.hero-copy h1').textContent = { templates: 'Originals', interactions: 'Interactions' }[surface];
    }
    $('#library').hidden = surface !== 'templates';
    $$('[data-surface]').forEach((b) => {
      const on = b.dataset.surface === surface;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on);
    });
    $$('[data-saved-surface]').forEach((button) => {
      const on = button.dataset.savedSurface === surface;
      button.classList.toggle('selected', on);
      button.setAttribute('aria-pressed', String(on));
    });
    if (scroll)
      (state.savedMode ? $('#saved-hub') : $('#browse')).scrollIntoView({
        behavior: reduceMedia.matches ? 'instant' : 'smooth',
      });
  }
  function setView(view, scroll = true, scope = state.originalScope) {
    clearTimeout(searchTimer);
    setSavedMode(view === 'saved');

    setSurface('templates');
    closeWebsiteMenu();
    $$('[data-browse-section]').forEach((b) => {
      b.classList.remove('active');
      b.removeAttribute('aria-current');
    });
    $('#library').dataset.view = view;
    state.view = view;
    state.originalScope = scope === 'all' ? 'all' : 'films';
    state.category = 'All templates';
    state.collection = null;
    state.query = '';
    state.format = 'all';
    state.topics.clear();
    $('#search').value = '';
    $('#format-filter').value = 'all';
    $$('[data-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === view);
      b.setAttribute('aria-pressed', b.dataset.view === view);
    });
    const title = $('#library-title');
    title.innerHTML =
      view === 'saved' ? 'Saved templates' : view === 'collections' ? 'Collections' : 'Originals';
    $('#view-eyebrow').textContent =
      view === 'saved'
        ? 'SAVED FOR A GOOD IDEA'
        : view === 'collections'
          ? 'A LITTLE CREATIVE DIRECTION'
          : 'THE MOTION LIBRARY';
    $('#collection-grid').hidden = view !== 'collections';
    renderLibrary();
    if (scroll) {
      history.replaceState(null, '', originalsHash());
      (state.savedMode ? $('#saved-hub') : $('#browse')).scrollIntoView({
        behavior: reduceMedia.matches ? 'instant' : 'smooth',
      });
    }
  }
  function settings() {
    return {
      product: $('#product-input').value.trim() || state.active?.brand || 'Your brand',
      tagline: $('#tagline-input').value.trim() || state.active?.headline || 'Your next big idea.',
      accent: state.accent,
      aspect: $('#aspect-input').value,
      agent: state.agent,
    };
  }
  function updatePrompt(force = false) {
    if (!state.active) return;
    if (promptEdited && !force) {
      $('#brief-edit-note').hidden = false;
      $('#refresh-brief').hidden = false;
      return;
    }
    promptEdited = false;
    $('#brief-edit-note').hidden = true;
    $('#refresh-brief').hidden = true;
    const value =
      window.FramekitBundles?.prompt(state.active, settings()) ||
      `Adapt the included ${state.active.name} source to ${settings().product}.`;
    $('#prompt-preview').value = value;
  }
  function draftStatus(message) {
    $('#draft-status').textContent =
      message || (draftStorageAvailable ? 'Saved here' : 'Draft kept for this visit.');
    $('#undo-customization').hidden = !undoDraft;
    $('#reset-customization').disabled =
      !state.active ||
      !isModified(state.active, { ...settings(), prompt: $('#prompt-preview').value, promptEdited });
  }
  function rememberDraft() {
    clearTimeout(draftTimer);
    if (!state.active) return;
    const value = {
      ...settings(),
      prompt: $('#prompt-preview').value,
      promptEdited,
      updatedAt: Date.now(),
    };
    const modified = isModified(state.active, value);
    if (modified) drafts.set(state.active.id, value);
    else drafts.delete(state.active.id);
    try {
      if ([...drafts.values()].some((draft) => draft.prompt.length > 100000))
        throw new Error('Draft retained in memory');
      localStorage.setItem(
        draftStorageKey,
        JSON.stringify({ version: 1, items: Object.fromEntries(drafts) }),
      );
      draftStorageAvailable = true;
    } catch {
      draftStorageAvailable = false;
    }
    draftStatus(
      modified ? undefined : draftStorageAvailable ? 'Original' : 'Original restored for this visit.',
    );
    $$('#template-grid .template-card')
      .filter((card) => card.dataset.template === state.active.id)
      .forEach((card) => {
        const title = $('.card-title', card);
        $('.draft-tag', title)?.remove();
        $('.new-tag', title)?.remove();
        if (modified || state.active.isNew) {
          const badge = document.createElement('span');
          badge.className = modified ? 'draft-tag' : 'new-tag';
          badge.textContent = modified ? 'Draft' : 'New';
          title.append(badge);
        }
        $('.card-media', card).setAttribute(
          'aria-label',
          `${modified ? 'Continue editing' : 'Preview and customize'} ${state.active.name}`,
        );
        $('.preview-badge', card).innerHTML =
          icon('play') + (modified ? 'Continue editing' : 'Make this yours');
      });
  }
  function changedDraft() {
    undoDraft = null;
    if (state.active && location.hash.startsWith('#template/') && location.hash.includes('?'))
      history.replaceState(null, '', `#template/${encodeURIComponent(state.active.id)}`);
    draftStatus('Saving…');
    clearTimeout(draftTimer);
    draftTimer = setTimeout(rememberDraft, 250);
  }
  function configureCanvas() {
    const ratio = $('#aspect-input').value;
    const dims = ratio === '9:16' ? [540, 960] : ratio === '1:1' ? [720, 720] : [960, 540];
    if (canvas.width !== dims[0] || canvas.height !== dims[1]) {
      canvas.width = dims[0];
      canvas.height = dims[1];
    }
    $('.detail-canvas-wrap').classList.toggle('portrait', ratio === '9:16');
    $('.detail-canvas-wrap').classList.toggle('square', ratio === '1:1');
  }
  function drawFrame() {
    if (state.active && window.FramekitMotion) {
      $('#timeline').value = state.time;
      $('#timeline-time').textContent =
        `${timeString(state.time)} / ${timeString(state.active.duration)}`;
      if (state.previewReady === false) return;
      window.FramekitMotion.draw(canvas, state.active, state.time, settings());
    }
  }
  function renderAssetCredits(t) {
    const requiresThree =
      window.FramekitMotion.resourceFiles?.includes('three-bootstrap.js') &&
      [
        'filmVessel',
        'filmMeridian',
        'filmAuraDevice',
        'filmPrismStudio',
        'filmFlux',
        'filmTitanCard',
      ].includes(t.family);
    assetCredits.hidden = !requiresThree;
    if (requiresThree)
      assetCredits.innerHTML =
        '<summary>Rendering credits</summary><div>Three.js r160. <a href="vendor/three-LICENSE.txt" target="_blank" rel="noopener">MIT license</a></div>';
  }
  function previewLoading(loading, error = false) {
    previewShell.setAttribute('aria-busy', String(loading && !error));
    previewShell.classList.toggle('is-preparing', loading);
    previewPoster.hidden = !loading;
    previewStatus.hidden = !loading;
    $('span', previewStatus).textContent = error ? 'Preview couldn’t load.' : 'Preparing preview…';
    $('#preview-retry').hidden = !error;
    ['#preview-play', '#timeline-play', '#timeline', '#restart-preview'].forEach(
      (selector) => ($(selector).disabled = loading),
    );
  }
  function preparePreview(t) {
    const request = ++previewRequest;
    state.previewReady = false;
    state.previewError = false;
    setPlaying(false);
    previewLoading(true);
    return Promise.resolve()
      .then(() => window.FramekitMotion.ready(t))
      .then(() => {
        if (request !== previewRequest || state.active !== t || !dialog.open) return;
        state.previewReady = true;
        renderAssetCredits(t);
        drawFrame();
        previewLoading(false);
        setPlaying(!reduceMedia.matches);
      })
      .catch(() => {
        if (request !== previewRequest || state.active !== t || !dialog.open) return;
        state.previewReady = false;
        state.previewError = true;
        setPlaying(false);
        previewLoading(true, true);
      });
  }
  function frame(now) {
    animationFrame = null;
    if (!dialog.open || !state.playing) return;
    if (!document.hidden) {
      state.time =
        (state.time + Math.max(0, Math.min((now - state.lastTime) / 1000, 0.1))) % state.active.duration;
      if (
        state.active.collection !== 'Films' ||
        now - (state.lastDraw ?? -Infinity) >= 1000 / (state.active.fps || 30) - 1
      ) {
        drawFrame();
        state.lastDraw = now;
      }
    }
    state.lastTime = now;
    animationFrame = requestAnimationFrame(frame);
  }
  function setPlaying(playing) {
    playing = Boolean(playing && state.previewReady !== false);
    state.playing = playing;
    state.lastDraw = undefined;
    $('#preview-play').innerHTML = icon(playing ? 'pause' : 'play');
    $('#timeline-play').innerHTML = icon(playing ? 'pause' : 'play');
    $('#preview-play').setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    $('#timeline-play').setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
    if (playing && dialog.open) {
      state.lastTime = performance.now();
      animationFrame = requestAnimationFrame(frame);
    }
  }
  function openTemplate(id, fromHash = false, overrides = null) {
    const t = templates.find((t) => t.id === id || t.slug === id);
    if (!t) return false;
    const focusRelated = dialog.open && document.activeElement?.closest('[data-detail-related]');
    rememberDraft();
    const draft = overrides ? null : drafts.get(t.id);
    if (draft) overrides = draft;
    undoDraft = null;
    stopCard(activeCard);
    state.active = t;
    state.previewReady = false;
    state.previewError = false;
    state.time = 0;
    state.accent = t.color || '#b7a4ed';
    state.agent = 'Claude';
    if (!dialog.open) {
      previousFocus = document.activeElement;
      const card = previousFocus?.closest('#template-grid .template-card');
      previousCardFocus = card
        ? {
            id: card.dataset.template,
            index: $$('#template-grid .template-card').indexOf(card),
            save: previousFocus.matches('[data-save]'),
          }
        : null;
      templateReturnHash = state.surface === 'templates' ? originalsHash() : `#${state.surface}`;
    }
    $('#detail-title').textContent = t.name;
    $('#detail-description').textContent = t.description;
    $('#detail-category').textContent = t.category;
    const customize = $('.original-customize');
    if (customize) customize.open = true;
    const brief = $('.brief-disclosure');
    if (brief) brief.open = false;
    assetCredits.open = false;
    renderAssetCredits(t);
    previewPoster.src = mediaURL(t.poster.replace(/\.jpg$/, '.webp'));
    previewLoading(true);
    $('#detail-specs').textContent = `${t.duration} SECONDS · 3 FORMATS · SOURCE INCLUDED`;
    $('#product-input').value = t.brand || 'Your brand';
    $('#tagline-input').value = (t.headline || t.subline || '').replace(/\s*\n\s*/g, ' ');
    $('#aspect-input').value = t.format || '16:9';
    if (overrides) {
      if (typeof overrides.product === 'string')
        $('#product-input').value = overrides.product.slice(0, 36);
      if (typeof overrides.tagline === 'string')
        $('#tagline-input').value = overrides.tagline.slice(0, 72);
      if (/^#[a-f\d]{6}$/i.test(overrides.accent || '')) state.accent = overrides.accent;
      if (['16:9', '9:16', '1:1'].includes(overrides.aspect))
        $('#aspect-input').value = overrides.aspect;
      if (['Claude', 'Codex'].includes(overrides.agent)) state.agent = overrides.agent;
    }
    const colors = [t.color || '#b7a4ed', '#b4c8ae', '#c7dd66', '#f3927e', '#8cbde0'];
    $('#color-options').innerHTML =
      [...new Set(colors)]
        .map(
          (color) =>
            `<button type="button" class="color-swatch${color === state.accent ? ' selected' : ''}" style="background:${esc(color)}" data-color="${esc(color)}" aria-label="Accent ${esc(color)}" aria-pressed="${color === state.accent}"></button>`,
        )
        .join('') +
      '<label class="color-swatch custom-color' +
      (!colors.includes(state.accent) ? ' selected' : '') +
      '" title="Choose a custom accent"><input type="color" id="custom-color" value="' +
      esc(state.accent) +
      '" aria-label="Custom accent color"></label>';
    const beats = t.beats || [];
    $('#detail-beats').innerHTML = (
      beats.length > 3 ? [beats[0], beats[1], beats[beats.length - 1]] : beats
    )
      .map(
        (b) =>
          `<div class="beat"><span>${timeString(Number(b.time) || 0)}</span><strong>${esc(b.title)}</strong><p>${esc(b.description)}</p></div>`,
      )
      .join('');
    mobileStoryboard.open = false;
    mobileStoryboard.innerHTML = `<summary><span>${t.duration} sec · 3 formats · Source included</span><span>Scene details <b>+</b></span></summary><div>${beats.map((b) => `<p><strong>${timeString(Number(b.time) || 0)} · ${esc(b.title)}</strong>${esc(b.description)}</p>`).join('')}</div>`;
    $$('[data-agent]').forEach((b) => {
      b.classList.toggle('selected', b.dataset.agent === state.agent);
      b.setAttribute('aria-pressed', b.dataset.agent === state.agent);
    });
    $('#timeline').max = t.duration;
    promptEdited = false;
    configureCanvas();
    updatePrompt();
    if (overrides?.promptEdited && typeof overrides.prompt === 'string') {
      $('#prompt-preview').value = overrides.prompt;
      promptEdited = true;
      $('#brief-edit-note').hidden = false;
      $('#refresh-brief').hidden = false;
    }
    draftStatus(
      draft ? (draftStorageAvailable ? 'Draft restored' : 'Draft restored for this visit.') : 'Original',
    );
    updateSaved();
    setPlaying(false);
    drawFrame();
    if (!dialog.open) {
      dialog.showModal();
      $('.close-dialog', dialog).focus({ preventScroll: true });
    }
    document.body.classList.add('is-modal-open');
    dialog.scrollTop = 0;
    cancelAnimationFrame(animationFrame);
    state.lastTime = performance.now();
    animationFrame = requestAnimationFrame(frame);
    if (!fromHash) {
      suppressHash = true;
      const navigate = location.hash.startsWith('#template/') ? 'replaceState' : 'pushState';
      history[navigate](null, '', `#template/${encodeURIComponent(t.id)}`);
      suppressHash = false;
    }
    window.dispatchEvent(
      new CustomEvent('framekit:template-open', { detail: { template: t, templates } }),
    );
    preparePreview(t);
    if (focusRelated) $('#detail-title').focus({ preventScroll: true });
    return true;
  }
  function closeTemplate() {
    if (!dialog.open) return;
    previewRequest++;
    dialog.close();
  }
  dialog.addEventListener('close', () => {
    rememberDraft();
    cancelAnimationFrame(animationFrame);
    setPlaying(false);
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('is-modal-open');
    state.active = null;
    if (location.hash.startsWith('#template/')) history.replaceState(null, '', templateReturnHash);
    if (previousFocus?.isConnected && previousFocus.getClientRects().length)
      previousFocus.focus({ preventScroll: true });
    else if (previousCardFocus) restoreCardFocus(previousCardFocus);
    else document.querySelector('[data-surface].selected')?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', (e) => {
    if (clickedBackdrop(e, dialog)) closeTemplate();
  });
  function showInfo(kind) {
    let content = '';
    if (kind === 'how')
      content = `<h2 id="info-title">How Framekit works</h2><div class="info-step"><b>01</b><div><h3>Choose an Original</h3><p>Preview a film in the library or try a gesture in Interactions.</p></div></div><div class="info-step"><b>02</b><div><h3>Customize a scene</h3><p>Change the brand, message, color and format. Use the timeline to pick a frame.</p></div></div><div class="info-step"><b>03</b><div><h3>Take the source</h3><p>Save a frame or download the editable files. The film kit includes a local video export script.</p></div></div><button class="button button-dark" data-action="close-info-explore">Explore Originals</button>`;
    if (kind === 'help' || kind === 'about')
      content = `<h2 id="info-title">About Framekit</h2><p>Framekit brings together ${templates.length} editable films and 20 interactive studies. The film editors run in your browser using Canvas and Three.js.</p><h3>Your work stays here</h3><p>Bookmarks and drafts stay in this browser. Custom preview links include your brand, message, color, format and agent choice. Review the link before sharing.</p>`;
    if (kind === 'license')
      content = `<h2 id="info-title">MIT License</h2><p>The Framekit code, original films and interaction studies are available under the MIT License. Retain the copyright and permission notices when redistributing the software.</p><p>The 3D films include the separate <a target="_blank" rel="noopener" href="vendor/three-LICENSE.txt">Three.js MIT notice</a>.</p><p>${esc(window.FramekitLicense)}</p>`;
    $('#info-content').innerHTML = content;
    $('#info-dialog').showModal();
    document.body.classList.add('is-modal-open');
  }
  $('#info-dialog').addEventListener('close', () => {
    if (!dialog.open) document.body.classList.remove('is-modal-open');
  });
  $('#info-dialog').addEventListener('click', (e) => {
    if (clickedBackdrop(e, $('#info-dialog'))) $('#info-dialog').close();
  });

  function closeWebsiteMenu() {
    const menu = $('#website-menu');
    menu.hidden = true;
    $('.website-menu-toggle').setAttribute('aria-expanded', 'false');
  }
  function browseSection(id, scroll = true) {
    const target = document.getElementById(id);
    if (!target) return;
    setSavedMode(false);
    setSurface(id);
    closeWebsiteMenu();
    stopCard(activeCard);
    $$('[data-view]').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    $$('[data-browse-section]').forEach((b) => {
      b.classList.toggle('active', b.dataset.browseSection === id);
      if (b.dataset.browseSection === id) b.setAttribute('aria-current', 'location');
      else b.removeAttribute('aria-current');
    });
    history.replaceState(null, '', `#${id}`);
    if (scroll) $('#browse').scrollIntoView({ behavior: reduceMedia.matches ? 'instant' : 'smooth' });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.website-menu-toggle')) closeWebsiteMenu();
    const savedSurface = e.target.closest('[data-saved-surface]');
    if (savedSurface) {
      setSavedView();
      return;
    }
    if (e.target.closest('[data-saved-entry]')) {
      setSavedView();
      return;
    }
    const surface = e.target.closest('[data-surface]');
    if (surface) {
      if (surface.dataset.surface === 'templates') {
        setView('all', false, 'films');
        history.replaceState(null, '', originalsHash());
      } else browseSection(surface.dataset.surface, false);
      return;
    }
    const topic = e.target.closest('[data-topic]');
    if (topic) {
      const name = topic.dataset.topic;
      if (state.topics.has(name)) state.topics.delete(name);
      else state.topics.add(name);
      renderLibrary();
      return;
    }
    if (e.target.closest('#clear-content')) {
      const view = state.view;
      setView(view, false);
      return;
    }
    if (e.target.closest('.website-menu-toggle')) {
      const menu = $('#website-menu');
      menu.hidden = !menu.hidden;
      $('.website-menu-toggle').setAttribute('aria-expanded', !menu.hidden);
      return;
    }
    if (e.target.closest('[data-intro-section]')) {
      closeWebsiteMenu();
      if ($('#info-dialog').open) $('#info-dialog').close();
      return;
    }
    const sectionLink = e.target.closest('[data-browse-section]');
    if (sectionLink) {
      e.preventDefault();
      browseSection(sectionLink.dataset.browseSection);
      return;
    }

    const open = e.target.closest('[data-open]');
    if (open) {
      openTemplate(open.dataset.open);
      return;
    }
    const save = e.target.closest('[data-save]');
    if (save) {
      toggleSaved(save.dataset.save);
      return;
    }
    const view = e.target.closest('[data-view]');
    if (view) {
      setView(view.dataset.view);
      return;
    }
    const cat = e.target.closest('[data-category]');
    if (cat) {
      state.category = cat.dataset.category;
      if (state.collection) {
        state.collection = null;
        $('#library-title').innerHTML = 'Collections';
        $('#view-eyebrow').textContent = 'A LITTLE CREATIVE DIRECTION';
      }
      renderLibrary();
      return;
    }
    const collection = e.target.closest('[data-collection]');
    if (collection) {
      state.collection = collection.dataset.collection;
      const c = collections.find((c) => c.id === state.collection);
      $('#library-title').textContent = c.name;
      $('#view-eyebrow').textContent = c.number;
      state.category = 'All templates';
      state.topics.clear();
      state.query = '';
      state.format = 'all';
      $('#search').value = '';
      $('#format-filter').value = 'all';
      renderLibrary();
      return;
    }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action) {
      if (e.target.closest('.wordmark')) {
        e.preventDefault();
        if (window.FramekitLanding) {
          if (location.hash !== '#home') history.pushState(null, '', '#home');
          routeFromHash();
        } else setView('all', false);
        window.scrollTo({ top: 0, behavior: reduceMedia.matches ? 'instant' : 'smooth' });
      }
      return;
    }
    if (action === 'back-to-top') {
      window.scrollTo({ top: 0, behavior: reduceMedia.matches ? 'instant' : 'smooth' });
      $('#main').focus({ preventScroll: true });
      return;
    }
    if (action === 'explore') {
      setView('all');
      return;
    }
    if (['how', 'help', 'about', 'license'].includes(action)) {
      closeWebsiteMenu();
      showInfo(action);
      return;
    }
    if (action === 'close') {
      e.preventDefault();
      closeTemplate();
      return;
    }
    if (action === 'close-info' || action === 'close-info-explore') {
      $('#info-dialog').close();
      if (action.endsWith('explore')) setView('all');
      return;
    }
    if (action === 'reset') {
      window.FramekitExplore?.clear('templates');
      setView('all', false);
      return;
    }
  });
  $('#filter-toggle').addEventListener('click', () => {
    if (originalFilters) {
      originalFilters.toggle();
      return;
    }
    const panel = $('#filter-panel');
    panel.hidden = !panel.hidden;
    $('#filter-toggle').setAttribute('aria-expanded', !panel.hidden);
  });
  function closeOriginalFilters(event) {
    if (event.key === 'Escape' && !$('#filter-panel').hidden) {
      if (originalFilters) originalFilters.close({ restoreFocus: true });
      else {
        $('#filter-panel').hidden = true;
        $('#filter-toggle').setAttribute('aria-expanded', 'false');
        $('#filter-toggle').focus({ preventScroll: true });
      }
      event.preventDefault();
    }
  }
  ['#filter-toggle', '#filter-panel', '#search'].forEach((selector) =>
    $(selector).addEventListener('keydown', closeOriginalFilters),
  );
  $('#search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = e.target.value;
      renderLibrary();
    }, 100);
  });
  $('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderLibrary();
  });
  $('#format-filter').addEventListener('change', (e) => {
    state.format = e.target.value;
    renderLibrary();
  });
  $('#original-scope').addEventListener('change', (e) => {
    state.originalScope = e.target.value === 'all' ? 'all' : 'films';
    renderLibrary();
    history.replaceState(null, '', originalsHash());
  });
  $('#motion-toggle').addEventListener('click', () => {
    state.motion = !state.motion;
    updateMotionToggle();
    setStored('preferences', { motion: state.motion });
    if (!state.motion) stopCard(activeCard);
    notify(state.motion ? 'Hover previews on.' : 'Hover previews paused. Open any template to play.');
  });
  function updateMotionToggle() {
    document.documentElement.classList.toggle('previews-paused', !state.motion);
    $('#motion-toggle').setAttribute('aria-pressed', state.motion);
    $('#motion-toggle span:last-child').textContent = `Hover previews ${state.motion ? 'on' : 'off'}`;
    $('#motion-toggle').setAttribute('aria-label', `Hover previews ${state.motion ? 'on' : 'off'}`);
  }
  $('#customize-form').addEventListener('submit', (e) => e.preventDefault());
  $('#customize-form').addEventListener('input', (e) => {
    if (e.target.type === 'color') {
      state.accent = e.target.value;
      $$('.color-swatch').forEach((b) => {
        b.classList.remove('selected');
        if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', 'false');
      });
      $('.custom-color').classList.add('selected');
    }
    if (e.target.id === 'aspect-input') configureCanvas();
    updatePrompt();
    drawFrame();
    changedDraft();
  });
  $('.detail-panel').addEventListener('click', (e) => {
    const color = e.target.closest('[data-color]');
    if (color) {
      state.accent = color.dataset.color;
      $$('.color-swatch').forEach((b) => {
        b.classList.toggle('selected', b === color);
        if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', b === color);
      });
      updatePrompt();
      drawFrame();
      changedDraft();
    }
    const agent = e.target.closest('[data-agent]');
    if (agent) {
      state.agent = agent.dataset.agent;
      $$('[data-agent]').forEach((b) => {
        b.classList.toggle('selected', b === agent);
        b.setAttribute('aria-pressed', b === agent);
      });
      updatePrompt();
      changedDraft();
    }
  });
  $('#reset-customization').addEventListener('click', () => {
    if (!state.active) return;
    const previous = {
      id: state.active.id,
      value: { ...settings(), prompt: $('#prompt-preview').value, promptEdited },
    };
    openTemplate(state.active.id, false, originalSettings(state.active));
    rememberDraft();
    undoDraft = previous;
    draftStatus(
      draftStorageAvailable ? 'Original template restored.' : 'Original restored for this visit.',
    );
    $('#undo-customization').focus({ preventScroll: true });
  });
  $('#undo-customization').addEventListener('click', () => {
    if (!undoDraft) return;
    const previous = undoDraft;
    openTemplate(previous.id, false, previous.value);
    rememberDraft();
    draftStatus(
      draftStorageAvailable
        ? 'Your customization is restored.'
        : 'Your customization is restored for this visit.',
    );
    $('#reset-customization').focus({ preventScroll: true });
  });
  $('#save-detail').addEventListener('click', () => {
    if (state.active) toggleSaved(state.active.id);
  });
  $('#timeline-play').addEventListener('click', () => setPlaying(!state.playing));
  $('#preview-play').addEventListener('click', () => setPlaying(!state.playing));
  $('#preview-retry').addEventListener('click', () => {
    if (state.active) preparePreview(state.active);
  });
  $('#restart-preview').addEventListener('click', () => {
    state.time = 0;
    drawFrame();
  });
  function seekTime(seconds) {
    if (!state.active) return;
    state.time = Math.max(
      0,
      Math.min(Math.max(0, state.active.duration - 1 / (state.active.fps || 30)), Number(seconds) || 0),
    );
    setPlaying(false);
    drawFrame();
    return state.time;
  }
  $('#timeline').addEventListener('input', (e) => seekTime(e.target.value));
  $('#copy-prompt').addEventListener('click', async () => {
    const value = $('#prompt-preview').value,
      agent = state.agent,
      templateId = state.active?.id,
      request = previewRequest,
      revision = ++promptCopyRevision,
      configuration = JSON.stringify(settings()),
      focus = document.activeElement;
    const current = () =>
      dialog.open &&
      state.active?.id === templateId &&
      previewRequest === request &&
      promptCopyRevision === revision &&
      $('#prompt-preview').value === value &&
      state.agent === agent &&
      JSON.stringify(settings()) === configuration &&
      document.activeElement === focus;
    try {
      await navigator.clipboard.writeText(value);
      if (current()) notify(`Creative brief copied. Take it to ${agent}.`);
    } catch {
      if (!current()) return;
      const field = $('#prompt-preview');
      field.closest('details').open = true;
      field.focus();
      field.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {}
      notify(copied ? 'Creative brief copied.' : 'Select and copy the brief below.');
    }
  });
  $('#prompt-preview').addEventListener('input', () => {
    promptEdited = true;
    $('#brief-edit-note').hidden = false;
    $('#refresh-brief').hidden = false;
    changedDraft();
  });
  $('#refresh-brief').addEventListener('click', () => {
    updatePrompt(true);
    changedDraft();
    notify('Brief refreshed with your current settings.');
  });
  $('#download-kit').addEventListener('click', async () => {
    if (!state.active) return;
    const button = $('#download-kit'),
      template = state.active,
      options = { ...settings(), prompt: $('#prompt-preview').value },
      label = button.innerHTML;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Preparing source kit…';
    try {
      if (!window.FramekitBundles || !window.FramekitMotion) throw new Error('Source kit unavailable');
      await window.FramekitBundles.download(template, options);
      notify('Source kit downloaded.');
    } catch (err) {
      console.error(err);
      notify('The kit couldn’t download. Please try again.');
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.innerHTML = label;
    }
  });
  function focusLibrarySearch() {
    closeWebsiteMenu();
    window.FramekitFilters?.closeAll({ immediate: true });
    if (window.FramekitLanding?.active) {
      history.pushState(null, '', '#library');
      routeFromHash();
    }
    const input = searchFields[state.surface]?.querySelector('input');
    input?.focus({ preventScroll: true });
    input?.select();
  }
  $('#welcome-search').addEventListener('click', focusLibrarySearch);
  document.addEventListener('keydown', (e) => {
    if (
      (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
      !document.querySelector('dialog[open]') &&
      !e.target.closest('input,textarea,select,[contenteditable]')
    ) {
      e.preventDefault();
      focusLibrarySearch();
      return;
    }
    if (
      e.code === 'Space' &&
      dialog.open &&
      !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'SUMMARY', 'A'].includes(e.target.tagName)
    ) {
      e.preventDefault();
      setPlaying(!state.playing);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopCard(activeCard);
      rememberDraft();
    }
    state.lastTime = performance.now();
  });
  window.addEventListener('pagehide', rememberDraft);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#website-menu').hidden) {
      closeWebsiteMenu();
      $('.website-menu-toggle').focus();
    }
  });
  matchMedia('(min-width:1101px)').addEventListener('change', (e) => {
    if (e.matches) closeWebsiteMenu();
  });
  reduceMedia.addEventListener('change', (e) => {
    if (e.matches) {
      state.motion = false;
      stopCard(activeCard);
      if (dialog.open) setPlaying(false);
      updateMotionToggle();
    }
  });
  function invalidTemplateLink() {
    if (dialog.open) closeTemplate();
    history.replaceState(null, '', '#originals');
    setView('all', false, 'films');
    notify('This template link is unavailable. Choose a starting point from Originals.');
  }
  function openSharedTemplate() {
    try {
      const [id, query] = location.hash.slice(10).split('?');
      const params = new URLSearchParams(query);
      if (
        !openTemplate(
          decodeURIComponent(id),
          true,
          query
            ? {
                product: params.has('brand') ? params.get('brand') : undefined,
                tagline: params.has('message') ? params.get('message') : undefined,
                accent: params.get('accent'),
                aspect: params.get('aspect'),
                agent: params.get('agent'),
              }
            : null,
        )
      )
        invalidTemplateLink();
    } catch {
      invalidTemplateLink();
    }
  }
  function routeFromHash() {
    if (suppressHash) return;
    const hash = location.hash;
    if (hash === '#main') return;
    if ($('#info-dialog').open) $('#info-dialog').close();
    if (window.FramekitLanding?.isLandingHash(hash)) {
      if (dialog.open) closeTemplate();
      window.FramekitInteractions?.setActive(false);
      stopCard(activeCard);
      window.FramekitExplore?.setSurface(state.surface, false);
      window.FramekitLanding.setActive(true);
      return;
    }
    if (window.FramekitLanding?.active) {
      setSurface(state.surface);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (hash.startsWith('#template/')) {
      openSharedTemplate();
      return;
    }
    if (dialog.open) closeTemplate();
    if (['#saved', '#saved/originals'].includes(hash)) {
      if (!state.savedMode) setSavedView(false);
    } else if (hash === '#interactions') {
      if (state.surface !== 'interactions' || state.savedMode) browseSection('interactions', false);
    } else {
      const view = hash === '#collections' ? 'collections' : 'all',
        scope = hash === '#originals/all' ? 'all' : 'films';
      if (state.surface !== 'templates' || state.view !== view || state.originalScope !== scope)
        setView(view, false, scope);
      else setSurface('templates');
    }
  }
  window.addEventListener('hashchange', routeFromHash);
  window.FramekitApp = {
    getExploreCandidates,
    refreshLibrary: renderLibrary,
    openTemplate,
    getSettings: settings,
    seek: seekTime,
    notify,
  };
  hydrateIcons();
  $('#category-tabs').innerHTML = categories
    .map(
      (name, i) =>
        `<button class="category-tab${i === 0 ? ' active' : ''}" data-category="${esc(name)}" aria-pressed="${i === 0}">${icon(categoryIcons[i])}${{ 'All templates': 'All', 'App promos': 'Apps', 'Product launches': 'Products', 'Social ads': 'Social', 'Logo reveals': 'Logos', 'Website showcases': 'Websites' }[name] || name}</button>`,
    )
    .join('');
  $('#collection-grid').innerHTML = collections
    .map((c) => {
      const selection = templates.filter((t) =>
        c.ids ? c.ids.includes(t.id) : c.categories.includes(t.category),
      );
      return `<button class="collection-tile" data-collection="${c.id}"><span>${c.number}</span><b>↗</b><div class="collection-art" aria-hidden="true">${selection
        .slice(0, 3)
        .map(
          (t) =>
            `<img src="${esc(mediaURL(t.poster.replace(/\.jpg$/, '.webp')))}" alt="" loading="lazy" width="192" height="108">`,
        )
        .join(
          '',
        )}</div><h3>${c.name}</h3><p>${c.subtitle}</p><span class="collection-count">${selection.length} original templates</span></button>`;
    })
    .join('');
  updateSaved();
  updateMotionToggle();
  renderLibrary();
  $('#motion-total').textContent = templates.filter((t) => t.collection === 'Films').length;
  $('#original-total').textContent = `${templates.length} editable templates ↗`;
  if (location.hash.startsWith('#template/')) setView('all', false, 'films');
  routeFromHash();
  if (!templates.length) notify('The template library is loading. Please refresh in a moment.');
})();
