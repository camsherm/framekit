/* Original screen studies, presented in a detailed titanium-style device frame. */
(() => {
  const themes = {
    AI: 'ai',
    '3D': '3d',
    'Liquid glass': 'glass',
    'Card stack': 'cards',
    Typography: 'type',
    Spring: 'spring',
    Scroll: 'scroll',
    Navigation: 'navigation',
    Devices: '3d',
    Audio: 'audio',
    Morph: 'morph',
    Sheets: 'sheet',
    Maps: 'sheet',
    Data: 'data',
    Cards: 'cards',
    Carousel: 'cards',
    Photography: 'scroll',
    Portrait: 'glass',
    Landscape: 'scroll',
    Square: 'type',
    Inputs: 'ai',
    Type: 'type',
    Glow: 'glass',
    Particles: '3d',
    Spin: '3d',
    Reveal: 'morph',
    Minimal: 'navigation',
    Feedback: 'spring',
    Buttons: 'spring',
    Sliders: 'data',
    Onboarding: 'ai',
    'Product story': '3d',
    Tap: 'navigation',
    Swipe: 'cards',
    Drag: 'sheet',
    Hover: 'glass',
    Hold: 'spring',
    Flip: 'cards',
  };
  window.FramekitDevices = {
    theme: (name) => themes[name] || '3d',
    preview(name, extra = '') {
      return `<span class="fk-preview-device ${extra}" aria-hidden="true"><img src="device-previews/${themes[name] || '3d'}.svg" alt="" width="280" height="560" loading="lazy" decoding="async" draggable="false"></span>`;
    },
  };
})();
