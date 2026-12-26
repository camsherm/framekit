/* Keep the executable studies off the initial gallery's download path. */
(() => {
  'use strict';
  window.FRAMEKIT_INTERACTIONS = [
    {
      id: 'stack',
      title: 'A little stack magic',
      name: 'A little stack magic',
      description: 'One card, a whole new perspective. Swipe the card or use Next',
      category: 'Cards',
      tags: ['Card stack', 'Cards', 'Swipe', 'Drag', 'Spring'],
      exploreTags: ['Card stack', 'Cards', 'Swipe', 'Drag', 'Spring', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'sheet',
      title: 'Just one more detail',
      name: 'Just one more detail',
      description: 'A sheet that follows your hand. Drag the handle; tap to expand',
      category: 'Sheets',
      tags: ['Sheets', 'Drag', 'Spring', 'Morph'],
      exploreTags: ['Sheets', 'Drag', 'Spring', 'Morph', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'tabs',
      title: 'Everything in its place',
      name: 'Everything in its place',
      description: 'A selection that keeps its momentum. Choose a different view',
      category: 'Navigation',
      tags: ['Navigation', 'Tap', 'Buttons', 'Spring'],
      exploreTags: ['Navigation', 'Tap', 'Buttons', 'Spring', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'player',
      title: 'A song, a whole moment',
      name: 'A song, a whole moment',
      description: 'From a mini player to center stage. Open the mini player; try play/pause',
      category: 'Audio',
      tags: ['Audio', 'Morph', 'Tap', 'Cards'],
      exploreTags: ['Audio', 'Morph', 'Tap', 'Cards', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'ticket',
      title: 'Worth sliding for',
      name: 'Worth sliding for',
      description: 'A ticket that follows every little change. Slide to choose your crew size',
      category: 'Sliders',
      tags: ['Sliders', 'Drag', 'Cards', 'Data'],
      exploreTags: ['Sliders', 'Drag', 'Cards', 'Data', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'theme',
      title: 'A different kind of day',
      name: 'A different kind of day',
      description: 'A circular reveal between two moods. Toggle between day and night',
      category: 'Theme',
      tags: ['Tap', 'Buttons', 'Reveal', 'Minimal'],
      exploreTags: ['Tap', 'Buttons', 'Reveal', 'Minimal', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'archive',
      title: 'Out of your way',
      name: 'Out of your way',
      description: 'Swipe, confirm, bring it right back. Swipe left or tap Archive',
      category: 'Cards',
      tags: ['Cards', 'Swipe', 'Drag', 'Feedback'],
      exploreTags: ['Cards', 'Swipe', 'Drag', 'Feedback', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'success',
      title: 'Make a little celebration',
      name: 'Make a little celebration',
      description: 'A satisfying finish, every single time. Complete the task to celebrate',
      category: 'Feedback',
      tags: ['Feedback', 'Particles', 'Tap', 'Buttons'],
      exploreTags: ['Feedback', 'Particles', 'Tap', 'Buttons', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'dock',
      title: 'Right where you need it',
      name: 'Right where you need it',
      description: 'A dock that makes room for your cursor. Move across the dock; tap an app',
      category: 'Navigation',
      tags: ['Navigation', 'Hover', 'Spring', 'Buttons'],
      exploreTags: ['Navigation', 'Hover', 'Spring', 'Buttons', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'hold',
      title: 'A moment to commit',
      name: 'A moment to commit',
      description: 'Hold, fill, release. Deliberately. Hold the button or use Space / Enter',
      category: 'Buttons',
      tags: ['Buttons', 'Hold', 'Feedback', 'Spring'],
      exploreTags: ['Buttons', 'Hold', 'Feedback', 'Spring', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'pin',
      title: 'A reassuring little check',
      name: 'A reassuring little check',
      description: 'Digits arrive. A small moment of delight. Enter any four digits',
      category: 'Inputs',
      tags: ['Inputs', 'Type', 'Feedback', 'Onboarding'],
      exploreTags: ['Inputs', 'Type', 'Feedback', 'Onboarding', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'flip',
      title: 'The other side of good',
      name: 'The other side of good',
      description: 'A pass that turns with real depth. Flip the pass to see the other side',
      category: 'Cards',
      tags: ['Cards', 'Flip', 'Tap', '3D', 'Spin'],
      exploreTags: ['Cards', 'Flip', 'Tap', '3D', 'Spin', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'refresh',
      title: 'A fresh start, on pull',
      name: 'A fresh start, on pull',
      description: 'A familiar gesture, with a little personality. Pull the list down or tap Refresh',
      category: 'Feedback',
      tags: ['Drag', 'Feedback', 'Spring', 'Minimal'],
      exploreTags: ['Drag', 'Feedback', 'Spring', 'Minimal', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'search',
      title: 'A search with some space',
      name: 'A search with some space',
      description: 'A compact field that opens possibilities. Search the list of places',
      category: 'Inputs',
      tags: ['Inputs', 'Type', 'Morph', 'Navigation'],
      exploreTags: ['Inputs', 'Type', 'Morph', 'Navigation', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'progress',
      title: 'A little more every day',
      name: 'A little more every day',
      description: 'Progress that feels good to make. Add a little progress to your day',
      category: 'Data',
      tags: ['Data', 'Feedback', 'Tap', 'Spring'],
      exploreTags: ['Data', 'Feedback', 'Tap', 'Spring', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'wave',
      title: 'Find your favorite second',
      name: 'Find your favorite second',
      description: 'A waveform made for wandering. Scrub through the waveform',
      category: 'Audio',
      tags: ['Audio', 'Sliders', 'Drag', 'Data'],
      exploreTags: ['Audio', 'Sliders', 'Drag', 'Data', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'glass',
      title: 'A little shift in focus',
      name: 'A little shift in focus',
      description:
        'A glass lens that moves with your attention. Slide the glass lens across the artwork',
      category: 'Sliders',
      tags: ['Liquid glass', 'Sliders', 'Drag', 'Morph'],
      exploreTags: ['Liquid glass', 'Sliders', 'Drag', 'Morph', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'scroll',
      title: 'A story that stays with you',
      name: 'A story that stays with you',
      description:
        'One chapter makes room for the next. Scroll inside the cards, or focus them and use Page Down',
      category: 'Galleries',
      tags: ['Scroll', 'Cards', 'Reveal', 'Minimal'],
      exploreTags: ['Scroll', 'Cards', 'Reveal', 'Minimal', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'carousel',
      title: 'A few things worth turning',
      name: 'A few things worth turning',
      description:
        'A carousel with a little extra dimension. Swipe the cards or use the previous and next buttons',
      category: 'Galleries',
      tags: ['Carousel', 'Swipe', 'Drag', '3D', 'Spin', 'Cards'],
      exploreTags: ['Carousel', 'Swipe', 'Drag', '3D', 'Spin', 'Cards', 'Devices'],
      aspect: 0.5625,
    },
    {
      id: 'type',
      title: 'Let the letters do the talking',
      name: 'Let the letters do the talking',
      description:
        'A tiny type specimen with plenty of personality. Try a different word or change the type weight',
      category: 'Typography',
      tags: ['Typography', 'Type', 'Sliders', 'Reveal', 'Tap'],
      exploreTags: ['Typography', 'Type', 'Sliders', 'Reveal', 'Tap', 'Devices'],
      aspect: 0.5625,
    },
  ];
  const searchField = document.createElement('label');
  searchField.className = 'search-field';
  searchField.innerHTML =
    '<span aria-hidden="true">⌕</span><input id="study-search" type="search" placeholder="Search interactions" aria-label="Search interactions">';
  const filterButton = document.createElement('button');
  filterButton.type = 'button';
  filterButton.className = 'study-filter-toggle';
  filterButton.setAttribute('aria-label', 'Filters');
  filterButton.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></svg><span>Filters</span>';
  filterButton.addEventListener('click', () => document.querySelector('[data-explore-atlas]').click());
  window.FramekitInteractionControls = { searchField, filterButton };
  let active = false,
    pending = null;
  const mount = document.getElementById('interactions');
  function load() {
    if (pending) return pending;
    mount.innerHTML = '<p class="interaction-credit" role="status">Preparing a little room to play…</p>';
    pending = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = window.FramekitMedia ? window.FramekitMedia('interactions.js') : 'interactions.js';
      s.onload = () => {
        if (window.FramekitInteractions === api) {
          pending = null;
          reject(Error('Studies unavailable'));
          return;
        }
        window.FramekitInteractions.setActive(active);
        window.FramekitExplore?.refresh();
        resolve();
      };
      s.onerror = () => {
        s.remove();
        pending = null;
        reject(Error('Studies unavailable'));
      };
      document.head.append(s);
    });
    pending.catch(() => {
      mount.innerHTML =
        '<div class="interaction-empty"><h3>A moment, please.</h3><p>The studies couldn’t load.</p><button type="button" data-study-retry>Try again</button></div>';
      mount.querySelector('[data-study-retry]').addEventListener('click', load);
    });
    return pending;
  }
  const api = {
    prepare: () => load().then(() => window.FramekitInteractions),
    searchField,
    filterButton,
    refresh() {},
    setActive(value) {
      active = value;
      mount.hidden = !value;
      if (value) load();
    },
    focusSearch() {
      if (active) searchField.querySelector('input').focus();
    },
  };
  window.FramekitInteractions = api;
})();
