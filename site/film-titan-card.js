/* Titan Card — a brushed metal payment card film. Three.js r160 is supplied locally by the host under its retained MIT license. */
(function (global) {
  function createTitanCardFilm(assets = {}) {
    const PI = Math.PI,
      TAU = PI * 2,
      clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      mix = (a, b, p) => a + (b - a) * p;
    const smooth = (x) => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      phase = (t, a, b) => smooth((t - a) / (b - a));
    const sans = '"Helvetica Neue",Helvetica,Arial,sans-serif',
      mono = '"SF Mono",Menlo,Consolas,monospace';
    const DURATION = 15,
      CW = 1.712,
      CH = 1.08,
      CR = 0.07,
      CD = 0.016;
    let THREE,
      renderer,
      scene,
      camera,
      card,
      metal,
      faceTex,
      envTarget,
      prepared = false,
      promise,
      renderW = 0,
      renderH = 0;
    let settings = { product: 'Titan', tagline: 'Built to last. Made to spend.', accent: '#D7C3A0' },
      faceKey = '',
      metalKey = '';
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
    function seeded(i) {
      const x = Math.sin(i * 91.3 + 17.7) * 43758.5453;
      return x - Math.floor(x);
    }
    function roundedShape(w, h, r) {
      const s = new THREE.Shape(),
        x = -w / 2,
        y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    function planeUV(geo, w, h) {
      const p = geo.attributes.position,
        uv = [];
      for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      return geo;
    }
    function environment() {
      const cv = canvas(4096, 2048),
        c = cv.getContext('2d');
      c.scale(2, 2);
      c.fillStyle = '#040405';
      c.fillRect(0, 0, 2048, 1024);
      const strip = (x, w, a, y0 = 140, y1 = 880, col = '#FFFFFF') => {
        c.save();
        c.filter = 'blur(14px)';
        c.globalAlpha = a;
        const g = c.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, col + '00');
        g.addColorStop(0.2, col);
        g.addColorStop(0.8, col);
        g.addColorStop(1, col + '00');
        c.fillStyle = g;
        c.fillRect(x, y0, w, y1 - y0);
        c.restore();
      };
      strip(300, 150, 1);
      strip(820, 60, 0.7);
      strip(1260, 220, 0.9, 200, 820, '#FFE9CC');
      strip(1760, 90, 0.6);
      c.save();
      c.filter = 'blur(60px)';
      c.globalAlpha = 0.35;
      c.fillStyle = '#FFFFFF';
      c.fillRect(0, 0, 2048, 140);
      c.restore();
      const tex = new THREE.CanvasTexture(cv);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      const pm = new THREE.PMREMGenerator(renderer);
      try {
        envTarget = pm.fromEquirectangular(tex);
      } finally {
        pm.dispose();
        tex.dispose();
      }
      return envTarget.texture;
    }
    // Fine horizontal brushing in the roughness channel gives the metal its grain.
    function brushedRoughness() {
      const cv = canvas(1024, 1024),
        c = cv.getContext('2d');
      c.fillStyle = 'rgb(92,92,92)';
      c.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) {
        const y = seeded(i) * 1024,
          v = 60 + seeded(i + 7) * 80;
        c.fillStyle = `rgba(${v},${v},${v},.5)`;
        c.fillRect(seeded(i + 3) * 300 - 300, y, 600 + seeded(i + 5) * 900, 1);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 1);
      return tex;
    }
    function paintFace() {
      const c = faceTex.image.getContext('2d'),
        W = faceTex.image.width,
        H = faceTex.image.height;
      c.clearRect(0, 0, W, H);
      const ink = 'rgba(28,26,24,.78)';
      fit(c, settings.product.toUpperCase(), 92, 150, 76, ink, W * 0.55, 'left', 500, sans, 10);
      fit(c, '••••  ••••  ••••  DEMO', 92, H - 230, 64, ink, W * 0.8, 'left', 500, mono, 8);
      fit(c, 'SAMPLE CARD', 92, H - 110, 46, ink, W * 0.5, 'left', 600, sans, 6);
      fit(c, '— / —', W * 0.58, H - 110, 46, ink, W * 0.2, 'left', 600, sans, 4);
      // The stamp is a paper-cut monogram, independent of payment networks.
      fit(c, 'T', W - 130, H - 100, 122, ink, 150, 'center', 800);
      faceTex.needsUpdate = true;
    }
    function chipTexture() {
      const cv = canvas(256, 200),
        c = cv.getContext('2d'),
        g = c.createLinearGradient(0, 0, 256, 200);
      g.addColorStop(0, '#E8CE8A');
      g.addColorStop(0.5, '#C7A657');
      g.addColorStop(1, '#E2C682');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 200);
      c.strokeStyle = 'rgba(90,64,20,.75)';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, 66);
      c.lineTo(90, 66);
      c.moveTo(0, 134);
      c.lineTo(90, 134);
      c.moveTo(166, 66);
      c.lineTo(256, 66);
      c.moveTo(166, 134);
      c.lineTo(256, 134);
      c.moveTo(90, 0);
      c.lineTo(90, 200);
      c.moveTo(166, 0);
      c.lineTo(166, 200);
      c.moveTo(90, 100);
      c.lineTo(166, 100);
      c.stroke();
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    function init() {
      THREE = assets.THREE || globalThis.THREE;
      if (!THREE) throw Error('Titan Card requires the bundled Three.js runtime.');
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
      camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.2, 40);
      scene.environment = environment();
      card = new THREE.Group();
      scene.add(card);
      const rough = brushedRoughness();
      metal = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(settings.accent),
        metalness: 1,
        roughness: 0.42,
        roughnessMap: rough,
        anisotropy: 0.85,
        anisotropyRotation: 0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3,
        envMapIntensity: 1.5,
      });
      const body = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedShape(CW - 0.012, CH - 0.012, CR), {
          depth: CD,
          bevelEnabled: true,
          bevelThickness: 0.004,
          bevelSize: 0.006,
          bevelSegments: 4,
          curveSegments: 20,
        }),
        metal,
      );
      body.position.z = -CD / 2;
      card.add(body);
      faceTex = new THREE.CanvasTexture(canvas(1712, 1080));
      faceTex.colorSpace = THREE.SRGBColorSpace;
      faceTex.anisotropy = 16;
      const etch = new THREE.Mesh(
        planeUV(new THREE.ShapeGeometry(roundedShape(CW, CH, CR), 20), CW, CH),
        new THREE.MeshPhysicalMaterial({
          map: faceTex,
          transparent: true,
          metalness: 0.6,
          roughness: 0.7,
          color: 0xffffff,
          depthWrite: false,
        }),
      );
      etch.position.z = CD / 2 + 0.0045;
      card.add(etch);
      const chip = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedShape(0.21, 0.165, 0.025), {
          depth: 0.002,
          bevelEnabled: true,
          bevelThickness: 0.001,
          bevelSize: 0.002,
          bevelSegments: 2,
        }),
        new THREE.MeshPhysicalMaterial({
          map: chipTexture(),
          metalness: 1,
          roughness: 0.22,
          envMapIntensity: 1.4,
        }),
      );
      chip.position.set(-CW / 2 + 0.32, 0.03, CD / 2 + 0.002);
      card.add(chip);
      const back = new THREE.Mesh(
        planeUV(new THREE.ShapeGeometry(roundedShape(CW, CH, CR), 20), CW, CH),
        new THREE.MeshPhysicalMaterial({
          map: (() => {
            const cv = canvas(1712, 1080),
              c = cv.getContext('2d');
            fit(c, 'Titanium. 18 grams.', 92, 160, 46, 'rgba(28,26,24,.6)', 900, 'left', 500);
            fit(
              c,
              'Issued under licence. Illustrative sample card.',
              92,
              980,
              30,
              'rgba(28,26,24,.5)',
              1200,
              'left',
              400,
            );
            const t = new THREE.CanvasTexture(cv);
            t.colorSpace = THREE.SRGBColorSpace;
            return t;
          })(),
          transparent: true,
          metalness: 0.6,
          roughness: 0.7,
          depthWrite: false,
        }),
      );
      back.rotation.y = PI;
      back.position.z = -CD / 2 - 0.0045;
      card.add(back);
      scene.add(new THREE.AmbientLight(0xffffff, 0.05));
      const key = new THREE.DirectionalLight(0xfff3e6, 1.2);
      key.position.set(-3, 4, 5);
      scene.add(key);
      prepared = true;
    }
    function ready() {
      if (promise) return promise;
      promise = Promise.resolve().then(() => {
        if (typeof document !== 'undefined') init();
      });
      return promise;
    }
    function shot(t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        back = tall ? 1.9 : sq ? 1.35 : 1;
      if (t < 3.2) {
        const q = phase(t, 0, 3.2);
        return {
          pos: [mix(-1.4, -0.9, q), mix(0.18, 0.26, q), mix(2.1, 2.3, q) * (tall ? 1.5 : 1)],
          target: [mix(-0.1, 0.2, q), 0, 0],
          rot: [mix(-0.42, -0.3, q), mix(0.95, 0.62, q), mix(0.2, 0.1, q)],
        };
      }
      if (t < 7) {
        const q = phase(t, 3.2, 5.6),
          s = phase(t, 5.6, 7);
        return {
          pos: [0, mix(0.15, 0.05, s), mix(3.6, 3.3, s) * back],
          target: [0, 0, 0],
          rot: [mix(-0.35, -0.12, q), mix(PI + 0.9, -0.25, q) + s * 0.12, mix(-0.2, 0.04, q)],
        };
      }
      if (t < 10.4) {
        const q = phase(t, 7, 8.4),
          r = phase(t, 9.2, 10.2);
        return {
          pos: [tall ? 0 : -0.45, 0, 3.7 * back],
          target: [tall ? 0 : -0.45, tall ? -0.25 : 0, 0],
          rot: [mix(-0.12, -0.85, q) * (1 - r * 0.6), mix(0.15, 0.05, q), mix(0.04, -0.1, q)],
          cardPos: [
            tall ? 0 : mix(-0.1, -0.6, q),
            tall ? mix(0.25, 0.55, q) : mix(0, 0.1, q),
            mix(0, -0.15, q),
          ],
        };
      }
      const q = phase(t, 10.4, 12.6);
      return {
        pos: [0, 0, tall ? 6.6 : sq ? 4.9 : 4.3],
        target: [tall ? 0 : sq ? 0 : -0.75, tall ? -0.4 : sq ? -0.4 : 0, 0],
        rot: [mix(-0.45, -0.32, q), mix(0.6, 0.38, q), mix(0.18, 0.1, q)],
      };
    }
    function backdrop(c, w, h, t) {
      const g = c.createRadialGradient(w * 0.55, h * 0.4, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      g.addColorStop(0, '#1E1D1B');
      g.addColorStop(1, '#070707');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      const tap = phase(t, 7.6, 8.4) * (1 - phase(t, 10, 10.5));
      if (tap > 0) {
        const r = Math.min(w, h);
        const pulse = c.createRadialGradient(w * 0.5, h * 0.78, 0, w * 0.5, h * 0.78, r * 0.5);
        pulse.addColorStop(0, settings.accent + '55');
        pulse.addColorStop(1, settings.accent + '00');
        c.globalAlpha = tap;
        c.fillStyle = pulse;
        c.fillRect(0, 0, w, h);
        c.globalAlpha = 1;
      }
    }
    function overlay(c, w, h, t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        m = Math.round(Math.min(w, h) * 0.065),
        unit = Math.min(w, h) / 1000;
      for (const cut of [3.2, 7, 10.4]) {
        const a = 1 - clamp(Math.abs(t - cut) / 0.2);
        if (a > 0) {
          c.globalAlpha = a;
          c.fillStyle = '#080808';
          c.fillRect(0, 0, w, h);
        }
      }
      c.globalAlpha = 1;
      const tag = (a, fn) => {
        if (a <= 0.001) return;
        c.save();
        c.globalAlpha = a;
        fn();
        c.restore();
      };
      tag(phase(t, 0.6, 1.3) * (1 - phase(t, 2.7, 3.15)), () => {
        fit(
          c,
          'GRADE 5 TITANIUM',
          m,
          h - m - 34 * unit,
          13 * unit,
          '#8F8A82',
          w * 0.5,
          'left',
          600,
          sans,
          4 * unit,
        );
        fit(c, '0.8 mm. 18 grams. No plastic.', m, h - m, 24 * unit, '#ECE8E1', w - m * 2, 'left', 400);
      });
      // Tap-to-pay confirmation panel.
      tag(phase(t, 8.2, 8.9) * (1 - phase(t, 10, 10.35)), () => {
        const pw = 420 * unit,
          ph = 132 * unit,
          x = tall ? (w - pw) / 2 : sq ? (w - pw) / 2 : w - m - pw,
          y = tall ? h * 0.7 : sq ? h * 0.72 : h * 0.5 - ph / 2;
        c.save();
        c.shadowColor = 'rgba(0,0,0,.45)';
        c.shadowBlur = 40 * unit;
        c.shadowOffsetY = 18 * unit;
        c.fillStyle = 'rgba(38,37,35,.86)';
        c.beginPath();
        c.roundRect(x, y, pw, ph, 28 * unit);
        c.fill();
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,.12)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.roundRect(x, y, pw, ph, 28 * unit);
        c.stroke();
        c.fillStyle = '#34C17A';
        c.beginPath();
        c.arc(x + 58 * unit, y + ph / 2, 26 * unit, 0, TAU);
        c.fill();
        c.strokeStyle = '#0E2A1B';
        c.lineWidth = 6 * unit;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(x + 46 * unit, y + ph / 2);
        c.lineTo(x + 55 * unit, y + ph / 2 + 10 * unit);
        c.lineTo(x + 72 * unit, y + ph / 2 - 9 * unit);
        c.stroke();
        fit(c, 'Approved', x + 104 * unit, y + 56 * unit, 28 * unit, '#F4F1EC', pw * 0.45, 'left', 600);
        fit(
          c,
          'Corner Coffee · Lisbon',
          x + 104 * unit,
          y + 92 * unit,
          20 * unit,
          '#A39E96',
          pw * 0.5,
          'left',
          400,
        );
        fit(c, '€6.40', x + pw - 30 * unit, y + 74 * unit, 32 * unit, '#F4F1EC', pw * 0.3, 'right', 600);
      });
      tag(phase(t, 11, 12.1), () => {
        if (!tall && !sq) {
          const x = m * 1.5,
            y = h * 0.43;
          fit(c, settings.product, x, y, 100 * unit, '#F2EEE7', w * 0.38, 'left', 500, sans, -1 * unit);
          fit(c, settings.tagline, x, y + 56 * unit, 26 * unit, '#A49F97', w * 0.38, 'left', 400);
          fit(
            c,
            'TITANIUM  ·  CONTACTLESS  ·  NO FOREIGN FEES',
            x,
            y + 104 * unit,
            13 * unit,
            '#7D7871',
            w * 0.38,
            'left',
            600,
            sans,
            3 * unit,
          );
        } else {
          const y = tall ? h * 0.76 : h * 0.8;
          fit(
            c,
            settings.product,
            w / 2,
            y,
            (tall ? 104 : 86) * unit,
            '#F2EEE7',
            w - m * 2,
            'center',
            500,
            sans,
            -1 * unit,
          );
          fit(c, settings.tagline, w / 2, y + 54 * unit, 26 * unit, '#A49F97', w - m * 2, 'center', 400);
          fit(
            c,
            'TITANIUM  ·  CONTACTLESS',
            w / 2,
            y + 96 * unit,
            13 * unit,
            '#7D7871',
            w - m * 2,
            'center',
            600,
            sans,
            3 * unit,
          );
        }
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
        product: String(options.product || template.brand || 'Titan').slice(0, 80),
        tagline: String(options.tagline || template.headline || '')
          .replace(/\n/g, ' ')
          .slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(options.accent || '')
          ? options.accent
          : template.color || '#D7C3A0',
      };
      if (metalKey !== settings.accent) {
        metalKey = settings.accent;
        metal.color.set(settings.accent);
      }
      if (faceKey !== settings.product) {
        faceKey = settings.product;
        paintFace();
      }
      const w = out.width,
        h = out.height,
        c = out.getContext('2d', { alpha: false });
      if (renderW !== w || renderH !== h) {
        renderer.setSize(w, h, false);
        renderW = w;
        renderH = h;
      }
      const s = shot(t, ratio);
      card.rotation.set(...s.rot);
      card.position.set(...(s.cardPos || [0, 0, 0]));
      camera.aspect = w / h;
      camera.position.set(...s.pos);
      camera.lookAt(...s.target);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      backdrop(c, w, h, t);
      c.drawImage(renderer.domElement, 0, 0, w, h);
      overlay(c, w, h, t, ratio);
      c.restore();
    }
    function dispose() {
      if (!scene) return;
      const geos = new Set(),
        mats = new Set();
      scene.traverse((o) => {
        if (o.geometry) geos.add(o.geometry);
        if (o.material) mats.add(o.material);
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        if (m.roughnessMap) m.roughnessMap.dispose();
        m.dispose();
      });
      if (envTarget) envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      prepared = false;
      promise = null;
      faceKey = metalKey = '';
      renderW = renderH = 0;
    }
    return { families: ['filmTitanCard'], ready, draw, dispose };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createTitanCardFilm);
})(typeof window !== 'undefined' ? window : globalThis);
