# Framekit

Framekit is a motion design library you can edit in the browser. Choose one of nine short films, change its typography and colors, and download a self-contained web animation. The library also includes 20 interactive UI studies you can open, try and take apart.

![Framekit’s motion editor paused on a close-up of the Meridian watch dial, with the timeline and brand controls visible](docs/framekit.png)

## Run locally

Use Node.js 22 or newer with npm and a modern browser. Six films use WebGL. Edition Reel, Specimen Type and Daylight Calendar use Canvas 2D.

From the repository root, run

```sh
npm ci
npm run build
npm test
npm start
```

Open [Framekit on localhost](http://127.0.0.1:4198/). The server binds to the loopback interface and serves only the application in [site/](site/). Set `PORT` to choose a different port. Stop the server with Ctrl+C.

The application has no npm runtime dependencies. Three.js is bundled locally. The build updates content hashes for scripts, styles and previews. If you already have a static HTTP server, point it at `site/` to run the checked-in version immediately.

## Make a film

1. Open [Edition Reel](http://127.0.0.1:4198/#template/edition-reel). Enter **Folio** for the brand and **A journal for the studio.** for the message.
2. Scrub to about five seconds to see your cover. Try a different accent or switch between landscape, portrait and square.
3. Select **Save frame** for a PNG or **Download source kit** for the complete editable ZIP.

The ZIP includes `index.html`, `template.json`, the creative brief, editing instructions, `render.mjs` and license notices. Open the extracted HTML locally to play it. To inspect a single frame, run this in its browser console.

```js
await window.renderFrame(5.2);
window.playAnimation();
```

**Optional MP4 export.** With FFmpeg on your PATH, run these commands in the extracted kit. The first two commands install local tooling. The example creates a two-second silent H.264 preview.

```sh
npm install --prefix . --no-save playwright@1.62.1
npx playwright install chromium
node render.mjs --duration 2 --fps 24 --width 640 --height 360 --out preview.mp4
```

Run `node render.mjs --help` for full-length and custom-size options. The exporter writes temporary PNG frames, so longer renders need more disk space. An existing MP4 at the selected path is replaced on success.

## Try an interaction

Open [Interactions](http://127.0.0.1:4198/#interactions), choose **A little stack magic**, then drag the top card or use **Next destination**. Download the study to inspect its markup, style and gesture handling in a single offline HTML file.

Press **/** or **⌘/Ctrl + K** to search. The library honors reduced-motion preferences and supports keyboard navigation. Bookmarks and draft settings stay in browser storage for the current origin. Clearing site data removes them.

**Sharing and privacy.** Copy link puts your brand, message, accent, aspect ratio and agent choice in the URL fragment. Anyone with the link can read those fields and needs access to the same running site. Your edited brief is included in the ZIP. Review the contents before sharing. Framekit never requires an account, API key or AI service.

## How it works

| Layer | Responsibility |
| --- | --- |
| [Catalog](site/catalog-originals.js) and [additional films](site/catalog-v23.js) | Bind each film ID to its renderer, timeline, editable fields and preview files. |
| [Library](site/app.js) and [visual filters](site/explore.js) | Route between views, filter films, persist drafts and manage preview playback. |
| [Loader](site/motion-loader.js) and [renderer registry](site/motion.js) | Load the selected film on demand. Reuse the same frame function for the interactive editor and exported animation. |
| [Source kits](site/bundles.js) | Assemble a ZIP in browser memory with the selected renderer, settings and notices. The optional local exporter captures frames at fixed timestamps. |
| [Interaction studies](site/interactions.js) | Connect accessible HTML controls with pointer and keyboard events, then package a selected study for offline use. |

### Test and extend

`npm test` checks the local asset graph, media hashes, range requests, license consistency and all nine ZIP exports. It also verifies that typed markup stays text in generated animations.

The optional browser suite starts its own temporary server and verifies search, bookmarks, downloads, interaction dialogs, phone-width layouts, rendered frames and network requests.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
npm run test:browser
```

With an existing Chrome installation you can skip the browser download and set `FRAMEKIT_BROWSER=chrome`. Set `FRAMEKIT_SCREENSHOTS` to a directory to capture the gallery, editor and interaction previews during the test.

To add a film, start with [Edition Reel](site/film-edition-cinema.js). Register its factory, add a unique catalog entry, map the renderer in the loader and include its module in [the build script](scripts/build.mjs). Supply local preview files you have rights to distribute. Update catalog-count assertions and run the build and both test suites.

## License

Framekit code, original examples and screenshots are available under the [MIT License](LICENSE). The 3D runtime has a [separate Three.js MIT notice](site/vendor/three-LICENSE.txt). See [third-party notices](THIRD_PARTY_NOTICES.md) for provenance and tooling.
