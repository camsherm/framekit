/* Meridian — a modeled automatic watch film. Three.js r160 is supplied locally by the host under its retained MIT license. */
(function (global) {
  function createMeridianFilm(assets = {}) {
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
      serif = '"Didot","Bodoni 72",Georgia,serif';
    const DURATION = 16;
    let THREE,
      renderer,
      scene,
      camera,
      watch,
      dialTex,
      hands = {},
      prepared = false,
      promise,
      renderW = 0,
      renderH = 0;
    let settings = {
        product: 'Meridian',
        tagline: 'Made to be worn for a lifetime.',
        accent: '#2F6F5E',
      },
      dialKey = '';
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
    function environmentMap() {
      const env = new THREE.Scene();
      env.background = new THREE.Color(0.004, 0.004, 0.005);
      const card = (x, y, z, w, h, c) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(c, c, c * 1.02),
            side: THREE.DoubleSide,
          }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        env.add(m);
      };
      card(-4, 2, 4, 1.4, 7, 7);
      card(4.5, 1, 3, 1, 7, 4.5);
      card(0, 6, 1, 7, 1.2, 3);
      card(2, -3, 5, 5, 1, 1.6);
      card(-3, -1, -4, 2, 5, 1.2);
      card(0, 0, 7, 9, 5, 0.55);
      card(0, -6, 0, 9, 4, 0.35);
      const pm = new THREE.PMREMGenerator(renderer);
      let target;
      try {
        target = pm.fromScene(env, 0.02, 0.1, 100);
      } finally {
        pm.dispose();
      }
      return target.texture;
    }
    // A knurled cylinder: shallow ridges around the circumference catch moving light.
    function knurled(radius, length, ridges) {
      const geo = new THREE.CylinderGeometry(radius, radius, length, ridges * 6, 1, false),
        p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          r = Math.hypot(x, z);
        if (r < radius * 0.6) continue;
        const a = Math.atan2(z, x),
          k = 1 - 0.06 * Math.pow(Math.abs(Math.sin((a * ridges) / 2)), 2);
        p.setX(i, (x / r) * radius * k);
        p.setZ(i, (z / r) * radius * k);
      }
      geo.computeVertexNormals();
      return geo;
    }
    function handShape(length, width, tail) {
      const s = new THREE.Shape();
      s.moveTo(-width * 0.5, -tail);
      s.lineTo(width * 0.5, -tail);
      s.lineTo(width * 0.42, length * 0.82);
      s.lineTo(0, length);
      s.lineTo(-width * 0.42, length * 0.82);
      s.closePath();
      return new THREE.ExtrudeGeometry(s, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      });
    }
    function leatherTexture() {
      const cv = canvas(512, 1024),
        c = cv.getContext('2d');
      c.fillStyle = '#3A2518';
      c.fillRect(0, 0, 512, 1024);
      for (let i = 0; i < 2200; i++) {
        c.fillStyle = `rgba(${20 + seeded(i) * 40},${12 + seeded(i + 1) * 20},8,${0.15 + seeded(i + 2) * 0.25})`;
        c.fillRect(
          seeded(i + 3) * 512,
          seeded(i + 4) * 1024,
          2 + seeded(i + 5) * 3,
          1 + seeded(i + 6) * 2,
        );
      }
      c.strokeStyle = 'rgba(214,190,150,.55)';
      c.lineWidth = 3;
      c.setLineDash([14, 10]);
      for (const x of [34, 478]) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 1024);
        c.stroke();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }
    function paintDial() {
      const cv = dialTex.image,
        c = cv.getContext('2d'),
        S = cv.width,
        R = S / 2;
      const base = new THREE.Color(settings.accent),
        hi = base.clone().lerp(new THREE.Color('#FFFFFF'), 0.28),
        lo = base.clone().lerp(new THREE.Color('#000000'), 0.55);
      const conic = c.createConicGradient(-PI / 2, R, R);
      [
        [0, lo],
        [0.12, hi],
        [0.25, lo],
        [0.38, base],
        [0.5, lo],
        [0.62, hi],
        [0.75, lo],
        [0.88, base],
        [1, lo],
      ].forEach(([k, col]) => conic.addColorStop(k, '#' + col.getHexString()));
      c.fillStyle = conic;
      c.fillRect(0, 0, S, S);
      // Sunburst brushing: fine radial lines from the centre.
      c.save();
      c.translate(R, R);
      for (let i = 0; i < 1400; i++) {
        const a = (i / 1400) * TAU;
        c.strokeStyle = `rgba(255,255,255,${0.012 + seeded(i) * 0.03})`;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
        c.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        c.stroke();
      }
      c.restore();
      const vignette = c.createRadialGradient(R, R, R * 0.5, R, R, R);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,.45)');
      c.fillStyle = vignette;
      c.fillRect(0, 0, S, S);
      // Minute track.
      c.save();
      c.translate(R, R);
      for (let i = 0; i < 60; i++) {
        c.save();
        c.rotate((i / 60) * TAU);
        c.fillStyle = 'rgba(235,238,232,.82)';
        c.fillRect(-1.5, -R * 0.955, 3, i % 5 ? R * 0.035 : R * 0.055);
        c.restore();
      }
      c.restore();
      c.strokeStyle = 'rgba(235,238,232,.5)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(R, R, R * 0.955, 0, TAU);
      c.stroke();
      fit(
        c,
        settings.product.toUpperCase(),
        R,
        R * 0.58,
        R * 0.085,
        '#EEF0EA',
        R * 0.9,
        'center',
        500,
        sans,
        R * 0.02,
      );
      fit(
        c,
        'AUTOMATIC',
        R,
        R * 1.42,
        R * 0.042,
        'rgba(238,240,234,.8)',
        R * 0.6,
        'center',
        500,
        sans,
        R * 0.012,
      );
      fit(
        c,
        '100 M  ·  70 H',
        R,
        R * 1.5,
        R * 0.034,
        'rgba(238,240,234,.6)',
        R * 0.6,
        'center',
        500,
        sans,
        R * 0.01,
      );
      dialTex.needsUpdate = true;
    }
    function init() {
      THREE = assets.THREE || globalThis.THREE;
      if (!THREE) throw Error('Meridian requires the bundled Three.js runtime.');
      renderer = new THREE.WebGLRenderer({
        canvas: canvas(32, 32),
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      scene = new THREE.Scene();
      scene.background = new THREE.Color('#0B0C0D');
      camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 30);
      scene.environment = environmentMap();
      // Backdrop: a soft pool of light on a dark sweep.
      const bg = canvas(1024, 1024),
        b = bg.getContext('2d');
      const g = b.createRadialGradient(512, 470, 20, 512, 512, 700);
      g.addColorStop(0, '#2A2C2D');
      g.addColorStop(0.5, '#141516');
      g.addColorStop(1, '#070708');
      b.fillStyle = g;
      b.fillRect(0, 0, 1024, 1024);
      const bgTex = new THREE.CanvasTexture(bg);
      bgTex.colorSpace = THREE.SRGBColorSpace;
      const backdrop = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }),
      );
      backdrop.position.set(0, 0, -6);
      scene.add(backdrop);
      watch = new THREE.Group();
      scene.add(watch);
      const steel = new THREE.MeshPhysicalMaterial({
        color: 0xe6e8ea,
        metalness: 1,
        roughness: 0.1,
        clearcoat: 0.4,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.4,
      });
      const brushed = new THREE.MeshPhysicalMaterial({
        color: 0xc9cdd1,
        metalness: 1,
        roughness: 0.32,
        envMapIntensity: 1.1,
      });
      // Case: a lathe around the z axis (rotated so the dial faces the camera).
      const prof = [
        [0, -0.16],
        [0.86, -0.16],
        [0.95, -0.13],
        [1.0, -0.06],
        [1.0, 0.06],
        [0.97, 0.12],
        [0.92, 0.15],
        [0.9, 0.17],
        [0.875, 0.175],
        [0.862, 0.16],
        [0.862, 0.085],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      const kase = new THREE.Mesh(
        new THREE.LatheGeometry(prof, 160),
        new THREE.MeshPhysicalMaterial({
          color: 0xe6e8ea,
          metalness: 1,
          roughness: 0.1,
          clearcoat: 0.4,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.4,
          side: THREE.DoubleSide,
        }),
      );
      kase.rotation.x = PI / 2;
      watch.add(kase);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.89, 0.03, 24, 160), steel);
      bezel.position.z = 0.17;
      watch.add(bezel);
      // Lugs.
      const lugShape = new THREE.Shape();
      lugShape.moveTo(-0.07, 0);
      lugShape.lineTo(0.07, 0);
      lugShape.bezierCurveTo(0.075, 0.2, 0.06, 0.34, 0.045, 0.42);
      lugShape.quadraticCurveTo(0, 0.45, -0.045, 0.42);
      lugShape.bezierCurveTo(-0.06, 0.34, -0.075, 0.2, -0.07, 0);
      lugShape.closePath();
      const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 6,
        curveSegments: 16,
      });
      for (const sy of [1, -1])
        for (const sx of [1, -1]) {
          const lug = new THREE.Mesh(lugGeo, steel);
          lug.position.set(sx * 0.46, sy * 0.8, -0.07);
          lug.rotation.z = sy > 0 ? 0 : PI;
          watch.add(lug);
        }
      // Crown with knurling and a short stem.
      const crown = new THREE.Mesh(
        knurled(0.12, 0.17, 36),
        new THREE.MeshPhysicalMaterial({
          color: 0xe2e5e8,
          metalness: 1,
          roughness: 0.26,
          envMapIntensity: 2.3,
        }),
      );
      crown.rotation.z = PI / 2;
      crown.position.set(1.12, 0, 0);
      watch.add(crown);
      // Domed crown end with a polished signature ring.
      const crownEnd = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            [0, 0.03],
            [0.06, 0.028],
            [0.1, 0.016],
            [0.112, 0],
          ].map(([r, y]) => new THREE.Vector2(r, y)),
          96,
        ),
        new THREE.MeshPhysicalMaterial({
          color: 0xdadde0,
          metalness: 1,
          roughness: 0.2,
          envMapIntensity: 1.5,
        }),
      );
      crownEnd.rotation.z = -PI / 2;
      crownEnd.position.set(1.205, 0, 0);
      watch.add(crownEnd);
      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 12, 64), steel);
      crownRing.rotation.y = PI / 2;
      crownRing.position.set(1.232, 0, 0);
      watch.add(crownRing);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 32), steel);
      stem.rotation.z = PI / 2;
      stem.position.set(1.02, 0, 0);
      watch.add(stem);
      // Dial.
      dialTex = new THREE.CanvasTexture(canvas(2048, 2048));
      dialTex.colorSpace = THREE.SRGBColorSpace;
      dialTex.anisotropy = 16;
      const dial = new THREE.Mesh(
        new THREE.CircleGeometry(0.86, 160),
        new THREE.MeshPhysicalMaterial({
          map: dialTex,
          metalness: 0.35,
          roughness: 0.38,
          clearcoat: 0.5,
          clearcoatRoughness: 0.2,
          envMapIntensity: 0.8,
        }),
      );
      dial.position.z = 0.09;
      watch.add(dial);
      // Applied indices: real geometry so each one catches the light.
      const indexMat = new THREE.MeshPhysicalMaterial({
          color: 0xf2f2ee,
          metalness: 1,
          roughness: 0.08,
          envMapIntensity: 1.6,
        }),
        lume = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.6 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          double = i === 0,
          len = double ? 0.17 : 0.13,
          wdt = 0.045;
        for (const off of double ? [-0.035, 0.035] : [0]) {
          const g = new THREE.Group();
          const bar = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.03), indexMat);
          g.add(bar);
          const l = new THREE.Mesh(new THREE.BoxGeometry(wdt * 0.45, len * 0.8, 0.002), lume);
          l.position.z = 0.016;
          g.add(l);
          g.position.set(
            Math.sin(a) * 0.68 + Math.cos(a) * off,
            Math.cos(a) * 0.68 - Math.sin(a) * off,
            0.105,
          );
          g.rotation.z = -a;
          watch.add(g);
        }
      }
      const handMat = new THREE.MeshPhysicalMaterial({
        color: 0xf4f4f0,
        metalness: 1,
        roughness: 0.06,
        envMapIntensity: 1.7,
      });
      hands.hour = new THREE.Mesh(handShape(0.46, 0.07, 0.08), handMat);
      hands.hour.position.z = 0.13;
      watch.add(hands.hour);
      hands.minute = new THREE.Mesh(handShape(0.68, 0.055, 0.1), handMat);
      hands.minute.position.z = 0.15;
      watch.add(hands.minute);
      const secShape = new THREE.Shape();
      secShape.moveTo(-0.006, -0.18);
      secShape.lineTo(0.006, -0.18);
      secShape.lineTo(0.004, 0.76);
      secShape.lineTo(-0.004, 0.76);
      secShape.closePath();
      hands.second = new THREE.Mesh(
        new THREE.ExtrudeGeometry(secShape, { depth: 0.006, bevelEnabled: false }),
        new THREE.MeshPhysicalMaterial({ color: 0xe0603a, metalness: 0.4, roughness: 0.3 }),
      );
      hands.second.position.z = 0.17;
      watch.add(hands.second);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 32), handMat);
      pin.rotation.x = PI / 2;
      pin.position.z = 0.18;
      watch.add(pin);
      // Sapphire crystal: a shallow transmissive dome.
      const crystal = new THREE.Mesh(
        new THREE.SphereGeometry(2.6, 96, 32, 0, TAU, 0, Math.asin(0.89 / 2.6)),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0,
          transmission: 1,
          thickness: 0.04,
          ior: 1.5,
          specularIntensity: 0.35,
          envMapIntensity: 0.35,
        }),
      );
      crystal.rotation.x = PI / 2;
      crystal.position.z = 0.17 - (2.6 - Math.sqrt(2.6 * 2.6 - 0.89 * 0.89)) + 0.0;
      crystal.position.z = 0.17 - 2.6 * Math.cos(Math.asin(0.89 / 2.6)) + 0.03;
      watch.add(crystal);
      // Leather strap, curving away from the case on both sides.
      const leather = new THREE.MeshPhysicalMaterial({
        map: leatherTexture(),
        roughness: 0.7,
        sheen: 0.6,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color('#6B4A33'),
      });
      for (const sy of [1, -1]) {
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const a = (i / 24) * 1.25;
          pts.push(
            new THREE.Vector3(0, sy * (1.18 + Math.sin(a) * 1.45), -1.45 + Math.cos(a) * 1.45 - 0.02),
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts),
          shape = new THREE.Shape();
        shape.moveTo(-0.4, -0.045);
        shape.lineTo(0.4, -0.045);
        shape.lineTo(0.4, 0.045);
        shape.lineTo(-0.4, 0.045);
        shape.closePath();
        const strap = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { steps: 60, extrudePath: curve, bevelEnabled: false }),
          leather,
        );
        watch.add(strap);
      }
      scene.add(new THREE.AmbientLight(0xffffff, 0.05));
      const key = new THREE.SpotLight(0xffffff, 60, 20, 0.7, 0.6);
      key.position.set(-3, 4, 5);
      key.target = watch;
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xdde6ff, 0.8);
      rim.position.set(4, 2, -3);
      scene.add(rim);
      prepared = true;
    }
    function ready() {
      if (promise) return promise;
      promise = Promise.resolve().then(() => {
        if (typeof document !== 'undefined') init();
      });
      return promise;
    }
    function setHands(t) {
      // 10:09 with a sweeping seconds hand that eases to a stop for the final hold.
      const sweep = mix(0, 1, phase(t, 0, 14.4)) * 14.4 + 0;
      const sec = (sweep / 60) * TAU + (42 / 60) * TAU;
      hands.second.rotation.z = -sec;
      hands.minute.rotation.z = -(9.5 / 60) * TAU - sec / 60;
      hands.hour.rotation.z = -(10.16 / 12) * TAU;
    }
    function shot(t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        back = tall ? 1.9 : sq ? 1.3 : 1;
      if (t < 3.4) {
        const q = phase(t, 0, 3.4);
        return {
          pos: [mix(1.95, 1.6, q), mix(-0.25, 0.3, q), mix(1.0, 1.35, q) * (tall ? 1.4 : 1)],
          target: [mix(1.05, 0.95, q), 0, 0],
          rot: [mix(0.08, 0.02, q), mix(-0.35, -0.2, q), 0],
          fov: 24,
        };
      }
      if (t < 7.2) {
        const q = phase(t, 3.4, 7.2);
        return {
          pos: [mix(-0.55, 0.45, q), mix(0.75, 0.55, q), mix(1.55, 1.45, q) * (tall ? 1.35 : 1)],
          target: [mix(-0.2, 0.15, q), mix(0.15, 0.05, q), 0],
          rot: [0, 0, 0],
          fov: 26,
        };
      }
      if (t < 11) {
        const q = phase(t, 7.2, 11);
        return {
          pos: [tall ? 0 : -0.9, 0.3, 5.6 * back],
          target: [0, 0, 0],
          rot: [mix(0.95, 0.18, q), mix(-1.1, -0.35, q), mix(0.25, 0.05, q)],
          fov: 26,
        };
      }
      const q = phase(t, 11, 13.8);
      return {
        pos: [0, 0, tall ? 11.8 : sq ? 8.6 : 7.0],
        target: [tall ? 0 : sq ? 0 : -1.3, tall ? -1.15 : sq ? -0.55 : 0, 0],
        rot: [mix(0.3, 0.12, q), mix(-0.5, -0.18, q), mix(0.1, 0, q)],
        fov: 26,
      };
    }
    function overlay(c, w, h, t, ratio) {
      const tall = ratio < 0.9,
        sq = ratio >= 0.9 && ratio < 1.2,
        m = Math.round(Math.min(w, h) * 0.065),
        unit = Math.min(w, h) / 1000;
      for (const cut of [3.4, 7.2, 11]) {
        const a = 1 - clamp(Math.abs(t - cut) / 0.2);
        if (a > 0) {
          c.globalAlpha = a;
          c.fillStyle = '#070708';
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
      const caption = (a, k, v) =>
        tag(a, () => {
          fit(c, k, m, h - m - 34 * unit, 13 * unit, '#8A8F93', w * 0.6, 'left', 600, sans, 4 * unit);
          fit(c, v, m, h - m, 24 * unit, '#E9ECEE', w - m * 2, 'left', 400, sans);
        });
      caption(phase(t, 0.6, 1.3) * (1 - phase(t, 2.8, 3.3)), 'THE CROWN', 'Knurled steel, screw-down.');
      caption(
        phase(t, 4, 4.7) * (1 - phase(t, 6.6, 7.1)),
        'THE DIAL',
        'Sunburst finish, applied indices.',
      );
      tag(phase(t, 7.9, 8.6) * (1 - phase(t, 10.4, 10.9)), () => {
        const specs = [
          ['39 MM', 'Case'],
          ['100 M', 'Water resistance'],
          ['70 H', 'Power reserve'],
        ];
        specs.forEach(([v, k], i) =>
          tag(phase(t, 8 + i * 0.25, 8.7 + i * 0.25), () => {
            const x = tall ? m : w - m - 260 * unit,
              y = (tall ? h * 0.1 : sq ? h * 0.12 : h * 0.3) + i * 92 * unit;
            fit(c, v, x, y, 40 * unit, '#EDEFF0', 260 * unit, 'left', 300, sans);
            fit(
              c,
              k.toUpperCase(),
              x,
              y + 28 * unit,
              12 * unit,
              '#8A8F93',
              260 * unit,
              'left',
              600,
              sans,
              3 * unit,
            );
          }),
        );
      });
      tag(phase(t, 11.6, 12.8), () => {
        if (!tall && !sq) {
          const x = m * 1.4,
            y = h * 0.46;
          fit(c, settings.product, x, y, 84 * unit, '#F1F2F3', w * 0.4, 'left', 300, sans, 2 * unit);
          fit(c, settings.tagline, x, y + 52 * unit, 24 * unit, '#A3A8AC', w * 0.4, 'left', 400, sans);
          fit(
            c,
            'AUTOMATIC  ·  39 MM  ·  STEEL',
            x,
            y + 100 * unit,
            13 * unit,
            '#7E8488',
            w * 0.4,
            'left',
            600,
            sans,
            4 * unit,
          );
        } else {
          const y = tall ? h * 0.72 : h * 0.8;
          fit(
            c,
            settings.product,
            w / 2,
            y,
            (tall ? 88 : 76) * unit,
            '#F1F2F3',
            w - m * 2,
            'center',
            300,
            sans,
            2 * unit,
          );
          fit(
            c,
            settings.tagline,
            w / 2,
            y + 50 * unit,
            24 * unit,
            '#A3A8AC',
            w - m * 2,
            'center',
            400,
            sans,
          );
          fit(
            c,
            'AUTOMATIC  ·  39 MM  ·  STEEL',
            w / 2,
            y + 92 * unit,
            13 * unit,
            '#7E8488',
            w - m * 2,
            'center',
            600,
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
        product: String(options.product || template.brand || 'Meridian').slice(0, 80),
        tagline: String(options.tagline || template.headline || '')
          .replace(/\n/g, ' ')
          .slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(options.accent || '')
          ? options.accent
          : template.color || '#2F6F5E',
      };
      const key = settings.product + '|' + settings.accent;
      if (dialKey !== key) {
        dialKey = key;
        paintDial();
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
      setHands(t);
      watch.rotation.set(...s.rot);
      camera.aspect = w / h;
      camera.fov = s.fov;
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
      prepared = false;
      promise = null;
      dialKey = '';
      renderW = renderH = 0;
    }
    return { families: ['filmMeridian'], ready, draw, dispose };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createMeridianFilm);
})(typeof window !== 'undefined' ? window : globalThis);
