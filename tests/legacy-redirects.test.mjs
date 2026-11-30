import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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
      assert.ok((await readFile(path.join(root, 'dist/about.html'), 'utf8')).includes('/zh/about/'));
      assert.equal(await readFile(path.join(root, 'dist/sitemap.xml'), 'utf8'), '<sitemapindex/>');
    } finally {
      await rm(root, { recursive: true });
    }
  });
}
