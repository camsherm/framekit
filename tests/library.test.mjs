import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script, createContext, runInContext } from 'node:vm';
import { serve } from '../scripts/serve.mjs';

const read = (name) => readFileSync(new URL('../site/' + name, import.meta.url));
const text = (name) => read(name).toString();
const digest = (name) => createHash('sha256').update(read(name)).digest('hex');
const app = createContext({ Blob, TextEncoder, URL });
app.window = app;
const scripts = readdirSync(new URL('../site/', import.meta.url)).filter((f) => f.endsWith('.js'));
for (const file of [
  'license.js',
  'three-bootstrap.js',
  'catalog-originals.js',
  'catalog-v23.js',
  ...scripts.filter((f) => f.startsWith('film-')),
  'motion.js',
  'bundles.js',
  'media-versions.js',
]) {
  runInContext(text(file), app, { filename: file });
}

// The source kit uses uncompressed ZIP entries. Read each header and payload
// directly so this test runs without a ZIP utility or a third-party package.
async function unpack(blob) {
  const bytes = Buffer.from(await blob.arrayBuffer());
  const files = new Map();
  let cursor = 0;
  while (bytes.readUInt32LE(cursor) === 0x04034b50) {
    assert.equal(bytes.readUInt16LE(cursor + 8), 0);
    const length = bytes.readUInt32LE(cursor + 18);
    const nameLength = bytes.readUInt16LE(cursor + 26);
    const start = cursor + 30 + nameLength + bytes.readUInt16LE(cursor + 28);
    const name = bytes.toString('utf8', cursor + 30, cursor + 30 + nameLength);
    assert.match(name, /^[\w-]+\.[\w]+$/);
    assert.ok(!files.has(name));
    files.set(name, bytes.toString('utf8', start, start + length));
    cursor = start + length;
  }
  assert.equal(bytes.readUInt32LE(cursor), 0x02014b50);
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
  assert.equal(files.size, bytes.readUInt16LE(bytes.length - 12));
  return files;
}

test('all scripts parse and static assets resolve locally', () => {
  for (const name of scripts) new Script(text(name), { filename: name });
  const html = text('index.html');
  assert.match(html, /script-src 'self'/);
  assert.match(html, /connect-src 'self'/);
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('#')) continue;
    assert.match(url, /^[\w.-]+(?:\/[\w.-]+)*(?:\?v=[a-f0-9]{12})?$/);
    const [file, version] = url.split('?v=');
    assert.ok(read(file).length > 0, file);
    if (version) assert.equal(version, digest(file).slice(0, 12));
  }
});
test('catalog entries have unique IDs, ordered keyframes, local posters and silent-preview references', () => {
  const films = app.FRAMEKIT_TEMPLATES;
  assert.equal(films.length, 9);
  assert.equal(new Set(films.map((f) => f.id)).size, 9);
  for (const film of films) {
    assert.ok(app.FramekitMotion.supports(film.family), film.id);
    assert.equal(film.beats[0].time, 0);
    for (const [i, beat] of film.beats.entries()) {
      assert.ok(beat.time < film.duration);
      if (i) assert.ok(beat.time > film.beats[i - 1].time);
    }
    for (const path of [film.poster, film.video, film.poster.replace('.jpg', '.webp')]) {
      assert.equal(app.FramekitMedia(path), path + '?v=' + digest(path).slice(0, 12));
    }
  }
});
test('both copyright notices match their original files', () => {
  assert.equal(app.FramekitLicense, text('../LICENSE'));
  assert.equal(app.FramekitThreeBootstrap.license, text('vendor/three-LICENSE.txt'));
});
test('preview server handles ranges and keeps repository files outside its public root', async () => {
  const server = await serve(0);
  try {
    const root = 'http://127.0.0.1:' + server.address().port;
    for (const path of ['/.git/config', '/.env', '/package.json', '/README.md']) {
      assert.equal((await fetch(root + path)).status, 404);
    }
    assert.equal((await fetch(root + '/')).status, 200);
    const preview = await fetch(root + '/media/edition-reel.mp4', { headers: { Range: 'bytes=0-31' } });
    assert.equal(preview.status, 206);
    assert.deepEqual(
      Buffer.from(await preview.arrayBuffer()),
      read('media/edition-reel.mp4').subarray(0, 32),
    );
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
for (const film of app.FRAMEKIT_TEMPLATES) {
  test(film.id + ' exports a complete, self-contained kit with safe user text', async () => {
    const sample = 'Folio </script> <em>test</em> & "quotes"';
    const kit = await app.FramekitBundles.create(film, {
      product: sample,
      tagline: sample,
      aspect: '9:16',
      prompt: 'Custom brief.',
    });
    const files = await unpack(kit);
    assert.deepEqual([...files.keys()].sort(), [
      'AGENT.md',
      'LICENSE.txt',
      'PROMPT.md',
      'README.md',
      'index.html',
      'render.mjs',
      'template.json',
    ]);
    assert.equal(files.get('PROMPT.md'), 'Custom brief.');
    const manifest = JSON.parse(files.get('template.json'));
    assert.equal(manifest.license, 'MIT');
    assert.equal(manifest.settings.product, sample);
    assert.equal(manifest.export.width, 1080);
    assert.equal(manifest.export.height, 1920);
    assert.equal(manifest.export.audio, false);
    const html = files.get('index.html');
    assert.ok(!html.includes('<em>test</em>'));
    assert.doesNotMatch(html, /<(?:script|link|img|video)\b[^>]*\b(?:href|src)=/i);
    assert.equal(html.split('</script>').length, 2);
    new Script(html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>')));
    assert.ok(files.get('LICENSE.txt').startsWith(text('../LICENSE')));
    assert.equal(
      files.get('LICENSE.txt').includes(text('vendor/three-LICENSE.txt')),
      film.tags.includes('3D'),
    );
  });
}
