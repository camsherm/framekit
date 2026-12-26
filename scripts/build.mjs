import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const versions = {};
// These are fetched only by motion-loader.js when a corresponding film opens.
const lazyScripts = [
  'welcome-scroll.js',
  'interactions.js',
  'interactions.css',
  'film-vessel.js',
  'film-meridian.js',
  'film-aura-device.js',
  'film-flux.js',
  'film-titan-card.js',
  'film-specimen.js',
  'film-daylight.js',
  'three-bootstrap.js',
  'film-edition-cinema.js',
  'film-prism-studio.js',
];
for (const file of lazyScripts) {
  const hash = createHash('sha256')
    .update(readFileSync(resolve(root, 'site', file)))
    .digest('hex')
    .slice(0, 12);
  versions[file] = hash;
}
for (const file of readdirSync(resolve(root, 'site/media')).filter((name) =>
  /\.(mp4|jpg|webp)$/.test(name),
))
  versions['media/' + file] = createHash('sha256')
    .update(readFileSync(resolve(root, 'site/media', file)))
    .digest('hex')
    .slice(0, 12);
writeFileSync(
  resolve(root, 'site/media-versions.js'),
  '/* Content versions keep previews and on-demand film renderers in sync with their source. */\n(function(global){const versions=' +
    JSON.stringify(versions) +
    ';global.FramekitMedia=path=>path+(versions[path]?"?v="+versions[path]:"");})(window);\n',
);
const htmlFile = resolve(root, 'site/index.html');
const before = readFileSync(htmlFile, 'utf8');
const after = before.replace(
  /((?:src|href)=")(\w[\w.-]*\.(?:js|css|svg))(?:\?[^"\s]*)?(")/g,
  (_match, start, file, end) => {
    const hash = createHash('sha256')
      .update(readFileSync(resolve(root, 'site', file)))
      .digest('hex')
      .slice(0, 12);
    return `${start}${file}?v=${hash}${end}`;
  },
);
if (after !== before) writeFileSync(htmlFile, after);
console.log('Local styles and scripts have content-based cache keys.');
