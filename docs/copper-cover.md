# Shared wave cover

[简体中文](copper-cover.zh-CN.md)

The personal homepage adapts the Enrichr particle wave from publication revision `57fed8a60a689686dfeafff282de51aa2474c129`. It uses warm light/dark palettes, pointer interaction, a slow lateral wave and scroll-driven text/camera motion. The personal page retains its own introduction and links to Featured projects.

The [Small Caps A5 cover](https://github.com/runchengxie/a-study-in-small-caps/tree/c5b36e5e68ba776e2f768694c240db819d513b4a) supplies the depth shading, expanding pulse and scroll transition. The Astro adapter applies `configs/home-wave.patch` to the pinned renderer in memory. When updating the renderer, review the patch and its source digest together. The animation runs at full speed for six seconds before easing to rest. Moving a pointer or tapping the wave wakes it without intercepting page scrolling.

The renderer and original source/licence notices are vendored locally, so neither site depends on the other at runtime. See `public/third-party-notices/enrichr/`. The footer credits Enrichr. The export's preview licence permits personal/client use; no MIT licence is asserted.

`src/lib/home-wave.ts` adapts locale, theme and persisted pause preferences. Reduced motion produces a still image, offscreen/hidden documents stop scheduling, and unsupported WebGL retains readable text and the entry link. Decorative candles contain no market data. The local variant eases to rest and stops rendering until interaction. Small screens, coarse pointers and devices with up to four logical cores use about 14,700 points and a 1.25 pixel-ratio cap. The title plays once per tab.

Validation uses the existing build and browser suite. The wave tests check the visible scroll hint, pointer/camera response, pause persistence, theme changes, reduced motion, responsive entry links and unavailable-WebGL/no-JavaScript fallbacks.

If local Chromium reports renderer crashes or `ERR_INSUFFICIENT_RESOURCES`, inspect free space in the temporary filesystem before changing the renderer. The browser suite disables `/dev/shm` use, so a full temporary directory can break composition. A controlled local run passed after setting `TMPDIR` to a task-owned directory on a disk with free space, without changing browser flags. Keep the path short enough for Chromium's Unix socket, and retain failure/success logs. Do not delete unrelated temporary files to make a test pass.
