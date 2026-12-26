# Third-party notices

## Three.js r160

[Three.js 0.160.0](https://github.com/mrdoob/three.js/tree/r160) is distributed under the [MIT License](site/vendor/three-LICENSE.txt). Copyright © 2010–2023 three.js authors.

The [local bootstrap](site/three-bootstrap.js) wraps the minified browser build, omits its startup deprecation warning and preserves the upstream copyright header. The loader uses this wrapper so the six WebGL films can include the runtime directly in a self-contained export. Their ZIP files also include the complete Three.js notice in `LICENSE.txt`.

The unwrapped upstream file `build/three.min.js` from the [npm package](https://www.npmjs.com/package/three/v/0.160.0) has SHA-256 `170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa`. The wrapper has different bytes.

## Media and tools

The films use modeled geometry, procedural textures and drawn interfaces. The local videos are silent renders. Product names, payment details and calendar entries illustrate feature concepts. The SVG device illustrations and UI studies use original shapes and system font fallbacks. No font files, stock photography, music or external component footage are packaged.

Playwright, browser binaries and FFmpeg are optional tools installed separately by developers. Framekit does not redistribute them. The MIT grant covers the included Framekit work. Assets added to new projects remain subject to their own terms.
