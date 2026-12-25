# Supplier map prototype

[简体中文](README.zh-CN.md)

An optional 2D relationship map with a matching keyboard list. **Everything in it is a synthetic sample**: companies, relationships, sources and validity marks are invented. T0–T4 are ordered marks, not dates. It is not published, linked from the site or part of the Astro build output.

## Preview

Use the Node.js version and install steps in the [development guide](../../docs/development.md), then run from the repository root:

```sh
node experiments/supplier-map/preview.mjs
```

Open `http://127.0.0.1:4330/?lang=en` or `?lang=zh`. Set `PORT` to use another port.

Tab to the list and use the arrow keys, or select a line in the map. The selected relationship shows its source and validity. `relation` in the URL keeps the selection when the language changes. Printing includes the evidence for every relationship.

## Check and measure

```sh
pnpm exec playwright install chromium
node experiments/supplier-map/browser-test.mjs
node experiments/supplier-map/measure.mjs
```

`SCREENSHOT_DIR` saves screenshots and a PDF to an existing directory. `SITE_ORIGIN` adds the built site's home and projects pages to the measurement. Neither script is part of `pnpm test` or CI.

## Limits

- Company positions are set by hand in `sample.js`. There is no automatic layout, filter or zoom, so this suits a handful of relationships.
- Each relationship adds about 19 DOM elements, all rendered at once. Measure again before using a larger set.
- The map needs JavaScript. Without it, only a notice appears.
- Colors follow the system theme, not the site's saved theme choice.

## Mobile simulation on 2026-12-24

At a93961d, Chromium 153.0.8010.12 emulated 390 × 844 with 4× CPU slowdown, 150 ms latency and 1.6 Mbps downstream. Each row is the median of five cold loads from local servers.

| Page | First contentful paint (ms) | Selection through layout (ms) |
|---|---:|---:|
| English home | 1388 | — |
| English projects | 1484 | — |
| 6 relationships | 1008 | 5.1 |
| 100 | 780 | 9.5 |
| 500 | 1052 | 29.4 |
| 1000 | 1376 | 61.6 |

These are separate pages. The incremental cost of embedding the map remains unknown. Selection measures scripted click through synchronous layout, excluding paint. With 1000 relationships the page contained 19048 DOM nodes. Keep the small map and keyboard list for now. Test issuer filtering before scaling. Themes, keyboard, touch, reduced motion, disabled WebGL and print checks passed. All relationships are synthetic.
