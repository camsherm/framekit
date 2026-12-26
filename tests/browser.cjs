// Optional end-to-end suite. See README for the local Playwright setup.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { readFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

async function run() {
  const { serve } = await import('../scripts/serve.mjs');
  const server = await serve(0);
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const errors = [];
  let browser;
  try {
    browser = await chromium.launch({ channel: process.env.FRAMEKIT_BROWSER });
    const context = await browser.newContext({
      viewport: { width: 1350, height: 870 },
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    await context.route('**/*', (route) => {
      const href = route.request().url();
      if (href.startsWith(url) || href.startsWith('blob:') || href.startsWith('data:'))
        return route.continue();
      errors.push('Unexpected external request');
      return route.abort();
    });
    context.on('page', (p) => {
      p.on('pageerror', (err) => errors.push(err.message));
      p.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text().slice(0, 220));
      });
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
      });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(90000);
    const capture = async (name) => {
      if (!process.env.FRAMEKIT_SCREENSHOTS) return;
      const target = process.env.FRAMEKIT_SCREENSHOTS;
      mkdirSync(target, { recursive: true });
      await page.screenshot({ path: join(target, name + '.png'), animations: 'disabled' });
    };
    const count = async (sel, n) =>
      page.waitForFunction(([s, num]) => document.querySelectorAll(s).length === num, [sel, n]);
    const download = async (sel) => {
      const [file] = await Promise.all([page.waitForEvent('download'), page.locator(sel).click()]);
      assert.equal(await file.failure(), null);
      return readFileSync(await file.path());
    };
    await page.goto(url);
    await page.locator('#welcome-film').waitFor();
    await page.locator('.welcome-actions .welcome-button').click();
    await count('.template-card', 9);
    await page.locator('#search').waitFor();
    assert.equal(await page.evaluate(() => typeof window.THREE), 'undefined');
    await capture('library');
    await page.fill('#search', 'edition');
    await count('.template-card', 1);
    await page.click('[data-save="edition-reel"]');
    await page.reload();
    await page.locator('[data-save="edition-reel"][aria-pressed="true"]').waitFor();
    await page.click('.header [data-saved-entry]');
    await count('.template-card', 1);
    await page.click('.card-media[data-open="edition-reel"]');
    await page.waitForSelector('.detail-canvas-wrap[aria-busy="false"]');
    await page.fill('#product-input', 'Folio');
    await page.fill('#tagline-input', 'A journal for the studio.');
    await page.evaluate(() => window.FramekitApp.seek(5.2));
    await capture('editor');
    const png = await download('#detail-save-frame');
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    const kit = await download('#download-kit');
    assert.equal(kit.toString('hex', 0, 4), '504b0304');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#template-dialog', { state: 'hidden' });
    await page.goto(url + '#interactions');
    await count('.study-card', 20);
    await capture('interactions');
    const ids = await page
      .locator('[data-open-study]')
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.openStudy));
    assert.equal(new Set(ids).size, 20);
    for (const id of ids) {
      await page.click('[data-open-study="' + id + '"]');
      await page.waitForSelector('dialog[open] [data-study="' + id + '"]');
      if (id === 'stack') {
        await page.click('dialog[open] .study-postcard');
        assert.equal(await page.textContent('dialog[open] .study-postcard strong'), 'The Highlands');
        const html = (await download('[data-study-download]')).toString();
        assert.ok(html.includes('MIT License'));
        const study = await context.newPage();
        await study.setContent(html);
        await study.click('.study-postcard');
        assert.equal(await study.textContent('.study-postcard strong'), 'The Highlands');
        await study.close();
      }
      await page.click('.study-modal-close');
    }
    console.log('PASS library, persistence, editor, PNG, ZIP, 20 dialogs and standalone study');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const hash of ['#home', '#originals', '#interactions']) {
      await page.goto(url + hash);
      await page.waitForSelector(
        { '#home': '#welcome', '#originals': '.template-card', '#interactions': '.study-card' }[hash],
      );
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    }
    console.log('PASS 390px mobile layout');
    await page.goto(url + '#originals');
    const films = await page.evaluate(() => FRAMEKIT_TEMPLATES.map((t) => t.id));
    for (const id of films) {
      const result = await page.evaluate(async (id) => {
        const tpl = FRAMEKIT_TEMPLATES.find((t) => t.id === id);
        await FramekitMotion.ready(tpl);
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 180;
        FramekitMotion.draw(canvas, tpl, tpl.duration / 2, {});
        const pixels = canvas.getContext('2d').getImageData(0, 0, 320, 180).data;
        const colors = new Set(new Uint32Array(pixels.buffer));
        const kit = await FramekitBundles.create(tpl, {});
        return { colors: colors.size, bytes: kit.size };
      }, id);
      assert.ok(result.colors > 10 && result.bytes > 2000, id + ' should render and export');
      console.log('PASS', id, result);
    }
    assert.deepEqual(errors, []);
    console.log('PASS no external requests or browser errors');
  } finally {
    await browser?.close();
    server.close();
    server.closeAllConnections();
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
