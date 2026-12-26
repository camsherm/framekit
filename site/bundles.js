/* Original Framekit source-kit packaging. Self-contained assets and local rendering. */
(function (global) {
  'use strict';

  var encoder = new TextEncoder();
  var aspectSizes = {
    '16:9': { width: 1920, height: 1080 },
    '9:16': { width: 1080, height: 1920 },
    '1:1': { width: 1080, height: 1080 },
    '4:5': { width: 1080, height: 1350 },
  };

  function clean(value, fallback, limit) {
    var result =
      value == null
        ? ''
        : String(value)
            .replace(/\u0000/g, '')
            .trim();
    return (result || fallback || '').slice(0, limit || 2000);
  }

  function durationOf(value) {
    if (typeof value === 'string' && /^\d+:\d{2}(?:\.\d+)?$/.test(value.trim())) {
      var parts = value.split(':');
      value = Number(parts[0]) * 60 + Number(parts[1]);
    }
    var result = parseFloat(value);
    return Number.isFinite(result) && result > 0 && result <= 300 ? result : 12;
  }

  function aspectOf(value, fallback) {
    var result = clean(value, '', 50).toLowerCase().replace(/\s/g, '');
    var aliases = {
      landscape: '16:9',
      widescreen: '16:9',
      portrait: '9:16',
      vertical: '9:16',
      square: '1:1',
    };
    result = aliases[result] || result.replace('/', ':');
    if (aspectSizes[result]) return result;
    if (fallback && fallback !== value) return aspectOf(fallback);
    return '16:9';
  }

  function normalized(template, settings) {
    template = template || {};
    settings = settings || {};
    var aspect = aspectOf(settings.aspect, template.format);
    var accent = clean(settings.accent, template.color || '#8B5CF6', 32);
    if (!/^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(accent)) accent = '#8B5CF6';
    var product = clean(settings.product, template.brand || 'Your product', 120);
    // Preserve the authored brief exactly. A download must never silently replace edits.
    var customPrompt =
      typeof settings.prompt === 'string' && settings.prompt.trim() ? settings.prompt : '';
    var beats = Array.isArray(template.beats)
      ? template.beats.slice(0, 24).map(function (beat, index) {
          return {
            time: clean(beat.time, String(index + 1), 80),
            title: clean(beat.title, 'Scene ' + (index + 1), 180),
            description: clean(beat.description, '', 1200),
          };
        })
      : [];
    return {
      template: template,
      settings: {
        product: product,
        tagline: clean(settings.tagline, template.headline || 'A better way to do your thing.', 300),
        accent: accent,
        aspect: aspect,
        agent: settings.agent === 'Codex' ? 'Codex' : 'Claude',
      },
      duration: durationOf(template.duration),
      fps: template.fps === 60 ? 60 : 30,
      customPrompt: customPrompt,
      size: aspectSizes[aspect],
      beats: beats,
      name: clean(template.name, 'Motion template', 160),
      id: clean(template.id, 'framekit-template', 160),
      category: clean(template.category, 'Product', 100),
      description: clean(template.description, '', 2000),
    };
  }

  function beatLines(data) {
    if (!data.beats.length)
      return 'Follow the supplied animation’s opening, reveal, detail, and closing sequence.';
    return data.beats
      .map(function (beat) {
        return '- ' + beat.time + ' — ' + beat.title + (beat.description ? ': ' + beat.description : '');
      })
      .join('\n');
  }

  function prompt(template, settings) {
    var d = normalized(template, settings);
    return [
      'Adapt the attached Framekit “' + d.name + '” motion template for ' + d.settings.product + '.',
      '',
      'Brand: ' + d.settings.product,
      'Tagline: ' + d.settings.tagline,
      'Accent: ' + d.settings.accent,
      'Output: ' +
        d.duration +
        ' seconds, ' +
        d.settings.aspect +
        ', ' +
        d.size.width +
        ' × ' +
        d.size.height +
        ', ' +
        d.fps +
        ' fps.',
      '',
      'Use index.html in the source kit (or the template source pasted with this prompt) as your starting point. If neither is supplied, request the source kit before editing. Read AGENT.md and template.json. Preserve the template’s intentional pacing and these beats:',
      beatLines(d),
      '',
      'Replace the brand, headlines, and sample interface with a coherent story for this product. Keep the motion polished, text legible, and layouts safe inside the chosen aspect ratio. Use provided assets or original abstract graphics. Do not invent footage, customer logos, testimonials, performance numbers, or product claims. Where real content is missing, use an honest editable placeholder and note it.',
      '',
      'Return the customized self-contained index.html, updated template.json, and an MP4 rendered with render.mjs if your environment supports Playwright and ffmpeg. Preserve window.renderFrame(seconds) for deterministic export. Include a short change log and any remaining placeholders. If you cannot render, provide the editable source and exact export command; state clearly that the MP4 was not generated.',
    ].join('\n');
  }

  function agentDocument(data) {
    return [
      '# Adapt this Framekit template',
      '',
      'The animation and helper are distributed under the MIT License. Keep all notices from LICENSE.txt in redistributed copies.',
      '',
      '## Creative brief',
      '',
      '- Selected template: ' + data.name + ' (' + data.category + ')',
      '- Product: ' + data.settings.product,
      '- Tagline: ' + data.settings.tagline,
      '- Accent: ' + data.settings.accent,
      '- Aspect ratio: ' + data.settings.aspect,
      '- Export canvas: ' + data.size.width + ' × ' + data.size.height,
      '- Duration: ' + data.duration + ' seconds',
      '- Frame rate: ' + data.fps + ' fps',
      '- Suggested coding agent: ' + data.settings.agent,
      '',
      data.description,
      '',
      '## Intentional motion beats',
      '',
      beatLines(data),
      '',
      'These beats are the selected template’s structure. Preserve their order, rhythm, visual hierarchy, and pauses unless the user asks for a different story. Treat the source timing as authoritative if a beat label is approximate. Change duration only deliberately, and update template.json to match.',
      '',
      '## Working instructions',
      '',
      '1. Read PROMPT.md first. It contains the user’s edited creative brief, or the generated starting prompt when no edited brief was supplied. Follow that brief, then inspect index.html and template.json. Build on the supplied animation instead of recreating it from a screenshot. The HTML file is the complete editable source.',
      '2. Adapt the visible branding, headlines, supporting copy, and sample product UI to the brief. Write concise copy that fits the motion. Avoid overflowing text, awkward line breaks, or dense scenes.',
      '3. Use only user-provided assets, clearly licensed assets that the user authorizes, or original graphics. This kit contains no customer endorsements, licensed stock footage, or claims of product results. Do not invent those. Keep missing real screenshots or data as clearly editable placeholders and list them in the handoff.',
      '4. Preserve the template’s spacing, hierarchy, and motion character. Keep text within a generous safe area. Recompose the scene for the chosen aspect ratio instead of stretching the design. Keep the accent coherent across the whole sequence.',
      '5. Keep the source self-contained where possible. Prefer inline SVG, CSS, and local assets over network dependencies. If you introduce an asset, include it in the delivery and document its origin and license. Do not expose API keys or call an agent API from the animation.',
      '6. Preserve a global window.renderFrame(seconds) function. It must set the complete visual state for that absolute time, including transforms, text, canvas content, and opacity, and work when called out of order. Do not base exported animation state on wall-clock time, randomness without a fixed seed, or accumulated frame deltas.',
      '7. Preview the opening, every beat boundary, the middle of each scene, and the closing. Check the actual target canvas for overflow, clipping, missing fonts or assets, contrast, and distracting flashes. Export at the duration and aspect ratio stated above.',
      '8. Use the included render.mjs helper when Node.js, Playwright, Chromium, and ffmpeg are available. Render silently; add music or voiceover only when the user provides or authorizes it. If rendering is unavailable, deliver source with a truthful status and runnable export instructions.',
      '',
      '## Required delivery',
      '',
      '- Customized index.html and any required local assets.',
      '- Updated template.json containing the final brand settings, duration, aspect, and beats.',
      '- A playable MP4 if successfully rendered; otherwise the exact command and the reason rendering remains incomplete.',
      '- A short change log, a list of placeholders, and a record of any added asset sources or licenses.',
      '- Keep LICENSE.txt with redistributed copies of the source.',
      '',
      '## Copyable starting prompt',
      '',
      data.customPrompt || prompt(data.template, data.settings),
      '',
    ].join('\n');
  }

  function readme(template, settings) {
    var d = normalized(template, settings);
    return [
      '# ' + d.settings.product + ' · ' + d.name,
      '',
      'An editable Framekit motion template with a deterministic local export helper.',
      '',
      '## Preview',
      '',
      'Open index.html in a modern browser. The animation is self-contained and can be edited in any code editor. For adaptation, give the whole source kit to ' +
        d.settings.agent +
        ' and start with PROMPT.md. Your edited prompt is preserved there when supplied; AGENT.md adds the template brief and motion instructions.',
      '',
      '## Render an MP4',
      '',
      'Install a current Node.js LTS release and ffmpeg. ffmpeg must be available on your PATH. Open a terminal in this extracted folder, then run:',
      '',
      '```sh',
      'npm install --prefix . --no-save playwright',
      'npx playwright install chromium',
      'node render.mjs',
      '```',
      '',
      'The helper exports a silent H.264 MP4 at ' +
        d.size.width +
        ' × ' +
        d.size.height +
        ', ' +
        d.fps +
        ' fps, lasting ' +
        d.duration +
        ' seconds. It screenshots the animation at exact frame times through window.renderFrame(seconds), then encodes those frames with ffmpeg. Rendering may take a few minutes. It does not use a remote rendering service. If Playwright Chromium is unavailable, it can use an existing Google Chrome installation in a separate temporary browser session.',
      '',
      'For a smaller preview render:',
      '',
      '```sh',
      'node render.mjs --width ' +
        Math.round(d.size.width / 2 / 2) * 2 +
        ' --height ' +
        Math.round(d.size.height / 2 / 2) * 2 +
        ' --out preview.mp4',
      '```',
      '',
      'Other options: --fps 60, --duration ' +
        d.duration +
        ', --out "my video.mp4", --keep-frames, and --help. Dimensions must be positive even integers. A custom --duration changes the exported time span, not the source animation’s pace. Temporary frame files are removed after export unless --keep-frames is set. An existing output file is replaced only after encoding succeeds. If rendering or encoding fails, your previous MP4 is kept.',
      '',
      '## Files',
      '',
      '- index.html — complete editable animation.',
      '- PROMPT.md — your edited creative brief, or the generated starting prompt.',
      '- AGENT.md — selected template brief, actual motion beats, adaptation instructions, and copyable prompt.',
      '- template.json — structured template and brand settings.',
      '- render.mjs — local Playwright + ffmpeg exporter.',
      '- LICENSE.txt — MIT.',
      '',
      '## Troubleshooting',
      '',
      '- Missing Playwright: run npm install --prefix . --no-save playwright in this folder.',
      '- Missing Chromium: run npx playwright install chromium.',
      '- Missing ffmpeg: install ffmpeg for your operating system and confirm ffmpeg -version works in the same terminal.',
      '- Missing renderFrame: preserve window.renderFrame(seconds) when editing index.html; the exporter requires deterministic source.',
      '- If the browser preview is blank, inspect its console and check any assets you added. The original source requires no network assets.',
      '',
      '## License and assets',
      '',
      'This kit includes MIT-licensed source. Keep the notices in LICENSE.txt in redistributed copies.',
      '',
    ].join('\n');
  }

  var renderSource = String.raw`#!/usr/bin/env node
// Framekit deterministic local renderer. See README.md for setup.
import { readFile, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';

const root = dirname(fileURLToPath(import.meta.url));
const sizes = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:5': [1080, 1350] };
const usage = [
  'Usage: node render.mjs [options]',
  '  --out <path>       Output MP4; defaults to render.mp4 beside this script.',
  '  --fps <number>     Frames per second, 1–120; default from template.json, otherwise 30.',
  '  --duration <sec>   Export length, 0.1–300; defaults to template.json.',
  '  --width <pixels>   Even canvas width; defaults to selected aspect ratio.',
  '  --height <pixels>  Even canvas height; defaults to selected aspect ratio.',
  '  --keep-frames      Retain the temporary PNG sequence for debugging.',
  '  --help             Show this message.',
  '',
  'Setup: npm install --prefix . --no-save playwright',
  '       npx playwright install chromium',
  '       Install ffmpeg and make it available on PATH.',
  'No shell is used to invoke ffmpeg. Paths with spaces are supported.',
  'An existing output MP4 is replaced only after encoding succeeds. The video has no audio.'
].join('\n');

function parseArgs(args) {
  const opts = {};
  const valued = new Set(['--out', '--fps', '--duration', '--width', '--height']);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help') opts.help = true;
    else if (arg === '--keep-frames') opts.keepFrames = true;
    else if (valued.has(arg)) {
      if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error('Missing value for ' + arg);
      opts[arg.slice(2)] = args[++i];
    } else throw new Error('Unknown option: ' + arg + '. Use --help.');
  }
  return opts;
}

function numeric(value, fallback, label, min, max, even = false) {
  const num = Number(value === undefined ? fallback : value);
  if (!Number.isFinite(num) || num < min || num > max || (even && (!Number.isInteger(num) || num % 2 !== 0))) {
    throw new Error(label + ' must be ' + (even ? 'an even integer' : 'a number') + ' between ' + min + ' and ' + max + '.');
  }
  return num;
}

function run(command, args, stdio = 'inherit') {
  return new Promise((res, rej) => {
    const child = spawn(command, args, { stdio, shell: false });
    child.once('error', error => rej(new Error('Could not run ' + command + ': ' + error.message)));
    child.once('close', (code, signal) => code === 0 ? res() : rej(new Error(command + ' exited with ' + (signal || code) + '.')));
  });
}

let browser;
let frameDir;
let outputDir;
let opts;
try {
  opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log(usage); process.exit(0); }
  const manifest = JSON.parse(await readFile(join(root, 'template.json'), 'utf8'));
  const settings = manifest.settings || {};
  const exp = manifest.export || {};
  const dimensions = sizes[settings.aspect] || sizes['16:9'];
  const fps = numeric(opts.fps, exp.fps || 30, 'FPS', 1, 120);
  const duration = numeric(opts.duration, exp.duration || 12, 'Duration', 0.1, 300);
  const width = numeric(opts.width, exp.width || dimensions[0], 'Width', 64, 7680, true);
  const height = numeric(opts.height, exp.height || dimensions[1], 'Height', 64, 7680, true);
  const frameCount = Math.ceil(duration * fps);
  const output = opts.out ? resolve(process.cwd(), opts.out) : join(root, 'render.mp4');
  const htmlPath = join(root, 'index.html');
  if (!existsSync(htmlPath)) throw new Error('index.html was not found beside render.mjs. Extract the full source kit.');
  if (!output.toLowerCase().endsWith('.mp4')) throw new Error('--out must end in .mp4.');
  await run('ffmpeg', ['-version'], 'ignore').catch(() => { throw new Error('ffmpeg is unavailable. Install ffmpeg and confirm it is on PATH.'); });
  let chromium;
  try { ({ chromium } = await import('playwright')); }
  catch { throw new Error('Playwright is unavailable. Run: npm install --prefix . --no-save playwright'); }
  const browserArgs = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-webgl'] : [];
  try { browser = await chromium.launch({ headless: true, args: browserArgs }); }
  catch (error) {
    try { browser = await chromium.launch({ headless: true, channel: 'chrome', args: browserArgs }); console.log('Using installed Google Chrome for this local export.'); }
    catch { throw new Error('Chromium and Google Chrome could not start. Run: npx playwright install chromium\n' + error.message); }
  }
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  // The original source is self-contained. Keep exports independent of network state.
  await context.route(/^https?:\/\//, route => route.abort());
  const page = await context.newPage();
  page.on('pageerror', error => console.error('Browser:', error.message));
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  try { await page.waitForFunction(() => typeof window.renderFrame === 'function', undefined, { timeout: 10000 }); }
  catch { throw new Error('The animation must expose window.renderFrame(seconds). Preserve this function when editing the source.'); }
  await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; });
  frameDir = await mkdtemp(join(tmpdir(), 'framekit-'));
  console.log('Rendering ' + frameCount + ' frames at ' + width + ' × ' + height + ', ' + fps + ' fps.');
  let lastProgress = -1;
  for (let i = 0; i < frameCount; i += 1) {
    await page.evaluate(async seconds => { await window.renderFrame(seconds); }, i / fps);
    await page.screenshot({ path: join(frameDir, 'frame-' + String(i).padStart(6, '0') + '.png'), type: 'png', animations: 'allow' });
    const progress = Math.floor(((i + 1) / frameCount) * 10) * 10;
    if (progress > lastProgress) { console.log('Frames: ' + progress + '%'); lastProgress = progress; }
  }
  await browser.close();
  browser = undefined;
  await mkdir(dirname(output), { recursive: true });
  // Encode beside the destination, then rename on the same filesystem. A failed
  // render must not truncate or replace a previously successful export.
  outputDir = await mkdtemp(join(dirname(output), '.framekit-export-'));
  const stagedOutput = join(outputDir, 'render.mp4');
  await run('ffmpeg', [
    '-hide_banner', '-loglevel', 'warning', '-y',
    '-framerate', String(fps), '-start_number', '0',
    '-i', join(frameDir, 'frame-%06d.png'), '-frames:v', String(frameCount),
    '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', stagedOutput
  ]);
  await rename(stagedOutput, output);
  console.log('Saved: ' + output);
  console.log('Exported duration: ' + (frameCount / fps).toFixed(3) + ' seconds (' + frameCount + ' frames).');
} catch (error) {
  console.error('Framekit export failed: ' + error.message);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (outputDir) await rm(outputDir, { recursive: true, force: true });
  if (frameDir && opts?.keepFrames) console.log('Frames retained: ' + frameDir);
  else if (frameDir) await rm(frameDir, { recursive: true, force: true });
}
`;

  var license = global.FramekitLicense;

  var crcTable = new Uint32Array(256);
  for (var i = 0; i < 256; i += 1) {
    var entry = i;
    for (var bit = 0; bit < 8; bit += 1) entry = entry & 1 ? 0xedb88320 ^ (entry >>> 1) : entry >>> 1;
    crcTable[i] = entry >>> 0;
  }

  function crc32(bytes) {
    var result = 0xffffffff;
    for (var j = 0; j < bytes.length; j += 1)
      result = crcTable[(result ^ bytes[j]) & 255] ^ (result >>> 8);
    return (result ^ 0xffffffff) >>> 0;
  }

  function zip(files) {
    var localParts = [];
    var centralParts = [];
    var offset = 0;
    var centralSize = 0;
    var count = files.length;
    files.forEach(function (file) {
      var name = encoder.encode(file.name);
      var content = typeof file.content === 'string' ? encoder.encode(file.content) : file.content;
      var crc = crc32(content);
      var local = new Uint8Array(30 + name.length);
      var head = new DataView(local.buffer);
      head.setUint32(0, 0x04034b50, true);
      head.setUint16(4, 20, true);
      head.setUint16(6, 0x0800, true);
      head.setUint16(8, 0, true);
      head.setUint16(10, 0, true);
      head.setUint16(12, 33, true); // 1980-01-01: stable, valid ZIP metadata.
      head.setUint32(14, crc, true);
      head.setUint32(18, content.length, true);
      head.setUint32(22, content.length, true);
      head.setUint16(26, name.length, true);
      head.setUint16(28, 0, true);
      local.set(name, 30);
      localParts.push(local, content);
      var central = new Uint8Array(46 + name.length);
      var index = new DataView(central.buffer);
      index.setUint32(0, 0x02014b50, true);
      index.setUint16(4, 20, true);
      index.setUint16(6, 20, true);
      index.setUint16(8, 0x0800, true);
      index.setUint16(10, 0, true);
      index.setUint16(12, 0, true);
      index.setUint16(14, 33, true);
      index.setUint32(16, crc, true);
      index.setUint32(20, content.length, true);
      index.setUint32(24, content.length, true);
      index.setUint16(28, name.length, true);
      index.setUint32(42, offset, true);
      central.set(name, 46);
      centralParts.push(central);
      centralSize += central.length;
      offset += local.length + content.length;
      if (offset + centralSize > 0xffffffff)
        throw new Error('This source kit exceeds the ZIP size limit.');
    });
    var end = new Uint8Array(22);
    var tail = new DataView(end.buffer);
    tail.setUint32(0, 0x06054b50, true);
    tail.setUint16(8, count, true);
    tail.setUint16(10, count, true);
    tail.setUint32(12, centralSize, true);
    tail.setUint32(16, offset, true);
    return new Blob(localParts.concat(centralParts, [end]), { type: 'application/zip' });
  }

  function filename(template, settings) {
    var data = normalized(template, settings);
    var slug = function (str) {
      return str
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 70);
    };
    return (
      (slug(data.settings.product) || 'your-product') +
      '-' +
      (slug(data.name) || 'template') +
      '-framekit.zip'
    );
  }

  function assetNotices(template) {
    let extra = '';
    if (
      [
        'filmPrismStudio',
        'filmVessel',
        'filmMeridian',
        'filmAuraDevice',
        'filmFlux',
        'filmTitanCard',
      ].includes(template.family) &&
      global.FramekitThreeBootstrap?.license
    )
      extra += '\nTHREE.JS — MIT LICENSE\n' + global.FramekitThreeBootstrap.license;
    return extra;
  }

  async function create(template, settings) {
    var data = normalized(template, settings);
    if (!global.FramekitMotion || typeof global.FramekitMotion.source !== 'function') {
      throw new Error('The motion source is still loading. Please try again in a moment.');
    }
    var html = await global.FramekitMotion.source(data.template, data.settings);
    if (typeof html !== 'string' || !html.trim())
      throw new Error('The template source could not be generated. Please try again.');
    var manifest = {
      schemaVersion: 1,
      generator: 'Framekit',
      license: 'MIT',
      template: {
        id: data.id,
        name: data.name,
        category: data.category,
        description: data.description,
        duration: data.duration,
        format: clean(data.template.format, data.settings.aspect, 100),
        color: clean(data.template.color, data.settings.accent, 50),
        bg: clean(data.template.bg, '', 100),
        brand: clean(data.template.brand, '', 120),
        headline: clean(data.template.headline, '', 300),
        subline: clean(data.template.subline, '', 500),
        family: clean(data.template.family, '', 160),
        tags: Array.isArray(data.template.tags)
          ? data.template.tags.map(function (tag) {
              return clean(tag, '', 100);
            })
          : [],
        beats: data.beats,
      },
      settings: data.settings,
      export: {
        duration: data.duration,
        fps: data.fps,
        width: data.size.width,
        height: data.size.height,
        audio: false,
      },
      source: {
        entry: 'index.html',
        deterministicFunction: 'window.renderFrame(seconds)',
        externalAssets: false,
      },
    };
    const authoringBrief =
      typeof data.template.authoringBrief === 'string'
        ? data.template.authoringBrief.trim().slice(0, 8000)
        : '';
    const creation = data.template.creation;
    let creationSource = '';
    try {
      const u = new URL(creation?.evidenceUrl);
      if (u.protocol === 'https:' && !u.username && !u.password && !u.port) creationSource = u.href;
    } catch {}
    const authoringFiles =
      authoringBrief && creationSource
        ? [
            {
              name: 'AUTHORING.md',
              content: [
                '# Original production brief',
                '',
                'This is the direction used to author the original template. PROMPT.md is the separate brief for adapting it to your project.',
                '',
                'Tool: ' + clean(creation?.tool, 'not recorded', 160),
                'Model: ' + clean(creation?.model, 'not recorded', 160),
                'Effort: ' + clean(creation?.effort, 'not recorded', 160),
                'Source: ' + creationSource,
                '',
                authoringBrief,
                '',
              ].join('\n'),
            },
          ]
        : [];
    if (authoringFiles.length)
      manifest.creation = {
        tool: clean(creation?.tool, 'not recorded', 160),
        model: clean(creation?.model, 'not recorded', 160),
        effort: clean(creation?.effort, 'not recorded', 160),
        evidenceUrl: creationSource,
        authoringBrief: 'AUTHORING.md',
      };
    return zip([
      ...authoringFiles,
      { name: 'index.html', content: html },
      { name: 'PROMPT.md', content: data.customPrompt || prompt(data.template, data.settings) },
      { name: 'AGENT.md', content: agentDocument(data) },
      { name: 'README.md', content: readme(data.template, data.settings) },
      { name: 'template.json', content: JSON.stringify(manifest, null, 2) + '\n' },
      { name: 'render.mjs', content: renderSource },
      { name: 'LICENSE.txt', content: license + assetNotices(data.template) },
    ]);
  }

  async function download(template, settings) {
    var blob = await create(template, settings);
    var name = filename(template, settings);
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Safari may begin consuming the URL after the click handler returns.
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 60000);
    return { blob: blob, filename: name };
  }

  global.FramekitBundles = Object.freeze({
    prompt: prompt,
    download: download,
    readme: readme,
    create: create,
    filename: filename,
  });
})(window);
