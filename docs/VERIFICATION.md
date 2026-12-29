# Testing

Set up once with `npm install`. The browser suites use an installed Chrome or Edge, or Playwright's own browser (`npx playwright install chromium`). To choose one, set `BROWSER_PATH`.

| Command | What it checks | Needs |
| --- | --- | --- |
| `npm test` | Validation, interpolation, composer, director, music, sound, physics, export options, extensions, local server, connector, agent docs, and source file size and load order | Node. One WebGL check needs `BROWSER_PATH`, and the connector render check needs `MOTION_CONNECTOR_RENDER_TEST=1`; otherwise they are skipped |
| `npm run test:browser` | The studio: editing, undo, imports, exports, recording, and identical frames after seeking | Browser |
| `npm run test:advanced` | 3D materials, custom video, layer stacking, MP4 recording and 4K drawing | Browser with WebGL |
| `npm run test:extensions` | Installing, previewing and approving an extension, and loading it in the studio | Browser, and **no extension installed** |
| `npm run test:catalog` | All 35 cookbook scenes | Browser |
| `npm run test:showcase` | The five story projects: 75 sampled frames | Browser |
| `npm run test:showcase:gallery` | The story gallery page and its videos | Browser, `npm start` running, and the showcase videos |

## Which tests to run

- **Always:** `npm test`.
- **Studio changes:** add `test:browser`.
- **3D, video or compositor changes:** add `test:advanced`.
- **Extension API changes:** add `test:extensions`. Uninstall your extensions first (`node scripts/extensions.cjs uninstall <id>`), because this suite expects none.

The browser suites write screenshots and clips to `test-output/`. Don't commit those changes.

## Last full run

29 December 2026, on Windows 11 with Node 24 and an installed Chrome. Every suite passed:

| Suite | Result |
| --- | --- |
| `npm test` | 121 passed, 1 skipped (the optional connector render) |
| `test:browser` | 18 checks |
| `test:advanced` | 14 checks |
| `test:extensions` | 5 checks |
| `test:catalog` | 35 scenes at start, middle and end |
| `test:showcase` | 5 stories, 75 sampled frames |
| `test:showcase:gallery` | Gallery, 10 videos and 5 editor links |

## What the tests don't cover

- Safari and Firefox.
- Long recordings in the browser, which can drop frames on a busy computer.
- Identical pixels on different computers. Fonts and graphics cards vary, so render final videos on one computer.
- The quality of clips written by an AI model.
