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
