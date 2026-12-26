/* One filter control: an anchored desktop popover and a contained phone sheet. */
(() => {
  'use strict';
  const controls = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  const scrim = document.createElement('div');
  scrim.className = 'filter-sheet-scrim';
  scrim.hidden = true;
  scrim.setAttribute('aria-hidden', 'true');
  document.body.append(scrim);
  function attach(button, panel) {
    let open = false,
      sheet = false,
      revision = 0,
      animation = null,
      blocked = [];
    panel.classList.add('browse-filter-popover');
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Filters');
    const heading = document.createElement('div');
    heading.className = 'filter-popover-heading';
    const label = document.createElement('strong');
    label.textContent = 'Filters';
    const done = document.createElement('button');
    done.type = 'button';
    done.textContent = 'Done';
    done.className = 'filter-popover-done';
    heading.append(label, done);
    panel.prepend(heading);
    function releaseBackground() {
      for (const [element, previous] of blocked) element.inert = previous;
      blocked = [];
      document.body.classList.remove('filters-sheet-open');
      scrim.hidden = true;
    }
    function containBackground() {
      if (blocked.length) return;
      // Preserve each sibling's existing inert state; the panel stays in its
      // gallery so delegated category handlers and saved filter state survive.
      for (let child = panel; child && child !== document.body; child = child.parentElement) {
        const parent = child.parentElement;
        if (!parent) break;
        for (const sibling of parent.children)
          if (sibling !== child && sibling !== scrim) {
            blocked.push([sibling, sibling.inert]);
            sibling.inert = true;
          }
      }
      document.body.classList.add('filters-sheet-open');
      scrim.hidden = false;
    }
    function position() {
      if (!open) return;
      const rect = button.getBoundingClientRect(),
        viewport = window.visualViewport;
      const width = viewport?.width || window.innerWidth,
        height = viewport?.height || window.innerHeight;
      const offsetLeft = viewport?.offsetLeft || 0,
        offsetTop = viewport?.offsetTop || 0;
      const nextSheet = window.innerWidth <= 620;
      const changed = nextSheet !== sheet;
      sheet = nextSheet;
      panel.setAttribute('data-filter-presentation', sheet ? 'sheet' : 'popover');
      panel.setAttribute('role', sheet ? 'dialog' : 'region');
      if (sheet) {
        panel.setAttribute('aria-modal', 'true');
        containBackground();
        panel.style.width = `${Math.max(0, width - 24)}px`;
        panel.style.left = `${offsetLeft + 12}px`;
        panel.style.top = 'auto';
        panel.style.bottom = `${Math.max(12, window.innerHeight - offsetTop - height + 12)}px`;
        panel.style.maxHeight = `${Math.max(80, height - 24)}px`;
        if (changed) done.focus({ preventScroll: true });
      } else {
        panel.removeAttribute('aria-modal');
        releaseBackground();
        const gutter = 24,
          panelWidth = Math.min(panel.id === 'filter-panel' ? 420 : 360, width - gutter * 2);
        const top = Math.max(offsetTop + gutter, Math.min(rect.bottom + 10, offsetTop + height - 120));
        const left = Math.max(
          offsetLeft + gutter,
          Math.min(rect.right - panelWidth, offsetLeft + width - panelWidth - gutter),
        );
        panel.style.width = `${panelWidth}px`;
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
        panel.style.bottom = 'auto';
        panel.style.maxHeight = `${Math.max(80, offsetTop + height - top - gutter)}px`;
      }
    }
    function stopAnimation() {
      animation?.cancel();
      animation = null;
    }
    function close({ restoreFocus = false, immediate = false } = {}) {
      if (!open && panel.hidden) return;
      open = false;
      const current = ++revision;
      stopAnimation();
      if (active === api) active = null;
      button.setAttribute('aria-expanded', 'false');
      panel.inert = true;
      panel.setAttribute('aria-hidden', 'true');
      releaseBackground();
      if (restoreFocus) button.focus({ preventScroll: true });
      const finish = () => {
        if (current === revision && !open) {
          panel.hidden = true;
          stopAnimation();
        }
      };
      if (immediate || reduced.matches || !panel.animate) {
        finish();
        return;
      }
      animation = panel.animate(
        [
          { opacity: 1, transform: 'translateY(0) scale(1)' },
          {
            opacity: 0,
            transform: sheet ? 'translateY(24px) scale(1)' : 'translateY(-4px) scale(.985)',
          },
        ],
        { duration: 160, easing: 'ease-out', fill: 'both' },
      );
      animation.finished.then(finish, () => {});
    }
    function toggle() {
      if (open) {
        close({ restoreFocus: true });
        return;
      }
      active?.close({ immediate: true });
      const current = ++revision;
      stopAnimation();
      open = true;
      active = api;
      panel.hidden = false;
      panel.inert = false;
      panel.removeAttribute('aria-hidden');
      button.setAttribute('aria-expanded', 'true');
      position();
      if (sheet) done.focus({ preventScroll: true });
      if (!reduced.matches && panel.animate) {
        animation = panel.animate(
          [
            {
              opacity: 0,
              transform: sheet ? 'translateY(30px) scale(1)' : 'translateY(-6px) scale(.975)',
            },
            { opacity: 1, transform: 'translateY(0) scale(1)' },
          ],
          { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
        animation.finished.then(
          () => {
            if (current === revision) animation = null;
          },
          () => {},
        );
      }
    }
    function focusInside(backwards = false) {
      const candidates = [
        ...panel.querySelectorAll('button, input, select, textarea, a[href], [tabindex]'),
      ].filter(
        (element) =>
          !element.disabled &&
          element.tabIndex !== -1 &&
          !element.hidden &&
          !element.closest('[hidden]'),
      );
      const target = backwards ? candidates.at(-1) : candidates[0];
      (target || done).focus({ preventScroll: true });
    }
    function containFocus(event) {
      if (!sheet || event.key !== 'Tab') return;
      const candidates = [
        ...panel.querySelectorAll('button, input, select, textarea, a[href], [tabindex]'),
      ].filter(
        (element) =>
          !element.disabled &&
          element.tabIndex !== -1 &&
          !element.hidden &&
          !element.closest('[hidden]'),
      );
      const first = candidates[0] || done,
        last = candidates.at(-1) || done;
      if (
        (event.shiftKey && document.activeElement === first) ||
        (!event.shiftKey && document.activeElement === last) ||
        !panel.contains(document.activeElement)
      ) {
        event.preventDefault();
        focusInside(event.shiftKey);
      }
    }
    const api = {
      toggle,
      close,
      isOpen: () => open,
      position,
      isSheet: () => sheet,
      focusInside,
      containFocus,
      contains: (target) => panel.contains(target) || button.contains(target),
      containsPanel: (target) => panel.contains(target),
    };
    done.addEventListener('click', () => close({ restoreFocus: true }));
    controls.add(api);
    return api;
  }
  document.addEventListener('pointerdown', (event) => {
    if (!active || active.contains(event.target)) return;
    if (active.isSheet()) {
      event.preventDefault();
      event.stopPropagation();
      active.close({ restoreFocus: true });
    } else active.close();
  });
  document.addEventListener(
    'touchmove',
    (event) => {
      if (active?.isSheet() && !active.containsPanel(event.target)) event.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && active) {
      active.close({ restoreFocus: true });
      event.preventDefault();
    } else active?.containFocus(event);
  });
  document.addEventListener('focusin', (event) => {
    if (active && !active.contains(event.target)) {
      if (active.isSheet()) active.focusInside();
      else active.close();
    }
  });
  window.addEventListener('resize', () => active?.position());
  window.addEventListener('scroll', () => active?.position(), { passive: true, capture: true });
  window.visualViewport?.addEventListener('resize', () => active?.position());
  window.visualViewport?.addEventListener('scroll', () => active?.position());
  reduced.addEventListener('change', () => {
    if (reduced.matches) controls.forEach((control) => control.close({ immediate: true }));
  });
  window.FramekitFilters = {
    attach,
    closeAll: (options) => controls.forEach((control) => control.close(options)),
  };
})();
