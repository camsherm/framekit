/* Load a film's editable renderer only when opened. Gallery MP4 previews stay independent. */
(function (global) {
  'use strict';
  const motion = global.FramekitMotion;
  if (!motion || motion.lazyLoading) return;
  const resources = {
    filmVessel: ['three-bootstrap.js', 'film-vessel.js'],
    filmMeridian: ['three-bootstrap.js', 'film-meridian.js'],
    filmAuraDevice: ['three-bootstrap.js', 'film-aura-device.js'],
    filmFlux: ['three-bootstrap.js', 'film-flux.js'],
    filmTitanCard: ['three-bootstrap.js', 'film-titan-card.js'],
    filmSpecimen: ['film-specimen.js'],
    filmDaylightCalendar: ['film-daylight.js'],
    filmEditionCinema: ['film-edition-cinema.js'],
    filmPrismStudio: ['three-bootstrap.js', 'film-prism-studio.js'],
  };
  const scripts = new Map();
  const families = new Map();
  const preparations = new Map();
  const baseReady = motion.ready;
  const baseSource = motion.source;
  const baseDraw = motion.draw;

  function loadScript(path) {
    if (scripts.has(path)) return scripts.get(path);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let finished = false;
      const finish = (error) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        script.onload = script.onerror = null;
        if (error) {
          script.remove();
          reject(error);
        } else resolve();
      };
      const timer = setTimeout(
        () => finish(new Error('The preview took too long to load. Please try again.')),
        30000,
      );
      script.async = true;
      script.src = global.FramekitMedia ? global.FramekitMedia(path) : path;
      script.onload = () => finish();
      script.onerror = () => finish(new Error('The preview could not download. Please try again.'));
      document.head.appendChild(script);
    });
    scripts.set(path, promise);
    promise.catch(() => {
      if (scripts.get(path) === promise) scripts.delete(path);
    });
    return promise;
  }

  function loadFamily(template) {
    const family = template?.family;
    if (!resources[family] || motion.supports(family)) return Promise.resolve();
    if (families.has(family)) return families.get(family);
    const loading = Promise.all(resources[family].map(loadScript)).then(() => {
      for (const factory of global.FRAMEKIT_MOTION_EXTENSIONS || []) motion.register(factory, family);
      if (global.FramekitThreeBootstrap) motion.registerVendor('three', global.FramekitThreeBootstrap);
      if (!motion.supports(family))
        throw new Error('This preview could not be prepared. Please try again.');
    });
    families.set(family, loading);
    loading.catch(() => {
      if (families.get(family) === loading) families.delete(family);
    });
    return loading;
  }

  function ready(template) {
    const family = template?.family;
    if (!resources[family]) return Promise.resolve().then(() => baseReady(template));
    if (preparations.has(family)) return preparations.get(family);
    const preparation = loadFamily(template).then(() => baseReady(template));
    preparations.set(family, preparation);
    preparation.catch(() => {
      if (preparations.get(family) !== preparation) return;
      preparations.delete(family);
      // Recreate only the failed extension
      // so Retry can recover without discarding any other prepared preview.
      motion.resetExtension(family);
    });
    return preparation;
  }

  function requireLoaded(template) {
    if (resources[template?.family] && !motion.supports(template.family)) {
      throw new Error(
        'This film is still loading. Await FramekitMotion.ready(template) before drawing or exporting it.',
      );
    }
  }
  motion.ready = ready;
  motion.source = function (template, options) {
    // Kits need source/assets, not a working decoder or WebGL context. Legacy
    // templates and already loaded films retain their synchronous source API.
    if (!resources[template?.family] || motion.supports(template.family))
      return baseSource(template, options);
    return loadFamily(template).then(() => baseSource(template, options));
  };
  motion.draw = function (canvas, template, time, options) {
    requireLoaded(template);
    return baseDraw(canvas, template, time, options);
  };
  motion.lazyLoading = true;
  motion.resourceFiles = Object.freeze([...new Set(Object.values(resources).flat())]);
})(window);
