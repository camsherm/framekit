/* Aura Device — a modeled phone and live app interface film. Three.js r160 is supplied locally by the host under its retained MIT license. */
(function (global) {
  function createAuraDeviceFilm(assets = {}) {
    const PI = Math.PI,
      TAU = PI * 2,
      clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      mix = (a, b, p) => a + (b - a) * p;
    const smooth = (x) => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      phase = (t, a, b) => smooth((t - a) / (b - a));
    const sans =
      '-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Helvetica,Arial,sans-serif';
    const DURATION = 16,
      PW = 0.74,
      PH = 1.54,
      PR = 0.12,
      SW = 780,
      SH = 1624;
    let THREE,
      renderer,
      scene,
      camera,
      phones = [],
      prepared = false,
      promise,
      renderW = 0,
      renderH = 0;
    let settings = { product: 'Aura', tagline: 'Your day, in focus.', accent: '#6E7BFF' };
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
    function rr(c, x, y, w, h, r, fill, stroke, lw = 2) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = lw;
        c.stroke();
      }
    }
    function hexA(hex, a) {
      return (
        hex +
        Math.round(clamp(a) * 255)
          .toString(16)
          .padStart(2, '0')
      );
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
    function environmentMap() {
      const env = new THREE.Scene();
      env.background = new THREE.Color(0.75, 0.75, 0.77);
      const card = (x, y, z, w, h, c) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c), side: THREE.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        env.add(m);
      };
      card(-4, 3, 4, 2, 7, 6);
      card(4, 0, 3, 1, 7, 3.5);
      card(0, 6, 0, 6, 1.5, 2.5);
      card(0, -5, 2, 8, 2, 0.25);
      card(0, 0, -6, 4, 4, 0.4);
      const pm = new THREE.PMREMGenerator(renderer);
      let target;
      try {
        target = pm.fromScene(env, 0.03, 0.1, 100);
      } finally {
        pm.dispose();
      }
      return target.texture;
    }
    // ---------- App interface ----------
    function statusBar(c, dark) {
      const ink = dark ? '#FFFFFF' : '#111216';
      fit(c, '9:41', 92, 74, 34, ink, 120, 'left', 600);
      rr(c, SW - 150, 52, 52, 26, 8, null, ink, 2.5);
      rr(c, SW - 146, 56, 38, 18, 5, ink);
      rr(c, SW / 2 - 110, 34, 220, 64, 32, '#000000');
    }
    function today(c, t) {
      const a = settings.accent;
      c.fillStyle = '#F6F6F8';
      c.fillRect(0, 0, SW, SH);
      const glow = c.createRadialGradient(SW * 0.8, 120, 10, SW * 0.8, 120, 700);
      glow.addColorStop(0, hexA(a, 0.28));
      glow.addColorStop(1, hexA(a, 0));
      c.fillStyle = glow;
      c.fillRect(0, 0, SW, SH);
      statusBar(c, false);
      fit(c, 'Tuesday, 21 October', 56, 200, 26, '#7A7C86', 500, 'left', 500);
      fit(c, 'Good morning', 56, 262, 58, '#111216', 600, 'left', 700);
      const p = phase(t, 0, 1.6),
        cx = SW / 2,
        cy = 520,
        r = 170;
      c.lineCap = 'round';
      c.lineWidth = 34;
      c.strokeStyle = '#E4E5EB';
      c.beginPath();
      c.arc(cx, cy, r, 0, TAU);
      c.stroke();
      const grad = c.createConicGradient(-PI / 2, cx, cy);
      grad.addColorStop(0, hexA(a, 0.55));
      grad.addColorStop(0.82, a);
      grad.addColorStop(1, a);
      c.strokeStyle = grad;
      c.beginPath();
      c.arc(cx, cy, r, -PI / 2, -PI / 2 + TAU * 0.82 * p);
      c.stroke();
      fit(c, String(Math.round(82 * p)), cx, cy + 34, 112, '#111216', 300, 'center', 300);
      fit(c, 'FOCUS SCORE', cx, cy + 80, 20, '#7A7C86', 300, 'center', 600, sans, 3);
      const events = [
        ['8:30', 'Design review', 'Studio · 45 min', a],
        ['11:00', 'Deep work', 'Focus block · 2 h', '#2BB673'],
        ['14:30', 'Coffee with Maya', 'Corner café', '#F2994A'],
      ];
      events.forEach(([time, title, sub, col], i) => {
        const k = phase(t, 0.5 + i * 0.18, 1.3 + i * 0.18),
          y = 790 + i * 154 + (1 - k) * 60;
        c.globalAlpha = k;
        rr(c, 40, y, SW - 80, 132, 30, '#FFFFFF');
        rr(c, 40, y, SW - 80, 132, 30, null, '#ECECF1');
        rr(c, 70, y + 32, 8, 68, 4, col);
        fit(c, title, 104, y + 60, 32, '#111216', 420, 'left', 600);
        fit(c, sub, 104, y + 100, 24, '#7A7C86', 420, 'left', 400);
        fit(c, time, SW - 76, y + 60, 26, '#7A7C86', 140, 'right', 500);
        c.globalAlpha = 1;
      });
      rr(c, 40, 1290, (SW - 100) / 2, 170, 30, '#FFFFFF');
      rr(c, 60 + (SW - 100) / 2, 1290, (SW - 100) / 2, 170, 30, '#111216');
      fit(c, '7h 42m', 72, 1372, 44, '#111216', 260, 'left', 600);
      fit(c, 'Sleep', 72, 1414, 24, '#7A7C86', 200, 'left', 500);
      fit(c, '18°', 92 + (SW - 100) / 2, 1372, 44, '#FFFFFF', 260, 'left', 600);
      fit(c, 'Clear · Lisbon', 92 + (SW - 100) / 2, 1414, 24, '#A6A8B2', 260, 'left', 500);
      rr(c, SW / 2 - 140, SH - 40, 280, 10, 5, '#111216');
    }
    function focus(c, t) {
      const a = settings.accent,
        g = c.createLinearGradient(0, 0, 0, SH);
      g.addColorStop(0, '#0F1020');
      g.addColorStop(1, '#1B1C3A');
      c.fillStyle = g;
      c.fillRect(0, 0, SW, SH);
      const orb = c.createRadialGradient(SW / 2, 700, 20, SW / 2, 700, 520);
      orb.addColorStop(0, hexA(a, 0.55));
      orb.addColorStop(1, hexA(a, 0));
      c.fillStyle = orb;
      c.fillRect(0, 0, SW, SH);
      statusBar(c, true);
      fit(c, 'Deep work', SW / 2, 230, 44, '#FFFFFF', 600, 'center', 600);
      fit(c, 'Session 2 of 4', SW / 2, 278, 24, '#9A9CC0', 400, 'center', 500);
      const p = 0.62 + 0.06 * phase(t, 0, 3),
        cx = SW / 2,
        cy = 700,
        r = 250;
      c.lineCap = 'round';
      c.lineWidth = 14;
      c.strokeStyle = 'rgba(255,255,255,.12)';
      c.beginPath();
      c.arc(cx, cy, r, 0, TAU);
      c.stroke();
      c.strokeStyle = '#FFFFFF';
      c.beginPath();
      c.arc(cx, cy, r, -PI / 2, -PI / 2 + TAU * p);
      c.stroke();
      const ex = cx + Math.cos(-PI / 2 + TAU * p) * r,
        ey = cy + Math.sin(-PI / 2 + TAU * p) * r;
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(ex, ey, 18, 0, TAU);
      c.fill();
      const secs = Math.round(1452 - 180 * phase(t, 0, 3));
      fit(
        c,
        `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`,
        cx,
        cy + 46,
        140,
        '#FFFFFF',
        460,
        'center',
        200,
      );
      fit(c, 'Notifications paused', cx, cy + 110, 24, '#9A9CC0', 400, 'center', 500);
      [
        [-150, 'Pause'],
        [0, 'Stop'],
        [150, 'Sound'],
      ].forEach(([dx, l]) => {
        rr(c, cx + dx - 54, 1180, 108, 108, 54, 'rgba(255,255,255,.12)');
        fit(c, l, cx + dx, 1330, 22, '#C9CAE0', 140, 'center', 500);
      });
      rr(c, cx - 48 - 150 + 34, 1214, 12, 40, 4, '#FFFFFF');
      rr(c, cx - 150 + 10, 1214, 12, 40, 4, '#FFFFFF');
      rr(c, cx - 18, 1216, 36, 36, 8, '#FFFFFF');
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(cx + 132, 1222);
      c.lineTo(cx + 132, 1246);
      c.moveTo(cx + 150, 1214);
      c.lineTo(cx + 150, 1254);
      c.moveTo(cx + 168, 1222);
      c.lineTo(cx + 168, 1246);
      c.stroke();
      rr(c, SW / 2 - 140, SH - 40, 280, 10, 5, '#FFFFFF');
    }
    function insights(c, t) {
      const a = settings.accent;
      c.fillStyle = '#FFFFFF';
      c.fillRect(0, 0, SW, SH);
      statusBar(c, false);
      fit(c, 'This week', 56, 230, 58, '#111216', 600, 'left', 700);
      fit(c, 'Focus time is up 18%', 56, 282, 26, '#2BB673', 600, 'left', 600);
      const vals = [3.2, 4.1, 2.6, 5.0, 4.4, 1.8, 2.9],
        days = 'MTWTFSS',
        base = 820,
        max = 440,
        bw = 64,
        gap = (SW - 112 - bw * 7) / 6;
      vals.forEach((v, i) => {
        const k = phase(t, 0.2 + i * 0.08, 1 + i * 0.08),
          hh = (v / 5) * max * k,
          x = 56 + i * (bw + gap);
        rr(c, x, base - max, bw, max, 20, '#F1F2F6');
        rr(c, x, base - hh, bw, hh, 20, i === 3 ? a : hexA(a, 0.4));
        fit(c, days[i], x + bw / 2, base + 46, 24, '#7A7C86', 60, 'center', 600);
      });
      fit(c, '5.0 h', 56 + 3 * (bw + gap) + bw / 2, base - max - 22, 26, '#111216', 140, 'center', 700);
      const cards = [
        ['23.9 h', 'Total focus'],
        ['12 days', 'Current streak'],
        ['7h 30m', 'Average sleep'],
        ['94%', 'Goals met'],
      ];
      cards.forEach(([v, l], i) => {
        const x = 40 + (i % 2) * ((SW - 100) / 2 + 20),
          y = 960 + Math.floor(i / 2) * 200;
        rr(c, x, y, (SW - 100) / 2, 176, 30, '#F6F6F8');
        fit(c, v, x + 32, y + 88, 48, '#111216', 280, 'left', 600);
        fit(c, l, x + 32, y + 132, 24, '#7A7C86', 280, 'left', 500);
      });
      rr(c, SW / 2 - 140, SH - 40, 280, 10, 5, '#111216');
    }
    function paintScreen(phone, kind, t) {
      const c = phone.screenTex.image.getContext('2d');
      c.save();
      c.clearRect(0, 0, SW, SH);
      c.beginPath();
      c.roundRect(0, 0, SW, SH, 92);
      c.clip();
      if (kind === 'today') today(c, t);
      else if (kind === 'focus') focus(c, t);
      else if (kind === 'insights') insights(c, t);
      else {
        c.fillStyle = '#050506';
        c.fillRect(0, 0, SW, SH);
      }
      c.restore();
      phone.screenTex.needsUpdate = true;
    }
    // ---------- Device ----------
    function makePhone(frameMat, backMat, lensGlass, ringMat) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedShape(PW - 0.03, PH - 0.03, PR - 0.015), {
          depth: 0.05,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.015,
          bevelSegments: 8,
          curveSegments: 24,
        }),
        frameMat,
      );
      body.position.z = -0.025;
      g.add(body);
      const screenTex = new THREE.CanvasTexture(canvas(SW, SH));
      screenTex.colorSpace = THREE.SRGBColorSpace;
      screenTex.anisotropy = 8;
      const bezel = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedShape(PW - 0.012, PH - 0.012, PR - 0.006), 24),
        new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.08, clearcoat: 1 }),
      );
      bezel.position.z = 0.0415;
      g.add(bezel);
      const screen = new THREE.Mesh(
        planeUV(
          new THREE.ShapeGeometry(roundedShape(PW - 0.05, PH - 0.05, PR - 0.025), 24),
          PW - 0.05,
          PH - 0.05,
        ),
        new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
      );
      screen.position.z = 0.042;
      g.add(screen);
      const glare = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedShape(PW - 0.012, PH - 0.012, PR - 0.006), 24),
        new THREE.MeshPhysicalMaterial({
          color: 0x000000,
          roughness: 0.04,
          clearcoat: 1,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          envMapIntensity: 0.16,
        }),
      );
      glare.position.z = 0.0425;
      g.add(glare);
      const back = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedShape(PW - 0.012, PH - 0.012, PR - 0.006), 24),
        backMat,
      );
      back.position.z = -0.0415;
      back.rotation.y = PI;
      g.add(back);
      // Camera module: a raised plateau with three lenses and a flash.
      const plateau = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedShape(0.3, 0.3, 0.07), {
          depth: 0.012,
          bevelEnabled: true,
          bevelThickness: 0.006,
          bevelSize: 0.006,
          bevelSegments: 4,
        }),
        backMat,
      );
      plateau.rotation.y = PI;
      plateau.position.set(PW / 2 - 0.2, PH / 2 - 0.2, -0.041);
      g.add(plateau);
      for (const [dx, dy] of [
        [-0.065, 0.065],
        [-0.065, -0.065],
        [0.065, 0],
      ]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.022, 64), ringMat);
        ring.rotation.x = PI / 2;
        ring.position.set(PW / 2 - 0.2 - dx, PH / 2 - 0.2 + dy, -0.066);
        g.add(ring);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 64), lensGlass);
        lens.rotation.y = PI;
        lens.position.set(PW / 2 - 0.2 - dx, PH / 2 - 0.2 + dy, -0.0775);
        g.add(lens);
        const iris = new THREE.Mesh(
          new THREE.CircleGeometry(0.018, 48),
          new THREE.MeshPhysicalMaterial({
            color: 0x1b2340,
            metalness: 0.4,
            roughness: 0.1,
            iridescence: 1,
            iridescenceIOR: 1.6,
          }),
        );
        iris.rotation.y = PI;
        iris.position.set(PW / 2 - 0.2 - dx, PH / 2 - 0.2 + dy, -0.078);
        g.add(iris);
      }
      const flash = new THREE.Mesh(
        new THREE.CircleGeometry(0.018, 32),
        new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.4 }),
      );
      flash.rotation.y = PI;
      flash.position.set(PW / 2 - 0.2 - 0.065, PH / 2 - 0.2 + 0.065 + 0.0, -0.054);
      flash.position.set(PW / 2 - 0.2 - 0.07, PH / 2 - 0.2 - 0.0, -0.054);
      g.add(flash);
      for (const [y, len, side] of [
        [0.32, 0.16, -1],
        [0.12, 0.1, -1],
        [-0.0, 0.1, -1],
        [0.18, 0.22, 1],
      ]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, len, 0.022), frameMat);
        b.position.set(side * (PW / 2 + 0.004), y, 0);
        g.add(b);
      }
      g.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      return { group: g, screenTex };
    }
    function init() {
      THREE = assets.THREE || globalThis.THREE;
      if (!THREE) throw Error('Aura Device requires the bundled Three.js runtime.');
      renderer = new THREE.WebGLRenderer({
        canvas: canvas(32, 32),
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.VSMShadowMap;
      scene = new THREE.Scene();
      scene.background = new THREE.Color('#ECECEF');
      camera = new THREE.PerspectiveCamera(26, 16 / 9, 0.4, 30);
      scene.environment = environmentMap();
      const bgc = canvas(1024, 1024),
        b = bgc.getContext('2d'),
        g = b.createRadialGradient(512, 430, 40, 512, 512, 760);
      g.addColorStop(0, '#FBFBFC');
      g.addColorStop(0.6, '#EAEAEE');
      g.addColorStop(1, '#D8D8DE');
      b.fillStyle = g;
      b.fillRect(0, 0, 1024, 1024);
      const bgTex = new THREE.CanvasTexture(bgc);
      bgTex.colorSpace = THREE.SRGBColorSpace;
      const backdrop = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }),
      );
      backdrop.position.z = -3.2;
      scene.add(backdrop);
      const catcher = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        new THREE.ShadowMaterial({ opacity: 0.1 }),
      );
      catcher.position.z = -0.9;
      catcher.receiveShadow = true;
      scene.add(catcher);
      const frameMat = new THREE.MeshPhysicalMaterial({
        color: 0xbdb8b0,
        metalness: 1,
        roughness: 0.34,
        envMapIntensity: 1.25,
      });
      const backMat = new THREE.MeshPhysicalMaterial({
        color: 0xdcd8d2,
        metalness: 0,
        roughness: 0.48,
        clearcoat: 0.3,
        clearcoatRoughness: 0.5,
        sheen: 0.2,
      });
      const lensGlass = new THREE.MeshPhysicalMaterial({
        color: 0x07080b,
        metalness: 0.2,
        roughness: 0.05,
        clearcoat: 1,
        envMapIntensity: 1.5,
      });
      const ringMat = new THREE.MeshPhysicalMaterial({
        color: 0xc8c3bc,
        metalness: 1,
        roughness: 0.2,
        envMapIntensity: 1.3,
      });
      for (let i = 0; i < 3; i++) {
        const p = makePhone(frameMat, backMat, lensGlass, ringMat);
        scene.add(p.group);
        phones.push(p);
      }
      scene.add(new THREE.HemisphereLight(0xffffff, 0xc8c8d0, 0.7));
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(-1.2, 2.2, 6);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
      key.shadow.radius = 28;
      key.shadow.blurSamples = 25;
      key.shadow.bias = -0.0008;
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
    function place(p, pos, rot, visible = true) {
      p.group.visible = visible;
      p.group.position.set(...pos);
      p.group.rotation.set(...rot);
    }
    function shot(t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        dist = tall ? 6.4 : sq ? 4.9 : 4.2;
      const [a, b, c] = phones;
      if (t < 3.2) {
        const q = phase(t, 0, 3.2);
        place(
          a,
          [mix(0.3, 0.05, q), mix(-0.25, 0, q), 0],
          [mix(-0.25, -0.1, q), PI + mix(0.55, 0.3, q), mix(0.1, 0.04, q)],
        );
        place(b, [0, 0, 0], [0, 0, 0], false);
        place(c, [0, 0, 0], [0, 0, 0], false);
        return {
          pos: [mix(-0.3, 0.1, q), mix(0.25, 0.15, q), dist * mix(0.8, 0.72, q)],
          target: [0.05, 0.2, 0],
          screens: ['off'],
        };
      }
      if (t < 7.4) {
        const q = phase(t, 3.2, 5.6),
          d = phase(t, 5.6, 7.4);
        place(a, [0, 0, 0], [mix(-0.1, -0.06, q), mix(PI + 0.3, -0.28, q) + d * 0.12, mix(0.04, 0, q)]);
        place(b, [0, 0, 0], [0, 0, 0], false);
        place(c, [0, 0, 0], [0, 0, 0], false);
        return {
          pos: [0, 0.05, dist * mix(0.95, 0.82, d)],
          target: [0, 0, 0],
          screens: [t > 4.4 ? 'today' : 'off'],
          screenT: [t - 4.6],
        };
      }
      if (t < 11.4) {
        const q = phase(t, 7.4, 9.2),
          s = tall ? 0.42 : 0.9,
          f = mix(0.2, 1, q);
        place(a, [0, 0, tall ? 0.5 : 0.25], [-0.04, -0.12 + (t - 7.4) * 0.015, 0]);
        place(
          b,
          [-s * f, tall ? 0.62 * f : -0.05, tall ? -0.45 : -0.15],
          [-0.02, (tall ? 0.22 : 0.35) * f, 0.05 * f],
        );
        place(
          c,
          [s * f, tall ? -0.62 * f : -0.05, tall ? -0.45 : -0.15],
          [-0.02, -(tall ? 0.3 : 0.45) * f, -0.05 * f],
        );
        return {
          pos: [0, 0, dist * (tall ? 1.15 : 1.2)],
          target: [0, 0, 0],
          screens: ['today', 'focus', 'insights'],
          screenT: [3, t - 7.4 + 0.4, t - 7.4 + 0.6],
        };
      }
      const q = phase(t, 11.4, 13.6);
      place(
        a,
        [tall ? 0 : sq ? 0 : 0.78, tall ? 0.12 : sq ? 0.1 : 0, 0],
        [mix(-0.08, -0.05, q), mix(-0.55, -0.32, q) * (tall || sq ? 0.55 : 1), mix(0.03, 0, q)],
      );
      place(b, [0, 0, 0], [0, 0, 0], false);
      place(c, [0, 0, 0], [0, 0, 0], false);
      return {
        pos: [0, 0, dist * (tall ? 0.98 : sq ? 1.15 : 1.02)],
        target: [0, tall ? -0.42 : sq ? -0.32 : 0, 0],
        screens: ['today'],
        screenT: [3],
      };
    }
    function overlay(c, w, h, t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        m = Math.round(Math.min(w, h) * 0.065),
        unit = Math.min(w, h) / 1000,
        ink = '#111216',
        soft = '#6F717A';
      for (const cut of [7.4, 11.4]) {
        const a = 1 - clamp(Math.abs(t - cut) / 0.22);
        if (a > 0) {
          c.globalAlpha = a;
          c.fillStyle = '#ECECEF';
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
      tag(phase(t, 0.5, 1.2) * (1 - phase(t, 2.6, 3.1)), () => {
        fit(
          c,
          'Introducing',
          tall ? w / 2 : m,
          tall ? h * 0.12 : h * 0.5,
          26 * unit,
          soft,
          w * 0.4,
          tall ? 'center' : 'left',
          500,
        );
        fit(
          c,
          settings.product,
          tall ? w / 2 : m,
          (tall ? h * 0.12 : h * 0.5) + 70 * unit,
          74 * unit,
          ink,
          tall ? w - m * 2 : w * 0.3,
          tall ? 'center' : 'left',
          700,
        );
      });
      tag(phase(t, 7.9, 8.6) * (1 - phase(t, 10.8, 11.3)), () =>
        fit(
          c,
          'Plan it. Focus. See the difference.',
          w / 2,
          tall ? h * 0.08 : h - m * 0.9,
          (tall ? 30 : 26) * unit,
          ink,
          w - m * 2,
          'center',
          600,
        ),
      );
      tag(phase(t, 11.9, 12.9), () => {
        if (!tall && !sq) {
          const x = m * 1.6,
            y = h * 0.42;
          fit(c, settings.product, x, y, 104 * unit, ink, w * 0.4, 'left', 700, sans, -2 * unit);
          fit(c, settings.tagline, x, y + 60 * unit, 30 * unit, soft, w * 0.4, 'left', 500);
          rr(c, x, y + 104 * unit, 210 * unit, 60 * unit, 30 * unit, ink);
          fit(
            c,
            'Get the app',
            x + 105 * unit,
            y + 143 * unit,
            22 * unit,
            '#FFFFFF',
            180 * unit,
            'center',
            600,
          );
        } else {
          const y = tall ? h * 0.83 : h * 0.86;
          fit(
            c,
            settings.product,
            w / 2,
            y,
            (tall ? 96 : 80) * unit,
            ink,
            w - m * 2,
            'center',
            700,
            sans,
            -2 * unit,
          );
          fit(c, settings.tagline, w / 2, y + 54 * unit, 28 * unit, soft, w - m * 2, 'center', 500);
          rr(c, w / 2 - 105 * unit, y + 88 * unit, 210 * unit, 56 * unit, 28 * unit, ink);
          fit(c, 'Get the app', w / 2, y + 125 * unit, 21 * unit, '#FFFFFF', 180 * unit, 'center', 600);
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
        product: String(options.product || template.brand || 'Aura').slice(0, 80),
        tagline: String(options.tagline || template.headline || '')
          .replace(/\n/g, ' ')
          .slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(options.accent || '')
          ? options.accent
          : template.color || '#6E7BFF',
      };
      const w = out.width,
        h = out.height,
        c = out.getContext('2d', { alpha: false });
      if (renderW !== w || renderH !== h) {
        renderer.setSize(w, h, false);
        renderW = w;
        renderH = h;
      }
      const s = shot(t, ratio);
      s.screens.forEach((kind, i) => paintScreen(phones[i], kind, (s.screenT || [])[i] || 0));
      camera.aspect = w / h;
      camera.position.set(...s.pos);
      camera.lookAt(...s.target);
      camera.updateProjectionMatrix();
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
      phones = [];
      prepared = false;
      promise = null;
      renderW = renderH = 0;
    }
    return { families: ['filmAuraDevice'], ready, draw, dispose };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createAuraDeviceFilm);
})(typeof window !== 'undefined' ? window : globalThis);
