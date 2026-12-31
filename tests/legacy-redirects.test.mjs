import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const script = fileURLToPath(new URL('../scripts/create-legacy-redirects.mjs', import.meta.url));

for (const [label, newline] of [['LF', '\n'], ['CRLF', '\r\n']]) {
  test(`legacy redirects preserve Unicode categories with ${label} frontmatter`, async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'site-redirects-'));
    try {
      await mkdir(path.join(root, 'src/content/blog'), { recursive: true });
      await mkdir(path.join(root, 'dist'));
      await writeFile(path.join(root, 'src/content/blog/2026-11-30-example.md'), [
        '---', 'title: Example', 'date: 2026-11-30',
        'categories: [投资, 量化研究]', '---', 'Article body.', '',
      ].join(newline));
      await writeFile(path.join(root, 'dist/sitemap-index.xml'), '<sitemapindex/>');
      const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      const redirect = await readFile(path.join(root, 'dist/投资/量化研究/2026/11/30/example.html'), 'utf8');
      assert.ok(redirect.includes('href="/zh/blog/example/"'));
      assert.ok(redirect.includes('window.location.replace("/zh/blog/example/" + window.location.search + window.location.hash)'));
      assert.ok((await readFile(path.join(root, 'dist/about.html'), 'utf8')).includes('/zh/about/'));
      assert.equal(await readFile(path.join(root, 'dist/sitemap.xml'), 'utf8'), '<sitemapindex/>');
    } finally {
      await rm(root, { recursive: true });
    }
  });
}

test('legacy research paths redirect to the renamed site with fixed same-origin targets', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'site-redirects-'));
  try {
    await mkdir(path.join(root, 'src/content/blog'), { recursive: true });
    await mkdir(path.join(root, 'dist'));
    await writeFile(path.join(root, 'dist/sitemap-index.xml'), '<sitemapindex/>');
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);

    const legacyRoot = path.join(root, 'dist/quant-alternative-data');
    const pages = [
      'business-mix.html', 'cash-forecast.html', 'cash.html', 'changes.html',
      'coverage.html', 'decade.html', 'discussion.html', 'exits.html',
      'galaxy.html', 'gross-profit.html', 'growth.html', 'index.html',
      'industry.html', 'inventory-mix.html', 'inventory.html', 'issue.html',
      'jp-ledger.html', 'jp-reviews.html', 'kr-cash.html', 'profit-pairs.html',
      'profit-ranks.html', 'profit-spreads.html', 'projects.html',
      'rd-screen.html', 'rd-selection.html', 'reading.html', 'sales.html',
      'spending.html', 'vintages.html',
    ];
    assert.deepEqual((await readdir(legacyRoot)).sort(), [...pages].sort());

    for (const page of pages) {
      const target = '/quant-fundamental-research/' + (page === 'index.html' ? '' : page);
      const html = await readFile(path.join(legacyRoot, page), 'utf8');
      assert.ok(html.includes(`href="${target}"`), page);
      assert.ok(html.includes(`window.location.replace("${target}" + window.location.search + window.location.hash)`), page);
      assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>`), page);
      assert.ok(!html.includes('https://'), page);
    }
    const rootPage = await readFile(path.join(legacyRoot, 'index.html'), 'utf8');
    assert.ok(rootPage.includes('href="/quant-fundamental-research/"'));
    assert.ok(!rootPage.includes('href="/quant-fundamental-research/index.html"'));
  } finally {
    await rm(root, { recursive: true });
  }
});
