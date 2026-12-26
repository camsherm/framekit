/* Original, executable interaction studies. No third-party app recordings or implementation. */
(() => {
  'use strict';
  const studies = [
    {
      id: 'stack',
      title: 'A little stack magic',
      subtitle: 'One card, a whole new perspective.',
      category: 'Cards',
      tags: ['Card stack', 'Cards', 'Swipe', 'Drag', 'Spring'],
      color: '#c6d9b8',
      theme: 'sage',
      hint: 'Swipe the card or use Next',
      body: `<div class="study-kicker">THE WEEKEND EDIT</div><h3>Somewhere<br>slower.</h3><div class="study-deck"><div></div><div></div><button type="button" class="study-postcard" data-action="stack" aria-label="Next destination"><span class="study-landscape"><i></i><i></i><i></i></span><span class="postcard-number">01 / 03</span><strong>Big Sur</strong><small>36.2704° N · 121.8081° W</small></button></div><button class="study-text-button" type="button" data-action="stack">Next destination ↗</button>`,
    },
    {
      id: 'sheet',
      title: 'Just one more detail',
      subtitle: 'A sheet that follows your hand.',
      category: 'Sheets',
      tags: ['Sheets', 'Drag', 'Spring', 'Morph'],
      color: '#d9c9b6',
      theme: 'cream',
      hint: 'Drag the handle; tap to expand',
      body: `<div class="study-kicker">SUNDAY WALKS</div><h3>Take the<br>scenic route.</h3><div class="study-map"><i></i><b>↗</b><span>Riverside trail</span></div><div class="study-sheet"><button type="button" class="study-sheet-handle" data-action="sheet" aria-label="Expand trail details" aria-expanded="false"><i></i></button><div class="study-kicker">A LITTLE FRESH AIR</div><h4>Riverside loop</h4><p>5.2 km · Easy · 65 minutes</p><div class="sheet-extra"><hr><p>Follow the water, find a quieter pace.</p><div class="study-stat-row"><span>Distance<strong>5.2 km</strong></span><span>Elevation<strong>42 m</strong></span></div><button type="button" class="study-primary" data-action="route">Save this walk</button></div></div>`,
    },
    {
      id: 'tabs',
      title: 'Everything in its place',
      subtitle: 'A selection that keeps its momentum.',
      category: 'Navigation',
      tags: ['Navigation', 'Tap', 'Buttons', 'Spring'],
      color: '#d7c7ff',
      theme: 'lilac',
      hint: 'Choose a different view',
      body: `<div class="study-kicker">YOUR LITTLE SPACE</div><h3>Less noise.<br>More clarity.</h3><div class="study-tabs" role="group" aria-label="Dashboard view"><i></i><button type="button" data-action="tab" data-index="0" aria-pressed="true">Day</button><button type="button" data-action="tab" data-index="1" aria-pressed="false">Week</button><button type="button" data-action="tab" data-index="2" aria-pressed="false">Month</button></div><div class="study-tab-content"><span class="study-kicker">TODAY, AT A GLANCE</span><strong class="study-big-number">04</strong><p>A little room for good things.</p><div class="study-bars"><i style="--bar:55%"></i><i style="--bar:80%"></i><i style="--bar:45%"></i><i style="--bar:95%"></i><i style="--bar:67%"></i><i style="--bar:40%"></i><i style="--bar:60%"></i></div></div>`,
    },
    {
      id: 'player',
      title: 'A song, a whole moment',
      subtitle: 'From a mini player to center stage.',
      category: 'Audio',
      tags: ['Audio', 'Morph', 'Tap', 'Cards'],
      color: '#f0a88a',
      theme: 'peach',
      hint: 'Open the mini player; try play/pause',
      body: `<div class="study-kicker">ON REPEAT</div><h3>A softer<br>soundtrack.</h3><div class="study-records"><i></i><i></i><i></i></div><div class="study-music"><button type="button" data-action="player" class="music-expand" aria-label="Expand music player" aria-expanded="false"><span class="album-art">◒</span><span><strong>Blue hour</strong><small>The slow days</small></span><b>⌃</b></button><div class="music-full"><p>A LITTLE SOMETHING TO GET LOST IN.</p><input type="range" min="0" max="180" value="52" aria-label="Song position"><div class="music-time"><span>0:52</span><span>3:00</span></div><button type="button" class="music-play" data-action="play" aria-label="Play animation" aria-pressed="false">▶</button><small>Visual study · no audio track</small></div></div>`,
    },
    {
      id: 'ticket',
      title: 'Worth sliding for',
      subtitle: 'A ticket that follows every little change.',
      category: 'Sliders',
      tags: ['Sliders', 'Drag', 'Cards', 'Data'],
      color: '#e5f28e',
      theme: 'lime',
      hint: 'Slide to choose your crew size',
      body: `<div class="study-kicker">ONE NIGHT ONLY</div><h3>Better<br>together.</h3><div class="study-ticket"><span>THE LISTENING ROOM</span><strong><b data-ticket-people>02</b> tickets</strong><hr><p>Friday, October 30 <small>Doors at 7 PM</small></p><div class="ticket-total"><span>Your total</span><b data-ticket-total>$48</b></div></div><label class="study-range-label">Bring your people <output>2 people</output><input type="range" min="1" max="6" value="2" aria-label="Number of tickets"></label>`,
    },
    {
      id: 'theme',
      title: 'A different kind of day',
      subtitle: 'A circular reveal between two moods.',
      category: 'Theme',
      tags: ['Tap', 'Buttons', 'Reveal', 'Minimal'],
      color: '#c9c6ff',
      theme: 'lilac',
      hint: 'Toggle between day and night',
      body: `<div class="study-kicker">THE DAILY PAUSE</div><h3>A little space<br>to just be.</h3><div class="study-sun"><i></i></div><blockquote>“There is no need<br>to rush the light.”</blockquote><button type="button" class="study-theme-toggle" data-action="theme" aria-label="Switch to night theme" aria-pressed="false">☾ <span>Stay a little later</span></button>`,
    },
    {
      id: 'archive',
      title: 'Out of your way',
      subtitle: 'Swipe, confirm, bring it right back.',
      category: 'Cards',
      tags: ['Cards', 'Swipe', 'Drag', 'Feedback'],
      color: '#c4d5ed',
      theme: 'blue',
      hint: 'Swipe left or tap Archive',
      body: `<div class="study-kicker">A QUIETER INBOX</div><h3>A clean<br>little slate.</h3><div class="study-inbox"><div class="inbox-behind">✓ Archived</div><div class="study-mail"><span class="mail-avatar">S</span><span><strong>Sunday studio</strong><small>Your next good idea</small><p>A few things worth keeping.</p></span><button type="button" data-action="archive" aria-label="Archive Sunday studio email">↙</button></div></div><div class="study-mail-secondary"><b>M</b><span>Monday journal<small>A fresh perspective.</small></span></div><div class="study-mail-secondary"><b>F</b><span>Field notes<small>Something you might like.</small></span></div><button type="button" class="study-text-button archive-undo" data-action="undo-archive" hidden>Undo archive ↶</button>`,
    },
    {
      id: 'success',
      title: 'Make a little celebration',
      subtitle: 'A satisfying finish, every single time.',
      category: 'Feedback',
      tags: ['Feedback', 'Particles', 'Tap', 'Buttons'],
      color: '#e7bb9e',
      theme: 'peach',
      hint: 'Complete the task to celebrate',
      body: `<div class="study-kicker">THE SMALL WINS CLUB</div><h3>One thing.<br>Done well.</h3><div class="study-success-orbit"><span>✓</span><i></i><i></i><i></i></div><p class="study-centered">Give yourself a little credit.</p><button type="button" class="study-primary" data-action="success">Mark complete</button>`,
    },
    {
      id: 'dock',
      title: 'Right where you need it',
      subtitle: 'A dock that makes room for your cursor.',
      category: 'Navigation',
      tags: ['Navigation', 'Hover', 'Spring', 'Buttons'],
      color: '#bfdccf',
      theme: 'sage',
      hint: 'Move across the dock; tap an app',
      body: `<div class="study-kicker">YOUR EVERYDAY TOOLS</div><h3>Good things,<br>within reach.</h3><div class="study-window"><span>● ● ●</span><b>✳</b><strong>Make something.</strong><small>Choose an app below.</small></div><div class="study-dock" role="group" aria-label="App dock"><button type="button" data-action="dock" aria-label="Open Notes">▤</button><button type="button" data-action="dock" aria-label="Open Photos">✿</button><button type="button" data-action="dock" aria-label="Open Music">♫</button><button type="button" data-action="dock" aria-label="Open Settings">⚙</button></div>`,
    },
    {
      id: 'hold',
      title: 'A moment to commit',
      subtitle: 'Hold, fill, release. Deliberately.',
      category: 'Buttons',
      tags: ['Buttons', 'Hold', 'Feedback', 'Spring'],
      color: '#eecca1',
      theme: 'cream',
      hint: 'Hold the button or use Space / Enter',
      body: `<div class="study-kicker">MAKE IT INTENTIONAL</div><h3>Some things<br>deserve a beat.</h3><div class="study-hold-icon">↗</div><p class="study-centered">A tiny pause before<br>sending something good.</p><button type="button" class="study-hold" aria-label="Hold to send, or press Enter"><i></i><span>Hold to send</span></button><p class="hold-status" role="status" aria-live="polite"></p>`,
    },
    {
      id: 'pin',
      title: 'A reassuring little check',
      subtitle: 'Digits arrive. A small moment of delight.',
      category: 'Inputs',
      tags: ['Inputs', 'Type', 'Feedback', 'Onboarding'],
      color: '#d2d3f2',
      theme: 'lilac',
      hint: 'Enter any four digits',
      body: `<div class="study-kicker">JUST MAKING SURE</div><h3>Welcome<br>right back.</h3><p class="study-centered">Enter your four-digit demo code.</p><label class="study-pin"><span class="sr-only">Four digit demo code</span><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Four digit demo code" placeholder="· · · ·"></label><div class="pin-result" role="status" aria-live="polite">Your little space is waiting.</div><button type="button" class="study-text-button" data-action="reset-pin">Start over ↶</button>`,
    },
    {
      id: 'flip',
      title: 'The other side of good',
      subtitle: 'A pass that turns with real depth.',
      category: 'Cards',
      tags: ['Cards', 'Flip', 'Tap', '3D', 'Spin'],
      color: '#d7e991',
      theme: 'lime',
      hint: 'Flip the pass to see the other side',
      body: `<div class="study-kicker">A LITTLE ACCESS</div><h3>You're<br>on the list.</h3><button type="button" class="study-pass" data-action="flip" aria-label="Flip membership pass" aria-pressed="false"><span class="pass-front"><span>THE GOOD COMPANY</span><b>g.</b><small>MEMBER NO. 0042</small></span><span class="pass-back"><span>GOOD THINGS AWAIT</span><span class="study-qr"></span><small>A pass to a slower pace.</small></span></button><p class="study-centered">A membership in good company.</p>`,
    },
    {
      id: 'refresh',
      title: 'A fresh start, on pull',
      subtitle: 'A familiar gesture, with a little personality.',
      category: 'Feedback',
      tags: ['Drag', 'Feedback', 'Spring', 'Minimal'],
      color: '#c7d9eb',
      theme: 'blue',
      hint: 'Pull the list down or tap Refresh',
      body: `<div class="study-kicker">YOUR DAILY DISCOVERIES</div><h3>Something<br>new awaits.</h3><button type="button" class="study-refresh" data-action="refresh" aria-label="Refresh discoveries">↻</button><div class="study-feed"><div><b>01</b><span>The art of slowing down<small>4 minute read</small></span></div><div><b>02</b><span>Objects worth keeping<small>6 minute read</small></span></div><div><b>03</b><span>A different perspective<small>3 minute read</small></span></div></div><p class="refresh-status study-centered" role="status" aria-live="polite">Pull for a new perspective.</p>`,
    },
    {
      id: 'search',
      title: 'A search with some space',
      subtitle: 'A compact field that opens possibilities.',
      category: 'Inputs',
      tags: ['Inputs', 'Type', 'Morph', 'Navigation'],
      color: '#d1d7bb',
      theme: 'sage',
      hint: 'Search the list of places',
      body: `<div class="study-kicker">A LITTLE EXPLORING</div><h3>Where to<br>next?</h3><label class="study-search"><span>⌕</span><input type="search" placeholder="Find your somewhere" aria-label="Search places"></label><div class="study-places"><button type="button" data-action="place">Lisbon <span>Portugal ↗</span></button><button type="button" data-action="place">Kyoto <span>Japan ↗</span></button><button type="button" data-action="place">Copenhagen <span>Denmark ↗</span></button><button type="button" data-action="place">Marrakech <span>Morocco ↗</span></button></div><p class="place-status study-centered" role="status" aria-live="polite"></p>`,
    },
    {
      id: 'progress',
      title: 'A little more every day',
      subtitle: 'Progress that feels good to make.',
      category: 'Data',
      tags: ['Data', 'Feedback', 'Tap', 'Spring'],
      color: '#d9bcb6',
      theme: 'peach',
      hint: 'Add a little progress to your day',
      body: `<div class="study-kicker">KEEP YOUR OWN PACE</div><h3>Small steps.<br>Good things.</h3><div class="study-progress"><svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="76"/><circle class="progress-value" cx="90" cy="90" r="76"/></svg><span><b>25</b><small>percent there</small></span></div><button type="button" class="study-primary" data-action="progress">A little more +</button><p class="progress-status study-centered" role="status" aria-live="polite">Every bit counts.</p>`,
    },
    {
      id: 'wave',
      title: 'Find your favorite second',
      subtitle: 'A waveform made for wandering.',
      category: 'Audio',
      tags: ['Audio', 'Sliders', 'Drag', 'Data'],
      color: '#c6bee5',
      theme: 'lilac',
      hint: 'Scrub through the waveform',
      body: `<div class="study-kicker">A MOMENT, CAPTURED</div><h3>Listen a<br>little closer.</h3><div class="study-waveform">${Array.from({ length: 36 }, (_, i) => `<i style="--wave:${18 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.35)) * 75)}%"></i>`).join('')}</div><label class="study-range-label">A note to myself <output>0:18</output><input type="range" min="0" max="60" value="18" aria-label="Voice note position"></label><p class="study-centered">Visual study · no audio track</p>`,
    },
    {
      id: 'glass',
      title: 'A little shift in focus',
      subtitle: 'A glass lens that moves with your attention.',
      category: 'Sliders',
      tags: ['Liquid glass', 'Sliders', 'Drag', 'Morph'],
      color: '#bad9d5',
      theme: 'blue',
      hint: 'Slide the glass lens across the artwork',
      body: `<div class="study-kicker">SEE THINGS DIFFERENTLY</div><h3>A clearer<br>point of view.</h3><div class="study-glass-art"><i></i><i></i><i></i><div class="study-glass-lens"><b>◌</b></div></div><label class="study-range-label">Find your focus <output>50%</output><input type="range" min="0" max="100" value="50" aria-label="Glass lens position"></label><p class="study-centered">A little blur. A different perspective.</p>`,
    },
    {
      id: 'scroll',
      title: 'A story that stays with you',
      subtitle: 'One chapter makes room for the next.',
      category: 'Galleries',
      tags: ['Scroll', 'Cards', 'Reveal', 'Minimal'],
      color: '#dfc9b6',
      theme: 'cream',
      hint: 'Scroll inside the cards, or focus them and use Page Down',
      body: `<div class="study-kicker">NOTES FROM SOMEWHERE</div><h3>A change<br>of scenery.</h3><div class="study-scroll-stack" tabindex="0" role="region" aria-label="Scrollable story cards"><div class="scroll-chapter"><small>01 / FIND A SLOWER PACE</small><div class="chapter-art"></div><strong>The long way home.</strong></div><div class="scroll-chapter"><small>02 / TAKE IT ALL IN</small><div class="chapter-art"></div><strong>Something to remember.</strong></div><div class="scroll-chapter"><small>03 / KEEP A LITTLE SPACE</small><div class="chapter-art"></div><strong>Right here is enough.</strong></div><div class="scroll-end">A little further. A little closer.</div></div><div class="scroll-progress-track"><i></i></div><p class="study-centered scroll-status">Scroll to unfold the story.</p>`,
    },
    {
      id: 'carousel',
      title: 'A few things worth turning',
      subtitle: 'A carousel with a little extra dimension.',
      category: 'Galleries',
      tags: ['Carousel', 'Swipe', 'Drag', '3D', 'Spin', 'Cards'],
      color: '#cec6df',
      theme: 'lilac',
      hint: 'Swipe the cards or use the previous and next buttons',
      body: `<div class="study-kicker">THE OBJECTS EDIT</div><h3>Good form.<br>Great company.</h3><div class="study-carousel"><div><b>◒</b><span>Soft curves</span></div><div><b>✳</b><span>A new angle</span></div><div><b>◍</b><span>Perfectly imperfect</span></div></div><div class="carousel-controls"><button type="button" data-action="carousel-prev" aria-label="Previous object">←</button><span class="carousel-position" aria-live="polite">01 / 03</span><button type="button" data-action="carousel-next" aria-label="Next object">→</button></div>`,
    },
    {
      id: 'type',
      title: 'Let the letters do the talking',
      subtitle: 'A tiny type specimen with plenty of personality.',
      category: 'Typography',
      tags: ['Typography', 'Type', 'Sliders', 'Reveal', 'Tap'],
      color: '#e1d9b9',
      theme: 'cream',
      hint: 'Try a different word or change the type weight',
      body: `<div class="study-kicker">WORDS WITH A LITTLE WEIGHT</div><h3>Say it<br>your way.</h3><div class="study-word"><span>K</span><span>i</span><span>n</span><span>d</span><i>.</i></div><button type="button" class="study-text-button" data-action="type-word">Try another word ↗</button><label class="study-range-label">A little more weight <output>500</output><input type="range" min="300" max="900" step="100" value="500" aria-label="Type weight"></label><p class="study-centered">Every letter carries a little feeling.</p>`,
    },
  ];
  window.FRAMEKIT_INTERACTIONS = studies.map((s) => ({
    ...s,
    name: s.title,
    description: s.subtitle + ' ' + s.hint,
    exploreTags: [...s.tags, 'Devices'],
    aspect: 9 / 16,
  }));
  const esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const mount = document.getElementById('interactions');
  if (!mount) return;
  const phone = (s, live = false) =>
    `<div class="study-device-stage"><div class="study-phone theme-${s.theme}" data-study="${s.id}" ${live ? '' : 'aria-hidden="true" inert'}><div class="study-phone-edge"></div><div class="study-phone-back"><span>✳</span><small>framekit<br>interaction studies</small></div><div class="study-phone-front"><div class="study-status"><span>9:41</span><i></i><span>▰</span></div><div class="study-screen">${s.body}</div><div class="study-home"></div></div></div></div>`;
  mount.innerHTML = `<div class="interactions-heading"><div><span class="explore-eyebrow">SMALL MOMENTS. LOTS OF FEELING.</span><h2>Go on. Give it a try.</h2><p>${studies.length} original interactions, made to be played with.</p></div><span class="interactions-result" role="status" aria-live="polite"></span></div><div class="interactions-grid"></div><div class="interaction-empty" hidden><h3>No little moments here yet.</h3><p>Try a different filter or clear your selections.</p><button type="button" data-studies-reset>Clear filters</button></div><p class="interaction-credit">Original interaction studies by Framekit. Download a study and make it your own.</p>`;
  const { searchField, filterButton } = window.FramekitInteractionControls;
  let active = false,
    query = '',
    current = null,
    dispose = null,
    focusBefore = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = document.createElement('dialog');
  modal.className = 'study-dialog';
  modal.setAttribute('aria-labelledby', 'study-title');
  document.body.append(modal);
  function render() {
    query = searchField.querySelector('input').value;
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean),
      items = window.FRAMEKIT_INTERACTIONS.filter(
        (s) =>
          words.every((w) => [s.title, s.description, ...s.tags].join(' ').toLowerCase().includes(w)) &&
          (!window.FramekitExplore || window.FramekitExplore.matches(s, 'interactions')),
      );
    mount.querySelector('.interactions-grid').innerHTML = items
      .map(
        (s, i) =>
          `<article class="study-card" style="--study-color:${s.color};--study-delay:${(i % 4) * -0.7}s"><div class="study-open">${phone(s)}<button type="button" class="study-open-button" data-open-study="${s.id}" aria-label="Try ${esc(s.title)}"><span class="study-try">Try it live ↗</span></button></div><div class="study-card-caption"><div><span class="study-number">${String(studies.findIndex((x) => x.id === s.id) + 1).padStart(2, '0')} / INTERACTION</span><h3><button type="button" data-open-study="${s.id}">${s.title}</button></h3><p>${s.subtitle}</p></div><button type="button" class="study-spin" data-spin-study aria-label="Rotate ${esc(s.title)} phone">⟳</button></div><div class="study-card-tags">${s.tags
            .slice(0, 3)
            .map((t) => `<span>${t}</span>`)
            .join('')}</div></article>`,
      )
      .join('');
    mount.querySelector('.interaction-empty').hidden = !!items.length;
    mount.querySelector('.interactions-result').textContent = `${items.length} interactions`;
    window.FramekitExplore?.refresh();
    observer.disconnect();
    mount.querySelectorAll('.study-card').forEach((c) => observer.observe(c));
  }
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('study-in-view', e.isIntersecting)),
    { rootMargin: '60px' },
  );
  function brief(s) {
    return `Build an original ${s.category.toLowerCase()} interaction for my project, using the Framekit “${s.title}” study as a starting point.\n\nBehavior: ${s.hint}. ${s.subtitle}\n\nUse my existing design system. Keep state changes real, provide keyboard and touch controls, and honor prefers-reduced-motion. Use purposeful spring easing and keep focus stable.\n\nTags: ${s.tags.join(', ')}\n\nDeliver editable source, integration notes, and verify pointer, keyboard, touch, reset, and reduced-motion behavior. Avoid external services and unnecessary dependencies.`;
  }
  function download(s) {
    const content = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${s.title} — Framekit study</title><style>${window.FramekitStudyStyles || ''}</style><body class="standalone-study"><main><h1>${s.title}</h1><p>${s.hint}</p>${phone(s, true)}<button type="button" id="reset">Reset interaction</button><p>Original Framekit interaction study.</p><details><summary>MIT License</summary><p>${esc(window.FramekitLicense)}</p></details></main><script>const study=${JSON.stringify({ id: s.id, title: s.title, hint: s.hint })};const bind=${bindStudy.toString()};let dispose=bind(document.querySelector('[data-study]'),study);document.querySelector('#reset').addEventListener('click',()=>{dispose();location.reload();});<\/script></body></html>`;
    const u = URL.createObjectURL(new Blob([content], { type: 'text/html;charset=utf-8' })),
      a = document.createElement('a');
    a.href = u;
    a.download = `framekit-${s.id}-interaction.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  function open(id) {
    const s = studies.find((s) => s.id === id);
    if (!s) return;
    dispose?.();
    current = s;
    if (!modal.open) focusBefore = document.activeElement;
    modal.innerHTML = `<button type="button" class="study-modal-close" aria-label="Close interaction">✕</button><div class="study-detail-preview" style="--study-color:${s.color}">${phone(s, true)}<div class="study-rotation"><button type="button" data-detail-spin>⟳ Rotate phone</button><label>Angle <input type="range" min="-35" max="35" value="0" aria-label="Phone viewing angle"></label></div></div><div class="study-detail-copy"><span class="explore-eyebrow">FRAMEKIT / INTERACTION STUDIES</span><h2 id="study-title">${s.title}</h2><p>${s.subtitle}</p><div class="study-card-tags">${s.tags.map((t) => `<span>${t}</span>`).join('')}</div><div class="study-instructions"><span>GO ON, TRY IT</span><p>${s.hint}.</p><small>Touch, pointer, and keyboard friendly.</small></div><button type="button" class="study-primary" data-study-download>Download editable study ↗</button><button type="button" class="study-secondary" data-study-copy>Copy build brief</button><button type="button" class="study-text-button" data-study-reset>Reset interaction ↶</button><p class="study-detail-status" role="status" aria-live="polite"></p><details><summary>What you're getting</summary><p>A standalone HTML interaction, original styles, and editable JavaScript. Runs offline. Use and modify it in your own projects.</p><p>Motion previews are visual studies; music and voice-note examples do not include an audio track.</p></details><details class="study-brief-fallback" hidden><summary>Your build brief</summary><textarea readonly aria-label="Interaction build brief"></textarea></details></div>`;
    if (!modal.open) modal.showModal();
    document.body.classList.add('is-modal-open');
    dispose = bindStudy(modal.querySelector('[data-study]'), s);
    modal.querySelector('.study-modal-close').focus();
  }
  function spin(phone) {
    if (reduced.matches) return;
    phone.getAnimations().forEach((a) => a.cancel());
    phone.animate(
      [
        { transform: 'rotateY(0deg)' },
        { transform: 'rotateY(180deg)', offset: 0.5 },
        { transform: 'rotateY(360deg)' },
      ],
      { duration: 1400, easing: 'cubic-bezier(.25,.7,.2,1)' },
    );
  }
  mount.addEventListener('click', (e) => {
    const openButton = e.target.closest('[data-open-study]');
    if (openButton) open(openButton.dataset.openStudy);
    const rotation = e.target.closest('[data-spin-study]');
    if (rotation) spin(rotation.closest('.study-card').querySelector('.study-phone'));
    if (e.target.closest('[data-studies-reset]')) {
      query = '';
      searchField.querySelector('input').value = '';
      window.FramekitExplore?.clear('interactions');
      render();
    }
  });
  searchField.querySelector('input').addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });
  modal.addEventListener('click', async (e) => {
    if (e.target.closest('.study-modal-close')) modal.close();
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal.close();
    }
    if (e.target.closest('[data-detail-spin]')) spin(modal.querySelector('.study-phone'));
    if (e.target.closest('[data-study-reset]')) {
      const s = current;
      open(s.id);
      modal.querySelector('[data-study-reset]').focus();
    }
    if (e.target.closest('[data-study-download]')) {
      const s = current;
      try {
        await stylesReady;
        if (modal.open && s === current) {
          download(s);
          modal.querySelector('.study-detail-status').textContent =
            'Study downloaded. Open the HTML file to try it offline.';
        }
      } catch {
        if (modal.open && s === current)
          modal.querySelector('.study-detail-status').textContent =
            'Styles could not load. Please refresh before downloading.';
      }
    }
    if (e.target.closest('[data-study-copy]')) {
      const s = current;
      try {
        await navigator.clipboard.writeText(brief(s));
        if (modal.open && current === s)
          modal.querySelector('.study-detail-status').textContent = 'Build brief copied.';
      } catch {
        if (modal.open && current === s) {
          const d = modal.querySelector('.study-brief-fallback');
          d.hidden = false;
          d.open = true;
          const t = d.querySelector('textarea');
          t.value = brief(s);
          t.focus();
          t.select();
        }
      }
    }
  });
  modal.addEventListener('input', (e) => {
    if (e.target.matches('[aria-label="Phone viewing angle"]'))
      modal.querySelector('.study-phone').style.transform = `rotateY(${e.target.value}deg)`;
  });
  modal.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('is-modal-open');
    dispose?.();
    dispose = null;
    current = null;
    if (focusBefore?.isConnected && !focusBefore.closest('[hidden]'))
      focusBefore.focus({ preventScroll: true });
  });
  function bindStudy(root, study) {
    const $ = (s) => root.querySelector(s),
      $$ = (s) => [...root.querySelectorAll(s)];
    let stopped = false,
      index = 0,
      count = 25,
      preventClick = false,
      timers = new Set(),
      clean = [];
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const after = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!stopped) fn();
      }, ms);
      timers.add(id);
      return id;
    };
    const on = (el, event, fn) => {
      if (el) {
        el.addEventListener(event, fn);
        clean.push(() => el.removeEventListener(event, fn));
      }
    };
    const pulse = (el) => {
      if (!media.matches)
        el.animate(
          [
            { opacity: 0.45, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
    };
    function stack() {
      index = (index + 1) % 3;
      const names = ['Big Sur', 'The Highlands', 'Alpine mornings'];
      $('.study-postcard strong').textContent = names[index];
      $('.postcard-number').textContent = `0${index + 1} / 03`;
      $('.study-postcard small').textContent = [
        '36.2704° N · 121.8081° W',
        '57.1200° N · 4.7100° W',
        '46.5800° N · 8.0200° E',
      ][index];
      $('.study-landscape').style.filter = `hue-rotate(${index * 55}deg)`;
      pulse($('.study-postcard'));
    }
    function sheet() {
      const el = $('.study-sheet');
      el.classList.toggle('expanded');
      $('.study-sheet-handle').setAttribute('aria-expanded', el.classList.contains('expanded'));
    }
    function success() {
      const b = $('[data-action="success"]');
      root.classList.toggle('study-completed');
      const yes = root.classList.contains('study-completed');
      b.textContent = yes ? 'Do it again ↶' : 'Mark complete';
      if (yes) {
        for (let i = 0; i < 18; i++) {
          const p = document.createElement('i');
          p.className = 'study-confetti';
          p.style.cssText = `--cx:${Math.cos(i * 2.4) * (60 + i * 3)}px;--cy:${Math.sin(i * 2.4) * (70 + i * 3)}px;--cr:${i * 57}deg;--cc:${['#9d6dff', '#5a9668', '#ebac53', '#ea7861'][i % 4]}`;
          $('.study-success-orbit').append(p);
          after(() => p.remove(), 1000);
        }
      }
    }
    function archive() {
      root.classList.add('mail-archived');
      $('.archive-undo').hidden = false;
    }
    function refresh() {
      const el = $('.study-feed'),
        b = $('.study-refresh');
      if (root.classList.contains('study-refreshing')) return;
      root.classList.add('study-refreshing');
      $('.refresh-status').textContent = 'Finding a fresh perspective…';
      after(() => {
        index++;
        const headlines = [
          ['The art of slowing down', 'Objects worth keeping', 'A different perspective'],
          ['Notes from a quiet morning', 'A place to get lost', 'Good things take time'],
          ['A small daily ritual', 'Somewhere a little greener', 'Something worth a closer look'],
        ][index % 3];
        $$('.study-feed div').forEach(
          (row, i) => (row.querySelector('span').firstChild.textContent = headlines[i]),
        );
        root.classList.remove('study-refreshing');
        $('.refresh-status').textContent = 'All fresh. Pull again for more.';
        pulse(el);
      }, 750);
    }
    on(root, 'click', (e) => {
      if (preventClick) {
        preventClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const b = e.target.closest('[data-action]');
      if (!b) return;
      const a = b.dataset.action;
      if (a === 'stack') stack();
      if (a === 'carousel-prev' || a === 'carousel-next') {
        index = (index + (a === 'carousel-next' ? 1 : 2)) % 3;
        $$('.study-carousel>div').forEach((el, i) =>
          el.style.setProperty('--card-order', (i - index + 3) % 3),
        );
        $('.carousel-position').textContent = `0${index + 1} / 03`;
      }
      if (a === 'type-word') {
        index = (index + 1) % 3;
        const word = ['Kind', 'Clear', 'Bold'][index];
        $('.study-word').innerHTML =
          [...word].map((letter) => `<span>${letter}</span>`).join('') + '<i>.</i>';
        if (!media.matches)
          $$('.study-word span').forEach((el, i) =>
            el.animate(
              [
                { transform: 'translateY(30px) rotateX(60deg)', opacity: 0 },
                { transform: 'translateY(0) rotateX(0)', opacity: 1 },
              ],
              { duration: 550, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
            ),
          );
      }
      if (a === 'sheet') sheet();
      if (a === 'route') {
        b.textContent = b.textContent.includes('Saved') ? 'Save this walk' : 'Saved ✓';
      }
      if (a === 'tab') {
        const n = Number(b.dataset.index);
        $('.study-tabs').style.setProperty('--selected-tab', n);
        $$('[data-action="tab"]').forEach((x, i) => x.setAttribute('aria-pressed', i === n));
        $('.study-tab-content .study-kicker').textContent = [
          'TODAY, AT A GLANCE',
          'THIS WEEK, A LITTLE LIGHTER',
          'A MONTH OF SMALL WINS',
        ][n];
        $('.study-big-number').textContent = ['04', '18', '72'][n];
        $$('.study-bars i').forEach((v, i) =>
          v.style.setProperty('--bar', `${25 + ((i * 19 + n * 31) % 75)}%`),
        );
        pulse($('.study-tab-content'));
      }
      if (a === 'player') {
        root.classList.toggle('player-expanded');
        b.setAttribute('aria-expanded', root.classList.contains('player-expanded'));
      }
      if (a === 'play') {
        const state = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', state);
        b.setAttribute('aria-label', state ? 'Pause animation' : 'Play animation');
        b.textContent = state ? 'Ⅱ' : '▶';
        root.classList.toggle('music-playing', state);
      }
      if (a === 'theme') {
        const front = $('.study-phone-front'),
          old = getComputedStyle(root),
          copy = front.cloneNode(true);
        copy.inert = true;
        copy.setAttribute('aria-hidden', 'true');
        copy.classList.add('study-theme-snapshot');
        for (const key of ['--study-bg', '--study-ink', '--study-accent', '--study-soft'])
          copy.style.setProperty(key, old.getPropertyValue(key));
        copy.style.cssText += ';z-index:20;pointer-events:none;';
        root.classList.toggle('study-night');
        if (!media.matches) {
          root.append(copy);
          const animation = copy.animate(
            [{ clipPath: 'circle(150% at 50% 80%)' }, { clipPath: 'circle(0% at 50% 80%)' }],
            { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' },
          );
          animation.finished.then(
            () => copy.remove(),
            () => copy.remove(),
          );
        }
        const night = root.classList.contains('study-night');
        b.setAttribute('aria-pressed', night);
        b.setAttribute('aria-label', night ? 'Switch to day theme' : 'Switch to night theme');
        b.querySelector('span').textContent = night ? 'Find the morning again' : 'Stay a little later';
      }
      if (a === 'archive') archive();
      if (a === 'undo-archive') {
        root.classList.remove('mail-archived');
        b.hidden = true;
      }
      if (a === 'success') success();
      if (a === 'dock') {
        $('.study-window strong').textContent = b.getAttribute('aria-label').replace('Open ', '');
        $('.study-window b').textContent = b.textContent;
        $('.study-window small').textContent = 'A little space to make it yours.';
        pulse($('.study-window'));
      }
      if (a === 'reset-pin') {
        $('.study-pin input').value = '';
        $('.pin-result').textContent = 'Your little space is waiting.';
        root.classList.remove('pin-complete');
        $('.study-pin input').focus();
      }
      if (a === 'flip') {
        root.classList.toggle('pass-flipped');
        b.setAttribute('aria-pressed', root.classList.contains('pass-flipped'));
      }
      if (a === 'refresh') refresh();
      if (a === 'place') {
        $('.place-status').textContent = `${b.firstChild.textContent.trim()} is on your list. ✓`;
      }
      if (a === 'progress') {
        count = count >= 100 ? 0 : Math.min(100, count + 15);
        $('.study-progress b').textContent = count;
        $('.study-progress').style.setProperty('--progress', count);
        $('.progress-status').textContent =
          count === 100 ? 'Look at you. A whole little win.' : 'Every bit counts.';
        b.textContent = count === 100 ? 'Start a fresh day ↶' : 'A little more +';
      }
    });
    on(root, 'input', (e) => {
      const el = e.target;
      if (el.type === 'range') {
        const val = Number(el.value);
        if (study.id === 'glass') {
          $('.study-glass-lens').style.left = `${8 + val * 0.64}%`;
          $('output').textContent = val + '%';
        }
        if (study.id === 'type') {
          $('.study-word').style.fontWeight = val;
          $('output').textContent = val;
        }
        if (study.id === 'ticket') {
          $('[data-ticket-people]').textContent = String(val).padStart(2, '0');
          $('[data-ticket-total]').textContent = '$' + val * 24;
          $('output').textContent = val === 1 ? '1 person' : val + ' people';
          $('.study-ticket').style.transform = `rotate(${(val - 3.5) * 1.1}deg)`;
        }
        if (study.id === 'wave') {
          $('output').textContent = `${Math.floor(val / 60)}:${String(val % 60).padStart(2, '0')}`;
          $$('.study-waveform i').forEach((b, i) =>
            b.classList.toggle('wave-played', i / 36 <= val / 60),
          );
        }
        if (study.id === 'player')
          $('.music-time span').textContent =
            `${Math.floor(val / 60)}:${String(val % 60).padStart(2, '0')}`;
      }
      if (study.id === 'pin' && el.matches('input')) {
        el.value = el.value.replace(/\D/g, '').slice(0, 4);
        const yes = el.value.length === 4;
        root.classList.toggle('pin-complete', yes);
        $('.pin-result').textContent = yes
          ? 'All good. You’re right where you belong. ✓'
          : 'Your little space is waiting.';
      }
      if (study.id === 'search' && el.matches('input')) {
        const q = el.value.toLowerCase();
        let n = 0;
        $$('.study-places button').forEach((b) => {
          b.hidden = !b.textContent.toLowerCase().includes(q);
          if (!b.hidden) n++;
        });
        $('.place-status').textContent = n ? '' : 'No places found. Try another name.';
      }
    });
    // Pointer gestures always have a button equivalent. Capture keeps cancellation local to the demo.
    function drag(el, moved, finished) {
      let origin = null;
      on(el, 'pointerdown', (e) => {
        if (
          e.button !== 0 ||
          e.target.closest('input') ||
          (e.target.closest('button') && e.target.closest('button') !== el)
        )
          return;
        origin = { x: e.clientX, y: e.clientY };
        el.setPointerCapture(e.pointerId);
      });
      on(el, 'pointermove', (e) => {
        if (origin) moved(e.clientX - origin.x, e.clientY - origin.y);
      });
      on(el, 'pointerup', (e) => {
        if (!origin) return;
        const d = { x: e.clientX - origin.x, y: e.clientY - origin.y };
        origin = null;
        if (Math.abs(d.x) > 12 || Math.abs(d.y) > 12) preventClick = true;
        finished(d);
      });
      on(el, 'pointercancel', () => {
        origin = null;
        el.style.removeProperty('transform');
      });
    }
    if (study.id === 'stack')
      drag(
        $('.study-postcard'),
        (x) => {
          $('.study-postcard').style.transform =
            `translateX(${Math.max(-100, Math.min(100, x))}px) rotate(${x * 0.06}deg)`;
        },
        (d) => {
          $('.study-postcard').style.transform = '';
          if (Math.abs(d.x) > 35) stack();
        },
      );
    if (study.id === 'archive')
      drag(
        $('.study-mail'),
        (x) => {
          $('.study-mail').style.transform = `translateX(${Math.min(0, Math.max(-230, x))}px)`;
        },
        (d) => {
          $('.study-mail').style.transform = '';
          if (d.x < -45) archive();
        },
      );
    if (study.id === 'sheet')
      drag(
        $('.study-sheet-handle'),
        (x, y) => {
          $('.study-sheet').style.transform = `translateY(${Math.max(-50, Math.min(60, y * 0.3))}px)`;
        },
        (d) => {
          $('.study-sheet').style.transform = '';
          if (Math.abs(d.y) > 20) {
            const yes = d.y < 0;
            $('.study-sheet').classList.toggle('expanded', yes);
            $('.study-sheet-handle').setAttribute('aria-expanded', yes);
          }
        },
      );
    if (study.id === 'refresh')
      drag(
        $('.study-feed'),
        (x, y) => {
          $('.study-feed').style.transform = `translateY(${Math.max(0, Math.min(60, y * 0.4))}px)`;
        },
        (d) => {
          $('.study-feed').style.transform = '';
          if (d.y > 45) refresh();
        },
      );
    if (study.id === 'scroll')
      on($('.study-scroll-stack'), 'scroll', () => {
        const el = $('.study-scroll-stack'),
          n = Math.round((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100);
        $('.scroll-progress-track i').style.width = n + '%';
        $('.scroll-status').textContent =
          n > 95 ? 'A good place to pause.' : `${n}% of the story, so far.`;
      });
    if (study.id === 'carousel') {
      $$('.study-carousel>div').forEach((el, i) => el.style.setProperty('--card-order', i));
      drag(
        $('.study-carousel'),
        (x) => {
          $('.study-carousel').style.transform =
            `translateX(${Math.max(-25, Math.min(25, x * 0.15))}px)`;
        },
        (d) => {
          $('.study-carousel').style.transform = '';
          if (Math.abs(d.x) > 25) {
            index = (index + (d.x < 0 ? 1 : 2)) % 3;
            $$('.study-carousel>div').forEach((el, i) =>
              el.style.setProperty('--card-order', (i - index + 3) % 3),
            );
            $('.carousel-position').textContent = `0${index + 1} / 03`;
          }
        },
      );
    }
    if (study.id === 'dock')
      $$('.study-dock button').forEach((b, i) =>
        on(b, 'pointerenter', () => {
          $$('.study-dock button').forEach((v, j) =>
            v.style.setProperty('--dock-scale', j === i ? 1.4 : Math.abs(i - j) === 1 ? 1.15 : 1),
          );
        }),
      );
    if (study.id === 'dock')
      on($('.study-dock'), 'pointerleave', () =>
        $$('.study-dock button').forEach((v) => v.style.setProperty('--dock-scale', 1)),
      );
    if (study.id === 'hold') {
      const b = $('.study-hold');
      let token = null,
        held = false;
      const finish = () => {
        token = null;
        held = false;
        root.classList.remove('holding');
        root.classList.add('hold-complete');
        b.querySelector('span').textContent = 'Sent. A little good, delivered. ✓';
        $('.hold-status').textContent = 'All sent. Reset to try again.';
      };
      const begin = (e) => {
        if (held || root.classList.contains('hold-complete')) return;
        held = true;
        root.classList.add('holding');
        token = after(finish, 900);
        if (e?.pointerId !== undefined) b.setPointerCapture(e.pointerId);
      };
      const cancel = () => {
        if (token) {
          clearTimeout(token);
          timers.delete(token);
        }
        token = null;
        held = false;
        root.classList.remove('holding');
      };
      on(b, 'pointerdown', begin);
      on(b, 'pointerup', cancel);
      on(b, 'pointercancel', cancel);
      on(b, 'blur', cancel);
      on(b, 'keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          finish();
        }
        if (e.code === 'Space') {
          e.preventDefault();
          begin();
        }
      });
      on(b, 'keyup', (e) => {
        if (e.code === 'Space') cancel();
      });
    }
    return () => {
      stopped = true;
      timers.forEach(clearTimeout);
      timers.clear();
      clean.forEach((fn) => fn());
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    };
  }
  window.FramekitInteractions = {
    mountPreview(node, id) {
      const s = studies.find((s) => s.id === id);
      if (!s) return () => {};
      node.innerHTML = phone(s, true);
      return bindStudy(node.querySelector('[data-study]'), s);
    },
    getFilterCandidates() {
      const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      return window.FRAMEKIT_INTERACTIONS.filter((s) =>
        words.every((w) => [s.title, s.description, ...s.tags].join(' ').toLowerCase().includes(w)),
      );
    },
    refresh: render,
    setActive(value) {
      active = value;
      mount.hidden = !value;
      if (!value && modal.open) modal.close();
    },
    focusSearch() {
      if (active) searchField.querySelector('input').focus();
    },
    searchField,
    filterButton,
  };
  // Shared styles are fetched only when preparing an explicit offline download.
  const stylesReady = fetch(
    window.FramekitMedia ? window.FramekitMedia('interactions.css') : 'interactions.css',
  )
    .then((r) => {
      if (!r.ok) throw Error('Styles unavailable');
      return r.text();
    })
    .then((css) => {
      window.FramekitStudyStyles = css;
    });
  stylesReady.catch(() => {});
  render();
})();
