# Development and publication

[简体中文](development.zh-CN.md)

## Setup and commands

Use Node.js 22.23.4 or newer and `pnpm@11.17.0`, as declared in `package.json`. Run commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
script/check
```

`pnpm dev` starts Astro on port 4321 by default. `script/check` calls `pnpm run build`, which runs Astro/TypeScript diagnostics, the static build, legacy redirect generation, built-site checks and `tests/*.test.mjs`. `pnpm test` runs the same build sequence. `pnpm check` runs only Astro/TypeScript diagnostics.

Package scripts use POSIX environment-variable assignment syntax. On Windows, run them in Git Bash. Article frontmatter and legacy redirect generation accept both LF and CRLF line endings without changing metadata or URLs.

Browser checks require a completed build and Chromium:

```sh
pnpm exec playwright install chromium
pnpm run test:browser
```

The browser script starts its own server on a free loopback port. It checks localized navigation, themes, motion, article pages and research panels with synthetic fixtures. Build and browser tests do not require live research services. External source availability and content need separate verification. See [language maintenance](i18n.md) and the [research showcase contract](research-showcase.md).

No separate lint command or coverage threshold is configured. The minimum-Node CI job runs `pnpm audit --audit-level=high`, which blocks high and critical advisories; lower-severity findings remain visible in its output. Run `pnpm audit` locally for the complete advisory report. A successful build alone does not establish dependency security.

## Content and routes

The homepage uses `home-editorial.css` for its quieter layout: a single hero action, inline focus note, published research links, supporting tool rows and compact writing excerpts. Compact component variants are opt-in; project and blog indexes retain their full metadata. The focus-card tile overlay is retired.

### Homepage wave

The homepage uses the locally vendored Enrichr WebGL particle wave, adapted by `src/lib/home-wave.ts` and rendered through `WaveBackground.astro`. It contains no market data or external runtime dependency. The adapter supplies warm light/dark palettes and localized labels, and stores explicit pause in `home-wave-paused`. The renderer caps DPR at 1.8 and uses `requestAnimationFrame` without a separate FPS cap. Hidden, paused and reduced-motion pages do not schedule animation frames; IntersectionObserver also suspends offscreen animation when available. Reduced motion draws a still image and hides the pause control. Missing WebGL or JavaScript leaves the introduction and entry link usable. `home-wave-browser.mjs` checks rendering and lifecycle behavior as part of `test:browser`. See [the shared cover and source notices](copper-cover.md). These checks do not measure device power consumption.

- `/en/` and `/zh/`: introduction, public outputs, selected projects and recent writing
- `/{locale}/projects/`: featured research, market-style and PB/ROE research panels, then project links. `/{locale}/projects/#featured-research` is the stable direct link
- `/{locale}/about/`: interests, working approach and GitHub links
- `/{locale}/blog/`: article list and localized article bodies
- `/{locale}/notes/investment-perspective/`: the preserved investment perspective

Project identifiers and URLs live in `src/data/projects.ts`. Copy lives in `src/i18n/`; shared views live in `src/views/`. The research panels consume reviewed public aggregates and display their sample and interpretation limits. They do not calculate new research results.

## Add an article

Add paired files with the same `YYYY-MM-DD-slug.md` filename under `src/content/blog/` (Chinese) and `src/content/blog-en/` (English). For example:

```md
---
title: Article title
date: 2026-07-29
categories: [Investing, Case studies]
---

Article body.
```

`src/content.config.ts` requires a nonempty `title`, a coercible `date` and at least one nonempty `categories` entry. `reviewedAt` is optional. Preserve article identity, dates, numerical meaning, qualifications and source destinations across languages. Follow the [reference conventions](article-references.md).

## CI and deployment

`.github/workflows/pages.yml` keeps the Astro action build and artifact upload, followed by Chromium checks. A separate job uses exactly Node 22.23.4, strict engine validation and the frozen lockfile to run the full build, browser checks and dependency audit. Both jobs must pass before Pages can deploy; only the Astro action build uploads the deployment artifact. Pull requests build and test without deploying. Pushes to `main` and manual workflow runs can deploy through the dependent Pages job.

`dist/`, `.astro/` and `node_modules/` are ignored generated directories. Do not commit build output, credentials, raw research data or browser diagnostics. A source or documentation PR does not itself verify the live deployment.

If a rerun fails because more than one `github-pages` artifact exists in the workflow run, start a new workflow run for the same reviewed commit. Confirm both validation jobs pass and the dependent deployment succeeds. The Astro action uploads a fixed artifact name and does not expose a naming input; rerunning jobs can leave multiple artifacts in the same run.

The fallback motion test requires zero heading animations with reduced motion or JavaScript disabled. On failure it records the browser version, media preference, animation targets and timing. One earlier CI failure reported six animations and passed on a same-source retry; its cause remains unresolved. Preserve the first failure diagnostics before starting another run. The reload check waits for heading animation events and exercises delayed starts, while retaining the exact two-event assertion.

## Configuration files

`configs/astro.config.ts` holds Astro settings. Package scripts pass `--config` explicitly, including the script invoked by CI. Use these scripts rather than bare Astro commands. `configs/tsconfig.json` holds the TypeScript options and project-relative includes/excludes. The root `tsconfig.json` is a small discovery entry that extends it, preserving editor and Astro project detection.

The browser runner is `tests/i18n-browser.mjs`; this project does not use a Playwright configuration file. `package.json` and `pnpm-lock.yaml` remain at the project root so package tools and CI can discover them.

The published-work area uses explicit `researchEntrance` flags, including A Study in Small Caps. Quant Platform remains a featured supporting tool. The cover's warm contours and decorative candle strokes use the vendored WebGL renderer described above.

The project catalog distinguishes Engine execution/accounting, Platform research/portfolio/risk tools, Runtime jobs and Orchestrator workflow coordination. The bilingual build test checks identical repository links across locales.

## Fallback motion failure evidence

The fallback heading checks retain the strict zero-animation assertion. On failure they save the original diagnostic message, a screenshot and a Playwright trace before the browser closes. Set `BROWSER_DIAGNOSTICS_DIR` to an output directory outside source. Without it, diagnostics use a process-specific temporary directory. CI retains these failure artifacts for seven days on both supported Node jobs. Open a trace with `pnpm exec playwright show-trace /path/to/fallback.zip`. A passing rerun does not identify the cause of an earlier failure.
