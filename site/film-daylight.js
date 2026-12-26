/* Framekit original product films. Authored Canvas interfaces; no external media. */
(function (global) {
  function createProductFilms() {
    'use strict';
    let c, W, H, time, brand, message, accent, portrait, square;
    const font = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const ease = (v) => {
      v = clamp(v);
      return v * v * v * (v * (v * 6 - 15) + 10);
    };
    const lerp = (a, b, p) => a + (b - a) * p;
    const at = (a, b) => ease((time - a) / (b - a));
    function scope(fn) {
      c.save();
      fn();
      c.restore();
    }
    function opacity(a, fn) {
      if (a > 0.001)
        scope(() => {
          c.globalAlpha *= clamp(a);
          fn();
        });
    }
    function round(x, y, w, h, r, fill, stroke, lineWidth = 1) {
      if (w <= 0 || h <= 0) return;
      c.beginPath();
      c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = lineWidth;
        c.stroke();
      }
    }
    function rule(x, y, x2, y2, color = '#E5E6EA', width = 1) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x2, y2);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    function txt(
      value,
      x,
      y,
      size = 16,
      color = '#202126',
      weight = 400,
      align = 'left',
      maxWidth = Infinity,
      family = font,
    ) {
      const str = String(value);
      c.font = `${weight} ${size}px ${family}`;
      const measured = c.measureText(str).width;
      if (measured > maxWidth) size *= maxWidth / measured;
      c.font = `${weight} ${size}px ${family}`;
      c.textAlign = align;
      c.textBaseline = 'alphabetic';
      c.fillStyle = color;
      c.fillText(str, x, y);
    }
    function lines(value, x, y, size, color, weight, maxWidth, leading = 1.45, family = font) {
      c.font = `${weight} ${size}px ${family}`;
      let yy = y;
      for (const paragraph of String(value).split('\n')) {
        let line = '';
        for (const word of paragraph.split(' ')) {
          const next = line ? line + ' ' + word : word;
          if (line && c.measureText(next).width > maxWidth) {
            txt(line, x, yy, size, color, weight, 'left', maxWidth, family);
            yy += size * leading;
            line = word;
          } else line = next;
        }
        txt(line, x, yy, size, color, weight, 'left', maxWidth, family);
        yy += size * leading;
      }
      return yy;
    }
    function onAccent() {
      const m = /^#([a-f\d]{6})$/i.exec(accent);
      if (!m) return '#FFF';
      const n = parseInt(m[1], 16),
        v = ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
      return v > 0.64 ? '#202126' : '#FFF';
    }
    function dot(x, y, r, fill) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = fill;
      c.fill();
    }
    function check(x, y, size, color = '#23855C', width = 2.5) {
      c.beginPath();
      c.moveTo(x - size * 0.43, y);
      c.lineTo(x - size * 0.1, y + size * 0.32);
      c.lineTo(x + size * 0.5, y - size * 0.35);
      c.lineWidth = width;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = color;
      c.stroke();
    }
    function tracedCheck(x, y, size, progress, color = '#63865A', width = 2) {
      const p = clamp(progress),
        ax = x - size * 0.43,
        ay = y,
        bx = x - size * 0.1,
        by = y + size * 0.32,
        dx = x + size * 0.5,
        dy = y - size * 0.35;
      c.beginPath();
      c.moveTo(ax, ay);
      if (p < 0.36) c.lineTo(lerp(ax, bx, p / 0.36), lerp(ay, by, p / 0.36));
      else {
        c.lineTo(bx, by);
        c.lineTo(lerp(bx, dx, (p - 0.36) / 0.64), lerp(by, dy, (p - 0.36) / 0.64));
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.stroke();
    }
    function arrive(start, end, fn, distance = 7) {
      const p = at(start, end);
      opacity(p, () =>
        scope(() => {
          c.translate(0, (1 - p) * distance);
          fn();
        }),
      );
    }
    function chevron(x, y, right, color = '#737783') {
      const d = right ? 1 : -1;
      rule(x - 3 * d, y - 5, x + 2 * d, y, color, 1.6);
      rule(x + 2 * d, y, x - 3 * d, y + 5, color, 1.6);
    }
    function glassShadow(fn, alpha = 0.11, blur = 36, y = 15) {
      scope(() => {
        c.shadowColor = `rgba(26,33,50,${alpha})`;
        c.shadowBlur = blur;
        c.shadowOffsetY = y;
        fn();
      });
    }
    function clip(x, y, w, h, r, fn) {
      scope(() => {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.clip();
        fn();
      });
    }
    function cursor(x, y, pressed = false, alpha = 1) {
      opacity(alpha, () => {
        scope(() => {
          c.translate(x, y);
          c.shadowColor = '#0003';
          c.shadowBlur = 5;
          c.shadowOffsetY = 2;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(0, 22);
          c.lineTo(6, 17);
          c.lineTo(11, 28);
          c.lineTo(16, 26);
          c.lineTo(11, 15);
          c.lineTo(20, 15);
          c.closePath();
          c.fillStyle = '#20242A';
          c.fill();
          c.strokeStyle = '#FFF';
          c.lineWidth = 1.8;
          c.stroke();
        });
        if (pressed) {
          c.beginPath();
          c.arc(x + 6, y + 10, 23, 0, Math.PI * 2);
          c.strokeStyle = '#497AFF35';
          c.lineWidth = 2;
          c.stroke();
        }
      });
    }
    function traffic(x, y) {
      ['#FF6059', '#FFBD2E', '#28C840'].forEach((col, i) => dot(x + i * 17, y, 5, col));
    }
    function calendarIcon(x, y, col, size = 22) {
      round(x, y, size, size, 5, col);
      txt('21', x + size / 2, y + size * 0.75, size * 0.52, '#FFF', 650, 'center');
    }
    function noteIcon(x, y, size = 22) {
      round(x, y, size, size, 5, accent);
      round(x + 3, y + 6, size - 6, size - 9, 2, '#FFF9E9');
      rule(x + 6, y + 11, x + size - 6, y + 11, '#C3B994');
    }
    function brandHeader(kind, subtitle, bg) {
      round(0, 0, W, H, 0, bg);
      const light = c.createRadialGradient(W * 0.7, H * 0.1, 20, W * 0.55, H * 0.15, W * 0.8);
      light.addColorStop(0, '#FFFFFFA6');
      light.addColorStop(1, '#FFFFFF00');
      round(0, 0, W, H, 0, light);
      // Center the square workspace within a 4:5 canvas without stretching controls.
      if (square && H > W) c.translate(0, (H - W) / 2);
      const x = portrait ? 54 : 80,
        y = portrait ? 82 : 68;
      if (kind === 'calendar') calendarIcon(x, y - 23, accent, 29);
      else if (kind === 'notes') noteIcon(x, y - 23, 29);
      else {
        round(x, y - 23, 29, 29, 9, accent);
        txt('a', x + 14, y - 1, 25, onAccent(), 550, 'center');
      }
      txt(brand, x + 42, y + 1, 27, '#24282D', 620, 'left', W * (portrait ? 0.39 : 0.48));
      txt(subtitle, W - x, y, 13, '#7C8189', 450, 'right', W * 0.35);
    }
    function frame(x, y, w, h, fill, headerName, drawBody, focusRange = [2.6, 3.5, 6.8, 8.5]) {
      const intro = at(0, 0.95),
        focus = at(focusRange[0], focusRange[1]) * (1 - at(focusRange[2], focusRange[3]));
      const scale = lerp(0.982, 1, intro) + (portrait ? 0.012 : 0.025) * focus;
      opacity(0.35 + 0.65 * intro, () =>
        scope(() => {
          c.translate(x + w / 2, y + h / 2 + (1 - intro) * 12);
          c.scale(scale, scale);
          c.translate(-w / 2, -h / 2);
          glassShadow(
            () => round(0, 0, w, h, 20, fill, '#FFFFFFD9'),
            0.1 + focus * 0.025,
            40 + focus * 9,
            14 + focus * 4,
          );
          clip(0, 0, w, h, 20, () => {
            round(0, 0, w, 44, 0, '#FAFBFCC7');
            rule(0, 44, w, 44, '#DFE1E7');
            traffic(22, 23);
            txt(headerName, w / 2, 28, 12, '#737982', 500, 'center', w - 160);
            drawBody(w, h);
          });
        }),
      );
    }
    function footer(beats, y, note) {
      for (let i = 0; i < beats.length; i++) {
        const enter = i ? at(beats[i][0], beats[i][0] + 0.45) : at(0.35, 1.05);
        const leave = i + 1 < beats.length ? at(beats[i + 1][0], beats[i + 1][0] + 0.45) : 0;
        opacity(enter * (1 - leave), () =>
          txt(
            beats[i][1],
            W / 2,
            y + (1 - enter) * 7 - leave * 7,
            portrait ? 29 : 25,
            '#343A44',
            500,
            'center',
            W - 100,
          ),
        );
      }
      opacity(at(0.65, 1.2), () => {
        if (note) txt(note, W / 2, y + 30, 13, '#8C9097', 400, 'center', W - 110);
      });
    }
    function monthGrid(x, y, width) {
      txt('October 2026', x, y, 12, '#454B54', 600);
      chevron(x + width - 26, y - 4, false);
      chevron(x + width - 9, y - 4, true);
      const dayW = width / 7;
      ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) =>
        txt(d, x + dayW * (i + 0.5), y + 25, 9, '#9297A0', 450, 'center'),
      );
      // October1,2026 is Thursday; Monday-first offset is3.
      for (let n = 1; n <= 31; n++) {
        const offset = n + 2,
          col = offset % 7,
          row = Math.floor(offset / 7);
        const xx = x + dayW * (col + 0.5),
          yy = y + 48 + row * 23;
        if (n === 21) dot(xx, yy - 3, 10, accent);
        txt(n, xx, yy, 9, n === 21 ? onAccent() : '#727984', n === 21 ? 650 : 450, 'center');
      }
    }
    function eventCard(x, y, w, h, label, when, tint, ink, shadow = false) {
      const paint = () => {
        round(x, y, w, h, 7, tint);
        round(x, y + 5, 3, h - 10, 1.5, ink);
        txt(label, x + 11, y + (portrait ? 25 : 17), portrait ? 16 : 10.5, ink, 600, 'left', w - 19);
        if (h > 36)
          txt(when, x + 11, y + (portrait ? 47 : 33), portrait ? 12 : 9, ink, 450, 'left', w - 19);
      };
      if (shadow) glassShadow(paint, 0.17, 20, 8);
      else paint();
    }
    function daylight() {
      brandHeader('calendar', portrait ? 'YOUR WEEK' : 'A LITTLE MORE ROOM', '#F1F3F7');
      const caption = portrait
        ? lines(message, 54, 150, 33, '#2C333C', 550, W - 108, 1.18)
        : (txt(message, 80, 112, 30, '#353C46', 500, 'left', W - 160), 112);
      const box = portrait
        ? { x: 45, y: Math.max(225, caption + 55), w: W - 90, h: 790 }
        : square
          ? { x: 65, y: 195, w: W - 130, h: 650 }
          : { x: 80, y: 150, w: W - 160, h: 478 };
      frame(box.x, box.y, box.w, box.h, '#FFF', brand + ' — Calendar', (w, h) => {
        const side = portrait ? 0 : square ? 158 : 188;
        if (side) {
          round(0, 44, side, h - 44, 0, '#F5F6F9');
          rule(side, 44, side, h);
          txt(brand, 22, 81, 17, '#353B45', 600, 'left', side - 35);
          round(15, 103, side - 30, 33, 8, '#E6EAF2');
          calendarIcon(25, 111, accent, 16);
          txt('Calendar', 50, 125, 11, '#414B5D', 550);
          txt('My calendars', 22, 164, 10, '#9298A3', 600);
          [
            ['Work', accent],
            ['Personal', '#A693DA'],
            ['Reminders', '#C59C64'],
          ].forEach((a, i) => {
            dot(29, 187 + i * 29, 4, a[1]);
            txt(a[0], 43, 191 + i * 29, 11, '#626B78', 450);
          });
          monthGrid(22, 296, side - 44);
        }
        const left = side + (portrait ? 14 : 20),
          right = w - 18,
          headerY = 79;
        txt('October 19–23', left, headerY, portrait ? 23 : 22, '#333B46', 600);
        if (!portrait) {
          round(right - 125, 59, 65, 28, 7, '#FFF', '#E4E6EC');
          txt('Today', right - 92, 78, 10, '#637085', 500, 'center');
          chevron(right - 38, 73, false);
          chevron(right - 15, 73, true);
        }
        const hourW = portrait ? 39 : 43,
          days = portrait ? 3 : 5,
          gridLeft = left + hourW,
          colW = (right - gridLeft) / days;
        const gridTop = portrait ? 160 : 149,
          gridBottom = h - 24,
          rowH = (gridBottom - gridTop) / 9;
        opacity(at(3.25, 4.1) * (1 - at(9.1, 9.8)) * 0.035, () =>
          round(gridLeft + colW * 2, gridTop, colW, gridBottom - gridTop, 0, accent),
        );
        const dayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
        for (let d = 0; d < days; d++) {
          const xx = gridLeft + colW * (d + 0.5);
          txt(dayNames[d], xx, portrait ? 116 : 108, portrait ? 10 : 9, '#9298A3', 600, 'center');
          if (d === 2) dot(xx, portrait ? 137 : 126, 15, accent);
          txt(
            19 + d,
            xx,
            portrait ? 144 : 133,
            portrait ? 18 : 17,
            d === 2 ? onAccent() : '#5B6471',
            550,
            'center',
          );
          rule(gridLeft + colW * d, gridTop, gridLeft + colW * d, gridBottom, '#ECEEF3');
        }
        rule(right, gridTop, right, gridBottom, '#ECEEF3');
        for (let j = 0; j <= 9; j++) {
          const yy = gridTop + j * rowH;
          rule(gridLeft, yy, right, yy, '#ECEEF3');
          if (j < 9)
            txt(
              `${(j + 8) % 12 || 12}${j + 8 < 12 ? ' AM' : ' PM'}`,
              gridLeft - 9,
              yy + 4,
              portrait ? 10 : 8,
              '#A2A7B0',
              450,
              'right',
            );
        }
        // Single coherent meeting journey: Tuesday13:30 → Wednesday14:00.
        const gridEvent = (d, start, len, label, when, bg, ink) =>
          eventCard(
            gridLeft + colW * d + 5,
            gridTop + (start - 8) * rowH + 3,
            colW - 10,
            rowH * len - 6,
            label,
            when,
            bg,
            ink,
          );
        gridEvent(0, 9, 1, 'Weekly planning', '9:00–10:00', '#EEEAF9', '#786294');
        gridEvent(0, 12, 0.9, 'Lunch with Sam', '12:00', '#FAF0DF', '#A08252');
        gridEvent(1, 10, 1.5, 'Research sprint', '10:00–11:30', '#E8F0E9', '#698A70');
        if (!portrait) {
          gridEvent(3, 10, 1.5, 'Deep work', '10:00–11:30', '#ECEAF7', '#827596');
          gridEvent(4, 9, 1, 'Concept review', '9:00–10:00', '#E6EDF8', '#5C7EAB');
        }
        const move = at(3.4, 5.9),
          lifted = at(2.9, 3.45) * (1 - at(5.9, 6.3));
        const startX = gridLeft + colW + 5,
          endX = gridLeft + colW * 2 + 5,
          startY = gridTop + 5.5 * rowH + 3,
          endY = gridTop + 6 * rowH + 3;
        opacity(at(3, 3.6) * (1 - at(6.4, 7)), () =>
          round(endX, endY, colW - 10, rowH - 6, 7, '#E8EFFF', accent, 1.5),
        );
        const ex = lerp(startX, endX, move),
          ey = lerp(startY, endY, move) - Math.sin(move * Math.PI) * 27 * lifted;
        scope(() => {
          const scale = 1 + 0.025 * lifted;
          c.translate(ex + (colW - 10) / 2, ey + (rowH - 6) / 2);
          c.scale(scale, scale);
          c.translate(-ex - (colW - 10) / 2, -ey - (rowH - 6) / 2);
          eventCard(
            ex,
            ey,
            colW - 10,
            rowH - 6,
            'Design critique',
            move > 0.5 ? '2:00–3:00' : '1:30–2:30',
            move > 0.98 ? '#E6EDFE' : '#E9EFFC',
            '#5379BF',
            lifted > 0.05,
          );
        });
        const approach = at(2.3, 2.95),
          exit = at(6.15, 6.9);
        cursor(
          ex + colW * 0.63 + (1 - approach) * 29 + exit * 30,
          ey + 14 + (1 - approach) * 31 + exit * 16,
          lifted > 0.3,
          at(2.25, 2.6) * (1 - at(6.45, 7)),
        );
        opacity(at(6, 6.3) * (1 - at(7.1, 7.5)), () => {
          const p = at(6.05, 6.55);
          dot(endX + colW - 26, endY + 11, 9, '#FFFFFFED');
          tracedCheck(endX + colW - 26, endY + 11, 9, p, '#5E88BD', 1.4);
        });
        const toast = at(6.2, 6.8) * (1 - at(9.2, 9.7));
        opacity(toast, () => {
          const tw = portrait ? 298 : 288,
            tx = w / 2 - tw / 2 + side * 0.25,
            ty = h - 69 + (1 - toast) * 12;
          glassShadow(() => round(tx, ty, tw, 48, 13, '#FFFFFFF7', '#E2E6EE'), 0.1, 18, 5);
          dot(tx + 25, ty + 24, 11, '#E9F4EE');
          tracedCheck(tx + 25, ty + 24, 11, at(6.6, 7.05), '#3E8B63', 1.8);
          txt('Meeting moved', tx + 46, ty + 21, 11, '#465260', 600);
          txt('Wednesday, 2:00 PM', tx + 46, ty + 36, 9, '#959EAA');
        });
        const inspect = at(8.65, 9.35),
          focus = at(9.5, 10.15);
        cursor(
          endX + colW * 0.52 + (1 - inspect) * 32,
          endY + 13 + (1 - inspect) * 17,
          time > 9.35 && time < 9.55,
          at(8.65, 8.95) * (1 - at(9.65, 10.05)),
        );
        opacity(focus, () => {
          const pw = portrait ? Math.min(w - 40, 316) : 285,
            px = portrait ? (w - pw) / 2 : w - pw - 35,
            py = (portrait ? 215 : 112) + (1 - focus) * 9;
          glassShadow(() => round(px, py, pw, 220, 16, '#FFFFFFFA', '#E4E7EF'), 0.14, 28, 9);
          dot(px + 23, py + 27, 4, accent);
          txt('Design critique', px + 37, py + 32, 17, '#333D4A', 600);
          txt('Wednesday, October 21', px + 23, py + 65, 12, '#758092');
          txt('2:00 – 3:00 PM', px + 23, py + 88, 12, '#465568', 500);
          rule(px + 23, py + 109, px + pw - 23, py + 109);
          ['A M', 'J C', 'S R'].forEach((name, i) => {
            dot(px + 31 + i * 23, py + 144, 13, ['#E9E1D4', '#CFDFDA', '#D5DCEC'][i]);
            txt(
              name
                .split(' ')
                .map((x) => x[0])
                .join(''),
              px + 31 + i * 23,
              py + 147,
              7,
              '#65717B',
              600,
              'center',
            );
          });
          arrive(
            10.05,
            10.65,
            () => {
              txt('3 guests · All accepted', px + 23, py + 183, 10, '#8C96A2');
              tracedCheck(px + pw - 24, py + 180, 12, at(10.2, 10.8), '#52956C', 2);
            },
            3,
          );
        });
      });
      footer(
        [
          [0, 'Plans change. Keep your flow.'],
          [6.2, 'One move. Everyone updated.'],
          [9.6, 'A better place for your time.'],
        ],
        portrait ? Math.min(H - 95, box.y + box.h + 78) : square ? 916 : 680,
        'Designed for the way a week really works.',
      );
    }
    function draw(canvas, template, seconds, options = {}) {
      if (!canvas || !template) return;
      c = canvas.getContext('2d', { alpha: false });
      const ratio =
        options.aspect === '9:16'
          ? 9 / 16
          : options.aspect === '1:1'
            ? 1
            : options.aspect === '4:5'
              ? 4 / 5
              : 16 / 9;
      portrait = ratio < 0.8;
      square = ratio === 1 || ratio === 0.8;
      W = portrait ? 720 : square ? 1000 : 1280;
      H = W / ratio;
      const elapsed = Math.max(0, Number(seconds) || 0),
        duration = template.duration || 14;
      time = elapsed < duration ? elapsed : elapsed % duration;
      brand = String(options.product || template.brand || 'Studio').slice(0, 80);
      message = String(options.tagline || template.headline || '')
        .slice(0, 160)
        .replace(/\n/g, ' ');
      accent = options.accent || template.color || '#668AE3';
      c.save();
      c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      if (template.family === 'filmDaylightCalendar') daylight();
      c.restore();
    }
    return { families: ['filmDaylightCalendar'], draw };
  }
  (global.FRAMEKIT_MOTION_EXTENSIONS ||= []).push(createProductFilms);
})(typeof window !== 'undefined' ? window : globalThis);
