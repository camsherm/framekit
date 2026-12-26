/* Edition Cinema. Original type choreography, print design, and continuous object transitions. */
(function (global) {
  function createEditionCinema() {
    let c, W, H, t, P, M, A, tall, square;
    const PI = Math.PI,
      TAU = PI * 2;
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const smooth = (v) => {
      v = clamp(v);
      return v * v * v * (v * (v * 6 - 15) + 10);
    };
    const out = (v) => 1 - Math.pow(1 - clamp(v), 4);
    const mix = (a, b, p) => a + (b - a) * p;
    const phase = (a, b) => smooth((t - a) / (b - a));
    const hash = (i) => {
      const n = Math.sin(i * 231.67 + 43.6) * 45231.33;
      return n - Math.floor(n);
    };
    function save(fn) {
      c.save();
      fn();
      c.restore();
    }
    function pose(x, y, r, fn) {
      save(() => {
        c.translate(x, y);
        c.rotate(r);
        fn();
      });
    }
    function alpha(a, fn) {
      if (a <= 0) return;
      save(() => {
        c.globalAlpha *= clamp(a);
        fn();
      });
    }
    function rect(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function line(x, y, x2, y2, col, width = 1) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x2, y2);
      c.strokeStyle = col;
      c.lineWidth = width;
      c.stroke();
    }
    function text(
      v,
      x,
      y,
      size,
      col = '#1D211E',
      weight = 500,
      align = 'left',
      max = Infinity,
      font = 'Arial',
    ) {
      v = String(v);
      c.font = `${weight} ${size}px ${font}`;
      const ww = c.measureText(v).width;
      if (ww > max) size *= max / ww;
      c.font = `${weight} ${size}px ${font}`;
      c.textBaseline = 'alphabetic';
      c.textAlign = align;
      c.fillStyle = col;
      c.fillText(v, x, y);
    }
    function rgb(hex) {
      if (/^\s*rgb/.test(String(hex)))
        return String(hex)
          .match(/[0-9.]+/g)
          .slice(0, 3)
          .map(Number);
      hex = String(hex).replace('#', '');
      if (hex.length === 3)
        hex = hex
          .split('')
          .map((x) => x + x)
          .join('');
      return [
        parseInt(hex.slice(0, 2), 16) || 0,
        parseInt(hex.slice(2, 4), 16) || 0,
        parseInt(hex.slice(4, 6), 16) || 0,
      ];
    }
    function tint(a, b, p) {
      const x = rgb(a),
        y = rgb(b);
      return ' rgb(' + x.map((v, i) => Math.round(mix(v, y[i], p))).join(',') + ')';
    }
    function contrast(hex) {
      const q = rgb(hex)
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
      return q[0] * 0.2126 + q[1] * 0.7152 + q[2] * 0.0722 > 0.179 ? '#1B201C' : '#FAF3E5';
    }
    function shadow(fn, a = 0.15, blur = 40, dx = 12, dy = 25) {
      save(() => {
        c.shadowColor = `rgba(28,25,20,${a})`;
        c.shadowBlur = blur;
        c.shadowOffsetX = dx;
        c.shadowOffsetY = dy;
        fn();
      });
    }
    function clip(x, y, w, h, fn) {
      save(() => {
        c.beginPath();
        c.rect(x, y, w, h);
        c.clip();
        fn();
      });
    }
    function fontSize(word, width, preferred) {
      c.font = `900 ${preferred}px Arial`;
      return Math.min(preferred, (preferred * width) / Math.max(1, c.measureText(word).width));
    }
    function glyphs(word, x, y, width, size, col, arrival = 1, tracking = 0, strokeOnly = false) {
      const chars = Array.from(word);
      size = fontSize(word, width, size);
      c.font = `900 ${size}px Arial`;
      let advances = chars.map((ch) => c.measureText(ch).width),
        total = advances.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
      if (total > width) {
        const fit = width / total;
        size *= fit;
        tracking *= fit;
        c.font = `900 ${size}px Arial`;
        advances = chars.map((ch) => c.measureText(ch).width);
        total = advances.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
      }
      let left = x - total / 2;
      chars.forEach((ch, i) => {
        let p = arrival >= 1 ? 1 : out((arrival * 1.6 - i * 0.043) / 1.03);
        const xx = left + advances[i] / 2,
          yy = y + (i % 2 ? -1 : 1) * (1 - p) * size * 1.4,
          rot = (1 - p) * (i % 2 ? -0.72 : 0.72);
        pose(xx, yy, rot, () => {
          c.font = `900 ${size}px Arial`;
          c.textAlign = 'center';
          c.textBaseline = 'alphabetic';
          if (strokeOnly) {
            c.lineWidth = Math.max(0.7, size * 0.007);
            c.strokeStyle = col;
            c.strokeText(ch, 0, 0);
          } else {
            c.fillStyle = col;
            c.fillText(ch, 0, 0);
          }
        });
        left += advances[i] + tracking;
      });
      return size;
    }
    function mark(x, y, size, rotation, col, unfold = 1) {
      pose(x, y, rotation, () => {
        const g = clamp(unfold);
        c.fillStyle = col;
        for (let i = 0; i < 8; i++)
          pose(0, 0, ((i * PI) / 4) * g, () =>
            rect(size * 0.08, -size * 0.095, size * 0.73, size * 0.19, col),
          );
        c.beginPath();
        c.arc(0, 0, size * 0.15, 0, TAU);
        c.fillStyle = col;
        c.fill();
      });
    }
    function point(b, x, y) {
      return {
        x: b.x + Math.cos(b.r) * x - Math.sin(b.r) * y,
        y: b.y + Math.sin(b.r) * x + Math.cos(b.r) * y,
      };
    }
    function layout() {
      const inset = phase(3.2, 5.8),
        exit = phase(10.7, 13.5);
      const ww = tall ? W * 0.7 : square ? W * 0.47 : H * 0.61,
        hh = tall ? H * 0.61 : square ? H * 0.71 : H * 0.87;
      let r = mix(0, -0.085, inset) + 0.035 * phase(7.2, 9.6);
      return {
        x: mix(W / 2, W * 0.22, exit),
        y: mix(H / 2, H * 1.65, exit),
        w: mix(W, ww, inset),
        h: mix(H, hh, inset),
        r: mix(r, -0.28, exit),
        inset,
        exit,
      };
    }
    function head(b) {
      return {
        x: 0,
        y: mix(b.h * 0.12, -b.h * 0.285, phase(4.1, 6.0)),
        size: fontSize(P, b.w * 0.86, Math.min(210, b.w * 0.23)),
        track: mix(9, -1.8, phase(1.45, 2.7)) * Math.min(1, b.w / 1000),
      };
    }
    function paper(b, variant = 0, main = false) {
      const ink = variant === 1 ? '#F7EFDC' : variant === 2 ? contrast(A) : '#1D211E',
        bg = variant === 1 ? '#1D211E' : variant === 2 ? A : '#EEEADF';
      pose(b.x, b.y, b.r, () => {
        shadow(
          () => rect(-b.w / 2, -b.h / 2, b.w, b.h, bg),
          0.18 * b.inset,
          44 * b.inset,
          12 * b.inset,
          25 * b.inset,
        );
        clip(-b.w / 2, -b.h / 2, b.w, b.h, () => {
          const g = c.createLinearGradient(-b.w / 2, -b.h / 2, b.w / 2, b.h / 2);
          g.addColorStop(0, 'rgba(255,255,255,.10)');
          g.addColorStop(0.6, 'rgba(255,255,255,0)');
          g.addColorStop(1, 'rgba(0,0,0,.04)');
          rect(-b.w / 2, -b.h / 2, b.w, b.h, g);
          for (let i = 0; i < 360; i++) {
            c.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.045)';
            c.fillRect((hash(i * 2) - 0.5) * b.w, (hash(i * 3 + 80) - 0.5) * b.h, 0.7, 0.7);
          }
          const h = head(b);
          if (main) {
            const field = phase(1.9, 3.2) * (1 - phase(4.6, 5.0)),
              scroll = (t - 2.1) * 0.37;
            alpha(field, () => {
              for (let row = -5; row <= 5; row++) {
                if (row === 0) continue;
                const sign = row % 2 ? 1 : -1,
                  yy = h.y + row * h.size * 0.96 + Math.sin(scroll * 1.6) * 0.19 * h.size,
                  xx = sign * Math.sin(scroll * 0.9) * b.w * 0.11;
                glyphs(P, xx, yy, b.w * 0.98, h.size, ink, 1, h.track, row % 2 === 0);
              }
            });
          } else glyphs(P, 0, h.y, b.w * 0.86, h.size, ink, 1, h.track, false);
          const formed = main ? phase(4.6, 6.2) : 1;
          alpha(formed, () => {
            const left = -b.w * 0.42,
              right = b.w * 0.42;
            line(left, -b.h * 0.395, right, -b.h * 0.395, ink, b.w * 0.002);
            text('EDITION / 01', left, -b.h * 0.415, b.w * 0.018, ink, 600, 'left', b.w * 0.45);
            text('A STUDY IN FORM', right, -b.h * 0.415, b.w * 0.014, ink, 500, 'right', b.w * 0.4);
            line(left, -b.h * 0.21, right, -b.h * 0.21, ink, b.w * 0.002);
            text(M, left, b.h * 0.375, b.w * 0.029, ink, 500, 'left', b.w * 0.84, 'Georgia');
            for (let i = 0; i < 33; i++) {
              const thick = i % 3 ? 1 : 2.5;
              rect(left + i * b.w * 0.005, b.h * 0.42, (thick * b.w) / 500, b.h * 0.035, ink);
            }
            text(
              '01 — ' + String(P.length).padStart(2, '0'),
              right,
              b.h * 0.45,
              b.w * 0.016,
              ink,
              500,
              'right',
            );
          });
          if (!main) mark(0, b.h * 0.09, b.w * 0.31, 0, variant === 1 ? A : variant === 2 ? ink : A, 1);
        });
        if (b.inset > 0.1) {
          alpha(b.inset * 0.55, () => {
            line(-b.w / 2, -b.h / 2, b.w / 2, -b.h / 2, 'rgba(255,255,255,.65)', 1);
            line(-b.w / 2, -b.h / 2, -b.w / 2, b.h / 2, 'rgba(255,255,255,.30)', 1);
          });
        }
      });
    }
    function copies(b) {
      const spread = phase(6.1, 8.2),
        outro = 1 - phase(9.5, 10.3);
      if (spread <= 0 || outro <= 0) return;
      [-1, 1].forEach((side, i) => {
        const entry = out((t - 6.1 - i * 0.18) / 1.7),
          xx = (tall ? W * 0.19 : W * 0.21) * side * entry,
          yy = (side < 0 ? 30 : -12) * entry;
        let clone = {
          ...b,
          x: b.x + xx,
          y: b.y + yy + Math.sin((t - 6.1) * 0.7 + side) * 8 + H * 0.45 * phase(9.5, 10.3),
          r: b.r + side * 0.15 * entry,
          w: b.w * 0.93,
          h: b.h * 0.93,
        };
        alpha(outro, () => paper(clone, i + 1, false));
      });
    }
    function mainTitle(b, ink) {
      const h = head(b),
        attached = point(b, 0, h.y),
        finalY = tall ? H * 0.77 : H * 0.84;
      let x = attached.x,
        y = attached.y,
        angle = b.r,
        size = h.size,
        width = b.w * 0.86,
        tracking = h.track;
      if (t >= 10.3) {
        const ww = tall ? W * 0.7 : square ? W * 0.47 : H * 0.61,
          hh = tall ? H * 0.61 : square ? H * 0.71 : H * 0.87,
          anchor = point({ x: W / 2, y: H / 2, r: -0.05 }, 0, -hh * 0.285),
          slide = phase(10.3, 10.85),
          drop = phase(10.85, 11.65),
          settle = phase(12.6, 13.6),
          sw = Math.min(ww * 0.86, W * 0.32),
          ss = fontSize(P, sw, Math.min(210, ww * 0.23));
        x = mix(mix(anchor.x, W * 0.18, slide), W / 2, settle);
        y = mix(mix(anchor.y, tall || square ? H * 0.94 : finalY, drop), finalY, settle);
        angle = mix(-0.05, 0, slide);
        width = mix(mix(ww * 0.86, sw, slide), W * 0.83, settle);
        size = mix(
          mix(fontSize(P, ww * 0.86, Math.min(210, ww * 0.23)), ss, slide),
          fontSize(P, W * 0.83, tall ? 110 : 132),
          settle,
        );
        tracking = mix(h.track, -1, settle);
      }
      pose(x, y, angle, () =>
        glyphs(P, 0, 0, width, size, ink, clamp((t + 0.1) / 1.55), tracking, false),
      );
    }
    function mainMark(b, ink) {
      const p = phase(5.0, 6.1);
      if (p <= 0) return;
      const start = point(b, 0, b.h * 0.09),
        lift = phase(10.6, 13.3),
        x = mix(start.x, W / 2, lift),
        y = mix(start.y, tall ? H * 0.42 : H * 0.39, lift),
        s =
          mix(b.w * 0.31, tall ? W * 0.25 : H * 0.24, lift) *
          (1 - (tall || square ? 0.45 : 0) * phase(10.5, 11.0) * (1 - phase(11.65, 12.6))),
        r = mix(b.r, 0, lift) + 0.32 * Math.sin(lift * PI);
      mark(x, y, s, r, tint(A, ink, smooth(lift)), p);
    }
    function draw(canvas, template, time, options = {}) {
      if (!canvas) return;
      c = canvas.getContext('2d', { alpha: false });
      const ratio =
        options.aspect === '9:16'
          ? 9 / 16
          : options.aspect === '1:1'
            ? 1
            : options.aspect === '4:5'
              ? 4 / 5
              : 16 / 9;
      W = ratio < 1 ? 720 : ratio === 1 ? 1000 : 1280;
      H = W / ratio;
      tall = ratio < 1;
      square = ratio === 1;
      const elapsed = Math.max(0, Number(time) || 0) % 13;
      t =
        elapsed <= 8
          ? elapsed
          : elapsed <= 9.1
            ? 8 + ((elapsed - 8) * 2.6) / 1.1
            : elapsed <= 12
              ? 10.6 + ((elapsed - 9.1) * 3) / 2.9
              : 13.6 + (elapsed - 12);
      P = String(options.product || template.brand || 'Edition')
        .slice(0, 80)
        .toUpperCase();
      M = String(options.tagline || template.headline || 'Ideas deserve to be seen.')
        .slice(0, 160)
        .replace(/\n/g, ' ');
      A = options.accent || template.color || '#DC6246';
      c.save();
      c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      const end = phase(11.5, 14),
        ink = tint('#1D211E', contrast(A), end);
      rect(0, 0, W, H, tint('#ECE8DE', A, end));
      const b = layout();
      copies(b);
      paper(b, 0, true);
      mainMark(b, ink);
      mainTitle(b, ink);
      // Ink alignment marks recede as the same printed graphic and title detach from the sheet.
      const guides = phase(3.7, 5.0) * (1 - phase(6.2, 7.2));
      alpha(guides, () => {
        const d = b.w * 0.55;
        for (const side of [-1, 1]) {
          line(W / 2 + side * d, H / 2 - 7, W / 2 + side * d, H / 2 + 7, '#A7A291', 1);
          line(W / 2 + side * d - 7, H / 2, W / 2 + side * d + 7, H / 2, '#A7A291', 1);
        }
      });
      c.restore();
    }
    return { families: ['filmEditionCinema'], draw };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createEditionCinema);
})(typeof window !== 'undefined' ? window : globalThis);
