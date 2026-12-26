/* Framekit's template browser. Original UI; shared links contain preview settings only. */
(() => {
  'use strict';
  const dialog = document.getElementById('template-dialog');
  if (!dialog) return;
  const $ = (selector, root = dialog) => root.querySelector(selector);
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (character) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character],
    );
  const icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{ left: '<path d="m14 6-6 6 6 6"/>', right: '<path d="m10 6 6 6-6 6"/>', link: '<path d="m10 13 4-4M8 15l-1.5 1.5a3.5 3.5 0 0 1-5-5L6 7a3.5 3.5 0 0 1 5 0m2 10a3.5 3.5 0 0 0 5 0l4.5-4.5a3.5 3.5 0 0 0-5-5L16 9"/>', check: '<path d="m5 12 4 4L19 6"/>', arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>', image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m21 15-5-5L5 21"/>', file: '<path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h5"/>' }[name] || ''}</svg>`;
  const time = (seconds) => `${Number((Number(seconds) || 0).toFixed(2))}s`;
  let active = null;
  let templates = window.FRAMEKIT_TEMPLATES || [];
  let copyReset,
    workspaceVersion = 0,
    shareVersion = 0;
  let frameVersion = 0,
    framePending = false;
  const frameURLs = new Map();

  const toolbar = document.createElement('div');
  toolbar.className = 'detail-browsebar';
  toolbar.innerHTML = `<div class="detail-location"><span>Original template</span><span class="detail-position"></span></div><div class="detail-browser-actions"><div class="detail-stepper" role="group" aria-label="Browse templates"><button type="button" class="detail-icon-control" data-detail-step="-1" aria-label="Previous template" title="Previous template (←)">${icon('left')}</button><button type="button" class="detail-icon-control" data-detail-step="1" aria-label="Next template" title="Next template (→)">${icon('right')}</button></div><button type="button" class="detail-share" id="detail-save-frame" aria-label="Save current frame as PNG" title="Download this personalized frame as PNG">${icon('image')}<span>Save frame</span></button><button type="button" class="detail-share" id="detail-share-preview" title="Copy a link with your brand, message, color, and format">${icon('link')}<span>Copy link</span></button></div>`;
  $('.timeline-row').after(toolbar);

  const status = document.createElement('p');
  status.className = 'detail-action-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  toolbar.after(status);

  const related = document.createElement('section');
  related.className = 'detail-related';
  related.setAttribute('aria-labelledby', 'detail-related-title');
  $('.detail-layout').after(related);

  const source = $('.included-box');
  if (source) {
    source.classList.add('detail-kit-box');
    source.innerHTML = `<details class="detail-kit-inspector"><summary><span>${icon('file')}<span><strong>Inside the source kit</strong><span>Source, brief, and export script.</span></span></span><b aria-hidden="true">+</b></summary><div class="detail-kit-contents"><dl><div><dt>index.html</dt><dd>Your editable animation, ready to preview.</dd></div><div><dt>PROMPT.md</dt><dd>Your creative brief, including your edits.</dd></div><div><dt>AGENT.md</dt><dd>Instructions for Claude or Codex.</dd></div><div><dt>template.json</dt><dd>Your settings and scene timing.</dd></div><div><dt>render.mjs</dt><dd>The script for exporting an MP4.</dd></div><div><dt>README.md</dt><dd>Setup and export instructions.</dd></div><div><dt>LICENSE.txt</dt><dd>MIT license and dependency notices.</dd></div></dl><p>Open the HTML to preview. MP4 export uses Node.js, Playwright, and FFmpeg.</p></div></details>`;
    const narrow = matchMedia('(max-width:620px)');
    const placeKit = () => $(narrow.matches ? '.detail-panel' : '.detail-preview-column').append(source);
    narrow.addEventListener('change', placeKit);
    placeKit();
  }

  function fitWorkspace() {
    if (!dialog.open) return;
    const ratio = (window.FramekitApp?.getSettings?.().aspect || '16:9').split(':').map(Number);
    const height = Math.max(260, (Number(window.innerHeight) || 900) - 200);
    dialog.style.setProperty(
      '--viewer-width',
      Math.round(Math.min(900, (height * ratio[0]) / ratio[1])) + 'px',
    );
  }
  window.addEventListener('resize', fitWorkspace, { passive: true });
  $('#aspect-input').addEventListener('change', fitWorkspace);
  window.addEventListener('framekit:template-open', fitWorkspace);
  fitWorkspace();

  function announce(message) {
    status.textContent = message;
  }

  function frameBusy(busy) {
    framePending = busy;
    const button = $('#detail-save-frame');
    button.disabled = busy;
    button.setAttribute('aria-busy', String(busy));
    button.innerHTML = `${icon('image')}<span>${busy ? 'Saving…' : 'Save frame'}</span>`;
  }
  function cancelFrameExport() {
    frameVersion++;
    frameBusy(false);
  }
  function releaseFrameURL(url) {
    if (!frameURLs.has(url)) return;
    clearTimeout(frameURLs.get(url));
    frameURLs.delete(url);
    URL.revokeObjectURL(url);
  }
  function frameFilename(template, settings, position) {
    const safe = (value) =>
      String(value || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 55)
        .replace(/-+$/g, '');
    const brand = safe(settings.product) || 'framekit',
      id = safe(template.id) || 'original';
    return `${brand}-${id}-frame-${String(Math.round(position * 1000)).padStart(5, '0')}ms.png`;
  }
  function saveFrame() {
    if (!dialog.open || !active || framePending) return;
    const canvas = $('#detail-canvas'),
      timeline = $('#timeline');
    if (timeline?.disabled || $('.detail-canvas-wrap')?.getAttribute('aria-busy') === 'true') {
      announce('Wait for the preview to be ready, then try again.');
      return;
    }
    if (!canvas || typeof canvas.toBlob !== 'function' || !canvas.width || !canvas.height) {
      announce('This browser could not save the frame. Try again or use the source kit.');
      return;
    }
    const template = active,
      openedVersion = workspaceVersion,
      revision = ++frameVersion;
    const settings = { ...(window.FramekitApp?.getSettings?.() || {}) };
    const rawTime = Number(timeline?.value),
      position = Number.isFinite(rawTime) ? Math.max(0, rawTime) : 0;
    const width = canvas.width,
      height = canvas.height;
    const current = () =>
      dialog.open &&
      active?.id === template.id &&
      workspaceVersion === openedVersion &&
      frameVersion === revision &&
      framePending;
    const feedbackVersion = ++shareVersion;
    clearTimeout(copyReset);
    $('#detail-share-preview').innerHTML = `${icon('link')}<span>Copy link</span>`;
    frameBusy(true);
    announce('Preparing PNG…');
    const failed = () => {
      if (!current()) return;
      frameBusy(false);
      if (shareVersion === feedbackVersion)
        announce('The frame could not be saved. Try again or use the source kit.');
    };
    try {
      // Native toBlob snapshots the current bitmap when called; playback and
      // the personalized preview remain untouched while PNG encoding finishes.
      canvas.toBlob((blob) => {
        if (!current()) return;
        if (!blob || !blob.size) {
          failed();
          return;
        }
        let url, link;
        try {
          url = URL.createObjectURL(blob);
          frameURLs.set(url, null);
          link = document.createElement('a');
          link.href = url;
          link.download = frameFilename(template, settings, position);
          document.body.append(link);
          link.click();
          link.remove();
          link = null;
          // Safari may still be consuming the URL after the synthetic click.
          frameURLs.set(
            url,
            setTimeout(() => releaseFrameURL(url), 15000),
          );
          frameBusy(false);
          if (shareVersion === feedbackVersion) announce(`PNG ready · ${width} × ${height}.`);
        } catch {
          link?.remove();
          if (url) releaseFrameURL(url);
          failed();
        }
      }, 'image/png');
    } catch {
      failed();
    }
  }

  function browseTemplates() {
    const supplied = window.FramekitApp?.getBrowseTemplates?.();
    const available = Array.isArray(supplied)
      ? supplied
      : [...document.querySelectorAll('#template-grid [data-template]')]
          .map((card) => templates.find((template) => template.id === card.dataset.template))
          .filter(Boolean);
    return available.some((template) => template.id === active?.id) ? available : templates;
  }

  function stepTemplate(direction) {
    if (!active || !templates.length) return;
    const available = browseTemplates();
    if (available.length < 2) return;
    const index = available.findIndex((template) => template.id === active.id);
    const next = available[(index + direction + available.length) % available.length];
    window.FramekitApp?.openTemplate(next.id);
  }

  function relatedTemplates(template) {
    const tags = new Set(template.tags || []);
    return templates
      .filter((item) => item.id !== template.id)
      .map((item, index) => ({
        item,
        index,
        score:
          (item.collection === 'Films' && template.collection === 'Films' ? 12 : 0) +
          (item.category === template.category ? 8 : 0) +
          (item.tags || []).reduce((sum, tag) => sum + (tags.has(tag) ? 2 : 0), 0),
      }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, 3)
      .map((result) => result.item);
  }

  function paintStoryboard(template) {
    const beats = Array.isArray(template.beats) ? template.beats : [];
    const beatsRoot = $('#detail-beats');
    if (beatsRoot) {
      beatsRoot.classList.add('detail-scene-list');
      beatsRoot.innerHTML = beats
        .map(
          (beat, index) =>
            `<button type="button" class="detail-scene" data-detail-seek="${Number(beat.time) || 0}" aria-label="Preview scene ${index + 1}: ${esc(beat.title)}, at ${esc(time(beat.time))}"><span class="detail-scene-time">${esc(time(beat.time))}<span aria-hidden="true">↗</span></span><strong>${esc(beat.title)}</strong><span class="detail-scene-description">${esc(beat.description)}</span></button>`,
        )
        .join('');
    }
    const heading = $('.beat-header h3');
    if (heading) heading.textContent = 'Scenes';
    const mobile = $('.mobile-storyboard');
    if (mobile) {
      mobile.innerHTML = `<summary><span>${template.duration} sec · 3 formats</span><span>Scenes <b>+</b></span></summary><div class="mobile-scene-list">${beats.map((beat, index) => `<button type="button" class="mobile-scene" data-detail-seek="${Number(beat.time) || 0}"><span>${esc(time(beat.time))}</span><span><strong>${esc(beat.title)}</strong><span>${esc(beat.description)}</span></span>${icon('arrow')}</button>`).join('')}</div>`;
    }
  }

  function opened(detail) {
    if (!detail?.template) return;
    workspaceVersion++;
    shareVersion++;
    cancelFrameExport();
    const switching = Boolean(active);
    active = detail.template;
    templates =
      Array.isArray(detail.templates) && detail.templates.length
        ? detail.templates
        : window.FRAMEKIT_TEMPLATES || [];
    const available = browseTemplates();
    $('.detail-position').textContent =
      `${String(available.findIndex((template) => template.id === active.id) + 1).padStart(2, '0')} / ${String(available.length).padStart(2, '0')}`;
    toolbar
      .querySelectorAll('[data-detail-step]')
      .forEach((button) => (button.disabled = available.length < 2));
    clearTimeout(copyReset);
    $('#detail-share-preview').innerHTML = `${icon('link')}<span>Copy link</span>`;
    status.textContent = switching ? `${active.name}. ${active.category}.` : '';
    paintStoryboard(active);
    related.innerHTML = `<div class="detail-related-heading"><div><span class="section-label"></span><h3 id="detail-related-title">You might also like</h3></div></div><div class="detail-related-grid">${relatedTemplates(
      active,
    )
      .map(
        (template) =>
          `<button type="button" class="detail-related-card" data-detail-related="${esc(template.id)}"><span class="detail-related-image"><img src="${esc(window.FramekitMedia ? window.FramekitMedia(template.poster.replace(/\.jpg$/, '.webp')) : template.poster)}" width="768" height="432" alt="" loading="lazy"><span>${icon('arrow')}</span></span><span class="detail-related-meta"><strong>${esc(template.name)}</strong><span>${esc(template.category)}</span></span></button>`,
      )
      .join('')}</div>`;
  }

  async function copyLink() {
    if (!active) return;
    const copyingTemplate = active.id;
    const openedVersion = workspaceVersion,
      copyVersion = ++shareVersion;
    const current = () =>
      dialog.open &&
      active?.id === copyingTemplate &&
      workspaceVersion === openedVersion &&
      shareVersion === copyVersion;
    clearTimeout(copyReset);
    $('#detail-share-preview').innerHTML = `${icon('link')}<span>Copy link</span>`;
    const settings = window.FramekitApp?.getSettings?.() || {};
    const query = new URLSearchParams();
    query.set('brand', settings.product || $('#product-input').value);
    query.set('message', settings.tagline || $('#tagline-input').value);
    query.set('accent', settings.accent || active.color);
    query.set('aspect', settings.aspect || $('#aspect-input').value);
    query.set('agent', settings.agent || 'Claude');
    const link = new URL(location.href);
    // A preview carries its customization, never unrelated access or tracking data.
    link.search = '';
    link.username = '';
    link.password = '';
    link.hash = `template/${encodeURIComponent(active.id)}?${query.toString()}`;
    let copied = false;
    try {
      await navigator.clipboard.writeText(link.href);
      copied = true;
    } catch {
      if (!current()) return;
      const field = document.createElement('textarea');
      field.value = link.href;
      field.className = 'detail-clipboard-field';
      dialog.append(field);
      field.select();
      try {
        copied = document.execCommand('copy');
      } catch {}
      field.remove();
      $('#detail-share-preview').focus({ preventScroll: true });
    }
    if (!current()) return;
    if (copied) {
      $('#detail-share-preview').innerHTML = `${icon('check')}<span>Link copied</span>`;
      announce(
        'Preview link copied with your brand, message, color, format, and agent. Your edited brief stays in your source kit.',
      );
      clearTimeout(copyReset);
      copyReset = setTimeout(() => {
        if (current()) $('#detail-share-preview').innerHTML = `${icon('link')}<span>Copy link</span>`;
      }, 2400);
    } else announce('The browser could not copy the link. Please try again.');
  }

  function editedShareContext() {
    shareVersion++;
    clearTimeout(copyReset);
    // Blurring a text field fires change between pointerdown and click. Replacing the
    // pressed element at that point would drop the first click on an export button.
    if (framePending) cancelFrameExport();
    const copy = $('#detail-share-preview');
    if (copy.textContent.includes('Link copied')) {
      copy.innerHTML = `${icon('link')}<span>Copy link</span>`;
    }
    status.textContent = '';
  }
  dialog.addEventListener('input', editedShareContext);
  dialog.addEventListener('change', editedShareContext);
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-color],[data-agent]')) {
      editedShareContext();
      return;
    }
    const step = event.target.closest('[data-detail-step]');
    if (step) {
      stepTemplate(Number(step.dataset.detailStep));
      return;
    }
    if (event.target.closest('#detail-share-preview')) {
      copyLink();
      return;
    }
    if (event.target.closest('#detail-save-frame')) {
      saveFrame();
      return;
    }
    const scene = event.target.closest('[data-detail-seek]');
    if (scene) {
      const position = window.FramekitApp?.seek(Number(scene.dataset.detailSeek));
      announce(
        `Preview paused at ${time(position ?? scene.dataset.detailSeek)}. Press play to continue.`,
      );
      dialog.scrollTo({
        top: 0,
        behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
      });
      return;
    }
    const card = event.target.closest('[data-detail-related]');
    if (card) window.FramekitApp?.openTemplate(card.dataset.detailRelated);
  });
  document.addEventListener('keydown', (event) => {
    if (
      !dialog.open ||
      !active ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    if (
      event.target.closest('input,textarea,select,[contenteditable],summary') ||
      document.querySelector('dialog[open]:not(#template-dialog)')
    )
      return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepTemplate(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('close', () => {
    workspaceVersion++;
    shareVersion++;
    cancelFrameExport();
    active = null;
    clearTimeout(copyReset);
    status.textContent = '';
  });
  window.addEventListener('pagehide', () => {
    cancelFrameExport();
    for (const url of [...frameURLs.keys()]) releaseFrameURL(url);
  });
  window.addEventListener('framekit:template-open', (event) => opened(event.detail));

  // app.js may open a directly linked template before this enhancement loads.
  if (dialog.open && location.hash.startsWith('#template/')) {
    let id = '';
    try {
      id = decodeURIComponent(location.hash.slice(10).split('?')[0]);
    } catch {}
    const template = templates.find((item) => item.id === id || item.slug === id);
    if (template) opened({ template, templates });
  }
})();
