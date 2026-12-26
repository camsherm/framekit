/* Framekit Motion — original deterministic Canvas renderer. No remote dependencies. */
(function (global) {
  function createMotion(extraFactories = [], assets = {}, vendors = {}) {
    // Keep registration local: lazy modules publish factories into the global registry.
    extraFactories = Array.from(extraFactories);
    const extensions = extraFactories.map((factory) => factory(assets));
    function draw(canvas, template, time, options = {}) {
      const extension = template && extensions.find((item) => item.families.includes(template.family));
      if (!extension || !canvas) throw new Error('Load a film and provide a canvas before drawing.');
      extension.draw(canvas, template, time, options);
    }
    function ready(template) {
      const extension = template && extensions.find((item) => item.families.includes(template.family));
      return extension?.ready ? extension.ready() : Promise.resolve();
    }
    function supports(family) {
      return !!extensions.some((item) => item.families.includes(family));
    }
    function register(factory, family) {
      if (typeof factory !== 'function' || extraFactories.includes(factory)) return;
      const extension = factory(assets);
      if (!extension || !Array.isArray(extension.families) || typeof extension.draw !== 'function')
        throw new Error('Invalid motion extension.');
      if (family && !extension.families.includes(family)) return;
      // Loading the same version twice must not duplicate renderers or decoded assets.
      if (extension.families.some((family) => extensions.some((item) => item.families.includes(family))))
        return;
      extraFactories.push(factory);
      extensions.push(extension);
    }
    function resetExtension(family) {
      const index = extensions.findIndex((item) => item.families.includes(family));
      if (index < 0) return;
      extensions[index].dispose?.();
      extensions[index] = extraFactories[index](assets);
    }
    function registerVendor(name, bootstrap) {
      if (typeof bootstrap === 'function') vendors[name] = bootstrap;
    }

    function source(template, options = {}) {
      const chosen = extraFactories.filter((factory, i) =>
        extensions[i].families.includes(template.family),
      );
      const exportAssets = {};
      const vendorBoot =
        [
          'filmPrismStudio',
          'filmVessel',
          'filmMeridian',
          'filmAuraDevice',
          'filmFlux',
          'filmTitanCard',
        ].includes(template.family) && vendors.three
          ? '(' + vendors.three.toString() + ')();'
          : '';
      const safe = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
      const ratio = options.aspect || template.format || '16:9';
      const dims =
        ratio === '9:16'
          ? [1080, 1920]
          : ratio === '4:5'
            ? [1080, 1350]
            : ratio === '1:1'
              ? [1080, 1080]
              : [1920, 1080];
      return (
        '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
        String(options.product || template.brand).replace(/[<>&"]/g, '') +
        ' — ' +
        template.name +
        '</title><style>*{box-sizing:border-box}body{margin:0;background:#151515;min-height:100vh;display:grid;place-items:center}canvas{display:block;width:100%;max-height:100vh;object-fit:contain;aspect-ratio:' +
        dims[0] +
        '/' +
        dims[1] +
        '}#preview-status{position:fixed;inset:45% 5% auto;text-align:center;font:14px system-ui;color:#d7d7db}</style><p id="preview-status" role="status">Preparing your preview…</p><canvas id="frame" width="' +
        dims[0] +
        '" height="' +
        dims[1] +
        '" aria-label="Animated brand presentation"></canvas><script>' +
        vendorBoot +
        'const FramekitMotion=(' +
        createMotion.toString() +
        ')([' +
        chosen.map((factory) => '(' + factory.toString() + ')').join(',') +
        '],' +
        safe(exportAssets) +
        ');const template=' +
        safe(template) +
        ';const options=' +
        safe({ ...options, aspect: ratio }) +
        ';const canvas=document.getElementById("frame");let start=performance.now(),playing=true,lastFrame=-Infinity;function play(now){if(playing&&now-lastFrame>=1000/(template.fps||30)-1){FramekitMotion.draw(canvas,template,(now-start)/1000,options);lastFrame=now;}requestAnimationFrame(play)}FramekitMotion.ready(template).then(()=>{document.getElementById("preview-status").hidden=true;start=performance.now();requestAnimationFrame(play)}).catch(()=>{document.getElementById("preview-status").textContent="This preview could not load. Please use a current browser with graphics support."});window.renderFrame=async(seconds)=>{playing=false;await FramekitMotion.ready(template);FramekitMotion.draw(canvas,template,seconds,options)};window.playAnimation=()=>{playing=true;start=performance.now()};<\/script></html>'
      );
    }
    return { draw, ready, source, supports, register, registerVendor, resetExtension, version: '1.5.0' };
  }
  global.FRAMEKIT_ASSETS = global.FRAMEKIT_ASSETS || {};
  global.FRAMEKIT_MOTION_EXTENSIONS = global.FRAMEKIT_MOTION_EXTENSIONS || [];
  global.FramekitMotion = createMotion(global.FRAMEKIT_MOTION_EXTENSIONS, global.FRAMEKIT_ASSETS, {
    three: global.FramekitThreeBootstrap,
  });
})(typeof window !== 'undefined' ? window : globalThis);
