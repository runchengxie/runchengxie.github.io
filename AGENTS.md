# Personal site

This Astro repository publishes the bilingual personal site. Research repositories own their datasets and findings. Keep claims, sample limits, attribution and stable links together. Work from reviewed public sources. Keep personal records, generated PDFs, private inputs and credentials outside this checkout.

- Edit shared views in `src/views`, components in `src/components`, copy in both `src/i18n` catalogs, and sourced project entries in `src/data`. Keep English as the fallback.
- Preserve existing section anchors, localized URLs, themes, keyboard navigation and reduced motion. Keep third-party sources in `src/vendor` intact. Customize their appearance through site styles and adapters.
- Use the versions in `package.json`. Run `pnpm install --frozen-lockfile`, `bash script/check`, `pnpm run test:browser` and `git diff --check`. Check phone and desktop layouts in both languages. Browser checks use Playwright Chromium.
- GitHub Pages deploys the main branch via Actions. Verify the published paths after integration. See [development](docs/development.md) and [evidence](docs/featured-research-evidence.md).
