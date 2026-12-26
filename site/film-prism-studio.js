/* Prism Studio — original three-part machined-ribbon sculpture and brand film.
   Three.js r160 is supplied locally by the host under its retained MIT license. */
(function (global) {
  function createPrismStudio(assets = {}) {
    const PI = Math.PI,
      TAU = PI * 2,
      clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      mix = (a, b, p) => a + (b - a) * p;
    const smooth = (x) => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      phase = (t, a, b) => smooth((t - a) / (b - a));
    let THREE,
      renderer,
      scene,
      camera,
      sculpture,
      parts = [],
      joints = [],
      silver,
      cutMetal,
      environmentCard,
      environment,
      pmrem,
      environmentTarget,
      backType,
      frontType,
      typeKey = '',
      prepared = false,
      promise,
      renderW = 0,
      renderH = 0;
    let settings = { product: 'Prism', tagline: 'A different point of view.', accent: '#A39378' };
    function canvas(w, h) {
      const el = document.createElement('canvas');
      el.width = w;
      el.height = h;
      return el;
    }
    function line(
      ctx,
      s,
      x,
      y,
      size,
      color,
      width = Infinity,
      align = 'left',
      weight = 500,
      spacing = 0,
    ) {
      s = String(s);
      ctx.font = `${weight} ${size}px Arial`;
      let m = ctx.measureText(s).width + (s.length - 1) * spacing;
      if (m > width) {
        const r = width / m;
        size *= r;
        spacing *= r;
        ctx.font = `${weight} ${size}px Arial`;
        m = width;
      }
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = color;
      ctx.textAlign = align;
      if (!spacing) {
        ctx.fillText(s, x, y);
        return;
      }
      let xx = align === 'center' ? x - m / 2 : align === 'right' ? x - m : x;
      ctx.textAlign = 'left';
      for (const ch of s) {
        ctx.fillText(ch, xx, y);
        xx += ctx.measureText(ch).width + spacing;
      }
    }
    function point(u) {
      return new THREE.Vector3(
        1.52 * (Math.sin(u) + 0.19 * Math.sin(2 * u)),
        1.52 * (Math.cos(u) - 0.19 * Math.cos(2 * u)),
        0.17 * Math.sin(3 * u),
      );
    }
    function frame(u) {
      const p = point(u),
        tan = point(u + 0.0001)
          .sub(point(u - 0.0001))
          .normalize(),
        n = new THREE.Vector3(-tan.y, tan.x, 0).normalize(),
        b = new THREE.Vector3().crossVectors(tan, n).normalize();
      return { p, tan, n, b };
    }
    // Rounded rectangular section has analytic normals, including flat faces and curved bevels.
    // The longitudinal mesh is indexed; no per-triangle material approximation is used.
    function ribbon(start, end, profileScale = 1) {
      const profile = [],
        a = 0.258,
        b = 0.158,
        r = 0.105;
      for (let k = 0; k < 4; k++) {
        const cx = k === 0 || k === 3 ? a - r : -a + r,
          cy = k < 2 ? b - r : -b + r;
        for (let j = 0; j <= 10; j++) {
          const ang = ((k * 90 + j * 9) * PI) / 180;
          profile.push({
            x: cx + r * Math.cos(ang),
            y: cy + r * Math.sin(ang),
            nx: Math.cos(ang),
            ny: Math.sin(ang),
          });
        }
      }
      const pos = [],
        norm = [],
        uv = [],
        idx = [],
        cols = profile.length,
        rows = 160;
      for (let i = 0; i <= rows; i++) {
        const u = mix(start, end, i / rows),
          f = frame(u),
          twist = 0.14 * Math.sin(3 * u);
        const nn = f.n.clone().multiplyScalar(Math.cos(twist)).addScaledVector(f.b, Math.sin(twist)),
          bb = f.b.clone().multiplyScalar(Math.cos(twist)).addScaledVector(f.n, -Math.sin(twist));
        for (let j = 0; j < cols; j++) {
          const p = profile[j],
            v = f.p
              .clone()
              .addScaledVector(nn, p.x * profileScale)
              .addScaledVector(bb, p.y * profileScale),
            n = nn.clone().multiplyScalar(p.nx).addScaledVector(bb, p.ny).normalize();
          pos.push(v.x, v.y, v.z);
          norm.push(n.x, n.y, n.z);
          uv.push(i / rows, j / cols);
        }
      }
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++) {
          const a = i * cols + j,
            b = i * cols + ((j + 1) % cols),
            d = (i + 1) * cols + j,
            c = (i + 1) * cols + ((j + 1) % cols);
          idx.push(a, b, d, b, c, d);
        }
      const sideCount = idx.length;
      for (const [u, sign] of [
        [start, -1],
        [end, 1],
      ]) {
        const f = frame(u),
          twist = 0.14 * Math.sin(3 * u),
          nn = f.n.clone().multiplyScalar(Math.cos(twist)).addScaledVector(f.b, Math.sin(twist)),
          bb = f.b.clone().multiplyScalar(Math.cos(twist)).addScaledVector(f.n, -Math.sin(twist)),
          base = pos.length / 3,
          capNormal = f.tan.clone().multiplyScalar(sign);
        pos.push(f.p.x, f.p.y, f.p.z);
        norm.push(capNormal.x, capNormal.y, capNormal.z);
        uv.push(0.5, 0.5);
        for (let p of profile) {
          const v = f.p
            .clone()
            .addScaledVector(nn, p.x * profileScale)
            .addScaledVector(bb, p.y * profileScale);
          pos.push(v.x, v.y, v.z);
          norm.push(capNormal.x, capNormal.y, capNormal.z);
          uv.push(p.x + 0.5, p.y + 0.5);
        }
        for (let j = 0; j < cols; j++) {
          const a = base,
            b = base + 1 + j,
            c = base + 1 + ((j + 1) % cols);
          sign > 0 ? idx.push(a, b, c) : idx.push(a, c, b);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.addGroup(0, sideCount, 0);
      g.addGroup(sideCount, idx.length - sideCount, 1);
      g.computeBoundingSphere();
      return g;
    }
    function createEnvironment() {
      environment = new THREE.Scene();
      environment.background = new THREE.Color(0.014, 0.016, 0.019);
      const cards = [
        [-4, 3, 5, 4.0, 6.8, 6.0],
        [4, 1, 2, 0.85, 6.8, 2.7],
        [0, 7, -2, 6, 2.0, 4.0],
        [-2, -4, -3, 4, 1.0, 0.65],
      ];
      for (const [x, y, z, w, h, p] of cards) {
        const card = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(p, p, p), side: THREE.DoubleSide }),
        );
        card.position.set(x, y, z);
        card.lookAt(0, 0, 0);
        environment.add(card);
      }
      environmentCard = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 5),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(settings.accent).multiplyScalar(1.7),
          side: THREE.DoubleSide,
        }),
      );
      environmentCard.position.set(4, -1, -4);
      environmentCard.lookAt(0, 0, 0);
      environment.add(environmentCard);
      refreshEnvironment();
    }
    let environmentAccent = '';
    function refreshEnvironment() {
      if (environmentAccent === settings.accent) return;
      environmentAccent = settings.accent;
      environmentCard.material.color.set(settings.accent).multiplyScalar(1.65); // r160 retains the Gaussian blur pole between generations. A fresh generator
      // keeps a repeated accent bit-identical to its first rendering.
      pmrem = new THREE.PMREMGenerator(renderer);
      let target;
      try {
        target = pmrem.fromScene(environment, 0.035, 0.1, 100);
      } finally {
        pmrem.dispose();
        pmrem = null;
      }
      const old = environmentTarget;
      environmentTarget = target;
      scene.environment = target.texture;
      if (old) old.dispose();
    }
    function typePlane(width, height) {
      const cv = canvas(2400, 800),
        tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.05,
        side: THREE.DoubleSide,
        toneMapped: false,
        depthWrite: true,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
      scene.add(mesh);
      return { mesh, canvas: cv, texture: tex };
    }
    function updateType() {
      const key = settings.product + '|' + settings.accent;
      if (typeKey === key) return;
      typeKey = key;
      const a = backType.canvas.getContext('2d');
      a.clearRect(0, 0, 2400, 800);
      line(a, settings.product.toUpperCase(), 1200, 613, 650, '#161716', 2280, 'center', 500, -34);
      backType.texture.needsUpdate = true;
      const b = frontType.canvas.getContext('2d');
      b.clearRect(0, 0, 2400, 800);
      line(b, 'IN FORM.', 1200, 570, 495, settings.accent, 2280, 'center', 500, -24);
      frontType.texture.needsUpdate = true;
    }
    function init() {
      THREE = assets.THREE || globalThis.THREE;
      if (!THREE) throw Error('Prism Studio requires the bundled Three.js runtime.');
      renderer = new THREE.WebGLRenderer({
        canvas: canvas(32, 32),
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.035, 100);
      createEnvironment();
      silver = new THREE.MeshPhysicalMaterial({
        color: 0xe4e5e4,
        metalness: 1,
        roughness: 0.17,
        clearcoat: 0.12,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.18,
      });
      cutMetal = new THREE.MeshPhysicalMaterial({
        color: 0xb4b8b6,
        metalness: 0.94,
        roughness: 0.33,
        envMapIntensity: 1.05,
      });
      sculpture = new THREE.Group();
      scene.add(sculpture);
      for (let i = 0; i < 3; i++) {
        const start = (i * TAU) / 3 + 0.014,
          end = ((i + 1) * TAU) / 3 - 0.014;
        const m = new THREE.Mesh(ribbon(start, end), [silver, cutMetal]);
        sculpture.add(m);
        parts.push(m);
      }
      const gasket = new THREE.MeshPhysicalMaterial({
        color: 0x30332f,
        metalness: 0.82,
        roughness: 0.27,
      });
      for (let i = 0; i < 3; i++) {
        const u = (i * TAU) / 3;
        const m = new THREE.Mesh(ribbon(u - 0.019, u + 0.019, 0.94), gasket);
        sculpture.add(m);
        joints.push(m);
      }
      scene.add(new THREE.AmbientLight(0xffffff, 0.12));
      const key = new THREE.DirectionalLight(0xffffff, 1.5);
      key.position.set(-4, 6, 8);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xe6e9eb, 0.35);
      rim.position.set(4, 1, -4);
      scene.add(rim);
      backType = typePlane(10.8, 3.6);
      frontType = typePlane(6.8, 2.267);
      prepared = true;
    }
    function ready() {
      if (promise) return promise;
      promise = Promise.resolve().then(() => {
        if (typeof document !== 'undefined') init();
      });
      return promise;
    }
    function setPose(p, r, scale = 1) {
      sculpture.position.set(...p);
      sculpture.rotation.set(...r);
      sculpture.scale.setScalar(scale);
    }
    function aim(p, q) {
      camera.position.set(...p);
      camera.lookAt(...q);
    }
    function poseAt(t, ratio) {
      const tall = ratio < 0.9,
        square = ratio >= 0.9 && ratio < 1.2;
      let split = 0;
      backType.mesh.visible = frontType.mesh.visible = false;
      if (t < 2.5) {
        const q = phase(t, 0, 2.5);
        setPose([0, 0, 0], [0.19, -0.24, -0.18]);
        aim([mix(1.4, 1.14, q), mix(1.75, 1.49, q), mix(2.22, 2.45, q)], [0.93, 0.97, 0]);
        camera.fov = tall ? 36 : 32;
      } else if (t < 6.5) {
        const q = phase(t, 2.5, 4.35),
          event = phase(t, 3.5, 4.65) * (1 - phase(t, 5.0, 6.15));
        split = 0.58 * event;
        setPose(
          [0, tall ? 0.05 : 0, 0],
          [mix(0.28, -0.25, q), mix(-0.78, 0.38, q), mix(-0.18, 0.04, q)],
        );
        aim(
          [mix(2.8, 0.3, q), mix(0.85, 0.22, q), mix(7.8, tall ? 14.8 : square ? 11.2 : 10.5, q)],
          [0, 0, 0],
        );
        camera.fov = 32;
      } else if (t < 12.5) {
        const entry = phase(t, 6.5, 8.6),
          travel = phase(t, 9.4, 12.5);
        setPose(
          [mix(-3.1, 0, entry), mix(0.15, 0, entry), mix(-0.05, 0.04, entry)],
          [
            mix(0.22, 0, entry),
            mix(-0.65, 0.29, entry) * (1 - phase(t, 9.4, 10.7)),
            mix(-0.21, 0, entry),
          ],
        );
        const far = tall ? 17.0 : square ? 11.5 : 10.1;
        aim(
          [
            mix(2.3, -1.3, phase(t, 6.5, 9.4)) * (1 - travel),
            0.3 * (1 - travel),
            mix(far, 0.045, travel),
          ],
          [0, 0, -3],
        );
        camera.fov = tall ? 35 : 32;
        backType.mesh.visible = true;
        frontType.mesh.visible = true;
        backType.mesh.position.set(0, mix(0.38, 0, travel), mix(-1.1, -6.5, travel));
        frontType.mesh.position.set(0, mix(-1.3, -5.0, phase(t, 9.8, 11.7)), 0.58);
        backType.mesh.rotation.set(0, 0, 0);
        frontType.mesh.rotation.set(0, 0, 0);
        backType.mesh.scale.setScalar((tall ? 0.73 : 1) * mix(1, tall ? 0.37 : 0.58, travel));
        frontType.mesh.scale.setScalar(tall ? 0.76 : 1);
      } else {
        const q = phase(t, 12.5, 15.0);
        setPose(
          [0, tall ? 0.95 : square ? 1.05 : 1.0, 0],
          [mix(0.18, 0, q), mix(0.55, 0, q), mix(0.03, 0, q)],
          mix(0.92, 0.62, q),
        );
        aim([0, 0.14, tall ? 12.5 : square ? 10 : 8.5], [0, 0.14, 0]);
        camera.fov = 32;
      }
      joints.forEach((m) => (m.visible = split < 0.025));
      parts.forEach((part, i) => {
        const u = ((i + 0.5) * TAU) / 3,
          f = point(u).normalize();
        part.position.set(f.x * split, f.y * split, (i - 1) * split * 0.65);
        part.rotation.set(0, (i - 1) * split * 0.15, (i - 1) * split * 0.13);
      });
      camera.updateProjectionMatrix();
    }
    function overlay(ctx, w, h, t, ratio) {
      const tall = ratio < 0.9,
        square = ratio >= 0.9 && ratio < 1.2;
      if (t >= 12.5) {
        const p = phase(t, 12.65, 14.7);
        ctx.save();
        ctx.globalAlpha = p;
        const x = w / 2,
          y = tall ? h * 0.67 : square ? h * 0.7 : h * 0.76;
        line(
          ctx,
          settings.product,
          x,
          y,
          tall ? w * 0.15 : square ? w * 0.13 : w * 0.088,
          '#171916',
          w * 0.84,
          'center',
          500,
          -(tall ? w * 0.006 : w * 0.003),
        );
        line(
          ctx,
          settings.tagline.replace(/\n/g, ' '),
          x,
          y + (tall ? h * 0.043 : square ? h * 0.055 : h * 0.075),
          tall ? w * 0.031 : square ? w * 0.026 : w * 0.018,
          '#73766E',
          w * 0.8,
          'center',
          400,
          0,
        );
        ctx.restore();
      }
    }
    function draw(out, template, time, options = {}) {
      if (!out || !template) return;
      if (!prepared) {
        ready().catch(() => {});
        return;
      }
      const t = Math.max(0, Number(time) || 0) % 16,
        ratio =
          options.aspect === '9:16'
            ? 9 / 16
            : options.aspect === '1:1'
              ? 1
              : options.aspect === '4:5'
                ? 4 / 5
                : 16 / 9;
      settings = {
        product: String(options.product || options.brand || template.brand || 'Prism').slice(0, 80),
        tagline: String(
          options.tagline || options.message || template.headline || 'A different point of view.',
        ).slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(options.accent || '')
          ? options.accent
          : template.color || '#A39378',
      };
      refreshEnvironment();
      updateType();
      const w = out.width,
        h = out.height,
        c = out.getContext('2d', { alpha: false });
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.filter = 'none';
      c.shadowBlur = 0;
      c.shadowOffsetX = 0;
      c.shadowOffsetY = 0;
      c.fillStyle = t < 2.5 ? '#161918' : '#F0F0EA';
      c.fillRect(0, 0, w, h);
      if (renderW !== w || renderH !== h) {
        renderer.setSize(w, h, false);
        renderW = w;
        renderH = h;
      }
      renderer.setClearColor(0x000000, 0);
      camera.aspect = w / h;
      poseAt(t, ratio);
      renderer.render(scene, camera);
      c.drawImage(renderer.domElement, 0, 0, w, h);
      overlay(c, w, h, t, ratio);
      c.restore();
    }
    function dispose() {
      const geometries = new Set(),
        materials = new Set();
      for (const root of [scene, environment])
        if (root)
          root.traverse((o) => {
            if (o.geometry) geometries.add(o.geometry);
            if (o.material)
              (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => materials.add(m));
          });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
      if (environmentTarget) environmentTarget.dispose();
      if (pmrem) pmrem.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
      parts = [];
      joints = [];
      prepared = false;
      promise = null;
      typeKey = '';
      environmentAccent = '';
      renderW = renderH = 0;
    }
    return { families: ['filmPrismStudio'], ready, draw, dispose };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createPrismStudio);
})(typeof window !== 'undefined' ? window : globalThis);
