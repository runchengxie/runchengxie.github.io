# Research portfolio backlog

[简体中文](todo.zh-CN.md) · [Home](../README.md) · [Existing research panels](research-showcase.md)

Updated 2026-12-26. [Quantamental Research](https://runchengxie.com/quant-fundamental-research/projects.html?project=actuator) opens the [featured section](https://runchengxie.com/en/projects/#featured-research), followed by four work examples. See [sources and roles](featured-research-evidence.md). The map remains an [offline prototype](../experiments/supplier-map/README.md) with mobile simulation results.

## First release · A short path from a PDF to evidence

- [x] Give the existing projects page a stable, bilingual entry point for selected work. Check direct visits and language switches on mobile and desktop.
- [x] Lead with one question, a bounded finding, personal contribution and a link to the relevant report or reproducible example. Keep team work distinct. Make the main claim readable without animation or a repository tour.
- [x] Curate four examples. Use Quant Market Research for a benchmark and its limitations, Quant Platform for an order-to-cash reconciliation, Quant Intel Pages for a dated report with sources, and Global Market Research for an offline cross-market experiment. Check public access, sample dates, update status and limitations for each. Keep private inputs out.
- [x] Link to the two reports and comparison. Keep calculations in the research repository.

## Optional visual experiment

Keep the existing WebGL wave on the personal homepage. If we embed a relationship map there, do not start a second animation loop. The standalone [industry map](https://runchengxie.com/quant-fundamental-research/industry.html#en) runs on the research site.

- [x] Prototype a two-dimensional supplier map with a keyboard-accessible relationship list. Show the source and validity period on selection.
- [x] Verify light and dark themes, reduced motion, disabled WebGL, touch and print. Measure mobile loading against the current page. Run `pnpm test` and `pnpm run test:browser` for site changes. Keep the simpler version if the experiment slows reading or hides evidence.

- [ ] Before embedding results, check the public version, period, unknowns and source fallback. Test lazy-loaded 3D only if it speeds up tracing a relationship.
