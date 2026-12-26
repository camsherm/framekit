/* Specimen — a type-foundry specimen film drawn entirely with Canvas typography. */
(function (global) {
  function createSpecimenFilm() {
    const PI = Math.PI,
      TAU = PI * 2,
      clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      mix = (a, b, p) => a + (b - a) * p;
    const smooth = (x) => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      phase = (t, a, b) => smooth((t - a) / (b - a));
    const face =
        '-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Helvetica Neue",Arial,sans-serif',
      mono = '"SF Mono",Menlo,Consolas,monospace';
    const DURATION = 14,
      PAPER = '#F1EEE7',
      INK = '#121212',
      MUTE = '#8C877E',
      RULE = '#D8D3C9';
    let c, w, h, u, t, brand, message, accent, tall, sq;
    function font(size, weight = 400, family = face) {
      c.font = `${Math.round(weight)} ${size}px ${family}`;
    }
    function fit(s, x, y, size, color, max, align = 'left', weight = 400, family = face, spacing = 0) {
      s = String(s);
      font(size, weight, family);
      let m = c.measureText(s).width + Math.max(0, s.length - 1) * spacing;
      if (m > max) {
        const r = max / m;
        size *= r;
        spacing *= r;
        font(size, weight, family);
        m = max;
      }
      c.fillStyle = color;
      c.textBaseline = 'alphabetic';
      if (!spacing) {
        c.textAlign = align;
        c.fillText(s, x, y);
        return size;
      }
      let xx = align === 'center' ? x - m / 2 : align === 'right' ? x - m : x;
      c.textAlign = 'left';
      for (const ch of s) {
        c.fillText(ch, xx, y);
        xx += c.measureText(ch).width + spacing;
      }
      return size;
    }
    function line(x1, y1, x2, y2, color, width = 1) {
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    function alpha(a, fn) {
      if (a <= 0.001) return;
      c.save();
      c.globalAlpha *= clamp(a);
      fn();
      c.restore();
    }
    function frameChrome(label, index) {
      const m = 56 * u;
      fit(brand.toUpperCase(), m, m * 0.9, 13 * u, INK, w * 0.4, 'left', 700, face, 3 * u);
      fit(label, w - m, m * 0.9, 13 * u, MUTE, w * 0.4, 'right', 500, mono);
      line(m, m * 1.25, w - m, m * 1.25, RULE, 1.2 * u);
      fit(index, w - m, h - m * 0.7, 12 * u, MUTE, w * 0.3, 'right', 500, mono);
    }
    // 1. Construction: metric lines, then a traced and filled glyph pair.
    function construction() {
      const m = 56 * u,
        size = (tall ? 520 : sq ? 560 : 520) * u,
        base = tall ? h * 0.6 : h * 0.7,
        left = tall ? m * 1.2 : w * 0.32;
      font(size, 700);
      const mt = c.measureText('Hg'),
        cap = mt.actualBoundingBoxAscent * 0.985,
        xh = c.measureText('x').actualBoundingBoxAscent,
        desc = c.measureText('g').actualBoundingBoxDescent;
      const metrics = [
        ['ASCENDER', base - cap * 1.04],
        ['CAP HEIGHT', base - cap],
        ['X-HEIGHT', base - xh],
        ['BASELINE', base],
        ['DESCENDER', base + desc],
      ];
      metrics.forEach(([name, y], i) => {
        const p = phase(t, 0.1 + i * 0.12, 0.9 + i * 0.12);
        line(m, y, m + (w - m * 2) * p, y, i === 3 ? INK : RULE, (i === 3 ? 2 : 1.2) * u);
        alpha(p, () => {
          fit(name, m, y - 8 * u, 11 * u, i === 3 ? INK : MUTE, 200 * u, 'left', 500, mono);
          fit(
            String(Math.round([760, 700, 520, 0, -210][i])),
            w - m,
            y - 8 * u,
            11 * u,
            MUTE,
            120 * u,
            'right',
            500,
            mono,
          );
        });
      });
      const pair = (brand.trim()[0] || 'A').toUpperCase() + 'g';
      font(size, 700);
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      const width = c.measureText(pair).width,
        x = tall ? (w - width) / 2 : Math.min(left, w - m - width);
      const draw = phase(t, 0.9, 2.4),
        fillA = phase(t, 2.1, 2.9);
      c.save();
      c.beginPath();
      c.rect(0, 0, x - 20 * u + (width + 40 * u) * draw, h);
      c.clip();
      c.lineWidth = 2 * u;
      c.strokeStyle = INK;
      c.strokeText(pair, x, base);
      c.restore();
      alpha(draw * (1 - phase(t, 2.3, 2.6)), () =>
        line(
          x - 20 * u + (width + 40 * u) * draw,
          base - cap * 1.1,
          x - 20 * u + (width + 40 * u) * draw,
          base + desc + 20 * u,
          accent,
          2 * u,
        ),
      );
      alpha(fillA, () => {
        c.fillStyle = INK;
        c.fillText(pair, x, base);
      });
      // Construction circles on the counters.
      alpha(phase(t, 1.4, 2.0) * (1 - fillA * 0.7), () => {
        c.strokeStyle = accent;
        c.lineWidth = 1.5 * u;
        c.setLineDash([6 * u, 6 * u]);
        c.beginPath();
        c.arc(x + width * 0.76, base - xh * 0.5, xh * 0.5, 0, TAU);
        c.stroke();
        c.beginPath();
        c.arc(x + width * 0.26, base - cap * 0.5, cap * 0.5, 0, TAU);
        c.stroke();
        c.setLineDash([]);
      });
      alpha(fillA, () => {
        c.fillStyle = accent;
        c.beginPath();
        c.arc(x + width + 26 * u, base - 6 * u, 10 * u, 0, TAU);
        c.fill();
      });
      frameChrome('01 / CONSTRUCTION', 'SPECIMEN · 2026');
    }
    // 2. Weight axis: one continuous sweep from hairline to black.
    function weights() {
      const m = 56 * u,
        k = phase(t, 3.6, 6.1),
        weight = mix(100, 900, k);
      const size = (tall ? 230 : sq ? 260 : 300) * u,
        y = tall ? h * 0.44 : h * 0.5;
      fit(brand, w / 2, y, size, INK, w - m * 2, 'center', weight);
      const sx = m * 1.5,
        ex = w - m * 1.5,
        sy = tall ? h * 0.64 : h * 0.72;
      line(sx, sy, ex, sy, RULE, 2 * u);
      line(sx, sy, mix(sx, ex, k), sy, INK, 2 * u);
      [
        ['Thin', 100],
        ['Light', 300],
        ['Regular', 400],
        ['Medium', 500],
        ['Bold', 700],
        ['Black', 900],
      ].forEach(([name, v]) => {
        const x = mix(sx, ex, (v - 100) / 800),
          on = weight >= v - 1;
        line(x, sy - 8 * u, x, sy + 8 * u, on ? INK : RULE, 1.5 * u);
        fit(name, x, sy + 40 * u, 15 * u, on ? INK : MUTE, 140 * u, 'center', v, face);
        fit(String(v), x, sy + 64 * u, 11 * u, MUTE, 100 * u, 'center', 500, mono);
      });
      const kx = mix(sx, ex, k);
      c.fillStyle = accent;
      c.beginPath();
      c.arc(kx, sy, 11 * u, 0, TAU);
      c.fill();
      fit(
        `wght ${Math.round(weight)}`,
        w / 2,
        tall ? h * 0.2 : h * 0.22,
        16 * u,
        MUTE,
        300 * u,
        'center',
        500,
        mono,
      );
      frameChrome('02 / WEIGHT AXIS', 'SPECIMEN · 2026');
    }
    // 3. Character set cascading into a ruled grid.
    function characters() {
      const m = 56 * u,
        set = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&?!',
        cols = tall ? 5 : 13,
        rows = Math.ceil(set.length / cols);
      const top = tall ? h * 0.14 : h * 0.14,
        gw = (w - m * 2) / cols,
        gh = Math.min((h * (tall ? 0.62 : 0.66)) / rows, gw * 1.15),
        hi = set.indexOf('R');
      for (let i = 0; i <= rows; i++) line(m, top + i * gh, w - m, top + i * gh, RULE, 1 * u);
      for (let i = 0; i < set.length; i++) {
        const col = i % cols,
          row = Math.floor(i / cols),
          p = phase(t, 6.7 + i * 0.022, 7.2 + i * 0.022),
          x = m + col * gw + gw / 2,
          y = top + row * gh + gh * 0.74;
        alpha(p, () => {
          c.save();
          c.translate(0, (1 - p) * 18 * u);
          if (i === hi && t > 8.4) {
            c.fillStyle = accent;
            c.fillRect(m + col * gw + 1, top + row * gh + 1, gw - 2, gh - 2);
          }
          fit(set[i], x, y, gh * 0.62, i === hi && t > 8.4 ? '#FFFFFF' : INK, gw * 0.9, 'center', 500);
          c.restore();
        });
      }
      alpha(phase(t, 8.6, 9.2), () => {
        const y = top + rows * gh + 54 * u;
        fit('R — U+0052 · LATIN CAPITAL LETTER R', m, y, 13 * u, INK, w - m * 2, 'left', 500, mono);
        fit(
          `${set.length} GLYPHS SHOWN · 612 IN FAMILY`,
          w - m,
          y,
          13 * u,
          MUTE,
          w * 0.45,
          'right',
          500,
          mono,
        );
      });
      frameChrome('03 / CHARACTER SET', 'SPECIMEN · 2026');
    }
    // 4. The specimen page: a composed, still ending.
    function specimen() {
      const m = 56 * u,
        p = phase(t, 10.1, 11);
      alpha(p, () => {
        const nameSize = (tall ? 200 : sq ? 200 : 210) * u,
          y = tall ? h * 0.3 : h * 0.36;
        fit(brand, m, y, nameSize, INK, w - m * 2, 'left', 860);
        c.fillStyle = accent;
        c.fillRect(m, y + 30 * u, Math.min(w - m * 2, 220 * u) * phase(t, 10.5, 11.4), 8 * u);
        const ty = y + (tall ? 110 : 100) * u;
        const lines = [];
        font(36 * u, 300);
        let row = '';
        for (const word of message.split(' ')) {
          const next = row ? row + ' ' + word : word;
          if (row && c.measureText(next).width > (tall ? w - m * 2 : w * 0.52)) {
            lines.push(row);
            row = word;
          } else row = next;
        }
        lines.push(row);
        lines
          .slice(0, 3)
          .forEach((l, i) => fit(l, m, ty + i * 44 * u, 36 * u, INK, w - m * 2, 'left', 300));
        const sizes = [
            [72, 'Display'],
            [40, 'Headline'],
            [22, 'Body'],
            [13, 'Caption'],
          ],
          col = tall ? m : w * 0.62,
          cy = tall ? h * 0.5 : h * 0.52;
        sizes.forEach(([s, label], i) =>
          alpha(phase(t, 10.7 + i * 0.18, 11.4 + i * 0.18), () => {
            const yy = cy + [0, 88, 150, 196][i] * u * (tall ? 1.1 : 1);
            fit(
              `${s} PT · ${label.toUpperCase()}`,
              col,
              yy - s * u - 10 * u,
              10 * u,
              MUTE,
              300 * u,
              'left',
              500,
              mono,
            );
            fit(
              i === 3
                ? 'The quick brown fox jumps over the lazy dog.'
                : i === 2
                  ? 'Considered letters for clear ideas.'
                  : i === 1
                    ? 'Every letter, considered.'
                    : 'Aa Gg Rr',
              col,
              yy,
              s * u,
              INK,
              w - col - m,
              'left',
              [700, 600, 400, 400][i],
            );
          }),
        );
      });
      frameChrome('04 / SPECIMEN', 'NO. 01 — 2026');
    }
    function draw(canvas, template, seconds, options = {}) {
      if (!canvas || !template) return;
      c = canvas.getContext('2d', { alpha: false });
      w = canvas.width;
      h = canvas.height;
      u = Math.min(w, h) / 1000;
      const ratio = w / h;
      tall = ratio < 0.9;
      sq = ratio >= 0.9 && ratio < 1.2;
      t = Math.max(0, Number(seconds) || 0) % DURATION;
      brand = String(options.product || template.brand || 'Specimen').slice(0, 80);
      message = String(options.tagline || template.headline || '')
        .replace(/\n/g, ' ')
        .slice(0, 160);
      accent = /^#[0-9a-f]{6}$/i.test(options.accent || '')
        ? options.accent
        : template.color || '#FF4D2E';
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.fillStyle = PAPER;
      c.fillRect(0, 0, w, h);
      const fade = (a, b) => phase(t, a, a + 0.35) * (1 - phase(t, b - 0.35, b));
      if (t < 3.4) alpha(t < 3.05 ? 1 : 1 - phase(t, 3.05, 3.4), construction);
      if (t >= 3.3 && t < 6.7) alpha(fade(3.3, 6.7), weights);
      if (t >= 6.6 && t < 10.15) alpha(phase(t, 6.6, 6.9) * (1 - phase(t, 9.8, 10.15)), characters);
      if (t >= 10) specimen();
      c.restore();
    }
    return { families: ['filmSpecimen'], ready: () => Promise.resolve(), draw };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createSpecimenFilm);
})(typeof window !== 'undefined' ? window : globalThis);
