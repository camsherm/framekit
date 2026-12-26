/* Vessel — a modeled fragrance bottle film. Three.js r160 is supplied locally by the host under its retained MIT license. */
(function (global) {
  function createVesselFilm(assets = {}) {
    const PI = Math.PI,
      TAU = PI * 2,
      clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      mix = (a, b, p) => a + (b - a) * p;
    const smooth = (x) => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      phase = (t, a, b) => smooth((t - a) / (b - a));
    const serif = '"Didot","Bodoni 72","Bodoni MT","Playfair Display",Georgia,serif',
      sans = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    const DURATION = 16;
    let THREE,
      renderer,
      scene,
      camera,
      root,
      bottle,
      liquid,
      cap,
      collar,
      label,
      plinth,
      shadowPlane,
      backType,
      prepared = false,
      promise,
      renderW = 0,
      renderH = 0;
    let settings = { product: 'Vessel', tagline: 'Warmth, held in glass.', accent: '#C8893E' },
      textKey = '',
      accentKey = '';
    let liquidMat, liquidTex, backMat, labelTex, backTex;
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
    function stoneTexture() {
      const cv = canvas(1024, 512),
        c = cv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 1024, 512);
      g.addColorStop(0, '#CDBFA8');
      g.addColorStop(1, '#C2B39B');
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = `rgba(${150 + seeded(i) * 40},${130 + seeded(i + 1) * 30},${100 + seeded(i + 2) * 30},${0.05 + seeded(i + 3) * 0.06})`;
        c.fillRect(0, seeded(i + 4) * 512, 1024, 1 + seeded(i + 5) * 6);
      }
      for (let i = 0; i < 900; i++) {
        const x = seeded(i + 100) * 1024,
          y = seeded(i + 200) * 512,
          r = 0.6 + seeded(i + 300) * 2.6;
        c.fillStyle = `rgba(120,100,76,${0.12 + seeded(i + 400) * 0.25})`;
        c.beginPath();
        c.ellipse(x, y, r * 2.2, r * 0.7, 0, 0, TAU);
        c.fill();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }
    // Warm plaster with a light pool and soft window shadows falling across it.
    function wallTexture() {
      const cv = canvas(2048, 1024),
        c = cv.getContext('2d');
      c.fillStyle = '#B9AA94';
      c.fillRect(0, 0, 2048, 1024);
      const pool = c.createRadialGradient(1024, 600, 30, 1024, 600, 1000);
      pool.addColorStop(0, '#F1E7D6');
      pool.addColorStop(0.4, '#DCCDB7');
      pool.addColorStop(1, '#A8977F');
      c.fillStyle = pool;
      c.fillRect(0, 0, 2048, 1024);
      c.save();
      c.filter = 'blur(26px)';
      c.fillStyle = 'rgba(96,74,50,.26)';
      c.translate(1250, 0);
      c.transform(1, 0, -0.42, 1, 0, 0);
      for (const [x, y, w, h] of [
        [0, 120, 26, 900],
        [260, 120, 26, 900],
        [-20, 470, 560, 22],
      ])
        c.fillRect(x, y, w, h);
      c.restore();
      for (let i = 0; i < 1400; i++) {
        c.fillStyle = `rgba(110,90,70,${seeded(i + 900) * 0.035})`;
        c.fillRect(seeded(i + 1900) * 2048, seeded(i + 2900) * 1024, 2, 2);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    // Backlit liquid: deep at each facet edge, brighter through the centre and at the meniscus.
    function paintLiquid() {
      const c = liquidTex.image.getContext('2d'),
        base = new THREE.Color(settings.accent),
        deep = base.clone().lerp(new THREE.Color('#3A1704'), 0.5),
        lit = base.clone().lerp(new THREE.Color('#FFD27A'), 0.5);
      const css = (col) => '#' + col.getHexString();
      for (let x = 0; x < 1024; x++) {
        const f = ((x / 1024) * 8) % 1,
          edge = Math.pow(Math.abs(f - 0.5) * 2, 2.2);
        const g = c.createLinearGradient(0, 0, 0, 512);
        const mid = base
          .clone()
          .lerp(lit, 0.45 * (1 - edge))
          .lerp(deep, 0.08 + edge * 0.75);
        g.addColorStop(0, css(deep.clone().lerp(mid, 0.6)));
        g.addColorStop(0.12, css(mid));
        g.addColorStop(0.86, css(mid.clone().lerp(lit, 0.25)));
        g.addColorStop(0.93, css(lit));
        g.addColorStop(1, css(lit.clone().lerp(new THREE.Color('#FFFFFF'), 0.4)));
        c.fillStyle = g;
        c.fillRect(x, 0, 1, 512);
      }
      liquidTex.needsUpdate = true;
    }
    function flutedCap(radius, height, flutes) {
      const geo = new THREE.CylinderGeometry(radius, radius, height, flutes * 8, 1, false);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          r = Math.hypot(x, z);
        if (r < radius * 0.5) continue;
        const a = Math.atan2(z, x),
          k = 1 - 0.028 * Math.pow(Math.abs(Math.cos((a * flutes) / 2)), 3);
        p.setX(i, (x / r) * radius * k);
        p.setZ(i, (z / r) * radius * k);
      }
      geo.computeVertexNormals();
      return geo;
    }
    function environmentMap() {
      const env = new THREE.Scene();
      env.background = new THREE.Color(0.42, 0.38, 0.34);
      const card = (x, y, z, w, h, c) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(c, c * 0.96, c * 0.9),
            side: THREE.DoubleSide,
          }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        env.add(m);
      };
      card(-5, 3, 4, 3.2, 6, 9);
      card(5, 2, 3, 1.4, 6, 4.5);
      card(0, 7, 0, 3, 2, 1.1);
      card(0, 1, -6, 8, 3, 1.4);
      card(-3, -3, 5, 4, 1, 1.2);
      const pm = new THREE.PMREMGenerator(renderer);
      let target;
      try {
        target = pm.fromScene(env, 0.03, 0.1, 100);
      } finally {
        pm.dispose();
      }
      return target.texture;
    }
    function init() {
      THREE = assets.THREE || globalThis.THREE;
      if (!THREE) throw Error('Vessel requires the bundled Three.js runtime.');
      renderer = new THREE.WebGLRenderer({
        canvas: canvas(32, 32),
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.9;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      scene = new THREE.Scene();
      scene.background = new THREE.Color('#C9BAA3');
      camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.15, 40);
      scene.environment = environmentMap();
      root = new THREE.Group();
      scene.add(root);
      // Octagonal bottle: a flat face points at the camera so the label and refraction read clearly.
      const outer = [
        [0, 0],
        [0.6, 0],
        [0.655, 0.035],
        [0.665, 0.1],
        [0.665, 1.46],
        [0.64, 1.55],
        [0.42, 1.66],
        [0.25, 1.72],
        [0.23, 1.76],
        [0, 1.76],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      // Thick transmissive glass refracts the opaque liquid, cap, and the type behind it.
      const glass = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.01,
        transmission: 1,
        thickness: 0.55,
        ior: 1.5,
        specularIntensity: 1,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 1.6,
        flatShading: true,
        attenuationColor: new THREE.Color('#EEF1EA'),
        attenuationDistance: 2.5,
      });
      bottle = new THREE.Mesh(new THREE.LatheGeometry(outer, 8, PI / 8), glass);
      bottle.castShadow = true;
      root.add(bottle);
      const inner = [
        [0, 0.2],
        [0.5, 0.2],
        [0.535, 0.24],
        [0.54, 1.32],
        [0.52, 1.36],
        [0, 1.36],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      liquidTex = new THREE.CanvasTexture(canvas(1024, 512));
      liquidTex.colorSpace = THREE.SRGBColorSpace;
      liquidMat = new THREE.MeshBasicMaterial({ map: liquidTex, toneMapped: false });
      liquid = new THREE.Mesh(new THREE.LatheGeometry(inner, 8, PI / 8), liquidMat);
      root.add(liquid);
      const brass = new THREE.MeshPhysicalMaterial({
        color: 0xc9ae7a,
        metalness: 1,
        roughness: 0.26,
        clearcoat: 0.3,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.1,
      });
      collar = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.08, 64), brass);
      collar.position.y = 1.78;
      root.add(collar);
      cap = new THREE.Mesh(flutedCap(0.4, 0.74, 30), brass);
      cap.position.y = 1.82 + 0.37;
      cap.castShadow = true;
      root.add(cap);
      const capTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.388, 0.388, 0.012, 96),
        new THREE.MeshPhysicalMaterial({ color: 0xd5bd8e, metalness: 1, roughness: 0.12 }),
      );
      capTop.position.y = 1.82 + 0.745;
      root.add(capTop);
      labelTex = new THREE.CanvasTexture(canvas(1024, 768));
      labelTex.colorSpace = THREE.SRGBColorSpace;
      labelTex.anisotropy = 8;
      label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.345),
        new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8, transparent: true }),
      );
      label.position.set(0, 0.78, 0.6145 + 0.004);
      root.add(label);
      const stone = stoneTexture();
      plinth = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.9, 2.4),
        new THREE.MeshStandardMaterial({ map: stone, roughness: 0.9, metalness: 0 }),
      );
      plinth.position.set(0, -0.45, 0);
      plinth.receiveShadow = false;
      scene.add(plinth);
      shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(6.4, 2.4),
        new THREE.ShadowMaterial({ opacity: 0.22 }),
      );
      shadowPlane.rotation.x = -PI / 2;
      shadowPlane.position.y = 0.001;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);
      const wall = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 12),
        new THREE.MeshBasicMaterial({ map: wallTexture(), toneMapped: false }),
      );
      wall.position.set(0, 3, -4.2);
      scene.add(wall);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 20),
        new THREE.MeshBasicMaterial({ color: '#B9A98F', toneMapped: false }),
      );
      floor.rotation.x = -PI / 2;
      floor.position.y = -0.9;
      scene.add(floor);
      backTex = new THREE.CanvasTexture(canvas(2400, 760));
      backTex.colorSpace = THREE.SRGBColorSpace;
      backTex.anisotropy = 8;
      backMat = new THREE.MeshBasicMaterial({
        map: backTex,
        transparent: true,
        alphaTest: 0.04,
        toneMapped: false,
      });
      backType = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.28), backMat);
      backType.position.set(0, 0.95, -2.4);
      scene.add(backType);
      scene.add(new THREE.HemisphereLight(0xfff6ea, 0x9c8b76, 0.3));
      const key = new THREE.DirectionalLight(0xfff1de, 1.7);
      key.position.set(-3.5, 5.5, 3.2);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.left = -3;
      key.shadow.camera.right = 3;
      key.shadow.camera.top = 3;
      key.shadow.camera.bottom = -3;
      key.shadow.radius = 6;
      key.shadow.bias = -0.0004;
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xffe4c4, 0.9);
      rim.position.set(4, 2.5, -3);
      scene.add(rim);
      prepared = true;
    }
    function refresh() {
      if (accentKey !== settings.accent) {
        accentKey = settings.accent;
        paintLiquid();
      }
      const key = settings.product + '|' + settings.accent;
      if (textKey === key) return;
      textKey = key;
      const l = labelTex.image.getContext('2d');
      l.clearRect(0, 0, 1024, 768);
      l.fillStyle = '#F7F2E9';
      l.fillRect(0, 0, 1024, 768);
      l.strokeStyle = '#2A231C';
      l.lineWidth = 3;
      l.strokeRect(36, 36, 952, 696);
      fit(l, 'No. 01', 512, 170, 44, '#2A231C', 800, 'center', 400, sans, 10);
      fit(l, settings.product.toUpperCase(), 512, 420, 168, '#1F1914', 880, 'center', 400, serif, 6);
      l.fillStyle = '#2A231C';
      l.fillRect(432, 478, 160, 2);
      fit(l, 'EAU DE PARFUM', 512, 580, 40, '#2A231C', 800, 'center', 500, sans, 9);
      fit(l, '50 ML · 1.7 FL OZ', 512, 660, 32, '#5A4E43', 800, 'center', 400, sans, 6);
      labelTex.needsUpdate = true;
      const b = backTex.image.getContext('2d');
      b.clearRect(0, 0, 2400, 760);
      const dark = new THREE.Color(settings.accent).lerp(new THREE.Color('#1D1611'), 0.55);
      fit(
        b,
        settings.product.toUpperCase(),
        1200,
        640,
        640,
        '#' + dark.getHexString(),
        2340,
        'center',
        400,
        serif,
        12,
      );
      backTex.needsUpdate = true;
    }
    function ready() {
      if (promise) return promise;
      promise = Promise.resolve().then(() => {
        if (typeof document !== 'undefined') init();
      });
      return promise;
    }
    // Each shot returns a camera position, target, bottle yaw, and field of view.
    function shot(t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        back = tall ? 2.1 : sq ? 1.35 : 1;
      let pos,
        target,
        yaw = 0,
        fov = 30,
        typeOn = 0;
      if (t < 3.4) {
        const q = phase(t, 0, 3.4);
        pos = [mix(1.5, 1.05, q), mix(2.75, 2.45, q), mix(2.1, 2.35, q) * (tall ? 1.4 : 1)];
        target = [mix(-0.15, 0, q), mix(2.0, 1.75, q), 0];
        yaw = mix(-0.3, 0.22, q);
        fov = tall ? 30 : 26;
      } else if (t < 7.4) {
        const q = phase(t, 3.4, 7.4);
        pos = [mix(0.35, -0.15, q), 1.05, mix(3.0, 2.55, q) * back];
        target = [0, 0.95, 0];
        yaw = mix(-0.62, 0.08, q);
        fov = tall ? 36 : 30;
        typeOn = 1;
      } else if (t < 11) {
        const q = phase(t, 7.4, 11);
        pos = [mix(1.9, 1.3, q) * (tall ? 0.7 : 1), mix(1.15, 1.35, q), mix(4.4, 4.9, q) * back];
        target = [0, 0.8, 0];
        yaw = mix(0.45, 0.18, q);
        fov = 30;
      } else {
        const q = phase(t, 11, 13.6);
        const z = tall ? 7.6 : sq ? 7.4 : 6.6,
          ty = tall ? 1.62 : sq ? 1.05 : 1.15;
        pos = [0, mix(1.55, 1.3, q), mix(z + 0.6, z, q)];
        target = [0, ty, 0];
        yaw = mix(-0.22, 0, q);
        fov = 30;
      }
      return { pos, target, yaw, fov, typeOn };
    }
    function overlay(c, w, h, t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        m = Math.round(Math.min(w, h) * 0.06),
        unit = Math.min(w, h) / 1000;
      const ink = '#241D17',
        soft = '#6D6155';
      // A brief dip between shots keeps cuts soft.
      for (const cut of [3.4, 7.4, 11]) {
        const a = 1 - clamp(Math.abs(t - cut) / 0.22);
        if (a > 0) {
          c.globalAlpha = a * 0.92;
          c.fillStyle = '#E6DED1';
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
      tag(phase(t, 0.5, 1.3) * (1 - phase(t, 2.8, 3.3)), () => {
        fit(c, 'No. 01', m, m + 22 * unit, 22 * unit, '#F4EEE4', w * 0.4, 'left', 500, sans, 4 * unit);
        fit(
          c,
          'EAU DE PARFUM',
          m,
          m + 54 * unit,
          18 * unit,
          '#F4EEE4',
          w * 0.5,
          'left',
          500,
          sans,
          5 * unit,
        );
      });
      tag(phase(t, 4.2, 5) * (1 - phase(t, 6.8, 7.3)), () =>
        fit(
          c,
          settings.tagline,
          tall ? w / 2 : m,
          h - m,
          (tall ? 30 : 26) * unit,
          ink,
          w - m * 2,
          tall ? 'center' : 'left',
          400,
          serif,
        ),
      );
      tag(phase(t, 8, 8.8) * (1 - phase(t, 10.4, 10.95)), () => {
        const notes = [
          ['TOP', 'Bergamot, pink pepper'],
          ['HEART', 'Amber, iris'],
          ['BASE', 'Cedar, smoke, vanilla'],
        ];
        const x = tall || sq ? m : w - m - 330 * unit,
          y0 = tall ? h * 0.14 : sq ? h * 0.1 : h * 0.32;
        notes.forEach(([k, v], i) =>
          tag(phase(t, 8.1 + i * 0.25, 8.8 + i * 0.25), () => {
            fit(c, k, x, y0 + i * 70 * unit, 14 * unit, soft, 300 * unit, 'left', 600, sans, 4 * unit);
            fit(c, v, x, y0 + i * 70 * unit + 30 * unit, 26 * unit, ink, 330 * unit, 'left', 400, serif);
          }),
        );
      });
      tag(phase(t, 11.6, 12.8), () => {
        if (!tall && !sq) {
          const y = h * 0.47;
          fit(c, settings.product, m * 1.4, y, 96 * unit, ink, w * 0.34, 'left', 400, serif);
          fit(
            c,
            settings.tagline,
            m * 1.4,
            y + 56 * unit,
            26 * unit,
            soft,
            w * 0.32,
            'left',
            400,
            serif,
          );
          fit(
            c,
            'EAU DE PARFUM  ·  50 ML',
            m * 1.4,
            y + 104 * unit,
            14 * unit,
            soft,
            w * 0.32,
            'left',
            500,
            sans,
            4 * unit,
          );
        } else {
          const y = tall ? h * 0.12 : h * 0.85,
            size = (tall ? 100 : 76) * unit;
          fit(c, settings.product, w / 2, y, size, ink, w - m * 2, 'center', 400, serif);
          fit(
            c,
            settings.tagline,
            w / 2,
            y + (tall ? 56 : 46) * unit,
            (tall ? 28 : 24) * unit,
            soft,
            w - m * 2,
            'center',
            400,
            serif,
          );
          fit(
            c,
            'EAU DE PARFUM  ·  50 ML',
            w / 2,
            y + (tall ? 100 : 84) * unit,
            14 * unit,
            soft,
            w - m * 2,
            'center',
            500,
            sans,
            4 * unit,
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
        product: String(options.product || template.brand || 'Vessel').slice(0, 80),
        tagline: String(options.tagline || template.headline || '')
          .replace(/\n/g, ' ')
          .slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(options.accent || '')
          ? options.accent
          : template.color || '#C8893E',
      };
      refresh();
      const w = out.width,
        h = out.height,
        c = out.getContext('2d', { alpha: false });
      if (renderW !== w || renderH !== h) {
        renderer.setSize(w, h, false);
        renderW = w;
        renderH = h;
      }
      const s = shot(t, ratio);
      camera.aspect = w / h;
      camera.fov = s.fov;
      camera.position.set(...s.pos);
      camera.lookAt(...s.target);
      camera.updateProjectionMatrix();
      root.rotation.y = s.yaw;
      backType.visible = s.typeOn > 0 || (t >= 3.4 && t < 7.4);
      // The hero frame shifts the product right in landscape to leave room for the signature.
      const heroShift = t >= 11 && ratio >= 1.2 ? 1.05 : 0;
      root.position.x = heroShift;
      renderer.render(scene, camera);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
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
        m.dispose();
      });
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      prepared = false;
      promise = null;
      textKey = accentKey = '';
      renderW = renderH = 0;
    }
    return { families: ['filmVessel'], ready, draw, dispose };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createVesselFilm);
})(typeof window !== 'undefined' ? window : globalThis);
