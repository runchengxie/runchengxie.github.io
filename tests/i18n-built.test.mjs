import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
const html = (route) => {
  const file = `dist/${route ? `${route}/` : ''}index.html`;
  assert.ok(existsSync(file), `Missing localized page: ${file}`);
  return readFileSync(file, 'utf8');
};
const sourceFiles = readdirSync('src/content/blog').filter(f => f.endsWith('.md'));
const frontmatter = (source) => parse(source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)[1]);

test('article frontmatter preserves metadata with LF and CRLF line endings', () => {
  const source = '---\ntitle: Example\ndate: 2026-11-30\ncategories: [投资, 量化研究]\n---\nBody\n';
  assert.deepEqual(frontmatter(source.replaceAll('\n', '\r\n')), frontmatter(source));
});
test('both locales publish complete main pages with matching alternate links', () => {
  for (const locale of ['en','zh']) for(const route of ['', 'projects','about','blog','buffett','notes/investment-perspective']) {
    const page = html(`${locale}${route ? `/${route}` : ''}`);
    assert.match(page, new RegExp(`<html[^>]+lang="${locale === 'zh' ? 'zh-CN' : 'en'}"`));
    for(const target of ['en','zh']) assert.ok(page.includes(`https://runchengxie.com/${target}/${route ? `${route}/` : ''}`));
    assert.ok(page.includes('href="mailto:richard@runchengxie.com"'));
    assert.ok(page.includes('hreflang="x-default"'));
  }
});
test('all articles have complete English counterparts with stable identities, dates and source links', () => {
  for(const file of sourceFiles) {
    const source = readFileSync(`src/content/blog/${file}`, 'utf8');
    assert.ok(existsSync(`src/content/blog-en/${file}`), `Missing English translation: ${file}`);
    const translation = readFileSync(`src/content/blog-en/${file}`, 'utf8');
    assert.equal(String(frontmatter(source).date), String(frontmatter(translation).date));
    for(const url of source.matchAll(/https?:\/\/[^\s)>]+/g)) assert.ok(translation.includes(url[0]), `Missing source link ${file}: ${url[0]}`);
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    for(const locale of ['en','zh']) {
      const page=html(`${locale}/blog/${slug}`);
      assert.ok(page.includes(`/${locale}/blog/`));
      assert.ok(page.includes(`hreflang="${locale === 'zh' ? 'en' : 'zh-CN'}"`));
    }
  }
});
test('English interface and Chinese interface use their own text and feeds', () => {
  assert.match(html('en'), /Market research notes/);
  assert.match(html('zh'), /市场研究笔记/);
  assert.match(html('en/projects'), /Data and backtesting/);
  assert.match(html('zh/projects'), /数据与回测/);
  for(const locale of ['en','zh']) {
    const feed=readFileSync(`dist/${locale}/rss.xml`,'utf8');
    assert.ok(feed.includes(`<language>${locale === 'zh' ? 'zh-CN' : 'en'}</language>`));
    assert.equal((feed.match(/<item>/g)||[]).length,sourceFiles.length);
    assert.ok(feed.includes(`/${locale}/blog/`));
  }
});
test('root defaults to English and old Chinese paths remain available', () => {
  assert.match(html(''), /\/en\//);
  for(const path of ['about','projects','blog','notes/investment-perspective']) assert.ok(html(path).includes(`/zh/${path}/`));
});

test('project locales retain identical repository identities and execution owner links', () => {
  const repositoryLinks = locale => [...html(`${locale}/projects`).matchAll(
    /href="(https:\/\/github\.com\/runchengxie\/[^"?#]+)"/g,
  )].map(match => match[1].replace('.zh-CN.md', '.md'));
  const english = repositoryLinks('en');
  assert.deepEqual(repositoryLinks('zh'), english);
  for (const owner of ['quant-backtest-engine', 'quant-backtest-runtime', 'quant-task-orchestrator']) {
    assert.ok(english.includes(`https://github.com/runchengxie/${owner}`), owner);
  }
});

test('both entrances open the localized Buffett tables and sources', () => {
  for (const locale of ['en','zh']) {
    for (const route of [locale, locale + '/projects']) {
      assert.ok(html(route).includes('href="/' + locale + '/buffett/"'));
    }
    const page = html(locale + '/buffett');
    for (const value of ['56.36','601.59','205.39','147.47','buffett-research/blob/main/docs/weights','1998htm.html']) {
      assert.ok(page.includes(value), value);
    }
  }
});

test('ordered research links include the localized execution comparison', ()=>{
  for(const locale of ['en','zh']){
    const page=html(locale);
    assert.deepEqual([...page.matchAll(/data-study-name="([^"]+)"/g)].map(m=>m[1]), [
      'a-study-in-small-caps','quant-backtest-engine','quant-market-research',
      'quant-factor-observatory','quant-intel-pages','buffett-research'
    ]);
    assert.doesNotMatch(page,/plate-frame/);
    assert.ok(page.includes('href="https://runchengxie.com/quant-backtest-engine/'+(locale==='zh'?'index.zh-CN/':'')+'"'));
    assert.ok(page.includes("a-study-in-small-caps/investigations/"+(locale==="zh"?"?lang=zh-CN":"")+"#book-feature"));
    assert.ok(page.includes(locale==='zh'?'卖单放大十倍':'How hard is it'));
  }
});

