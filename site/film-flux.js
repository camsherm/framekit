/* Flux — a liquid-metal identity film. Three.js r160 is supplied locally by the host under its retained MIT license. */
(function (global) {
  function createFluxFilm(assets = {}) {
    const PI = Math.PI,
      TAU = PI * 2,
      clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      mix = (a, b, p) => a + (b - a) * p;
    const smooth = (x) => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      phase = (t, a, b) => smooth((t - a) / (b - a));
    const sans = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    const DURATION = 14,
      SETTLE = 12.4;
    let THREE,
      renderer,
      scene,
      camera,
      blob,
      base,
      ring,
      metal,
      envTarget,
      envAccent = '',
      prepared = false,
      promise,
      renderW = 0,
      renderH = 0;
    let settings = { product: 'Flux', tagline: 'Always in motion.', accent: '#8E7CFF' };
    function canvas(w, h) {
      const el = document.createElement('canvas');
      el.width = w;
      el.height = h;
      return el;
    }
    function fit(
      ctx,
      s,
      x,
      y,
      size,
      color,
      max,
      align = 'left',
      weight = 400,
      family = sans,
      spacing = 0,
    ) {
      s = String(s);
      ctx.font = `${weight} ${size}px ${family}`;
      let m = ctx.measureText(s).width + Math.max(0, s.length - 1) * spacing;
      if (m > max) {
        const r = max / m;
        size *= r;
        spacing *= r;
        ctx.font = `${weight} ${size}px ${family}`;
        m = max;
      }
      ctx.fillStyle = color;
      ctx.textBaseline = 'alphabetic';
      if (!spacing) {
        ctx.textAlign = align;
        ctx.fillText(s, x, y);
        return size;
      }
      let xx = align === 'center' ? x - m / 2 : align === 'right' ? x - m : x;
      ctx.textAlign = 'left';
      for (const ch of s) {
        ctx.fillText(ch, xx, y);
        xx += ctx.measureText(ch).width + spacing;
      }
      return size;
    }
    // Coloured studio strips give the chrome its moving bands of light.
    function refreshEnvironment() {
      if (envAccent === settings.accent) return;
      envAccent = settings.accent;
      // A painted equirectangular studio: soft vertical strips and a floor bounce, blurred so the
      // curved chrome shows smooth bands instead of hard card edges.
      const cv = canvas(4096, 2048),
        c = cv.getContext('2d');
      c.scale(2, 2);
      c.fillStyle = '#030305';
      c.fillRect(0, 0, 2048, 1024);
      const strip = (x, w, color, alpha, y0 = 120, y1 = 900) => {
        c.save();
        c.filter = 'blur(18px)';
        c.globalAlpha = alpha;
        const g = c.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, color + '00');
        g.addColorStop(0.25, color);
        g.addColorStop(0.75, color);
        g.addColorStop(1, color + '00');
        c.fillStyle = g;
        c.fillRect(x, y0, w, y1 - y0);
        c.restore();
      };
      strip(260, 120, '#FFFFFF', 1);
      strip(760, 200, settings.accent, 1);
      strip(1180, 70, '#FFFFFF', 0.85);
      strip(1500, 160, '#FF8A5C', 0.8);
      strip(1850, 110, '#5CE1E6', 0.7);
      c.save();
      c.filter = 'blur(40px)';
      const top = c.createLinearGradient(0, 0, 0, 260);
      top.addColorStop(0, '#FFFFFF');
      top.addColorStop(1, '#FFFFFF00');
      c.globalAlpha = 0.55;
      c.fillStyle = top;
      c.fillRect(0, 0, 2048, 260);
      c.restore();
      c.save();
      c.filter = 'blur(50px)';
      c.globalAlpha = 0.4;
      c.fillStyle = settings.accent;
      c.fillRect(0, 880, 2048, 144);
      c.restore();
      const tex = new THREE.CanvasTexture(cv);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      const pm = new THREE.PMREMGenerator(renderer);
      let target;
      try {
        target = pm.fromEquirectangular(tex);
      } finally {
        pm.dispose();
        tex.dispose();
      }
      const old = envTarget;
      envTarget = target;
      scene.environment = target.texture;
      if (old) old.dispose();
    }
    function init() {
      THREE = assets.THREE || globalThis.THREE;
      if (!THREE) throw Error('Flux requires the bundled Three.js runtime.');
      renderer = new THREE.WebGLRenderer({
        canvas: canvas(32, 32),
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setClearColor(0x000000, 0);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.2, 40);
      metal = new THREE.MeshPhysicalMaterial({
        color: 0xedeff5,
        metalness: 1,
        roughness: 0.09,
        iridescence: 0.55,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [180, 620],
        envMapIntensity: 1.7,
      });
      const geo = new THREE.SphereGeometry(1, 320, 200);
      base = geo.attributes.position.array.slice();
      blob = new THREE.Mesh(geo, metal);
      scene.add(blob);
      ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.085, 48, 256), metal);
      scene.add(ring);
      refreshEnvironment();
      prepared = true;
    }
    function ready() {
      if (promise) return promise;
      promise = Promise.resolve().then(() => {
        if (typeof document !== 'undefined') init();
      });
      return promise;
    }
    // Layered sine fields: smooth, deterministic, and cheap enough to evaluate per vertex.
    function deform(t, amp, stretch) {
      const p = blob.geometry.attributes.position,
        a = p.array,
        T = Math.min(t, SETTLE);
      for (let i = 0; i < a.length; i += 3) {
        const x = base[i],
          y = base[i + 1],
          z = base[i + 2];
        const n =
          Math.sin(2.1 * x + 1.3 * T) * Math.cos(1.7 * y - 0.9 * T) +
          0.7 * Math.sin(3.3 * y + 2.1 * z + 1.1 * T) +
          0.45 * Math.sin(4.7 * z - 3.1 * x - 1.6 * T) +
          0.1 * Math.sin(5.3 * (x + y) + 2.3 * T);
        const r = 1 + amp * n * 0.22;
        a[i] = x * r * (1 + stretch * 0.55);
        a[i + 1] = y * r * (1 - stretch * 0.18);
        a[i + 2] = z * r * (1 - stretch * 0.1);
      }
      p.needsUpdate = true;
      blob.geometry.computeVertexNormals();
    }
    function frame(t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        back = tall ? 1.9 : sq ? 1.35 : 1;
      let amp,
        stretch = 0,
        cam,
        target = [0, 0, 0],
        spin,
        ringScale = 0,
        blobPos = [0, 0, 0],
        ringTilt = [1.15, 0.3, 0];
      if (t < 3.6) {
        const q = phase(t, 0, 3.6);
        amp = 1;
        cam = [mix(1.2, 0.7, q), mix(0.6, 0.4, q), mix(3.4, 3.0, q) * (tall ? 1.5 : 1)];
        target = [0.1, 0, 0];
        spin = 0.2 * t;
      } else if (t < 7.2) {
        const q = phase(t, 3.6, 7.2);
        amp = 1.25;
        stretch = Math.sin(q * PI) * 0.7;
        cam = [0, 0, mix(5.2, 4.8, q) * back];
        spin = 0.2 * t;
        blobPos = [mix(-0.4, 0.3, q), 0, 0];
      } else {
        const q = phase(t, 7.2, 9.6);
        amp = mix(1, 0.28, phase(t, 7.2, 9.4));
        ringScale = back > 1 ? phase(t, 8.2, 10) : phase(t, 8.2, 10);
        cam = [0, 0, mix(6.4, 7.2, phase(t, 7.2, 11)) * back];
        spin = 0.2 * Math.min(t, SETTLE);
        ringTilt = [mix(1.6, 1.12, ringScale), mix(0.9, 0.32, ringScale), mix(-0.4, -0.18, ringScale)];
        const lift = phase(t, 10, 11.8);
        blobPos = [0, lift * (tall ? 0.95 : sq ? 1.0 : 0.95), 0];
        target = [0, 0, 0];
        void q;
      }
      return { amp, stretch, cam, target, spin, ringScale, blobPos, ringTilt };
    }
    function backdrop(c, w, h, t, ratio) {
      const g = c.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      g.addColorStop(0, '#15141C');
      g.addColorStop(1, '#050507');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      const glow = c.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.min(w, h) * 0.55);
      glow.addColorStop(0, settings.accent + '33');
      glow.addColorStop(1, settings.accent + '00');
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      // Oversized type sits behind the form during the middle chapter.
      const a = phase(t, 3.9, 4.6) * (1 - phase(t, 6.8, 7.3));
      if (a > 0) {
        c.save();
        c.globalAlpha = a;
        const tall = ratio < 0.9;
        fit(
          c,
          settings.product.toUpperCase(),
          w / 2,
          h * (tall ? 0.56 : 0.63),
          Math.min(w, h) * (tall ? 0.42 : 0.48),
          '#2A2836',
          w * 0.96,
          'center',
          800,
          sans,
          -Math.min(w, h) * 0.01,
        );
        c.restore();
      }
    }
    function overlay(c, w, h, t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        m = Math.round(Math.min(w, h) * 0.065),
        unit = Math.min(w, h) / 1000;
      const tag = (a, fn) => {
        if (a <= 0.001) return;
        c.save();
        c.globalAlpha = a;
        fn();
        c.restore();
      };
      for (const cut of [3.6, 7.2]) {
        const a = 1 - clamp(Math.abs(t - cut) / 0.2);
        if (a > 0) {
          c.globalAlpha = a;
          c.fillStyle = '#060608';
          c.fillRect(0, 0, w, h);
        }
      }
      c.globalAlpha = 1;
      tag(phase(t, 0.6, 1.3) * (1 - phase(t, 2.9, 3.4)), () =>
        fit(
          c,
          'A STUDIO FOR WHAT COMES NEXT',
          m,
          h - m,
          13 * unit,
          '#8E8C9A',
          w - m * 2,
          'left',
          600,
          sans,
          5 * unit,
        ),
      );
      tag(phase(t, 10.6, 11.8), () => {
        const y = tall ? h * 0.68 : sq ? h * 0.74 : h * 0.76,
          size = (tall ? 120 : sq ? 104 : 96) * unit;
        fit(c, settings.product, w / 2, y, size, '#F3F2F7', w - m * 2, 'center', 600, sans, -2 * unit);
        fit(
          c,
          settings.tagline,
          w / 2,
          y + 56 * unit,
          26 * unit,
          '#A09EB0',
          w - m * 2,
          'center',
          400,
          sans,
        );
      });
      tag(phase(t, 11.4, 12.2), () => {
        fit(c, 'IDENTITY SYSTEM', m, h - m, 12 * unit, '#5E5C6B', w * 0.4, 'left', 600, sans, 4 * unit);
        fit(c, '2026', w - m, h - m, 12 * unit, '#5E5C6B', w * 0.3, 'right', 600, sans, 4 * unit);
      });
    }
    function draw(out, template, time, options = {}) {
      if (!out || !template) return;
      if (!prepared) {
        ready().catch(() => {});
        return;
      }
      const t = Math.max(0, Number(time) || 0) % DURATION,
        ratio =
          options.aspect === '9:16'
            ? 9 / 16
            : options.aspect === '1:1'
              ? 1
              : options.aspect === '4:5'
                ? 4 / 5
                : 16 / 9;
      settings = {
        product: String(options.product || template.brand || 'Flux').slice(0, 80),
        tagline: String(options.tagline || template.headline || '')
          .replace(/\n/g, ' ')
          .slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(options.accent || '')
          ? options.accent
          : template.color || '#8E7CFF',
      };
      refreshEnvironment();
      const w = out.width,
        h = out.height,
        c = out.getContext('2d', { alpha: false });
      if (renderW !== w || renderH !== h) {
        renderer.setSize(w, h, false);
        renderW = w;
        renderH = h;
      }
      const f = frame(t, ratio);
      deform(t, f.amp, f.stretch);
      blob.position.set(...f.blobPos);
      blob.rotation.set(0.3, f.spin, 0.1);
      const markScale = t >= 7.2 ? mix(1, 0.62, phase(t, 9, 10.6)) : 1;
      blob.scale.setScalar(markScale);
      ring.visible = f.ringScale > 0.001;
      ring.scale.setScalar(Math.max(0.001, f.ringScale) * markScale);
      ring.position.copy(blob.position);
      ring.rotation.set(...f.ringTilt);
      camera.aspect = w / h;
      camera.position.set(...f.cam);
      camera.lookAt(...f.target);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      backdrop(c, w, h, t, ratio);
      c.drawImage(renderer.domElement, 0, 0, w, h);
      overlay(c, w, h, t, ratio);
      c.restore();
    }
    function dispose() {
      if (!scene) return;
      blob.geometry.dispose();
      ring.geometry.dispose();
      metal.dispose();
      if (envTarget) envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      prepared = false;
      promise = null;
      envAccent = '';
      envTarget = null;
      renderW = renderH = 0;
    }
    return { families: ['filmFlux'], ready, draw, dispose };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createFluxFilm);
})(typeof window !== 'undefined' ? window : globalThis);