test('featured research keeps one stable anchor and localized public sources', () => {
  const sources = {
    en: ['research/asset-implementation/?lang=en-US#', 'matched-ledger-comparison/"', '/en/reports/2026-12-18-evening/', 'research/docs/project/#demo'],
    zh: ['research/asset-implementation/?lang=zh-CN#', 'matched-ledger-comparison.zh-CN/"', 'pages/reports/2026-12-18-evening/', '/zh-CN/docs/project/#demo'],
  };
  for (const locale of ['en', 'zh']) {
    const page = html(`${locale}/projects`);
    assert.ok(html(locale).includes(`href="/${locale}/projects/#featured-research"`));
    const home = html(locale);
    for (const doc of [home, page]) {
      assert.equal(doc.split('src="/images/filing-actuator.svg"').length, 2);
    }
    assert.ok(home.indexOf('class="home-focus"') < home.indexOf('src="/images/filing-actuator.svg"'));
    assert.equal(page.match(/id="featured-research"/g)?.length, 1);
    assert.ok(page.includes('href="#featured-research"'));
    const section = page.match(/<section[^>]+aria-labelledby="featured-research"[\s\S]*?<\/section>/)[0];
    assert.deepEqual([...section.matchAll(/data-featured="([^"]+)"/g)].map(match => match[1]), ['etf', 'ledger', 'report', 'global']);
    for (const source of sources[locale]) assert.ok(section.includes(source), `${locale} ${source}`);
    const lead = section.match(/<article class="filing-study"[\s\S]*?<\/article>/)[0];
    assert.ok(section.indexOf(lead) < section.indexOf('data-featured="etf"'));
    for (const file of ['projects.html?project=actuator', 'industry.html', 'decade.html', 'vintages.html']) {
      const target = 'https://runchengxie.com/quant-alternative-data/' + file + (locale === 'zh' ? '#zh' : '');
      assert.ok(lead.includes('href="' + target + '"'), target);
    }
    for (const value of ['2024', '2025', '64', '57', locale === 'zh' ? '客户验收' : 'customer acceptance']) assert.ok(lead.includes(value));
    const introduction = section.split(lead)[1].split('<article')[0];
    const attribution = locale === 'en'
      ? ['employer’s permission', 'removed sensitive details', 'only the parts I worked on']
      : ['雇主授权', '自己负责', '脱敏'];
    for (const phrase of attribution) {
      assert.ok(introduction.includes(phrase), phrase);
      assert.ok(!lead.includes(phrase), phrase);
    }
    const labels = { en: ['Answer', 'Sample', 'Limitation'], zh: ['答案', '样本', '局限'] }[locale];
    for (const article of section.match(/<article class="research-panel"[\s\S]*?<\/article>/g)) {
      assert.equal(article.match(/<h3/g)?.length, 1);
      assert.deepEqual([...article.matchAll(/<dt[^>]*>([^<]+)<\/dt>/g)].map(match => match[1]), labels);
      assert.equal(article.match(/github\.com\/runchengxie\/[\w-]+\/(?:blob\/[0-9a-f]{40}\/|releases\/tag\/content-base-[0-9a-f]{64}")/g)?.length, 1);
    }
    const synthetic = locale === 'zh' ? '合成样例' : 'ynthetic fixture';
    const labelled = [...section.matchAll(/data-featured="([^"]+)"([\s\S]*?)<\/article>/g)].filter(match => match[2].includes(synthetic)).map(match => match[1]);
    assert.deepEqual(labelled, ['ledger', 'global']);
    for (const figure of ['5.43%', '6.03%', '2.49%', '0.16%', '10,197.80', '1,631', '3,726']) assert.ok(section.includes(figure), figure);
  }
});
